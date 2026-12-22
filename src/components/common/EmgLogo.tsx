import { cn } from "@/utils/cn";

/* ==========================================================================
   EMG Accounting Academy — REPLACEABLE GEOMETRIC SVG LOGO
   All logo markup lives in this file. Swapping the brand only requires
   editing this component; nothing else in the app depends on the artwork.
   Concept: minimal geometric octagonal banking emblem containing stylized
   angular strokes that fuse E + M + G symmetrically.
   ========================================================================== */

type LogoVariant = "horizontal" | "square";
type LogoTheme = "light" | "dark";
type LogoSize = "sm" | "md" | "lg";

const MARK_PX: Record<LogoSize, number> = { sm: 34, md: 44, lg: 54 };
const HORIZONTAL_VIEWBOX_WIDTH = 172;

const COLORS: Record<LogoTheme, { frame: string; accent: string; word: string; subtitle: string }> = {
  light: {
    frame: "#172B2C",
    accent: "#D6AD73",
    word: "#172B2C",
    subtitle: "#4B6364",
  },
  dark: {
    frame: "#D6AD73",
    accent: "#FFFFFF",
    word: "#FFFFFF",
    subtitle: "#D6AD73",
  },
};

export interface EmgLogoProps {
  variant?: LogoVariant;
  theme?: LogoTheme;
  size?: LogoSize;
  className?: string;
}

function Mark({ frame, accent }: { frame: string; accent: string }) {
  return (
    <g>
      {/* Octagonal frame */}
      <path
        d="M15 3 H33 L45 15 V33 L33 45 H15 L3 33 V15 Z"
        fill="none"
        stroke={frame}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      {/* Angular E · M · G fusion strokes */}
      <g
        fill="none"
        stroke={accent}
        strokeWidth={3}
        strokeLinecap="square"
        strokeLinejoin="miter"
      >
        {/* E */}
        <path d="M10 17H17M10 17V31M10 31H17M10 24H15" />
        {/* M */}
        <path d="M20 31V17L24 23L28 17V31" />
        {/* G */}
        <path d="M38 18H30V30H38V25H33" />
      </g>
    </g>
  );
}

export default function EmgLogo({
  variant = "horizontal",
  theme = "light",
  size = "md",
  className,
}: EmgLogoProps) {
  const palette = COLORS[theme];
  const markPx = MARK_PX[size];

  if (variant === "square") {
    return (
      <svg
        width={markPx}
        height={markPx}
        viewBox="0 0 48 48"
        role="img"
        aria-label="EMG Accounting Academy"
        className={cn("shrink-0", className)}
        focusable="false"
      >
        <title>EMG Accounting Academy</title>
        <Mark frame={palette.frame} accent={palette.accent} />
      </svg>
    );
  }

  const width = Math.round(markPx * (HORIZONTAL_VIEWBOX_WIDTH / 48));

  return (
    <svg
      width={width}
      height={markPx}
      viewBox={`0 0 ${HORIZONTAL_VIEWBOX_WIDTH} 48`}
      role="img"
      aria-label="EMG Accounting Academy — From Zero to Professional Accountant"
      className={cn("shrink-0", className)}
      focusable="false"
    >
      <title>EMG Accounting Academy</title>
      <Mark frame={palette.frame} accent={palette.accent} />
      <text
        x={58}
        y={24}
        fill={palette.word}
        fontFamily="'IBM Plex Sans Arabic', system-ui, sans-serif"
        fontSize={17}
        fontWeight={700}
        letterSpacing="0.14em"
      >
        EMG
      </text>
      <text
        x={58}
        y={35}
        fill={palette.subtitle}
        fontFamily="'IBM Plex Sans Arabic', system-ui, sans-serif"
        fontSize={7.2}
        fontWeight={500}
        letterSpacing="0.18em"
      >
        ACCOUNTING ACADEMY
      </text>
    </svg>
  );
}
