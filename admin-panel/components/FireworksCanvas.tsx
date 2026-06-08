'use client';

import React, { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';

export default function FireworksCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    
    const isLightMode = resolvedTheme === 'light';
    const bgColor = isLightMode ? 'rgba(255, 248, 241, 0.25)' : 'rgba(10, 8, 19, 0.15)';
    
    // Global Arrays
    let particles: Particle[] = [];
    let rockets: Rocket[] = [];
    
    // Flower Pot Emitter Positions (Left, Center, Right)
    const fountains = [
      { x: width * 0.15, active: Math.random() > 0.5 },
      { x: width * 0.85, active: Math.random() > 0.5 }
    ];

    class Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      decay: number;
      color: string;
      size: number;
      isFountain: boolean;

      constructor(x: number, y: number, color: string, isFountain: boolean = false) {
        this.x = x;
        this.y = y;
        this.isFountain = isFountain;
        
        if (isFountain) {
          // Fountain sparks shoot up and slightly outward
          const angle = (Math.PI / 2) + (Math.random() * 0.6 - 0.3);
          const speed = Math.random() * 6 + 4;
          this.vx = Math.cos(angle) * speed;
          this.vy = -Math.sin(angle) * speed;
          this.decay = Math.random() * 0.02 + 0.015;
          this.size = Math.random() * 2 + 0.5;
        } else {
          // Sky shot radial burst
          const angle = Math.random() * Math.PI * 2;
          const speed = Math.random() * 5 + 2;
          this.vx = Math.cos(angle) * speed;
          this.vy = Math.sin(angle) * speed;
          this.decay = Math.random() * 0.015 + 0.008;
          this.size = Math.random() * 2.5 + 1;
        }
        
        this.alpha = 1;
        this.color = color;
      }

      draw() {
        if (!ctx) return;
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.shadowBlur = this.isFountain ? 4 : 8;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.restore();
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.05; // gravity
        this.vx *= 0.98; // friction
        this.vy *= 0.98;
        this.alpha -= this.decay;
      }
    }

    class Rocket {
      x: number;
      y: number;
      tx: number;
      ty: number;
      vx: number;
      vy: number;
      color: string;
      exploded: boolean;

      constructor() {
        this.x = Math.random() * (width * 0.6) + (width * 0.2);
        this.y = height + 10;
        this.tx = this.x + (Math.random() * 100 - 50);
        this.ty = Math.random() * (height * 0.4) + height * 0.1;
        
        const angle = Math.atan2(this.ty - this.y, this.tx - this.x);
        const speed = Math.random() * 6 + 9;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        
        const skyColors = ['#ff6200', '#d4af37', '#8b5cf6', '#06b6d4', '#f43f5e', '#10b981'];
        this.color = skyColors[Math.floor(Math.random() * skyColors.length)];
        this.exploded = false;
      }

      draw() {
        if (!ctx) return;
        ctx.save();
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        
        // Rocket tail
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x - this.vx * 2, this.y - this.vy * 2);
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.restore();
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.02; // slight gravity against thrust

        // Leave tiny trail
        if (Math.random() > 0.5) {
           particles.push(new Particle(this.x, this.y, '#ffffff', true));
           // Hack: using fountain physics for trail sparks looks nice (falling down)
        }

        if (this.vy >= 0 || this.y <= this.ty) {
          this.exploded = true;
          spawnBurst(this.x, this.y, this.color);
        }
      }
    }

    const spawnBurst = (x: number, y: number, color: string) => {
      // Create radial burst
      const count = Math.floor(Math.random() * 50) + 40;
      for (let i = 0; i < count; i++) {
        // Mix base color with white/gold for realism
        const pColor = Math.random() > 0.8 ? '#ffffff' : (Math.random() > 0.8 ? '#d4af37' : color);
        particles.push(new Particle(x, y, pColor, false));
      }
    };

    const spawnFountainSparks = () => {
      const fountainColors = ['#d4af37', '#ff8c00', '#ffffff', '#ffcc00'];
      fountains.forEach(f => {
        if (f.active) {
          // Emit 2-3 sparks per frame
          for (let i = 0; i < 3; i++) {
            const color = fountainColors[Math.floor(Math.random() * fountainColors.length)];
            particles.push(new Particle(f.x, height, color, true));
          }
        }
      });
      
      // Randomly toggle fountains on/off every few seconds
      if (Math.random() < 0.005) {
        fountains.forEach(f => f.active = Math.random() > 0.4);
      }
    };

    // Animation loop
    const animate = () => {
      if (!ctx || !canvas) return;

      // Trail effect depends on theme
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, width, height);

      // Flower Pots Emission
      spawnFountainSparks();

      // Random rocket creation (limit to 2 at a time for lightweight performance)
      if (Math.random() < 0.01 && rockets.length < 2) {
        rockets.push(new Rocket());
      }

      rockets = rockets.filter((r) => {
        r.update();
        if (!r.exploded) r.draw();
        return !r.exploded;
      });

      particles = particles.filter((p) => {
        p.update();
        p.draw();
        return p.alpha > 0;
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      fountains[0].x = width * 0.15;
      fountains[1].x = width * 0.85;
    };

    window.addEventListener('resize', handleResize);
    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [resolvedTheme]); // Re-initialize physics and background color if theme changes

  if (pathname.includes('/invoice')) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none transition-opacity duration-1000 opacity-30 dark:opacity-100"
      style={{ zIndex: 0 }}
    />
  );
}
