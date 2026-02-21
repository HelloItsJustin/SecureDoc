import express from 'express';
import cors from 'cors';
import { blockchain } from './blockchain.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

app.post('/api/register-issuer', (req, res) => {
  try {
    const { issuerName, issuerId } = req.body;

    if (!issuerName || !issuerId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const block = blockchain.registerIssuer(issuerName, issuerId);
    res.json({ success: true, block });
  } catch (error) {
    res.status(500).json({ error: 'Failed to register issuer' });
  }
});

app.post('/api/store-document', (req, res) => {
  try {
    const { docId, issuerName, issuerId, documentType, recipientName, encryptedHash, timestamp } = req.body;

    if (!docId || !issuerName || !issuerId || !documentType || !recipientName || !encryptedHash) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    blockchain.storeDocument({
      docId,
      issuerName,
      issuerId,
      documentType,
      recipientName,
      encryptedHash,
      timestamp: timestamp || Date.now(),
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to store document' });
  }
});

app.get('/api/ledger', (req, res) => {
  try {
    const ledger = blockchain.getLedger();
    res.json({ ledger });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch ledger' });
  }
});

app.get('/api/verify/:docId', (req, res) => {
  try {
    const { docId } = req.params;
    const document = blockchain.getDocument(docId);

    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    res.json({ document });
  } catch (error) {
    res.status(500).json({ error: 'Failed to verify document' });
  }
});

// RESET ENDPOINT — clears ledger back to genesis block
app.delete('/api/reset', (req, res) => {
  try {
    blockchain.reset();
    res.json({ success: true, message: 'Ledger reset to genesis' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to reset ledger' });
  }
});

app.listen(PORT, () => {
  console.log(`SecureDoc API running on port ${PORT}`);
});
