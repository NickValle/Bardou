export const metadata = {
  title: "Identificar ave — Bardou",
};

export default function IdentificarPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <h1 className="text-3xl font-bold text-mata">Identificar uma ave</h1>
      <p className="mt-3 max-w-xl">
        Aqui você vai poder enviar uma foto e receber as espécies mais
        prováveis.
      </p>
      <div className="mt-8 rounded-2xl border-2 border-dashed border-tropical/40 bg-white p-12 text-center text-mata">
        Em breve: área de envio de fotografias.
      </div>
    </div>
  );
}