import Link from "next/link";

const links = [
  { href: "/identificar", label: "Identificar" },
  { href: "/especies", label: "Espécies" },
];

export default function Header() {
  return (
    <header className="border-b border-cabeca/15 bg-cabeca">
      <nav
        aria-label="Principal"
        className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4"
      >
        <Link href="/" className="text-2xl font-bold tracking-tight text-mascara">
          Bardou
        </Link>
        <ul className="flex gap-6 text-md font-medium text-mascara">
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="hover:text-tropical">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}