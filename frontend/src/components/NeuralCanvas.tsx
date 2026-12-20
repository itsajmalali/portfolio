import { useEffect, useRef } from "react";

type NodePoint = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  layer: number;
  hue: string;
};

type Pulse = {
  from: number;
  to: number;
  t: number;
  speed: number;
  color: string;
};

const NODE_COLORS = ["#60a5fa", "#8b5cf6", "#22d3ee"];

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

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    let prefersReduced = reducedMotionQuery.matches;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let nodes: NodePoint[] = [];
    let pulses: Pulse[] = [];
    let rafId = 0;
    let lastTime = 0;
    const pointer = { x: -9999, y: -9999, active: false };

    const initNodes = () => {
      const count = Math.min(54, Math.max(26, Math.floor((width * height) / 21000)));
      nodes = Array.from({ length: count }, (_, i) => {
        const layer = i % 3;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          radius: 1.5 + (layer === 1 ? 0.9 : layer === 2 ? 0.4 : 0),
          layer,
          hue: NODE_COLORS[layer],
        };
      });
      pulses = [];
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

      const maxDist = Math.min(165, Math.max(108, width * 0.16));

      if (animate) {
        const step = Math.min(dt, 40) / 16.67;
        for (const node of nodes) {
          node.x += node.vx * step;
          node.y += node.vy * step;

          if (node.x < 12 || node.x > width - 12) node.vx *= -1;
          if (node.y < 12 || node.y > height - 12) node.vy *= -1;

          node.x = Math.max(8, Math.min(width - 8, node.x));
          node.y = Math.max(8, Math.min(height - 8, node.y));
        }
      }

      // Draw edges
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);

          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.24;
            const nearPointer =
              pointer.active &&
              (Math.hypot(a.x - pointer.x, a.y - pointer.y) < 150 ||
                Math.hypot(b.x - pointer.x, b.y - pointer.y) < 150);

            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = nearPointer
              ? `rgba(96, 165, 250, ${Math.min(0.65, alpha * 2.4)})`
              : `rgba(148, 163, 184, ${alpha})`;
            ctx.lineWidth = nearPointer ? 1.15 : 0.75;
            ctx.stroke();

            if (animate && pulses.length < 18 && Math.random() < 0.0022) {
              pulses.push({
                from: i,
                to: j,
                t: 0,
                speed: 0.012 + Math.random() * 0.014,
                color: a.hue,
              });
            }
          }
        }
      }

      // Subtle pointer filaments
      if (pointer.active) {
        for (const node of nodes) {
          const dist = Math.hypot(node.x - pointer.x, node.y - pointer.y);
          if (dist < 140) {
            const alpha = (1 - dist / 140) * 0.35;
            ctx.beginPath();
            ctx.moveTo(pointer.x, pointer.y);
            ctx.lineTo(node.x, node.y);
            ctx.strokeStyle = `rgba(34, 211, 238, ${alpha})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }
      }

      // Draw signal pulses
      if (animate) {
        for (let i = pulses.length - 1; i >= 0; i--) {
          const p = pulses[i];
          const a = nodes[p.from];
          const b = nodes[p.to];
          if (!a || !b) {
            pulses.splice(i, 1);
            continue;
          }
          p.t += p.speed * (Math.min(dt, 40) / 16.67);
          if (p.t >= 1) {
            pulses.splice(i, 1);
            continue;
          }
          const px = a.x + (b.x - a.x) * p.t;
          const py = a.y + (b.y - a.y) * p.t;

          ctx.beginPath();
          ctx.arc(px, py, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      // Draw nodes
      for (const node of nodes) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fillStyle = node.hue;
        ctx.globalAlpha = 0.85;
        ctx.fill();

        // Outer soft halo
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius * 3.1, 0, Math.PI * 2);
        const grad = ctx.createRadialGradient(
          node.x,
          node.y,
          0,
          node.x,
          node.y,
          node.radius * 3.1
        );
        grad.addColorStop(0, `${node.hue}36`);
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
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

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active =
        pointer.x >= 0 &&
        pointer.x <= rect.width &&
        pointer.y >= 0 &&
        pointer.y <= rect.height;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const handleVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(rafId);
      } else {
        startLoop();
      }
    };

    const handleReducedChange = (e: MediaQueryListEvent) => {
      prefersReduced = e.matches;
      startLoop();
    };

    resize();
    startLoop();

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (prefersReduced) drawFrame(false, 16.67);
    });
    resizeObserver.observe(canvas);

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerleave", handlePointerLeave);
    document.addEventListener("visibilitychange", handleVisibility);
    reducedMotionQuery.addEventListener("change", handleReducedChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerleave", handlePointerLeave);
      document.removeEventListener("visibilitychange", handleVisibility);
      reducedMotionQuery.removeEventListener("change", handleReducedChange);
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
