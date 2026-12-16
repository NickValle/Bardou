import "dotenv/config";
import { prisma } from "../src/lib/prisma";

// Primeiro lote: comece com poucas espécies e vá descomentando as outras
const SPECIES_LIST = [
    "Tyrannus melancholicus", // suiriri
    "Pitangus sulphuratus", // bem-te-vi
    "Chiroxiphia bokermanni", // soldadinho-do-araripe
    // "Turdus rufiventris", // sabiá-laranjeira
    // "Thraupis sayaca", // sanhaçu-cinzento
    // "Columbina talpacoti", // rolinha-roxa
    // "Sicalis flaveola", // canário-da-terra
    // "Eupetomena macroura", // beija-flor-tesoura
    // "Caracara plancus", // carcará
    // "Furnarius rufus", // joão-de-barro
];

const NORDESTE = ["MA", "PI", "CE", "RN", "PB", "PE", "AL", "SE", "BA"];
const ALLOWED_LICENSES = ["cc0", "cc-by", "cc-by-sa"];
const USER_AGENT = "BardouPortfolio/0.1 (https://github.com/NickValle/Bardou)";

type Status =
    | "NOT_EVALUATED"
    | "DATA_DEFICIENT"
    | "LEAST_CONCERN"
    | "NEAR_THREATENED"
    | "VULNERABLE"
    | "ENDANGERED"
    | "CRITICALLY_ENDANGERED"
    | "EXTINCT_IN_THE_WILD"
    | "EXTINCT";

const IUCN_MAP: Record<string, Status> = {
    NE: "NOT_EVALUATED",
    DD: "DATA_DEFICIENT",
    LC: "LEAST_CONCERN",
    NT: "NEAR_THREATENED",
    VU: "VULNERABLE",
    EN: "ENDANGERED",
    CR: "CRITICALLY_ENDANGERED",
    EW: "EXTINCT_IN_THE_WILD",
    EX: "EXTINCT",
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function getJson<T>(
    url: string,
    headers: Record<string, string> = {},
): Promise<T> {
    const res = await fetch(url, {
        headers: { "User-Agent": USER_AGENT, ...headers },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} em ${url}`);
    return (await res.json()) as T;
}

function slugify(text: string) {
    return text
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

// ---------- eBird ----------
type EbirdTaxon = { sciName: string; comName: string; speciesCode: string };

async function loadEbird(apiKey: string) {
    const headers = { "X-eBirdApiToken": apiKey };

    const taxonomy = await getJson<EbirdTaxon[]>(
        "https://api.ebird.org/v2/ref/taxonomy/ebird?cat=species&fmt=json&locale=pt_BR",
        headers,
    );
    const bySciName = new Map(taxonomy.map((t) => [t.sciName, t]));

    const statesBySpecies = new Map<string, string[]>();
    for (const uf of NORDESTE) {
        const codes = await getJson<string[]>(
            `https://api.ebird.org/v2/product/spplist/BR-${uf}`,
            headers,
        );
        for (const code of codes) {
            const list = statesBySpecies.get(code) ?? [];
            list.push(uf);
            statesBySpecies.set(code, list);
        }
    }

    return { bySciName, statesBySpecies };
}

// ---------- GBIF ----------
async function fetchGbif(sciName: string) {
    const match = await getJson<{
        usageKey?: number;
        acceptedUsageKey?: number;
        matchType: string;
        rank?: string;
        canonicalName?: string;
    }>(
        `https://api.gbif.org/v1/species/match?name=${encodeURIComponent(sciName)}&kingdom=Animalia`,
    );
    if (!match.usageKey || match.matchType !== "EXACT" || match.rank !== "SPECIES") {
        console.warn(
            `  GBIF: sem correspondência exata em nível de espécie (matchType: ${match.matchType}, rank: ${match.rank}).`,
        );
        return null;
    }
    const speciesKey = match.acceptedUsageKey ?? match.usageKey;

    return { key: speciesKey, canonicalName: match.canonicalName };
}

// ---------- iNaturalist ----------
type InatPhoto = {
    license_code: string | null;
    attribution: string;
    url: string;
};

