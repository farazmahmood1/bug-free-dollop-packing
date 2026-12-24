import Image from "next/image";
import Link from "@/components/Link";

export function Logo() {
  return (
    <Link href="/" className="inline-flex shrink-0 items-center gap-2.5">
      <Image src="/logo-mark.png" alt="" width={48} height={48} className="size-11" />
      <span lang="en" dir="ltr" className="text-[1.3rem] leading-[1.05] tracking-tight">
        <span className="font-medium">The Package</span>
        <br />
        House
      </span>
    </Link>
  );
}
