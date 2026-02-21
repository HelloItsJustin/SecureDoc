interface EncryptedOverlayProps {
  encryptedText: string;
  isTampered: boolean;
}

export function EncryptedOverlay({ encryptedText, isTampered }: EncryptedOverlayProps) {
  const lines = encryptedText.split('\n').filter(l => l.trim().length > 0);
  const charCount = encryptedText.replace(/\s/g, '').length;
  const color = isTampered ? '#FF4D6D' : '#00D4FF';
  const statusColor = isTampered ? '#FF4D6D' : '#00FFB2';
  const glowColor = isTampered
    ? 'rgba(255,77,109,0.15)'
    : 'rgba(0,212,255,0.08)';

  return (
    <div
      className="absolute inset-0 flex"
      style={{
        background: `radial-gradient(ellipse at center, ${glowColor} 0%, transparent 70%), #020818`
      }}
    >
      {/* LEFT 60% — Cipher text */}
      <div
        className="relative overflow-hidden"
        style={{
          width: '60%',
          height: '100%',
          backgroundImage: `
            linear-gradient(${isTampered ? 'rgba(255,77,109,0.03)' : 'rgba(0,212,255,0.03)'} 1px, transparent 1px),
            linear-gradient(90deg, ${isTampered ? 'rgba(255,77,109,0.03)' : 'rgba(0,212,255,0.03)'} 1px, transparent 1px)
          `,
          backgroundSize: '20px 20px',
          borderRight: `1px solid ${isTampered ? 'rgba(255,77,109,0.15)' : 'rgba(0,212,255,0.15)'}`
        }}
      >
        {/* Corner brackets */}
        {[['top-2 left-2', 'border-t border-l'], ['top-2 right-2', 'border-t border-r'], ['bottom-2 left-2', 'border-b border-l'], ['bottom-2 right-2', 'border-b border-r']].map(([pos, borders], i) => (
          <div
            key={i}
            className={`absolute ${pos} w-4 h-4 ${borders}`}
            style={{ borderColor: color, opacity: 0.6 }}
          />
        ))}

        {/* Scrolling cipher lines */}
        <div className="p-4 pt-6 h-full overflow-hidden font-mono text-[11px] leading-[16px] break-all">
          {lines.length > 0 ? lines.map((line, li) => (
            <div key={li} className="whitespace-pre-wrap mb-[2px]">
              {line.split('').map((char, ci) => (
                <span
                  key={ci}
                  style={{
                    color,
                    display: 'inline-block',
                    animation: char !== ' '
                      ? `charBlink ${0.4 + Math.random() * 1.4}s ease-in-out ${Math.random() * 2}s infinite`
                      : undefined
                  }}
                >
                  {char}
                </span>
              ))}
            </div>
          )) : (
            <div style={{ color }} className="opacity-50 text-xs">
              No cipher data available
            </div>
          )}
        </div>

        {/* Slow continuous scanline loop */}
        {!isTampered && (
          <div
            className="absolute left-0 right-0 pointer-events-none"
            style={{
              height: '60px',
              background: 'linear-gradient(to bottom, transparent, rgba(0,212,255,0.04), transparent)',
              animation: 'scanLoop 8s linear infinite',
              top: 0
            }}
          />
        )}
      </div>

      {/* RIGHT 40% — Info card */}
      <div className="flex flex-col justify-center px-5 py-6" style={{ width: '40%' }}>
        <div
          className="rounded-xl p-4 flex flex-col gap-3"
          style={{
            background: 'rgba(255,255,255,0.03)',
            border: `1px solid ${isTampered ? 'rgba(255,77,109,0.25)' : 'rgba(0,212,255,0.2)'}`,
            boxShadow: `0 0 20px ${isTampered ? 'rgba(255,77,109,0.1)' : 'rgba(0,212,255,0.1)'}`
          }}
        >
          {/* Card header */}
          <div className="flex items-center gap-2 pb-3" style={{ borderBottom: `1px solid ${isTampered ? 'rgba(255,77,109,0.15)' : 'rgba(0,212,255,0.15)'}` }}>
            <span className="text-sm">🔐</span>
            <span
              className="text-[10px] font-bold tracking-[2px] uppercase"
              style={{ color }}
            >
              JLYN* CIPHER ACTIVE
            </span>
          </div>

          {/* Info rows */}
          {[
            { label: 'Algorithm', value: 'Jlyn* v2.0' },
            { label: 'Hash', value: 'SHA-256' },
            { label: 'Cipher Type', value: 'Substitution' },
            { label: 'Key Strength', value: '256-bit' },
            { label: 'Characters', value: charCount.toLocaleString() },
            { label: 'Lines', value: lines.length.toString() },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between items-center">
              <span className="text-[#8B9CB6] text-[10px] uppercase tracking-wider">{label}</span>
              <span className="font-mono text-[10px] text-white">{value}</span>
            </div>
          ))}

          {/* Status row */}
          <div
            className="flex justify-between items-center pt-3 mt-1"
            style={{ borderTop: `1px solid ${isTampered ? 'rgba(255,77,109,0.15)' : 'rgba(0,212,255,0.15)'}` }}
          >
            <span className="text-[#8B9CB6] text-[10px] uppercase tracking-wider">Status</span>
            <div className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor: statusColor,
                  boxShadow: `0 0 6px ${statusColor}`,
                  animation: 'pulse 1.5s ease-in-out infinite'
                }}
              />
              <span
                className="font-mono text-[10px] font-bold"
                style={{ color: statusColor }}
              >
                {isTampered ? 'COMPROMISED' : 'ENCRYPTED'}
              </span>
            </div>
          </div>

          {/* Tamper warning */}
          {isTampered && (
            <div
              className="mt-2 p-2 rounded-lg text-center"
              style={{ background: 'rgba(255,77,109,0.1)', border: '1px solid rgba(255,77,109,0.3)' }}
            >
              <p className="text-[#FF4D6D] text-[9px] font-bold tracking-widest uppercase">
                ⚠ INTEGRITY BREACH DETECTED
              </p>
            </div>
          )}
        </div>

        {/* Blockchain confirmed badge */}
        {!isTampered && (
          <div
            className="mt-3 p-2 rounded-lg text-center"
            style={{
              background: 'rgba(0,255,178,0.05)',
              border: '1px solid rgba(0,255,178,0.2)'
            }}
          >
            <p className="text-[#00FFB2] text-[9px] font-bold tracking-widest uppercase">
              ✓ BLOCKCHAIN RECORD CONFIRMED
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
