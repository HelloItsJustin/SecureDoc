import { useState, useEffect } from 'react';
import { ArrowLeft, Database } from 'lucide-react';

interface BlockchainExplorerProps {
  onNavigate: (page: string) => void;
}

interface Block {
  index: number;
  issuerName: string;
  issuerId: string;
  publicKey: string;
  timestamp: number;
  prevHash: string;
  blockHash: string;
}

export function BlockchainExplorer({ onNavigate }: BlockchainExplorerProps) {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLedger();
  }, []);

  const fetchLedger = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/ledger');
      const data = await response.json();
      setBlocks(data.ledger);
    } catch (error) {
      console.error('Error fetching ledger:', error);
    } finally {
      setLoading(false);
    }
  };

  const truncate = (str: string, length: number) => {
    if (str.length <= length) return str;
    return `${str.substring(0, length)}...`;
  };

  return (
    <div className="min-h-screen p-8">
      <button
        onClick={() => onNavigate('home')}
        className="flex items-center gap-2 text-[#8B9CB6] hover:text-[#00D4FF] transition-colors mb-8 relative z-10"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Home
      </button>

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="flex items-center gap-4 mb-8">
          <Database className="w-10 h-10 text-[#00D4FF]" />
          <div>
            <h1 className="text-4xl font-bold">Blockchain Explorer</h1>
            <p className="text-[#8B9CB6]">Issuer Registry — Decentralized Ledger</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-[#8B9CB6]">Loading blockchain...</p>
          </div>
        ) : (
          <div className="relative">
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-[#00D4FF] to-[#7C3AED]" />

            <div className="space-y-6">
              {blocks.map((block, index) => (
                <div
                  key={block.index}
                  className="relative pl-20"
                >
                  <div className="absolute left-0 w-16 h-16 bg-gradient-to-br from-[#00D4FF] to-[#7C3AED] rounded-full flex items-center justify-center font-bold text-lg">
                    {block.index}
                  </div>

                  <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 hover:border-[#00D4FF]/50 transition-all duration-300">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold mb-1">{block.issuerName}</h3>
                        <p className="text-sm text-[#8B9CB6]">
                          {new Date(block.timestamp).toLocaleString()}
                        </p>
                      </div>
                      {index === 0 && (
                        <span className="px-3 py-1 bg-[#7C3AED]/20 border border-[#7C3AED] text-[#7C3AED] rounded-full text-xs font-semibold">
                          GENESIS
                        </span>
                      )}
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex items-start">
                        <span className="text-[#8B9CB6] w-32 flex-shrink-0">Issuer ID:</span>
                        <span className="code-font text-[#00D4FF] break-all">
                          {block.issuerId}
                        </span>
                      </div>

                      <div className="flex items-start">
                        <span className="text-[#8B9CB6] w-32 flex-shrink-0">Public Key:</span>
                        <span className="code-font text-white break-all">
                          {truncate(block.publicKey, 40)}
                        </span>
                      </div>

                      <div className="flex items-start">
                        <span className="text-[#8B9CB6] w-32 flex-shrink-0">Block Hash:</span>
                        <span className="code-font text-[#00FFB2] break-all">
                          {truncate(block.blockHash, 40)}
                        </span>
                      </div>

                      {index > 0 && (
                        <div className="flex items-start">
                          <span className="text-[#8B9CB6] w-32 flex-shrink-0">Previous Hash:</span>
                          <span className="code-font text-[#8B9CB6] break-all">
                            {truncate(block.prevHash, 40)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
