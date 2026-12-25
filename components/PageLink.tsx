import Link from "next/link";
import type { ComponentProps } from "react";
import type { Page } from "@/lib/site";

/** Picks a router link or a full page load, depending on the page. */
export default function PageLink({ page, ...rest }: { page: Page } & Omit<ComponentProps<"a">, "href" | "ref">) {
  return page.plain ? <a href={page.href} {...rest} /> : <Link href={page.href} {...rest} />;
}
