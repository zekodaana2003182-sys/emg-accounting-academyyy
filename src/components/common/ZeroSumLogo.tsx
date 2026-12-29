import { useState } from "react";
import { cn } from "@/utils/cn";

/* ==========================================================================
   ZeroSum — Official brand logo (PNG wordmark, no SVG redraw)
   Uses the trimmed official files from public/brand/trimmed/ (originals in
   public/brand/ are untouched). Light/dark variants are both rendered and
   toggled by CSS via [data-theme] so there is no flash on theme switch.
   - light  -> zerosum-color  (green on light backgrounds)
   - dark   -> zerosum-inverse (white on dark backgrounds)
   - mono   -> zerosum-mono   (black for print / B&W exports)
   - reversed -> zerosum-reversed (white on brand-green covers)
   ========================================================================== */

export type ZeroSumLogoVariant = "light" | "dark" | "mono" | "reversed";
export type ZeroSumLogoSize = "sm" | "md" | "lg";

const SRC: Record<ZeroSumLogoVariant, string> = {
  light: "/brand/trimmed/zerosum-color-2048-trimmed.png",
  dark: "/brand/trimmed/zerosum-inverse-2048-trimmed.png",
  mono: "/brand/trimmed/zerosum-mono-2048-trimmed.png",
  reversed: "/brand/trimmed/zerosum-reversed-2048-trimmed.png",
};

/* Natural pixel size of the trimmed wordmark PNGs (all four variants share it). */
const LOGO_NATURAL = { width: 1860, height: 251 } as const;

const HEIGHT: Record<ZeroSumLogoSize, string> = {
  sm: "h-7",
  md: "h-9",
  lg: "h-11",
};

export interface ZeroSumLogoProps {
  /** "auto" follows the active theme (light/dark). Defaults to "auto". */
  variant?: ZeroSumLogoVariant | "auto";
  size?: ZeroSumLogoSize;
  className?: string;
}

export default function ZeroSumLogo({
  variant = "auto",
  size = "md",
  className,
}: ZeroSumLogoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        role="img"
        aria-label="ZeroSum"
        className={cn(
          "inline-flex shrink-0 items-center font-extrabold tracking-[0.18em] text-[var(--emg-brand)]",
          size === "sm" ? "text-sm" : size === "lg" ? "text-xl" : "text-base",
          className,
        )}
      >
        ZEROSUM
      </span>
    );
  }

  /* Explicit intrinsic size + aspect-ratio: the wrapper keeps its real width even before
     the PNG has decoded (it used to collapse to ~1px) and the wordmark is never clipped. */
  const imgClass = cn(
    "block w-auto shrink-0 object-contain",
    HEIGHT[size],
    className,
  );
  const imgSize = { width: LOGO_NATURAL.width, height: LOGO_NATURAL.height, style: { aspectRatio: `${LOGO_NATURAL.width} / ${LOGO_NATURAL.height}` } } as const;

  if (variant === "auto") {
    return (
      <span dir="ltr" className="inline-flex shrink-0 items-center">
        <img
          src={SRC.light}
          alt="ZeroSum"
          className={cn(imgClass, "zerosum-logo-light")}
          onError={() => setFailed(true)}
          draggable={false}
          {...imgSize}
        />
        <img
          src={SRC.dark}
          alt="ZeroSum"
          className={cn(imgClass, "zerosum-logo-dark")}
          onError={() => setFailed(true)}
          draggable={false}
          {...imgSize}
        />
      </span>
    );
  }

  return (
    <span
      dir="ltr"
      className={cn(
        "inline-flex shrink-0 items-center",
        variant === "reversed" && "rounded-md",
      )}
    >
      <img
        src={SRC[variant]}
        alt="ZeroSum"
        className={imgClass}
        onError={() => setFailed(true)}
        draggable={false}
        {...imgSize}
      />
    </span>
  );
}
