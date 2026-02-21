import { useEffect, useState } from 'react';

interface LoadingScreenProps {
  onComplete: () => void;
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [phase, setPhase] = useState<'boot' | 'scan' | 'decrypt' | 'done'>('boot');
  const [progress, setProgress] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [fadeOut, setFadeOut] = useState(false);

  const bootLines = [
    '> INITIALIZING SECUREDOC CORE...',
    '> LOADING JLYN CIPHER ENGINE...',
    '> CONNECTING TO BLOCKCHAIN LEDGER...',
    '> VERIFYING NODE INTEGRITY...',
    '> ENCRYPTION PROTOCOLS ACTIVE...',
    '> SYSTEM READY.',
  ];

  // Phase 1 — typewriter boot lines
  useEffect(() => {
    let lineIndex = 0;
    let charIndex = 0;
    let currentText = '';
    let timeout: ReturnType<typeof setTimeout>;

    const typeNext = () => {
      if (lineIndex >= bootLines.length) {
        setPhase('scan');
        return;
      }

      const currentLine = bootLines[lineIndex];

      if (charIndex < currentLine.length) {
        currentText += currentLine[charIndex];
        setDisplayText(currentText);
        charIndex++;
        timeout = setTimeout(typeNext, 18);
      } else {
        currentText += '\n';
        setDisplayText(currentText);
        lineIndex++;
        charIndex = 0;
        timeout = setTimeout(typeNext, 120);
      }
    };

    timeout = setTimeout(typeNext, 300);
    return () => clearTimeout(timeout);
  }, []);

  // Phase 2 — progress bar
  useEffect(() => {
    if (phase !== 'scan') return;

    let current = 0;
    const interval = setInterval(() => {
      current += Math.random() * 12 + 3;
      if (current >= 100) {
        current = 100;
        setProgress(100);
        clearInterval(interval);
        setTimeout(() => setPhase('decrypt'), 300);
      } else {
        setProgress(Math.floor(current));
      }
    }, 60);

    return () => clearInterval(interval);
  }, [phase]);

  // Phase 3 — fade out
  useEffect(() => {
    if (phase !== 'decrypt') return;
    const timeout = setTimeout(() => {
      setFadeOut(true);
      setTimeout(onComplete, 800);
    }, 600);
    return () => clearTimeout(timeout);
  }, [phase]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center transition-opacity duration-700 ${fadeOut ? 'opacity-0' : 'opacity-100'
        }`}
      style={{ background: '#0A0B1E' }}
    >
      {/* Animated grid background */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0,212,255,0.3) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,212,255,0.3) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          animation: 'gridMove 4s linear infinite',
        }}
      />

      {/* Radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(0,212,255,0.08) 0%, transparent 70%)',
        }}
      />

      {/* Logo */}
      <div className="relative mb-10 flex flex-col items-center">
        <div
          className="text-5xl font-black tracking-[0.3em] text-white mb-1"
          style={{ textShadow: '0 0 30px rgba(0,212,255,0.8), 0 0 60px rgba(0,212,255,0.4)' }}
        >
          SECURE<span style={{ color: '#00D4FF' }}>DOC</span>
        </div>
        <div className="text-[10px] tracking-[0.5em] text-[#00D4FF] uppercase opacity-70">
          Blockchain Document Authentication
        </div>
      </div>

      {/* Terminal box */}
      <div
        className="w-full max-w-lg mx-4 rounded-xl p-6 font-mono text-xs mb-8"
        style={{
          background: 'rgba(0,212,255,0.03)',
          border: '1px solid rgba(0,212,255,0.2)',
          boxShadow: '0 0 40px rgba(0,212,255,0.05)',
          minHeight: '160px',
        }}
      >
        <div className="flex items-center gap-2 mb-4 pb-3" style={{ borderBottom: '1px solid rgba(0,212,255,0.1)' }}>
          <div className="w-2.5 h-2.5 rounded-full bg-[#FF4D6D]" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#FFD700]" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#00FFB2]" />
          <span className="ml-2 text-[#8B9CB6] text-[10px] tracking-widest">SECUREDOC — BOOT SEQUENCE</span>
        </div>
        <pre
          className="text-[#00FFB2] leading-relaxed whitespace-pre-wrap break-words"
          style={{ textShadow: '0 0 8px rgba(0,255,178,0.5)' }}
        >
          {displayText}
          {phase === 'boot' && (
            <span
              className="inline-block w-2 h-3 ml-0.5 bg-[#00FFB2]"
              style={{ animation: 'blink 0.7s step-end infinite' }}
            />
          )}
        </pre>
      </div>

      {/* Progress bar */}
      {(phase === 'scan' || phase === 'decrypt') && (
        <div className="w-full max-w-lg mx-4 flex flex-col gap-2">
          <div className="flex justify-between text-[10px] font-mono text-[#8B9CB6]">
            <span className="tracking-widest">ENCRYPTING SECURE CHANNEL</span>
            <span className="text-[#00D4FF]">{progress}%</span>
          </div>
          <div
            className="w-full h-1.5 rounded-full overflow-hidden"
            style={{ background: 'rgba(0,212,255,0.1)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-100"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #00D4FF, #00FFB2)',
                boxShadow: '0 0 12px rgba(0,212,255,0.8)',
              }}
            />
          </div>
        </div>
      )}

      {/* CSS animations */}
      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        @keyframes gridMove {
          0% { transform: translateY(0); }
          100% { transform: translateY(40px); }
        }
      `}</style>
    </div>
  );
}
