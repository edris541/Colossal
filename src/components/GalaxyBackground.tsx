import { useEffect, useRef } from 'react';

export default function GalaxyBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Star Interface
    interface Star {
      x: number;
      y: number;
      size: number;
      color: string;
      twinkleSpeed: number;
      phase: number;
      driftSpeedX: number;
      driftSpeedY: number;
    }

    // Dust Interface
    interface Stardust {
      x: number;
      y: number;
      size: number;
      driftSpeedY: number;
      floatSpeedX: number;
      phase: number;
      opacity: number;
    }

    // Shooting Star Interface
    interface ShootingStar {
      x: number;
      y: number;
      vx: number;
      vy: number;
      length: number;
      opacity: number;
      life: number;
      maxLife: number;
    }

    // Colors
    const starColors = ['#FFFFFF', '#C0C0C0', '#E0B0FF'];

    // Layer 1 - Stars
    const stars: Star[] = Array.from({ length: 200 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2.5 + 1.5, // larger stars 1.5px to 4px
      color: starColors[Math.floor(Math.random() * starColors.length)],
      twinkleSpeed: Math.random() * 0.02 + 0.01,
      phase: Math.random() * Math.PI,
      driftSpeedX: (Math.random() - 0.5) * 0.05,
      driftSpeedY: (Math.random() - 0.5) * 0.05,
    }));

    // Layer 3 - Silver & Violet Stardust falling in groups (3x count: 150)
    const numGroups = 5;
    const groupWidths = Array.from({ length: numGroups }, () => Math.random() * width);
    const groupSpeeds = Array.from({ length: numGroups }, () => Math.random() * 1.6 + 1.2); // Faster fall speeds
    
    const dustArray: Stardust[] = Array.from({ length: 150 }, (_, i) => {
      const groupId = i % numGroups;
      // Cluster the dust particles horizontally to fall in groups
      const offsetX = (Math.random() - 0.5) * 160; 
      const xCoord = (groupWidths[groupId] + offsetX + width) % width;
      return {
        x: xCoord,
        y: Math.random() * height,
        size: Math.random() * 2.5 + 1.5, // 1.5px to 4px for higher visibility
        driftSpeedY: groupSpeeds[groupId] * (Math.random() * 0.3 + 0.85),
        floatSpeedX: (Math.random() - 0.5) * 1.2 + (Math.sin(groupId) * 0.5), // Horizontal movement & drift
        phase: Math.random() * Math.PI,
        opacity: Math.random() * 0.3 + 0.7, // 0.7 to 1.0 (highly visible opacity)
      };
    });

    // Layer 5 - Shooting Stars
    let shootingStars: ShootingStar[] = [];
    const triggerShootingStar = () => {
      if (shootingStars.length >= 6) return;
      const startX = Math.random() * width * 0.8;
      const startY = Math.random() * height * 0.4;
      const angle = Math.PI / 6 + (Math.random() - 0.5) * 0.1; // Diagonal
      const velocity = Math.random() * 10 + 8; // Faster shooting speed
      const maxLife = Math.random() * 40 + 20;

      shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        length: Math.random() * 95 + 50,
        opacity: 1.0, 
        life: 0,
        maxLife,
      });
    };

    // Auto-trigger shooting star every 3 to 5 seconds randomly
    let shootingStarTimeoutId: NodeJS.Timeout;
    const queueNextShootingStar = () => {
      triggerShootingStar();
      const delay = Math.random() * 2000 + 3000; // 3000ms to 5000ms
      shootingStarTimeoutId = setTimeout(queueNextShootingStar, delay);
    };
    // Initial delay for shooting stars
    shootingStarTimeoutId = setTimeout(queueNextShootingStar, Math.random() * 2000 + 3000);

    // Swirl rotation angle
    let milkyWayAngle = 0;
    // Nebula pulse phase
    let nebulaPhase = 0;

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Render loop
    const render = () => {
      // 1. Dark background clear
      ctx.fillStyle = '#050008';
      ctx.fillRect(0, 0, width, height);

      // 2. Layer 4 - Nebula Glow (Violet top-right, Silver bottom-left)
      // Slow pulse animation exactly 8s (at 60 FPS: 0.013 radians per frame)
      nebulaPhase += 0.013;
      const pulse = Math.sin(nebulaPhase) * 0.1 + 0.9; 

      // Top-right violet nebula (doubled opacity stop to 0.35)
      const radialGlowViolet = ctx.createRadialGradient(
        width * 0.8,
        height * 0.2,
        0,
        width * 0.8,
        height * 0.2,
        Math.max(width, height) * 0.5 * pulse
      );
      radialGlowViolet.addColorStop(0, 'rgba(139, 0, 255, 0.35)');
      radialGlowViolet.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = radialGlowViolet;
      ctx.fillRect(0, 0, width, height);

      // Bottom-left silver nebula (doubled opacity stop to 0.28)
      const radialGlowSilver = ctx.createRadialGradient(
        width * 0.2,
        height * 0.8,
        0,
        width * 0.2,
        height * 0.8,
        Math.max(width, height) * 0.4 * pulse
      );
      radialGlowSilver.addColorStop(0, 'rgba(192, 192, 192, 0.28)');
      radialGlowSilver.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = radialGlowSilver;
      ctx.fillRect(0, 0, width, height);

      // 3. Layer 2 - Milky Way Swirl (Centered radial spiral rotation)
      ctx.save();
      ctx.translate(width / 2, height / 2);
      milkyWayAngle += 0.0007; // Very slow rotation: ~120s full
      ctx.rotate(milkyWayAngle);

      // Draw subtle stardust structure/galaxy arm approximation (double opacity: 0.32)
      ctx.globalAlpha = 0.32;
      const swirlGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, Math.min(width, height) * 0.6);
      swirlGrad.addColorStop(0, 'rgba(139, 0, 255, 1)');
      swirlGrad.addColorStop(0.3, 'rgba(192, 192, 192, 0.8)');
      swirlGrad.addColorStop(0.6, 'rgba(139, 0, 255, 0.4)');
      swirlGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = swirlGrad;
      
      // Draw 3 spiral arms helper (bolder strokes)
      for (let j = 0; j < 3; j++) {
        ctx.beginPath();
        ctx.rotate((2 * Math.PI) / 3);
        ctx.moveTo(0, 0);
        for (let i = 0; i < 200; i++) {
          const theta = i * 0.02;
          const r = theta * Math.min(width, height) * 0.08;
          const x = r * Math.cos(theta);
          const y = r * Math.sin(theta);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = '#E0B0FF';
        ctx.lineWidth = 4.0; // thicker, more visible lines
        ctx.stroke();
      }
      ctx.restore();
      ctx.globalAlpha = 1.0;

      // 4. Layer 1 - Draw Star Field
      stars.forEach((star) => {
        star.phase += star.twinkleSpeed;
        const currentOpacity = Math.min(1.0, (Math.abs(Math.sin(star.phase)) * 0.6 + 0.4) * 2.0); // 2x opacity multiplier
        
        // Drift
        star.x += star.driftSpeedX;
        star.y += star.driftSpeedY;

        // Wrap stars around screen edges
        if (star.x < 0) star.x = width;
        if (star.x > width) star.x = 0;
        if (star.y < 0) star.y = height;
        if (star.y > height) star.y = 0;

        ctx.fillStyle = star.color;
        ctx.globalAlpha = currentOpacity;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1.0;

      // 5. Layer 3 - Draw Stardust particles
      dustArray.forEach((dust) => {
        dust.phase += 0.01;
        const pulseOpacity = Math.min(1.0, dust.opacity * (Math.sin(dust.phase) * 0.15 + 0.85) * 1.5);
        
        dust.y += dust.driftSpeedY;
        dust.x += dust.floatSpeedX;

        if (dust.y > height) {
          dust.y = 0;
          dust.x = Math.random() * width;
        }
        if (dust.x < 0) dust.x = width;
        if (dust.x > width) dust.x = 0;

        ctx.fillStyle = '#E0B0FF'; // Beautiful violet-tinged particle color
        ctx.globalAlpha = pulseOpacity;
        ctx.beginPath();
        ctx.arc(dust.x, dust.y, dust.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1.0;

      // 6. Layer 5 - Draw Shooting Stars (bolder tail & lines)
      shootingStars.forEach((star, index) => {
        star.life++;
        // Speed up
        star.x += star.vx;
        star.y += star.vy;

        // Draw tail gradient
        const gradient = ctx.createLinearGradient(
          star.x,
          star.y,
          star.x - star.vx * 1.5,
          star.y - star.vy * 1.5
        );
        gradient.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1.0, star.opacity * 2.0)})`); // 2x visibility
        gradient.addColorStop(0.4, 'rgba(224, 176, 255, 0.9)');
        gradient.addColorStop(1, 'rgba(139, 0, 255, 0)');

        ctx.strokeStyle = gradient;
        ctx.lineWidth = 4; // thicker, bold diagonal movement
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(star.x, star.y);
        ctx.lineTo(star.x - star.vx * 1.5, star.y - star.vy * 1.5);
        ctx.stroke();

        // Fade tail quickly
        if (star.life > star.maxLife * 0.6) {
          star.opacity -= 0.08; // fade out faster
        }

        // Remove dead shooting stars
        if (star.life >= star.maxLife || star.opacity <= 0) {
          shootingStars.splice(index, 1);
        }
      });

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
      clearTimeout(shootingStarTimeoutId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0, position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh' }}
    />
  );
}
