import { useEffect, useRef, useState, useCallback } from 'react';
import { encrypt } from '../utils/jlynCipher';

interface ScanlinePreviewProps {
  originalText: string;
  issuerId: string;
  onComplete?: () => void;
}

interface LineState {
  original: string;
  encrypted: string;
  display: string;
  state: 'original' | 'scrambling' | 'encrypted';
}

const PRINTABLE_CHARS = '!"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~';

const randomChar = () => PRINTABLE_CHARS[Math.floor(Math.random() * PRINTABLE_CHARS.length)];

export function ScanlinePreview({ originalText, issuerId, onComplete }: ScanlinePreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scanlineRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const animationStarted = useRef(false);

  const [scanlineY, setScanlineY] = useState(0);
  const [scanlineVisible, setScanlineVisible] = useState(false);
  const [glowY, setGlowY] = useState(0);
  const [badge, setBadge] = useState<'encrypting' | 'encrypted'>('encrypting');
  const [lines, setLines] = useState<LineState[]>([]);
  const [animationDone, setAnimationDone] = useState(false);
  const [showReplay, setShowReplay] = useState(false);

  // Build lines from original text
  const buildLines = useCallback(() => {
    const rawLines = originalText.split('\n').slice(0, 80);
    return rawLines.map(line => {
      const encryptedLine = line.split('').map(char => {
        if (char === ' ') return ' ';
        return encrypt(char, issuerId);
      }).join('');
      return {
        original: line,
        encrypted: encryptedLine,
        display: line,
        state: 'original' as const
      };
    });
  }, [originalText, issuerId]);

  useEffect(() => {
    const built = buildLines();
    setLines(built);
    setAnimationDone(false);
    setShowReplay(false);
    setScanlineVisible(false);
    animationStarted.current = false;
    setBadge('encrypting');
  }, [originalText, issuerId, buildLines]);

  const scrambleLine = useCallback((lineIndex: number, encryptedLine: string) => {
    const totalDuration = 200;
    const intervalMs = 40;
    const steps = Math.floor(totalDuration / intervalMs);
    let step = 0;

    const interval = setInterval(() => {
      step++;
      if (step >= steps) {
        clearInterval(interval);
        setLines(prev => prev.map((l, i) =>
          i === lineIndex
            ? { ...l, display: encryptedLine, state: 'encrypted' }
            : l
        ));
      } else {
        setLines(prev => prev.map((l, i) => {
          if (i !== lineIndex) return l;
          const scrambled = encryptedLine.split('').map(char => {
            if (char === ' ') return ' ';
            return randomChar();
          }).join('');
          return { ...l, display: scrambled, state: 'scrambling' };
        }));
      }
    }, intervalMs);
  }, []);

  const startAnimation = useCallback(() => {
    if (animationStarted.current) return;
    animationStarted.current = true;

    const container = containerRef.current;
    if (!container) return;

    const containerHeight = container.clientHeight;
    const totalDuration = 2500;
    const startTime = performance.now();
    const triggeredLines = new Set<number>();

    setScanlineVisible(true);
    setScanlineY(0);
    setGlowY(0);

    const frame = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / totalDuration, 1);
      const currentY = progress * containerHeight;

      setScanlineY(currentY);
      setGlowY(currentY - 30);

      // Check each line ref to see if scanline has passed it
      lineRefs.current.forEach((lineEl, index) => {
        if (!lineEl || triggeredLines.has(index)) return;
        const lineTop = lineEl.offsetTop;
        if (currentY >= lineTop) {
          triggeredLines.add(index);
          setLines(prev => prev.map((l, i) =>
            i === index ? { ...l, state: 'scrambling' } : l
          ));
          scrambleLine(index, lines[index]?.encrypted || '');
        }
      });

      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        // Scanline exits — fade out
        setTimeout(() => {
          setScanlineVisible(false);
          setAnimationDone(true);
          setShowReplay(true);
          setBadge('encrypted');
          onComplete?.();
        }, 300);
      }
    };

    requestAnimationFrame(frame);
  }, [lines, scrambleLine, onComplete]);

  // Start animation after lines are rendered
  useEffect(() => {
    if (lines.length === 0 || animationStarted.current) return;
    const timer = setTimeout(() => {
      startAnimation();
    }, 400);
    return () => clearTimeout(timer);
  }, [lines, startAnimation]);

  const handleReplay = () => {
    const rebuilt = buildLines();
    setLines(rebuilt);
    setAnimationDone(false);
    setShowReplay(false);
    setScanlineVisible(false);
    animationStarted.current = false;
    setBadge('encrypting');
    setTimeout(() => startAnimation(), 100);
  };

  return (
    <div className="relative w-full max-w-[420px] aspect-[1/1.414] select-none">

      {/* Badge */}
      <div className={`absolute top-3 left-1/2 -translate-x-1/2 z-30 px-3 py-1 border rounded-full transition-all duration-500 ${badge === 'encrypted'
          ? 'bg-[#00D4FF]/10 border-[#00D4FF]'
          : 'bg-[#FFD580]/10 border-[#FFD580]'
        }`}>
        <p className={`text-[9px] font-bold tracking-[2px] whitespace-nowrap uppercase ${badge === 'encrypted' ? 'text-[#00D4FF]' : 'text-[#FFD580]'
          }`}>
          {badge === 'encrypted'
            ? 'JLYN* CIPHER — LIVE ENCRYPTED VIEW'
            : 'ORIGINAL DOCUMENT — ENCRYPTING...'}
        </p>
      </div>

      {/* Replay button */}
      {showReplay && (
        <button
          onClick={handleReplay}
          className="absolute top-3 right-3 z-30 text-[9px] text-[#8B9CB6] hover:text-[#00D4FF] transition-colors"
        >
          ↺ Replay
        </button>
      )}

      {/* Document container */}
      <div
        ref={containerRef}
        className="relative w-full h-full bg-[#020818] border border-white/5 shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden"
        style={{ padding: '40px 24px 24px 24px' }}
      >
        {/* Scanline */}
        {scanlineVisible && (
          <div
            className="absolute left-0 right-0 z-20 pointer-events-none"
            style={{
              top: `${scanlineY}px`,
              height: '2px',
              background: 'linear-gradient(to right, transparent, #00D4FF, transparent)',
              boxShadow: '0 0 12px 4px rgba(0,212,255,0.8)',
              transition: 'opacity 300ms'
            }}
          />
        )}

        {/* Glow region behind scanline */}
        {scanlineVisible && (
          <div
            className="absolute left-0 right-0 z-10 pointer-events-none"
            style={{
              top: `${glowY}px`,
              height: '60px',
              background: 'linear-gradient(to bottom, transparent, rgba(0,212,255,0.06), transparent)',
            }}
          />
        )}

        {/* Lines */}
        <div className="relative z-0">
          {lines.map((line, index) => (
            <div
              key={index}
              ref={el => { lineRefs.current[index] = el; }}
              className="min-h-[14px] leading-[14px] whitespace-pre font-mono text-[11px] overflow-hidden"
            >
              {line.state === 'original' && (
                <span className="text-[#E2E8F0] opacity-80">{line.display || '\u00A0'}</span>
              )}

              {line.state === 'scrambling' && (
                <span className="text-[#00D4FF]">{line.display || '\u00A0'}</span>
              )}

              {line.state === 'encrypted' && (
                <>
                  {line.display.split('').map((char, ci) => (
                    <span
                      key={ci}
                      className="text-[#00D4FF]"
                      style={char !== ' ' ? {
                        animation: `charBlink ${0.4 + Math.random() * 1.4}s ease-in-out ${Math.random() * 2}s infinite`,
                        display: 'inline-block'
                      } : undefined}
                    >
                      {char}
                    </span>
                  ))}
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
