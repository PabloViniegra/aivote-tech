import Image from "next/image";

const SIZES = {
  default: { px: 20, className: "size-5" },
  stage: { px: 36, className: "size-[1.1em]" },
} as const;

export function OptionIcon({
  src,
  size = "default",
}: {
  src: string;
  size?: keyof typeof SIZES;
}) {
  const { px, className } = SIZES[size];

  return (
    <Image
      src={src}
      alt=""
      width={px}
      height={px}
      aria-hidden="true"
      className={`${className} shrink-0 object-contain`}
    />
  );
}
