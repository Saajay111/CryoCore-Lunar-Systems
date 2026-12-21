import { motion, useTransform, type MotionValue } from "motion/react";

/** Keyframes [frame, x, y] for where a part sits while the sequence plays. */
export type Track = [number, number, number][];

/** Position on a track at a (1-based) frame, holding the first and last keyframes. */
export function onTrack(track: Track, frame: number) {
  const next = track.findIndex((k) => k[0] >= frame);
  if (next === 0) return { x: track[0][1], y: track[0][2] };
  if (next < 0) return { x: track[track.length - 1][1], y: track[track.length - 1][2] };
  const [f0, x0, y0] = track[next - 1], [f1, x1, y1] = track[next];
  const t = (frame - f0) / (f1 - f0);
  return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t };
}

/** A note in the left or right margin with an elbow leader line that follows its part. */
export function HardwareCallout({ p, c, at, place, w, labelY }: { p: MotionValue<number>; c: { label: string; note: string; side: "l" | "r" }; at: number; place: (progress: number) => { x: number; y: number }; w: number; labelY: number }) {
  const opacity = useTransform(p, [at, at + 0.018], [0, 1]);
  const draw = useTransform(p, [at, at + 0.03], [0, 1]);
  const left = c.side === "l";
  const width = Math.min(270, w * 0.22);
  const margin = Math.max(20, w * 0.03);
  const edge = left ? margin + width : w - margin - width; // where the line meets the note
  const elbow = edge + (left ? 28 : -28);
  const d = useTransform(p, (v) => { const to = place(v); return `M${edge} ${labelY} H${elbow} L${to.x} ${to.y}`; });
  const cx = useTransform(p, (v) => place(v).x);
  const cy = useTransform(p, (v) => place(v).y);
  return (
    <motion.div style={{ opacity }} className="absolute inset-0">
      <svg className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <motion.path d={d} fill="none" stroke="#bef264" strokeWidth={1.25} style={{ pathLength: draw }} />
        <motion.circle cx={cx} cy={cy} r={4.5} fill="#a3e635" stroke="#bef264" strokeWidth={1.5} />
      </svg>
      <div style={{ top: labelY, width, left: left ? margin : edge }}
        className={`absolute -translate-y-1/2 rounded-xl bg-white px-3 py-1.5 shadow-[0_6px_20px_rgba(25,25,25,0.18)] ${left ? "text-right" : "text-left"}`}>
        <p className="font-display text-[13px] font-bold leading-tight text-navy">{c.label}</p>
        <p className="mt-0.5 text-[11px] font-medium leading-snug text-navy/75">{c.note}</p>
      </div>
    </motion.div>
  );
}

