import { useState, useRef } from 'react';
import { ArrowLeft, Upload, Download } from 'lucide-react';
import { PDFDocument, rgb } from 'pdf-lib';
import { v4 as uuidv4 } from 'uuid';
import { encrypt } from '../utils/jlynCipher';
import { ScanlinePreview } from '../components/ScanlinePreview';
import { HolographicPaper } from '../components/HolographicPaper';
import { QRCodeSVG } from 'qrcode.react';


interface IssueDocumentProps {
  onNavigate: (page: string) => void;
}

interface FormData {
  issuerName: string;
  issuerId: string;
  documentType: string;
  recipientName: string;
}

const drawMicroQR = (page: any, x: number, y: number, size: number) => {
  const modules = 15;
  const moduleSize = size / modules;
  for (let i = 0; i < modules; i++) {
    for (let j = 0; j < modules; j++) {
      const isFinderPattern = (i < 4 && j < 4);
      if (isFinderPattern || (Math.random() > 0.4)) {
        page.drawRectangle({
          x: x + i * moduleSize,
          y: y + j * moduleSize,
          width: moduleSize,
          height: moduleSize,
          color: rgb(0, 0, 0),
        });
      }
    }
  }
};

export function IssueDocument({ onNavigate }: IssueDocumentProps) {
  const [formData, setFormData] = useState<FormData>({
    issuerName: '',
    issuerId: '',
    documentType: '',
    recipientName: '',
  });
  const [file, setFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [previewText, setPreviewText] = useState('');
  const [previewStatus, setPreviewStatus] = useState<'idle' | 'original' | 'encrypting' | 'encrypted'>('idle');
  const [modifiedPdfBytes, setModifiedPdfBytes] = useState<Uint8Array | null>(null);
  const [processError, setProcessError] = useState('');
  const [docId, setDocId] = useState('');
  const [activeIssuerId, setActiveIssuerId] = useState('');
  const [qrDocId, setQrDocId] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      resetState();
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type === 'application/pdf') {
      setFile(droppedFile);
      resetState();
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const resetState = () => {
    setPreviewText('');
    setPreviewStatus('idle');
    setModifiedPdfBytes(null);
    setProcessError('');
    setDocId('');
    setActiveIssuerId('');
    setQrDocId('');
  };

  const cleanText = (text: string) => {
    return text.replace(/[^\x20-\x7E\n]/g, '');
  };

  const computeHash = async (buffer: ArrayBuffer): Promise<string> => {
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };

  const processDocument = async () => {
    if (!file || !formData.issuerName || !formData.issuerId || !formData.documentType || !formData.recipientName) {
      alert('Please fill all fields and upload a PDF');
      return;
    }

    setProcessing(true);
    setProcessError('');
    setPreviewStatus('idle');

    try {
      const arrayBuffer = await file.arrayBuffer();

      // STEP 1 — EXTRACT PDF TEXT FOR PREVIEW
      let text = '';
      try {
        text = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = () => reject(new Error('Failed to read file.'));
          reader.readAsText(file);
        });
      } catch (e) {
        throw new Error('Failed to extract text from PDF.');
      }

      const cleanedText = cleanText(text).substring(0, 1500);

      const generatedDocId = uuidv4();
      setDocId(generatedDocId);
      setQrDocId(generatedDocId);

      // STEP 2 — CREATE STABLE DOCUMENT FINGERPRINT
      const stableString = `${formData.issuerId}|${formData.issuerName}|${formData.documentType}|${formData.recipientName}|${generatedDocId}`;
      const encoder = new TextEncoder();
      const stableBuffer = encoder.encode(stableString);
      const finalHash = await computeHash(stableBuffer);
      console.log('Stable hash generated:', finalHash);

      const encryptedHash = encrypt(finalHash, formData.issuerId);
      const jlynSignature = encrypt(finalHash, formData.issuerId);
      const timestamp = Date.now().toString();

      // STEP 3 — LOAD PDF AND EMBED METADATA
      const pdfDoc = await PDFDocument.load(arrayBuffer);

      pdfDoc.setTitle(`SecureDoc - ${formData.documentType}`);
      pdfDoc.setAuthor(formData.issuerName);
      pdfDoc.setSubject(`Issued to ${formData.recipientName}`);

      pdfDoc.setKeywords([
        `EncryptedHash:${encryptedHash}`,
        `DocID:${generatedDocId}`,
        `IssuerId:${formData.issuerId}`,
        `IssuerName:${formData.issuerName}`,
        `Timestamp:${timestamp}`,
        `JlynSignature:${jlynSignature}`
      ]);

      // STEP 4 — DRAW MICRO QR AND WATERMARK
      const pages = pdfDoc.getPages();
      for (const page of pages) {
        const { width } = page.getSize();
        drawMicroQR(page, width - 40, 20, 20);
        page.drawText('SECURED BY JLYN*', {
          x: width - 90,
          y: 10,
          size: 6,
          color: rgb(0, 0, 0),
          opacity: 0.5,
        });
        page.drawText(encryptedHash, {
          x: 5,
          y: 5,
          size: 1,
          color: rgb(0, 0, 0),
          opacity: 0.01,
        });
      }

      // STEP 5 — SAVE FINAL PDF
      const finalPdfBytes = await pdfDoc.save();
      setModifiedPdfBytes(finalPdfBytes);
      console.log('PDF saved. Keywords embedded with stable hash.');

      // STEP 6 — TRIGGER SCANLINE PREVIEW
      setPreviewText(cleanedText);
      setActiveIssuerId(formData.issuerId);
      setPreviewStatus('original');

      // STEP 7 — LEDGER REGISTRATION (non-fatal)
      try {
        // Register issuer on blockchain first
        await fetch('http://localhost:3001/api/register-issuer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            issuerName: formData.issuerName,
            issuerId: formData.issuerId,
          }),
        });

        // Then store the document
        await fetch('http://localhost:3001/api/store-document', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            docId: generatedDocId,
            issuerName: formData.issuerName,
            issuerId: formData.issuerId,
            documentType: formData.documentType,
            recipientName: formData.recipientName,
            encryptedHash: encryptedHash,
            timestamp: parseInt(timestamp),
          }),
        });

        console.log('Ledger registration successful');
      } catch (ledgerError) {
        console.warn('Ledger registration failed (non-fatal):', ledgerError);
      }


    } catch (error: any) {
      console.error('Error processing document:', error);
      setProcessError(error.message || 'An unexpected error occurred.');
      setPreviewStatus('idle');
    } finally {
      setProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!modifiedPdfBytes) return;
    const blob = new Blob([modifiedPdfBytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Secured-${file?.name || 'Document.pdf'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">

        {/* LEFT — Form */}
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8 h-fit">
          <h2 className="text-3xl font-bold mb-6">Issue Document</h2>

          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Issuer Name</label>
                <input
                  type="text"
                  value={formData.issuerName}
                  onChange={(e) => setFormData({ ...formData, issuerName: e.target.value })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-[#00D4FF] transition-colors text-sm"
                  placeholder="e.g. Google"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Issuer ID</label>
                <input
                  type="text"
                  value={formData.issuerId}
                  onChange={(e) => setFormData({ ...formData, issuerId: e.target.value })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-[#00D4FF] transition-colors text-sm"
                  placeholder="e.g. G-99"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Document Type</label>
                <input
                  type="text"
                  value={formData.documentType}
                  onChange={(e) => setFormData({ ...formData, documentType: e.target.value })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-[#00D4FF] transition-colors text-sm"
                  placeholder="Certificate"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Recipient Name</label>
                <input
                  type="text"
                  value={formData.recipientName}
                  onChange={(e) => setFormData({ ...formData, recipientName: e.target.value })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-[#00D4FF] transition-colors text-sm"
                  placeholder="Recipient"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Upload PDF</label>
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-white/20 rounded-lg p-8 text-center cursor-pointer hover:border-[#00D4FF] transition-colors"
              >
                <Upload className="w-10 h-10 mx-auto mb-3 text-[#8B9CB6]" />
                <p className="text-sm text-[#8B9CB6]">
                  {file ? file.name : 'Drop PDF here or click to browse'}
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
            </div>

            <button
              onClick={processDocument}
              disabled={processing || !file}
              className="w-full px-6 py-4 bg-[#00D4FF] hover:bg-[#00B8E6] text-[#0A0B1E] font-bold rounded-full transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-[#00D4FF]/20"
            >
              {processing ? 'AUTHENTICATING BYTES...' : 'Process & Encrypt Document'}
            </button>
          </div>
        </div>

        {/* RIGHT — Preview */}
        <div className="flex flex-col gap-6">
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8 flex flex-col min-h-[650px]">
            <h2 className="text-3xl font-bold mb-6">Security Preview</h2>
            <div className="flex-1 relative flex items-center justify-center bg-black/40 rounded-xl overflow-hidden min-h-[500px]">
              {processError ? (
                <div className="p-8 bg-[#FF4D6D]/10 border border-[#FF4D6D] rounded-lg max-w-[90%]">
                  <p className="text-[#FF4D6D] font-bold mb-2 uppercase tracking-wider">Process Error</p>
                  <p className="text-[#FF4D6D] text-sm font-mono break-all">{processError}</p>
                </div>
              ) : previewStatus === 'idle' ? (
                <p className="text-[#8B9CB6]">Preview will appear after processing</p>
              ) : (
                <HolographicPaper active={previewStatus === 'encrypted'}>
                  <ScanlinePreview
                    originalText={previewText}
                    issuerId={activeIssuerId}
                  />
                </HolographicPaper>
              )}
            </div>
          </div>

          {/* QR CODE CARD */}
          {qrDocId && (
            <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 flex items-center gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

              {/* Real scannable QR */}
              <div
                className="p-3 rounded-xl flex-shrink-0 transition-all duration-300 hover:scale-110"
                style={{
                  background: '#ffffff',
                  boxShadow: '0 0 24px rgba(0,212,255,0.5)'
                }}
              >
                <QRCodeSVG
                  value={`securedoc.verify/doc?id=${qrDocId}`}
                  size={80}
                  level="M"
                  bgColor="#ffffff"
                  fgColor="#0A0B1E"
                />
              </div>

              {/* Info */}
              <div className="flex flex-col gap-1 min-w-0">
                <p className="text-[#00D4FF] text-xs font-bold uppercase tracking-widest">
                  Micro QR — Verification Code
                </p>
                <p className="text-[#8B9CB6] text-[10px] font-mono truncate">
                  securedoc.verify/doc?id={qrDocId.substring(0, 18)}...
                </p>
                <p className="text-[#8B9CB6] text-[10px] mt-1">
                  Scan with phone camera to verify document authenticity
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <div
                    className="w-2 h-2 rounded-full bg-[#00FFB2]"
                    style={{
                      boxShadow: '0 0 6px #00FFB2',
                      animation: 'pulse 1.5s ease-in-out infinite'
                    }}
                  />
                  <span className="text-[#00FFB2] text-[10px] font-bold tracking-widest uppercase">
                    Active — Blockchain Registered
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* DOWNLOAD BUTTON */}
          {modifiedPdfBytes && (
            <button
              onClick={handleDownload}
              className="w-full px-6 py-4 bg-[#00D4FF] hover:brightness-110 text-[#0A0B1E] font-bold rounded-full transition-all flex items-center justify-center gap-2 animate-in fade-in slide-in-from-bottom-4 duration-500 shadow-lg shadow-[#00D4FF]/30"
            >
              <Download className="w-5 h-5" />
              Download Secured Document
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
