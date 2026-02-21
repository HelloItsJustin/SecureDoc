import { useState, useRef, ReactNode } from 'react';

interface HolographicPaperProps {
  children: ReactNode;
  active?: boolean;
}

export function HolographicPaper({ children, active = true }: HolographicPaperProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [glint, setGlint] = useState({ x: 50, y: 50 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!active || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = (y - centerY) / 20;
    const rotateY = (centerX - x) / 20;

    setRotate({ x: rotateX, y: rotateY });
    setGlint({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100
    });
    setOpacity(0.6);
  };

  const handleMouseLeave = () => {
    setRotate({ x: 0, y: 0 });
    setOpacity(0);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative transition-transform duration-200 ease-out preserve-3d"
      style={{
        transform: `perspective(1000px) rotateX(${rotate.x}deg) rotateY(${rotate.y}deg)`,
      }}
    >
      {children}

      {/* Holographic Overlay */}
      <div
        className="absolute inset-0 pointer-events-none z-20 mix-blend-color-dodge transition-opacity duration-500"
        style={{
          opacity: opacity,
          background: `
            radial-gradient(
              circle at ${glint.x}% ${glint.y}%, 
              rgba(255, 255, 255, 0.4) 0%, 
              rgba(0, 212, 255, 0.2) 20%, 
              transparent 60%
            ),
            linear-gradient(
              ${glint.x + glint.y}deg,
              transparent 0%,
              rgba(255, 255, 255, 0.1) 45%,
              rgba(255, 255, 255, 0.5) 50%,
              rgba(255, 255, 255, 0.1) 55%,
              transparent 100%
            )
          `,
          backgroundSize: '200% 200%',
        }}
      />

      {/* Secondary rainbow sheen */}
      <div
        className="absolute inset-0 pointer-events-none z-20 mix-blend-overlay transition-opacity duration-700"
        style={{
          opacity: opacity * 0.4,
          background: `linear-gradient(${glint.x * 2}deg, #ff0000 0%, #ffff00 25%, #00ff00 50%, #00ffff 75%, #0000ff 100%)`,
          backgroundSize: '400% 400%',
          backgroundPosition: `${glint.x}% ${glint.y}%`,
        }}
      />
    </div>
  );
}
