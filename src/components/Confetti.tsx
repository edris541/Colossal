import { useEffect, useRef } from 'react';

interface ConfettiProps {
  active: boolean;
  onComplete: () => void;
}

export default function Confetti({ active, onComplete }: ConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      rotation: number;
      rotationSpeed: number;
      opacity: number;
      gravity: number;
      drag: number;
    }

    const particles: Particle[] = [];
    const colors = [
      '#C0C0C0', // Silver
      '#FFFFFF', // White shine
      '#E0B0FF', // Light violet
      '#8B00FF', // Deep violet
      '#D1D1D1', // Light slate silver
    ];

    // Spawn 150 particles from center-bottom or spread out
    for (let i = 0; i < 150; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * (Math.PI / 2.5); // shoot upwards
      const speed = Math.random() * 12 + 8;
      particles.push({
        x: width / 2,
        y: height - 50,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 6 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 5,
        opacity: 1.0,
        gravity: 0.18,
        drag: 0.98,
      });
    }

    let animationId: number;
    let elapsed = 0;

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const update = () => {
      ctx.clearRect(0, 0, width, height);

      let alive = false;

      particles.forEach((p) => {
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        p.opacity -= 0.006; // fade slow

        if (p.opacity > 0 && p.y < height) {
          alive = true;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.opacity;
          
          // Draw rectangle shard
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.5);
          ctx.restore();
        }
      });

      elapsed++;
      if (alive && elapsed < 350) {
        animationId = requestAnimationFrame(update);
      } else {
        onComplete();
      }
    };

    update();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [active, onComplete]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full z-50 pointer-events-none"
    />
  );
}
