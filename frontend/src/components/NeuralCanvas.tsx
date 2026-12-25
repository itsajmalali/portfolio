import { useEffect, useRef } from "react";

type NodePoint = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
};

const PALETTE = ["#294F78", "#647B93", "#7E9482"];

export default function NeuralCanvas({
  className = "",
}: {
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReduced = reducedMotionQuery.matches;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let nodes: NodePoint[] = [];
    let rafId = 0;
    let lastTime = 0;

    const initNodes = () => {
      const count = Math.min(36, Math.max(18, Math.floor((width * height) / 29000)));
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.16,
        radius: 1.6 + (i % 3 === 0 ? 0.8 : 0.2),
        color: PALETTE[i % PALETTE.length],
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initNodes();
    };

    const drawFrame = (animate: boolean, dt: number) => {
      ctx.clearRect(0, 0, width, height);
      const maxDist = Math.min(160, Math.max(105, width * 0.16));

      if (animate) {
        const step = Math.min(dt, 40) / 16.67;
        for (const node of nodes) {
          node.x += node.vx * step;
          node.y += node.vy * step;
          if (node.x < 10 || node.x > width - 10) node.vx *= -1;
          if (node.y < 10 || node.y > height - 10) node.vy *= -1;
          node.x = Math.max(8, Math.min(width - 8, node.x));
          node.y = Math.max(8, Math.min(height - 8, node.y));
        }
      }

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dist = Math.hypot(b.x - a.x, b.y - a.y);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.14;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(41, 79, 120, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      for (const node of nodes) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fillStyle = node.color;
        ctx.globalAlpha = 0.34;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    };

    const tick = (time: number) => {
      const dt = lastTime ? time - lastTime : 16.67;
      lastTime = time;
      drawFrame(true, dt);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      window.cancelAnimationFrame(rafId);
      if (prefersReduced) {
        drawFrame(false, 16.67);
        return;
      }
      lastTime = 0;
      rafId = window.requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      if (document.hidden) window.cancelAnimationFrame(rafId);
      else startLoop();
    };
    const onReducedChange = (e: MediaQueryListEvent) => {
      prefersReduced = e.matches;
      startLoop();
    };

    resize();
    startLoop();

    const observer = new ResizeObserver(() => {
      resize();
      if (prefersReduced) drawFrame(false, 16.67);
    });
    observer.observe(canvas);
    document.addEventListener("visibilitychange", onVisibility);
    reducedMotionQuery.addEventListener("change", onReducedChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotionQuery.removeEventListener("change", onReducedChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  );
}
