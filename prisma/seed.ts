import "dotenv/config";
import { prisma } from "../src/lib/prisma";

async function main() {
  await prisma.species.upsert({
    where: { slug: "suiriri" },
    update: {},
    create: {
      slug: "suiriri",
      commonName: "Suiriri",
      scientificName: "Tyrannus melancholicus",
    },
  });

  console.log("Seed concluído.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });