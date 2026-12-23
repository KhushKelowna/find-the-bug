import type { VNode } from "preact";
import { pick, seeded } from "../lib/random.ts";

const COLOURS = [
  { shell: "#0f7a70", shade: "#0a5650", mark: "#ffd23f" },
  { shell: "#d13a1c", shade: "#9d2710", mark: "#1b1410" },
  { shell: "#2747c4", shade: "#1a3190", mark: "#9be0ff" },
  { shell: "#8f2069", shade: "#67144b", mark: "#ffa9cf" },
  { shell: "#d9861c", shade: "#a8620d", mark: "#4a2305" },
  { shell: "#5233a6", shade: "#3a2279", mark: "#d6c6ff" },
  { shell: "#26352c", shade: "#141e18", mark: "#f6c92d" },
  { shell: "#f0b81f", shade: "#c28f0c", mark: "#26352c" },
] as const;
const INK = "#14200f";
const MARKS = ["spots", "bands", "stripes", "chevrons", "eyes", "plain"] as const;
const HORNS = ["none", "stag", "rhino", "none"] as const;
const FEELERS = ["curved", "clubbed", "combed"] as const;

/** Draws the same beetle every time for the same specimen id. Not caught yet: only its outline. */
export function Beetle(props: { id: string; caught?: boolean; class?: string }): VNode {
  const random = seeded(`beetle:${props.id}`);
  const caught = props.caught ?? true;
  const colour = pick(COLOURS, random);
  const mark = pick(MARKS, random);
  const horn = pick(HORNS, random);
  const feeler = pick(FEELERS, random);
  const w = 24 + random() * 12; // half the shell's width
  const end = 112 + random() * 16; // where the shell ends
  const neck = w * (0.68 + random() * 0.2);
  const fill = (c: string) => (caught ? c : "var(--ghost)");
  const line = caught ? INK : "var(--ghost)";
  const clip = `shell-${props.id}`;
  const shell = `M60 58 C${60 + w * 0.9} 56 ${60 + w * 1.15} 74 ${60 + w} 92 C${60 + w * 0.85} ${end - 6} 68 ${end} 60 ${end} C52 ${end} ${60 - w * 0.85} ${end - 6} ${60 - w} 92 C${60 - w * 1.15} 74 ${60 - w * 0.9} 56 60 58Z`;

  const legs = [
    `M${60 - neck * 0.8} 54 L${26 - w * 0.2} 44 L${18 - w * 0.1} 28`,
    `M${60 - w * 0.9} 76 L${20 - w * 0.2} 76 L${10 - w * 0.1} 90`,
    `M${60 - w * 0.85} 96 L${24 - w * 0.2} 106 L${18 - w * 0.1} 126`,
  ].join(" ");
  const feelers = {
    curved: "M54 28 C48 14 38 10 28 12",
    clubbed: "M54 28 C50 18 44 14 38 12 M38 12 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0",
    combed: "M54 28 L40 12 M50 23 L42 23 M46 19 L38 19 M43 15 L35 15",
  }[feeler];
  const horns = {
    none: "",
    stag: "M54 26 C44 20 44 8 52 4 C49 10 52 13 56 14 L57 25Z M66 26 C76 20 76 8 68 4 C71 10 68 13 64 14 L63 25Z",
    rhino: "M55 27 C56 16 58 10 66 4 C64 12 65 20 65 27Z",
  }[horn];

  return (
    <svg class={`beetle ${caught ? "beetle-caught" : ""} ${props.class ?? ""}`} viewBox="0 0 120 134" aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <path d={shell} />
        </clipPath>
      </defs>
      <g fill="none" stroke={line} stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">
        <path class="beetle-legs-l" d={legs} />
        <path class="beetle-legs-r" d={legs} transform="matrix(-1 0 0 1 120 0)" />
      </g>
      <g class="beetle-feelers" fill="none" stroke={line} stroke-width="2.6" stroke-linecap="round">
        <path d={feelers} />
        <path d={feelers} transform="matrix(-1 0 0 1 120 0)" />
      </g>
      {horns && <path d={horns} fill={fill(INK)} />}
      <ellipse cx="60" cy="33" rx={neck * 0.6} ry="10" fill={fill(INK)} />
      <path
        d={`M${60 - neck} 60 C${60 - neck * 1.1} 46 ${60 - neck * 0.6} 37 60 37 C${60 + neck * 0.6} 37 ${60 + neck * 1.1} 46 ${60 + neck} 60Z`}
        fill={fill(colour.shade)}
      />
      <path d={shell} fill={fill(colour.shell)} />
      {caught && (
        <g clip-path={`url(#${clip})`}>
          <rect x="60" y="50" width="50" height="90" fill={colour.shade} opacity="0.55" />
          <Markings kind={mark} colour={colour.mark} w={w} end={end} />
          <path d={`M${60 - w * 0.62} 70 q-3 12 1 24`} fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.55" />
          <path d={`M60 56 V${end}`} stroke={INK} stroke-width="2" />
        </g>
      )}
    </svg>
  );
}

function Markings(props: { kind: (typeof MARKS)[number]; colour: string; w: number; end: number }): VNode | null {
  const { kind, colour, w, end } = props;
  const both = (dx: number, y: number, r: number) =>
    [60 - dx, 60 + dx].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={colour} />);
  switch (kind) {
    case "spots":
      return (
        <>
          {both(w * 0.5, 70, 5)}
          {both(w * 0.62, 88, 5.5)}
          {both(w * 0.34, 103, 4.5)}
        </>
      );
    case "bands":
      return (
        <>
          <rect x="10" y="68" width="100" height="9" fill={colour} />
          <rect x="10" y={end - 28} width="100" height="9" fill={colour} />
        </>
      );
    case "stripes":
      return (
        <g stroke={colour} stroke-width="3.6">
          {[-0.62, -0.3, 0.3, 0.62].map((x) => (
            <path key={x} d={`M${60 + w * x} 62 L${60 + w * x * 0.7} ${end - 8}`} />
          ))}
        </g>
      );
    case "chevrons":
      return (
        <g fill="none" stroke={colour} stroke-width="5">
          {[66, 82, 98].map((y) => (
            <path key={y} d={`M20 ${y - 6} L60 ${y + 12} L100 ${y - 6}`} />
          ))}
        </g>
      );
    case "eyes":
      return (
        <>
          {both(w * 0.5, 82, 9)}
          {[60 - w * 0.5, 60 + w * 0.5].map((x) => (
            <circle key={x} cx={x} cy={82} r={4} fill={INK} />
          ))}
        </>
      );
    case "plain":
      return null;
  }
}
