import ButtonLink from "../components/ui/ButtonLink";

const steps = [
  {
    title: "1. Envie uma foto",
    text: "Fotografe a ave com a maior nitidez possível e envie para o Bardou.",
  },
  {
    title: "2. Veja as possibilidades",
    text: "Nossa IA sugere espécies prováveis, com um nível de confiança estimado.",
  },
  {
    title: "3. Conheça a espécie",
    text: "Descubra habitat, alimentação, comportamento e estado de conservação.",
  },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <section className="max-w-2xl">
        <h1 className="text-4xl font-bold tracking-tight text-barriga sm:text-5xl">
          Que passarinho é esse?{" "}
          <span className="text-peito">Descubra!</span>
        </h1>
        <p className="mt-6 text-lg text-mascara">
          Identifique aves por fotografia com inteligência artificial e aprenda
          sobre a biodiversidade do Nordeste brasileiro.
        </p>
        <div className="mt-8">
          <ButtonLink href="/identificar">Identificar uma ave</ButtonLink>
        </div>
      </section>

      <section className="mt-16" aria-labelledby="como-funciona">
        <h2 id="como-funciona" className="text-2xl font-bold text-asasrabo">
          Como funciona
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-3">
          {steps.map((step) => (
            <li
              key={step.title}
              className="rounded-2xl bg-barriga p-5"
            >
              <h3 className="font-semibold text-asasrabo  ">{step.title}</h3>
              <p className="mt-2 text-sm text-asasrabo">{step.text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm font-bold text-topete">
          A identificação por IA é uma estimativa e pode errar. Use sempre como
          ponto de partida.
        </p>
      </section>
    </div>
  );
}