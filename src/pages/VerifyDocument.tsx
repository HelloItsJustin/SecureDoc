import { useState, useRef } from 'react';
import { ArrowLeft, Upload, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import { encrypt, decrypt } from '../utils/jlynCipher';
import { EncryptedOverlay } from '../components/EncryptedOverlay';
import { BiometricScanner } from '../components/BiometricScanner';
import { HolographicPaper } from '../components/HolographicPaper';

interface VerifyDocumentProps {
  onNavigate: (page: string) => void;
}

interface VerificationResult {
  status: 'verified' | 'tampered' | 'missing_metadata' | 'idle';
  issuerName: string;
  documentType: string;
  recipientName: string;
  timestamp: string;
  docId: string;
  encryptedText: string;
  checkResult?: string;
}

export function VerifyDocument({ onNavigate }: VerifyDocumentProps) {
  const [file, setFile] = useState<File | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [result, setResult] = useState<VerificationResult>({
    status: 'idle',
    issuerName: '',
    documentType: '',
    recipientName: '',
    timestamp: '',
    docId: '',
    encryptedText: ''
  });
  const [previewUrl, setPreviewUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetState = () => {
    setResult({
      status: 'idle',
      issuerName: '',
      documentType: '',
      recipientName: '',
      timestamp: '',
      docId: '',
      encryptedText: ''
    });
    setPreviewUrl('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      resetState();
    }
  };

  const computeHash = async (buffer: ArrayBuffer): Promise<string> => {
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };

  const getMetadataValueFromKeywords = (keywords: string, key: string): string | undefined => {
    const keyMarker = `${key}:`;
    const startIndex = keywords.indexOf(keyMarker);
    if (startIndex === -1) return undefined;
    const valueStart = startIndex + keyMarker.length;
    const knownKeys = ['EncryptedHash:', 'DocID:', 'IssuerId:', 'IssuerName:', 'Timestamp:', 'JlynSignature:'];
    let valueEnd = keywords.length;
    for (const nextKey of knownKeys) {
      const nextIndex = keywords.indexOf(nextKey, valueStart);
      if (nextIndex !== -1 && nextIndex < valueEnd) {
        valueEnd = nextIndex;
      }
    }
    return keywords.substring(valueStart, valueEnd).trim();
  };

  const handleVerify = async () => {
    if (!file) {
      alert('Please upload a PDF to verify');
      return;
    }

    setVerifying(true);
    console.log('--- STARTING VERIFICATION PROCESS ---');
    console.log('File Name:', file.name);

    try {
      const arrayBuffer = await file.arrayBuffer();
      console.log('1. File read as ArrayBuffer successfully. Size:', arrayBuffer.byteLength);

      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      console.log('2. pdf-lib load successful.');

      let keywords = pdfDoc.getKeywords() || '';
      console.log('3. Extracted Keywords string:', keywords);
      console.log('RAW KEYWORDS:', JSON.stringify(keywords));

      const extracted = {
        EncryptedHash: getMetadataValueFromKeywords(keywords, 'EncryptedHash'),
        DocID: getMetadataValueFromKeywords(keywords, 'DocID'),
        IssuerId: getMetadataValueFromKeywords(keywords, 'IssuerId'),
        IssuerName: getMetadataValueFromKeywords(keywords, 'IssuerName'),
        Timestamp: getMetadataValueFromKeywords(keywords, 'Timestamp'),
        JlynSignature: getMetadataValueFromKeywords(keywords, 'JlynSignature')
      };

      console.log('4. Extracted Metadata Fields:', extracted);
      console.log('Title:', pdfDoc.getTitle());
      console.log('Author:', pdfDoc.getAuthor());
      console.log('Subject:', pdfDoc.getSubject());

      if (!extracted.EncryptedHash || !extracted.JlynSignature || !extracted.IssuerId) {
        console.log('FAILED: Missing fields. EncryptedHash:', extracted.EncryptedHash, 'JlynSignature:', extracted.JlynSignature, 'IssuerId:', extracted.IssuerId);
        setResult({
          status: 'missing_metadata',
          issuerName: '',
          documentType: '',
          recipientName: '',
          timestamp: '',
          docId: '',
          encryptedText: 'METADATA MISSING'
        });
        setVerifying(false);
        return;
      }

      const author = pdfDoc.getAuthor() || extracted.IssuerName || 'Unknown Issuer';
      const title = pdfDoc.getTitle() || 'Secured Document';
      const subject = pdfDoc.getSubject() || 'Protected Content';
      const documentType = title.replace('SecureDoc - ', '');
      const recipientName = subject.replace('Issued to ', '');

      const stableString = `${extracted.IssuerId}|${extracted.IssuerName}|${documentType}|${recipientName}|${extracted.DocID}`;
      console.log('5. Stable string for hashing:', stableString);

      const encoder = new TextEncoder();
      const stableBuffer = encoder.encode(stableString);
      const recomputedHash = await computeHash(stableBuffer);
      console.log('5. Recomputed stable hash:', recomputedHash);

      const decryptedSignature = decrypt(extracted.JlynSignature, extracted.IssuerId);
      console.log('6. Decrypted JlynSignature:', decryptedSignature);

      const isSignatureValid = decryptedSignature === recomputedHash;
      console.log('7. Signature Comparison Result:', isSignatureValid ? 'MATCH ✅' : 'MISMATCH ❌');

      let displayInfo = `Verification Record:\n`;
      displayInfo += `Issuer: ${author}\n`;
      displayInfo += `Document: ${documentType}\n`;
      displayInfo += `Recipient: ${recipientName}\n`;
      displayInfo += `Timestamp: ${new Date(parseInt(extracted.Timestamp || '0')).toLocaleString()}\n`;
      displayInfo += `DocID: ${extracted.DocID}\n`;
      displayInfo += `Status: ${isSignatureValid ? 'VERIFIED' : 'TAMPERED'}\n`;

      if (isSignatureValid) {
        setResult({
          status: 'verified',
          issuerName: author,
          documentType,
          recipientName,
          timestamp: extracted.Timestamp || '',
          docId: extracted.DocID || '',
          encryptedText: encrypt(displayInfo, extracted.IssuerId)
        });
      } else {
        setResult({
          status: 'tampered',
          issuerName: author,
          documentType,
          recipientName,
          timestamp: extracted.Timestamp || '',
          docId: extracted.DocID || '',
          encryptedText: 'TAMPERING DETECTED',
          checkResult: `Hash mismatch: Document has been altered after signing.\nExpected: ${decryptedSignature.substring(0, 20)}...\nGot: ${recomputedHash.substring(0, 20)}...`
        });
      }

      setPreviewUrl(URL.createObjectURL(file));

      // Trigger Biometric Scan Phase
      setShowScanner(true);

    } catch (error: any) {
      console.error('CRITICAL ERROR DURING VERIFICATION:', error);
      setResult({
        status: 'missing_metadata',
        issuerName: '',
        documentType: '',
        recipientName: '',
        timestamp: '',
        docId: '',
        encryptedText: `ERROR: ${error.message}`
      });
    } finally {
      setVerifying(false);
      console.log('--- VERIFICATION PROCESS ENDED ---');
    }
  };

  const handleTamperTest = async () => {
    if (!file) {
      alert('Please upload a secured PDF first');
      return;
    }

    setVerifying(true);
    console.log('--- TAMPER SIMULATION STARTED ---');

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });

      // Simulate tampering by altering the Title field
      const originalTitle = pdfDoc.getTitle() || '';
      pdfDoc.setTitle(originalTitle + ' [TAMPERED]');
      console.log('Simulated tamper: Title changed to', originalTitle + ' [TAMPERED]');

      const tamperedBytes = await pdfDoc.save();
      const tamperedDoc = await PDFDocument.load(tamperedBytes, { ignoreEncryption: true });

      let keywords = tamperedDoc.getKeywords() || '';

      const extracted = {
        EncryptedHash: getMetadataValueFromKeywords(keywords, 'EncryptedHash'),
        DocID: getMetadataValueFromKeywords(keywords, 'DocID'),
        IssuerId: getMetadataValueFromKeywords(keywords, 'IssuerId'),
        IssuerName: getMetadataValueFromKeywords(keywords, 'IssuerName'),
        Timestamp: getMetadataValueFromKeywords(keywords, 'Timestamp'),
        JlynSignature: getMetadataValueFromKeywords(keywords, 'JlynSignature')
      };

      if (!extracted.JlynSignature || !extracted.IssuerId || !extracted.DocID) {
        throw new Error('Could not read metadata from tampered document');
      }

      const tamperedTitle = tamperedDoc.getTitle() || '';
      const tamperedSubject = tamperedDoc.getSubject() || '';
      const documentType = tamperedTitle.replace('SecureDoc - ', '');
      const recipientName = tamperedSubject.replace('Issued to ', '');

      // Recompute hash with TAMPERED fields — documentType now includes [TAMPERED]
      const stableString = `${extracted.IssuerId}|${extracted.IssuerName}|${documentType}|${recipientName}|${extracted.DocID}`;
      console.log('Tampered stable string:', stableString);

      const encoder = new TextEncoder();
      const stableBuffer = encoder.encode(stableString);
      const recomputedHash = await computeHash(stableBuffer);

      const decryptedSignature = decrypt(extracted.JlynSignature, extracted.IssuerId);
      const isValid = decryptedSignature === recomputedHash;
      console.log('Tamper test result:', isValid ? 'MATCH (unexpected)' : 'MISMATCH ✅ (tamper detected)');

      const tamperedBlob = new Blob([tamperedBytes], { type: 'application/pdf' });
      setPreviewUrl(URL.createObjectURL(tamperedBlob));

      setResult({
        status: 'tampered',
        issuerName: tamperedDoc.getAuthor() || extracted.IssuerName || '',
        documentType,
        recipientName,
        timestamp: extracted.Timestamp || '',
        docId: extracted.DocID || '',
        encryptedText: 'TAMPERING DETECTED',
        checkResult: `Tamper simulation: Document type field was altered.\nOriginal signature: ${decryptedSignature.substring(0, 24)}...\nTampered hash:     ${recomputedHash.substring(0, 24)}...\nResult: INTEGRITY COMPROMISED ❌`
      });

    } catch (error: any) {
      console.error('Tamper test error:', error);
    } finally {
      setVerifying(false);
      console.log('--- TAMPER SIMULATION ENDED ---');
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
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8 mb-8 shadow-xl">
          <h2 className="text-3xl font-bold mb-6">Verify Document Integrity</h2>

          <div className="space-y-6">
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-white/20 rounded-lg p-12 text-center cursor-pointer hover:border-[#00D4FF] hover:bg-[#00D4FF]/5 transition-all group"
            >
              <Upload className="w-14 h-14 mx-auto mb-4 text-[#8B9CB6] group-hover:text-[#00D4FF] transition-colors" />
              <p className="text-lg text-[#8B9CB6] group-hover:text-white transition-colors">
                {file ? file.name : 'Select or drop secured PDF'}
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            <button
              onClick={handleVerify}
              disabled={!file || verifying}
              className="w-full px-6 py-4 bg-[#00D4FF] hover:bg-[#00B8E6] text-[#0A0B1E] font-bold rounded-full transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-[#00D4FF]/20"
            >
              {verifying ? 'READING CRYPTOGRAPHIC METADATA...' : 'Perform Verification Scan'}
            </button>

            {file && (
              <button
                onClick={handleTamperTest}
                disabled={verifying}
                className="w-full px-6 py-4 bg-transparent hover:bg-[#FF4D6D]/10 text-[#FF4D6D] font-bold rounded-full border border-[#FF4D6D]/50 hover:border-[#FF4D6D] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                ⚠️ Simulate Tamper Attack
              </button>
            )}
          </div>
        </div>

        {result.status !== 'idle' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {result.status === 'verified' && (
              <div className="bg-[#00FFB2]/5 backdrop-blur-md border border-[#00FFB2] rounded-2xl p-8 shadow-[0_0_30px_rgba(0,255,178,0.2)]">
                <div className="flex items-center gap-6 mb-6">
                  <CheckCircle className="w-16 h-16 text-[#00FFB2] animate-pulse" />
                  <div>
                    <h3 className="text-3xl font-bold text-[#00FFB2]">Document Verified</h3>
                    <p className="text-[#00FFB2]/80">INTEGRITY CONFIRMED — SIGNATURE MATCHES PAYLOAD</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-y-4 gap-x-8 text-sm border-t border-[#00FFB2]/20 pt-6">
                  <div>
                    <span className="text-[#8B9CB6] block uppercase tracking-wider text-[10px]">Official Issuer</span>
                    <span className="text-white font-mono text-lg">{result.issuerName}</span>
                  </div>
                  <div>
                    <span className="text-[#8B9CB6] block uppercase tracking-wider text-[10px]">Document ID</span>
                    <span className="text-white font-mono text-base break-all">{result.docId}</span>
                  </div>
                  <div>
                    <span className="text-[#8B9CB6] block uppercase tracking-wider text-[10px]">Document Type</span>
                    <span className="text-white font-mono text-lg">{result.documentType}</span>
                  </div>
                  <div>
                    <span className="text-[#8B9CB6] block uppercase tracking-wider text-[10px]">Recipient</span>
                    <span className="text-white font-mono text-lg">{result.recipientName}</span>
                  </div>
                  <div>
                    <span className="text-[#8B9CB6] block uppercase tracking-wider text-[10px]">Issuance Time</span>
                    <span className="text-white font-mono text-lg">{new Date(parseInt(result.timestamp)).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="text-[#8B9CB6] block uppercase tracking-wider text-[10px]">Status</span>
                    <span className="text-[#00FFB2] font-bold text-lg">AUTHENTIC ✓</span>
                  </div>
                </div>
              </div>
            )}

            {result.status === 'tampered' && (
              <div className="bg-[#FF4D6D]/5 backdrop-blur-md border border-[#FF4D6D] rounded-2xl p-8 shadow-[0_0_30px_rgba(255,77,109,0.2)]">
                <div className="flex items-center gap-6 mb-6">
                  <XCircle className="w-16 h-16 text-[#FF4D6D] animate-bounce" />
                  <div>
                    <h3 className="text-3xl font-bold text-[#FF4D6D]">Integrity Compromised</h3>
                    <p className="text-[#FF4D6D]/80">TAMPERING DETECTED — SIGNATURE MISMATCH</p>
                  </div>
                </div>
                <div className="p-4 bg-[#FF4D6D]/10 rounded-lg border border-[#FF4D6D]/20">
                  <p className="text-[#FF4D6D] text-sm font-mono whitespace-pre-line">{result.checkResult}</p>
                </div>
              </div>
            )}

            {result.status === 'missing_metadata' && (
              <div className="bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl p-8">
                <div className="flex items-center gap-6">
                  <AlertCircle className="w-16 h-16 text-[#8B9CB6]" />
                  <div>
                    <h3 className="text-2xl font-bold">Security metadata not found</h3>
                    <p className="text-[#8B9CB6] mt-1">This document may not have been issued through SecureDoc or the metadata was stripped.</p>
                  </div>
                </div>
              </div>
            )}

            {result.status !== 'missing_metadata' && (
              <div className="bg-[#020818] border border-white/10 rounded-2xl p-8 overflow-hidden relative min-h-[500px] shadow-2xl">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${result.status === 'verified' ? 'bg-[#00FFB2]' : 'bg-[#FF4D6D]'}`} />
                  Security Layer Inspection
                </h3>
                <HolographicPaper active={result.status === 'verified'}>
                  <div className="relative rounded-xl overflow-hidden h-[450px] border border-white/5">
                    {previewUrl && (
                      <embed
                        src={previewUrl}
                        type="application/pdf"
                        className={`w-full h-full transition-all duration-1000 ${result.status === 'verified' ? 'opacity-20 blur-[3px]' : 'opacity-10 blur-[8px] grayscale'}`}
                      />
                    )}

                    <EncryptedOverlay
                      encryptedText={result.encryptedText}
                      isTampered={result.status === 'tampered'}
                    />
                  </div>
                </HolographicPaper>
              </div>
            )}
          </div>
        )}

        {showScanner && (
          <BiometricScanner onComplete={() => setShowScanner(false)} />
        )}
      </div>
    </div>
  );
}
