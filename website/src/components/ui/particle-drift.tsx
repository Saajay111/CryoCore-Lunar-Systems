import { useEffect, useRef } from "react";

/**
 * Drifting ASCII nodes and rising light beams on near-black.
 * Native canvas port of https://21st.dev/@mengto/components/particle-drift (the original runs it in an iframe).
 */
const CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ@#$%&*()";
const pick = () => CHARS[Math.floor(Math.random() * CHARS.length)];

export function ParticleDrift({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, visible = true;
    const mouse = { x: -1000, y: -1000 };
    let nodes: { x: number; y: number; vy: number; char: string }[] = [];
    let beams: { x: number; y: number; length: number; speed: number; opacity: number }[] = [];

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1.5;
      for (const b of beams) {
        if (!still) b.y -= b.speed;
        if (b.y + b.length < 0) { b.y = h + 100; b.x = Math.random() * w; }
        const g = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.length);
        g.addColorStop(0, `rgba(163,230,53,${b.opacity})`);
        g.addColorStop(1, "rgba(163,230,53,0)");
        ctx.strokeStyle = g;
        ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x, b.y + b.length); ctx.stroke();
      }
      ctx.lineWidth = 0.5;
      ctx.font = "12px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      nodes.forEach((a, i) => {
        for (let j = i + 1; j < nodes.length; j++) {
          const d = Math.hypot(a.x - nodes[j].x, a.y - nodes[j].y);
          if (d >= 120) continue;
          ctx.strokeStyle = `rgba(166,166,166,${0.15 * (1 - d / 120)})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke();
        }
      });
      for (const n of nodes) {
        if (!still) n.y += n.vy;
        if (n.y > h + 20) { n.y = -20; n.x = Math.random() * w; }
        const d = Math.hypot(mouse.x - n.x, mouse.y - n.y);
        if (!still && (d < 180 || Math.random() > 0.98)) n.char = pick();
        if (d < 180) {
          ctx.strokeStyle = `rgba(163,230,53,${0.5 * (1 - d / 180)})`;
          ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = d < 180 ? "#a3e635" : "rgba(166,166,166,0.4)";
        ctx.fillText(n.char, n.x, n.y);
      }
    };
    const loop = () => { draw(); raf = requestAnimationFrame(loop); };
    const run = () => {
      cancelAnimationFrame(raf);
      if (still) draw(); else if (visible && !document.hidden) raf = requestAnimationFrame(loop);
    };

    const resize = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const k = Math.min(1, (w * h) / (1440 * 800)); // fewer on small screens
      nodes = Array.from({ length: Math.round(30 + 60 * k) }, () => ({ x: Math.random() * w, y: Math.random() * h, vy: Math.random() * 0.4 + 0.1, char: pick() }));
      beams = Array.from({ length: Math.round(8 + 17 * k) }, () => ({ x: Math.random() * w, y: Math.random() * h, length: Math.random() * 100 + 50, speed: Math.random() * 6 + 3, opacity: Math.random() * 0.5 + 0.3 }));
      run();
    };
    const move = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    };
    const ro = new ResizeObserver(resize);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); });
    ro.observe(canvas); io.observe(canvas);
    window.addEventListener("mousemove", move, { passive: true });
    document.addEventListener("visibilitychange", run);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener("mousemove", move); document.removeEventListener("visibilitychange", run); };
  }, []);
  return <canvas ref={ref} aria-hidden className={`pointer-events-none h-full w-full ${className}`} />;
}