async function fetchInat(sciName: string, altName?: string) {
    const taxa = await getJson<{ results: { id: number; name: string }[] }>(
        `https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(sciName)}&rank=species&per_page=5`,
    );
    const names = [sciName, altName].filter(Boolean);
    const taxon = taxa.results.find((t) => names.includes(t.name));
    if (!taxon) return null;

    await sleep(1100);
    const obs = await getJson<{
        results: { id: number; photos: InatPhoto[] }[];
    }>(
        `https://api.inaturalist.org/v1/observations?taxon_id=${taxon.id}&photo_license=cc0,cc-by,cc-by-sa&quality_grade=research&per_page=10`,
    );

    const images = obs.results
        .map((o) => ({ obsId: o.id, photo: o.photos[0] }))
        .filter(
            (x) =>
                x.photo?.license_code &&
                ALLOWED_LICENSES.includes(x.photo.license_code.toLowerCase()),
        )
        .slice(0, 3)
        .map((x) => ({
            url: x.photo.url.replace("/square.", "/medium."),
            attribution: x.photo.attribution,
            licenseCode: x.photo.license_code!.toLowerCase(),
            sourceUrl: `https://www.inaturalist.org/observations/${x.obsId}`,
        }));

    return { taxonId: taxon.id, images };
}

// ---------- Importação ----------
async function main() {
    const apiKey = process.env.EBIRD_API_KEY;
    if (!apiKey) throw new Error("Defina EBIRD_API_KEY no arquivo .env");

    console.log("Carregando dados do eBird (taxonomia e listas por estado)...");
    const ebird = await loadEbird(apiKey);

    for (const sciName of SPECIES_LIST) {
        console.log(`\n== ${sciName}`);
        try {
            const taxon = ebird.bySciName.get(sciName);
            if (!taxon) {
                console.warn("  Não encontrada na taxonomia do eBird. Pulando.");
                continue;
            }

            const gbif = await fetchGbif(sciName);
            await sleep(1100);
            const inat = await fetchInat(sciName, gbif?.canonicalName);
            const states = ebird.statesBySpecies.get(taxon.speciesCode) ?? [];


            const species = await prisma.species.upsert({
                where: { scientificName: sciName },
                update: {
                    commonName: taxon.comName,
                    ebirdCode: taxon.speciesCode,
                    gbifKey: gbif?.key,
                    inaturalistTaxonId: inat?.taxonId,
                },
                create: {
                    slug: slugify(taxon.comName),
                    commonName: taxon.comName,
                    scientificName: sciName,
                    ebirdCode: taxon.speciesCode,
                    gbifKey: gbif?.key,
                    inaturalistTaxonId: inat?.taxonId,
                },
            });

            for (const state of states) {
                await prisma.speciesRegion.upsert({
                    where: { speciesId_state: { speciesId: species.id, state } },
                    update: {},
                    create: { speciesId: species.id, state },
                });
            }

            for (const img of inat?.images ?? []) {
                await prisma.speciesImage.upsert({
                    where: { speciesId_url: { speciesId: species.id, url: img.url } },
                    update: {},
                    create: {
                        speciesId: species.id,
                        url: img.url,
                        attribution: img.attribution,
                        licenseCode: img.licenseCode,
                        source: "iNaturalist",
                        sourceUrl: img.sourceUrl,
                    },
                });
            }

            console.log(`  Nome: ${taxon.comName} (eBird: ${taxon.speciesCode})`);
            console.log(`  GBIF: ${gbif?.key ?? "não encontrado"}`);
            console.log(`  iNaturalist: ${inat?.taxonId ?? "não encontrado"} | fotos abertas: ${inat?.images.length ?? 0}`);
            console.log(`  Estados do Nordeste: ${states.join(", ") || "nenhum"}`);
        } catch (error) {
            console.error("  Erro:", error instanceof Error ? error.message : error);
        }
        await sleep(1100);
    }

    console.log("\nImportação concluída.");
}

main()
    .catch((error) => {
        console.error(error);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });