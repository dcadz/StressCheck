import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const baseProps = {
  fill: "none",
  viewBox: "0 0 24 24",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function BrainIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M9.5 4.5A3 3 0 0 0 4 6.2a3.2 3.2 0 0 0 .3 1.3A3.5 3.5 0 0 0 5 14.3V15a4 4 0 0 0 4.5 4V4.5ZM14.5 4.5A3 3 0 0 1 20 6.2a3.2 3.2 0 0 1-.3 1.3 3.5 3.5 0 0 1-.7 6.8v.7a4 4 0 0 1-4.5 4V4.5Z" />
      <path d="M6 9h3.5M18 9h-3.5M6.5 15h3M17.5 15h-3" />
    </svg>
  );
}

export function MoonIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M20.5 14.3A8.5 8.5 0 0 1 9.7 3.5 8.5 8.5 0 1 0 20.5 14.3Z" />
    </svg>
  );
}

export function SunIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42" />
    </svg>
  );
}

export function AlertIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v6M12 17h.01" />
    </svg>
  );
}

export function ArrowIcon({ direction = "up", ...props }: IconProps & { direction?: "up" | "down" }) {
  return (
    <svg
      {...baseProps}
      {...props}
      className={`${props.className ?? ""} ${direction === "down" ? "rotate-180" : ""}`}
    >
      <path d="m18 15-6-6-6 6" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 2.5 2.5L16 9" />
    </svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function SparklesIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="m12 3-1.1 3.2a4 4 0 0 1-2.5 2.5L5 10l3.4 1.2a4 4 0 0 1 2.5 2.5L12 17l1.1-3.3a4 4 0 0 1 2.5-2.5L19 10l-3.4-1.3a4 4 0 0 1-2.5-2.5L12 3Z" />
      <path d="m5 17-.5 1.4a2 2 0 0 1-1.2 1.2L2 20l1.3.4a2 2 0 0 1 1.2 1.2L5 23l.5-1.4a2 2 0 0 1 1.2-1.2L8 20l-1.3-.4a2 2 0 0 1-1.2-1.2L5 17Z" />
      <path d="m20 2-.4 1.2a2 2 0 0 1-1.2 1.2L17 5l1.4.5a2 2 0 0 1 1.2 1.2L20 8l.5-1.3a2 2 0 0 1 1.2-1.2L23 5l-1.3-.6a2 2 0 0 1-1.2-1.2L20 2Z" />
    </svg>
  );
}
