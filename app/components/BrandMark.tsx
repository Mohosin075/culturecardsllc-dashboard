// ARIES wordmark, text only.
export default function BrandMark({ size = "md" }: { size?: "md" | "lg" }) {
  const lg = size === "lg";
  return (
    <span className="inline-flex flex-col leading-none">
      <span className={`${lg ? "text-xl" : "text-base"} font-semibold tracking-[0.02em] text-zinc-100`}>
        ARIES
      </span>
      <span className="mt-1 text-[11px] text-zinc-500">Admin console</span>
    </span>
  );
}
