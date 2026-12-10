import Image from "next/image";

export function Logo() {
  return (
    <span className="flex items-center gap-2 font-semibold tracking-tight">
      <Image
        src="/logo.webp"
        alt=""
        width={24}
        height={24}
        className="size-6 rounded-[6px] ring-1 ring-border/60"
      />
      AIVote
    </span>
  );
}
