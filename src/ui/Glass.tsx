import { useId, useMemo, type HTMLAttributes } from "react";

type GlassProps = HTMLAttributes<HTMLDivElement> & {
  contentClassName?: string;
};

export default function Glass({
  children,
  className = "",
  contentClassName = "",
  ...props
}: GlassProps) {
  const id = `glass-${useId().replace(/:/g, "")}`;
  const opaque =
    typeof window !== "undefined" &&
    (window.matchMedia("(prefers-reduced-transparency: reduce)").matches ||
      window.matchMedia("(prefers-contrast: more)").matches);
  const refract =
    !opaque &&
    typeof CSS !== "undefined" &&
    (CSS.supports("backdrop-filter", `url(#${id})`) ||
      CSS.supports("-webkit-backdrop-filter", `url(#${id})`));
  const filter = useMemo(
    () => (
      <svg className="glass-filter" aria-hidden="true">
        <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.008 0.02"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="18"
            xChannelSelector="R"
            yChannelSelector="G"
          />
          <feGaussianBlur stdDeviation="0.35" />
        </filter>
      </svg>
    ),
    [id],
  );

  return (
    <div
      className={`glass ${opaque ? "glass-opaque" : ""} ${className}`.trim()}
      style={{
        backdropFilter: opaque
          ? "none"
          : refract
            ? `url(#${id}) blur(8px) saturate(1.45)`
            : "blur(22px) saturate(1.45)",
        WebkitBackdropFilter: opaque
          ? "none"
          : refract
            ? `url(#${id}) blur(8px) saturate(1.45)`
            : "blur(22px) saturate(1.45)",
      }}
      {...props}
    >
      {filter}
      <div className={contentClassName}>{children}</div>
    </div>
  );
}
