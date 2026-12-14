import Link from "next/link";
import type { ReactNode } from "react";

type ButtonLinkProps = {
  href: string;
  children: ReactNode;
};

export default function ButtonLink({ href, children }: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className="inline-block rounded-full bg-topete px-6 py-3 font-semibold text-white transition hover:bg-[#ff5a4f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-topete"
    >
      {children}
    </Link>
  );
}