import Link from "next/link";

const links = [
  { href: "/identificar", label: "Identificar" },
  { href: "/especies", label: "Espécies" },
];

export default function Header() {
  return (
    <header className="border-b border-mata/15 bg-areia">
      <nav
        aria-label="Principal"
        className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4"
      >
        <Link href="/" className="text-xl font-bold tracking-tight text-tropical">
          Bardou
        </Link>
        <ul className="flex gap-6 text-sm font-medium text-mata">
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