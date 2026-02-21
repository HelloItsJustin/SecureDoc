import { Shield, ArrowRight } from 'lucide-react';

interface LandingProps {
  onNavigate: (page: string) => void;
}

export function Landing({ onNavigate }: LandingProps) {
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* 6. Aurora Glow Effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-[#00D4FF] opacity-10 blur-[120px] pointer-events-none z-0" />
      <div className="absolute top-20 left-[30%] w-[400px] h-[300px] bg-[#7B2FBE] opacity-8 blur-[100px] pointer-events-none z-0" />

      {/* 5. Navbar */}
      <nav className="relative z-20 px-8 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Shield className="w-8 h-8 text-[#00D4FF]" />
          <span className="text-2xl font-bold">SecureDoc</span>
        </div>

        <div className="flex items-center gap-8">
          <button
            onClick={() => onNavigate('issue')}
            className="text-[#8B9CB6] hover:text-white transition-colors text-sm font-medium"
          >
            Issue
          </button>
          <button
            onClick={() => onNavigate('verify')}
            className="text-[#8B9CB6] hover:text-white transition-colors text-sm font-medium"
          >
            Verify
          </button>
          <button
            onClick={() => onNavigate('explorer')}
            className="text-[#8B9CB6] hover:text-white transition-colors text-sm font-medium"
          >
            Explorer
          </button>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center px-8 relative z-10 py-20">
        <div className="max-w-4xl mx-auto text-center">

          {/* 1. Glowing Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#00D4FF]/30 bg-[#00D4FF]/5 shadow-[0_0_20px_rgba(0,212,255,0.15)] mb-8">
            <div className="w-2 h-2 rounded-full bg-[#00FFB2] animate-pulse shadow-[0_0_8px_#00FFB2]" />
            <span className="text-[#00D4FF] text-[10px] font-bold tracking-[0.2em] uppercase">
              ⬡ BLOCKCHAIN SECURED · JLYN* CIPHER
            </span>
          </div>

          {/* 2. Animated Gradient Headline */}
          <h1 className="text-6xl md:text-7xl font-bold mb-6 leading-tight tracking-tight">
            Document Authentication
            <br />
            <span className="bg-gradient-to-r from-[#00D4FF] via-[#7B2FBE] to-[#00D4FF] bg-clip-text text-transparent animate-gradient">
              Reimagined
            </span>
          </h1>

          <p className="text-xl text-[#8B9CB6] mb-12 max-w-2xl mx-auto">
            Powered by Jlyn* Cipher and Blockchain Verification
          </p>

          {/* 3. Upgrade Buttons */}
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <button
              onClick={() => onNavigate('issue')}
              className="px-10 py-4 bg-[#00D4FF] text-[#0A0B1E] font-bold rounded-full transition-all duration-300 transform hover:scale-105 shadow-[0_0_30px_rgba(0,212,255,0.4)] hover:shadow-[0_0_50px_rgba(0,212,255,0.7)]"
            >
              Issue Document
            </button>
            <button
              onClick={() => onNavigate('verify')}
              className="px-10 py-4 border-2 border-[#00D4FF] text-[#00D4FF] font-bold rounded-full transition-all duration-300 transform hover:scale-105 hover:bg-[#00D4FF] hover:text-[#0A0B1E]"
            >
              Verify Document
            </button>
          </div>

          <button
            onClick={() => onNavigate('explorer')}
            className="mt-8 text-[#8B9CB6] hover:text-[#00D4FF] transition-all duration-300 text-sm font-medium flex items-center gap-2 mx-auto group"
          >
            View Blockchain Explorer
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            <div className="h-px w-0 group-hover:w-full bg-[#00D4FF] transition-all duration-300 absolute -bottom-1" />
          </button>

          {/* 4. Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-20 max-w-3xl mx-auto px-4">
            {[
              { icon: '🔐', title: 'Military Grade', desc: 'Jlyn* Encryption' },
              { icon: '⛓️', title: 'Immutable Ledger', desc: 'Blockchain Verified' },
              { icon: '⚡', title: 'Sub-second QR', desc: 'Instant Verify' },
            ].map((card, i) => (
              <div
                key={i}
                className="group p-5 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 transition-all duration-500 hover:border-[#00D4FF]/40 flex flex-col items-center text-center"
              >
                <span className="text-2xl mb-3">{card.icon}</span>
                <p className="text-[#00D4FF] font-bold text-sm tracking-wide uppercase mb-1">
                  {card.title}
                </p>
                <p className="text-[#8B9CB6] text-xs">
                  {card.desc}
                </p>
              </div>
            ))}
          </div>

        </div>
      </main>

      <style>{`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-gradient {
          background-size: 200% auto;
          animation: gradientShift 4s ease infinite;
        }
      `}</style>
    </div>
  );
}
