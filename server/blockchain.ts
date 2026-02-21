import crypto from 'crypto';

export interface Block {
  index: number;
  issuerName: string;
  issuerId: string;
  publicKey: string;
  timestamp: number;
  prevHash: string;
  blockHash: string;
}

export interface Document {
  docId: string;
  issuerName: string;
  issuerId: string;
  documentType: string;
  recipientName: string;
  encryptedHash: string;
  timestamp: number;
}

class Blockchain {
  private chain: Block[] = [];
  private documents: Map<string, Document> = new Map();

  constructor() {
    this.createGenesisBlock();
  }

  private createGenesisBlock(): void {
    const genesisBlock: Block = {
      index: 0,
      issuerName: 'Genesis',
      issuerId: 'GENESIS',
      publicKey: 'GENESIS_PUBLIC_KEY',
      timestamp: Date.now(),
      prevHash: '0'.repeat(64),
      blockHash: '',
    };
    genesisBlock.blockHash = this.calculateHash(genesisBlock);
    this.chain.push(genesisBlock);
  }

  private calculateHash(block: Block): string {
    const data = `${block.index}${block.issuerName}${block.issuerId}${block.publicKey}${block.timestamp}${block.prevHash}`;
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  registerIssuer(issuerName: string, issuerId: string): Block {
    const publicKey = crypto.createHash('sha256').update(`${issuerId}${Date.now()}`).digest('hex').substring(0, 40);

    const newBlock: Block = {
      index: this.chain.length,
      issuerName,
      issuerId,
      publicKey,
      timestamp: Date.now(),
      prevHash: this.chain[this.chain.length - 1].blockHash,
      blockHash: '',
    };

    newBlock.blockHash = this.calculateHash(newBlock);
    this.chain.push(newBlock);
    return newBlock;
  }

  storeDocument(document: Document): void {
    this.documents.set(document.docId, document);
  }

  getDocument(docId: string): Document | undefined {
    return this.documents.get(docId);
  }

  getLedger(): Block[] {
    return this.chain;
  }

  reset(): void {
    this.chain = [];
    this.documents = new Map();
    this.createGenesisBlock();
  }

}

export const blockchain = new Blockchain();
