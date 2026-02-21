import { useMemo } from 'react';

export function StarField() {
  const stars = useMemo(() => {
    return Array.from({ length: 60 }, (_, i) => ({
      id: i,
      top: Math.random() * 100,
      left: Math.random() * 100,
      duration: 1 + Math.random() * 3,
    }));
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {stars.map((star) => (
        <div
          key={star.id}
          className="absolute w-0.5 h-0.5 bg-white"
          style={{
            top: `${star.top}%`,
            left: `${star.left}%`,
            animation: `starBlink ${star.duration}s infinite alternate`,
          }}
        />
      ))}
    </div>
  );
}
