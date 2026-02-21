import { useEffect, useState } from 'react';
import { ShieldCheck, User, Fingerprint, Scan } from 'lucide-react';

interface BiometricScannerProps {
  onComplete: () => void;
}

export function BiometricScanner({ onComplete }: BiometricScannerProps) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('INITIALIZING BIO-SCAN...');

  useEffect(() => {
    const duration = 3000;
    const startTime = Date.now();

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const currentProgress = Math.min((elapsed / duration) * 100, 100);
      setProgress(currentProgress);

      if (currentProgress < 30) setStatus('DETECTING RETINAL PATTERN...');
      else if (currentProgress < 60) setStatus('MAPPING FACIAL GEOMETRY...');
      else if (currentProgress < 90) setStatus('VERIFYING NEURAL SIGNATURE...');
      else setStatus('IDENTITY CONFIRMED');

      if (currentProgress === 100) {
        clearInterval(interval);
        setTimeout(onComplete, 800);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="absolute inset-0 z-[100] bg-[#0A0B1E]/95 backdrop-blur-xl flex flex-col items-center justify-center p-8 overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-10 pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(#00D4FF 1px, transparent 1px)', backgroundSize: '30px 30px' }} />

      {/* Scanner Frame */}
      <div className="relative w-64 h-64 mb-8">
        {/* Corners */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-[#00D4FF]" />
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[#00D4FF]" />
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-[#00D4FF]" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-[#00D4FF]" />

        {/* Scanning Line */}
        <div
          className="absolute left-0 right-0 h-1 bg-[#00D4FF] shadow-[0_0_15px_#00D4FF] z-10 transition-all duration-100"
          style={{ top: `${(Math.sin(Date.now() / 200) * 50 + 50)}%` }}
        />

        {/* Icons / Visuals */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative">
            <User className="w-32 h-32 text-[#00D4FF]/20" />
            <Scan className="absolute inset-0 w-32 h-32 text-[#00D4FF] animate-pulse" />

            {/* Geometric points */}
            <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-[#00D4FF] rounded-full animate-ping" />
            <div className="absolute top-1/4 right-1/4 w-1 h-1 bg-[#00D4FF] rounded-full animate-ping [animation-delay:0.2s]" />
            <div className="absolute bottom-1/3 left-1/2 w-1 h-1 bg-[#00D4FF] rounded-full animate-ping [animation-delay:0.5s]" />
          </div>
        </div>
      </div>

      {/* Status & Progress */}
      <div className="w-full max-w-xs space-y-4 text-center">
        <div className="flex items-center justify-between text-[10px] tracking-[2px] font-bold text-[#00D4FF] uppercase">
          <span>{status}</span>
          <span>{Math.round(progress)}%</span>
        </div>

        <div className="h-1 bg-white/5 rounded-full overflow-hidden border border-white/10">
          <div
            className="h-full bg-[#00D4FF] transition-all duration-100 ease-out shadow-[0_0_10px_#00D4FF]"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex justify-center gap-4 pt-4 grayscale opacity-40">
          <Fingerprint className="w-5 h-5" />
          <ShieldCheck className="w-5 h-5 text-[#00D4FF]" style={{ opacity: progress > 80 ? 1 : 0.4 }} />
        </div>
      </div>

      <style>{`
        @keyframes scanLine {
          from { top: 0%; }
          to { top: 100%; }
        }
      `}</style>
    </div>
  );
}
