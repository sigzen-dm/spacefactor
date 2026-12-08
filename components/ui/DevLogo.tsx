import Image from "next/image";

/**
 * A partner developer's logo. When no logo file has been supplied yet, a neat text mark is shown instead of a broken image:
 * the initials ("AG" for Ansh Group), or the full name when `full` is set (rows where the name is not shown anywhere else).
 */
export function DevLogo({
  name,
  logo,
  width,
  height,
  sizes,
  alt = "",
  full = false,
  hidden = false,
}: {
  name: string;
  logo: string;
  width: number;
  height: number;
  sizes?: string;
  alt?: string;
  full?: boolean;
  hidden?: boolean;
}) {
  if (logo) return <Image src={logo} alt={alt} width={width} height={height} sizes={sizes} aria-hidden={hidden || undefined} />;
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
  return (
    <span
      aria-hidden={hidden || (!full && !alt) || undefined}
      style={{
        display: "inline-grid",
        placeItems: "center",
        minWidth: full ? 0 : height,
        height,
        fontWeight: 700,
        fontSize: full ? Math.max(14, Math.round(height * 0.34)) : Math.round(height * 0.5),
        lineHeight: 1.1,
        letterSpacing: full ? "-.01em" : ".04em",
        color: "#4a4a4a",
        textAlign: "center",
        whiteSpace: full ? "nowrap" : undefined,
      }}
    >
      {full ? name : initials}
    </span>
  );
}
