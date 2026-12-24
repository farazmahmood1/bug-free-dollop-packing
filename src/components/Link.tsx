"use client";

import NextLink from "next/link";
import { localLink } from "@/lib/lang";
import { useLang } from "./Lang";

/** A link that stays in the language of the page. Use it for every link inside the site. */
export default function Link({ href, ...rest }: React.ComponentProps<typeof NextLink> & { href: string }) {
  return <NextLink href={localLink(useLang(), href)} {...rest} />;
}
