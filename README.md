# 🔐 SecureDoc — Blockchain Document Authentication

> Tamper-proof document verification powered by the Jlyn* Cipher and an immutable blockchain ledger.

![SecureDoc Banner](https://img.shields.io/badge/SecureDoc-Blockchain%20Secured-00D4FF?style=for-the-badge&logo=shield&logoColor=white)
![Built With](https://img.shields.io/badge/Built%20With-React%20%2B%20TypeScript-blue?style=for-the-badge)
![Cipher](https://img.shields.io/badge/Encryption-Jlyn*%20Cipher-00FFB2?style=for-the-badge)

---

## 🧠 What is SecureDoc?

SecureDoc is a full-stack document authentication platform that allows institutions to **issue**, **sign**, and **verify** documents using a custom encryption algorithm and a live blockchain ledger — making forgery mathematically impossible.

No third-party certificate authority. No central database. Just cryptographic proof.

---

## ✨ Features

- 🔐 **Jlyn* Cipher Encryption** — Custom-built encryption algorithm generates a unique document fingerprint
- ⛓️ **Blockchain Ledger** — Every issuer and document is recorded on an immutable chain
- 📄 **PDF Embedding** — Encrypted hash and metadata are embedded directly into the PDF file
- 📱 **QR Verification** — Each document gets a scannable QR code for instant verification
- 🔍 **Blockchain Explorer** — Live view of the full ledger chain in real time
- 🚀 **Boot Animation** — Terminal-style loading sequence on startup

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────┐
│              React Frontend (Vite)          │
│  Landing → Issue → Verify → Explorer        │
└───────────────────┬─────────────────────────┘
                    │ HTTP REST
┌───────────────────▼─────────────────────────┐
│           Express API Server (tsx)          │
│  /api/register-issuer                       │
│  /api/store-document                        │
│  /api/ledger                                │
│  /api/verify/:docId                         │
│  /api/reset                                 │
└───────────────────┬─────────────────────────┘
                    │
┌───────────────────▼─────────────────────────┐
│         Blockchain Core (In-Memory)         │
│  Genesis Block → Issuer Blocks → Documents  │
│  SHA-256 Hash Chaining                      │
└─────────────────────────────────────────────┘
```

---

## 🔑 How the Jlyn* Cipher Works

1. A **stable fingerprint string** is built from:
   ```
   issuerId | issuerName | documentType | recipientName | docId
   ```
2. This string is hashed using **SHA-256** via the Web Crypto API
3. The resulting hash is encrypted using the **Jlyn* Cipher** with `issuerId` as the key
4. The encrypted hash is embedded into the PDF metadata and stored on the blockchain
5. During verification, the same process is repeated and compared — if they match, the document is authentic

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm

### Installation

```bash
git clone https://github.com/yourusername/securedoc.git
cd securedoc
npm install
```

### Run Locally

```bash
# Terminal 1 — Start the blockchain API server
npm run server

# Terminal 2 — Start the frontend
npm run dev
```

Frontend: `http://localhost:5173`
API: `http://localhost:3001`

---

## 📡 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/register-issuer` | Register an issuer on the blockchain |
| `POST` | `/api/store-document` | Store a document record |
| `GET` | `/api/ledger` | Fetch the full blockchain |
| `GET` | `/api/verify/:docId` | Verify a document by ID |
| `DELETE` | `/api/reset` | Reset ledger to genesis block |

---

## 🗂️ Project Structure

```
securedoc/
├── src/
│   ├── components/
│   │   ├── LoadingScreen.tsx     # Boot animation
│   │   ├── StarField.tsx         # Background stars
│   │   ├── ScanlinePreview.tsx   # Encryption preview
│   │   └── HolographicPaper.tsx  # Document preview wrapper
│   ├── pages/
│   │   ├── Landing.tsx           # Home page
│   │   ├── IssueDocument.tsx     # Issue flow
│   │   ├── VerifyDocument.tsx    # Verify flow
│   │   └── BlockchainExplorer.tsx# Ledger viewer
│   └── utils/
│       └── jlynCipher.ts         # Custom encryption algorithm
├── server/
│   ├── index.ts                  # Express API server
│   └── blockchain.ts             # Blockchain core logic
└── package.json
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Tailwind CSS |
| Build Tool | Vite |
| Backend | Node.js, Express 5 |
| Runtime | tsx (TypeScript execution) |
| Encryption | Custom Jlyn* Cipher + Web Crypto SHA-256 |
| PDF Engine | pdf-lib |
| QR Code | qrcode.react |
| Blockchain | Custom in-memory implementation |

---

## 🌐 Deployment

- **Frontend** → [Vercel](https://vercel.com)
- **Backend** → [Railway](https://railway.app)

Set environment variable in Vercel:
```
VITE_API_URL=https://your-backend.railway.app
```

---

## 👨‍💻 Author

**Justin Thomas** — Built for 360° Hackathon 3.0

---
