function mulberry32(seed: number): () => number {
  return function() {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

function createCipherMap(issuerId: string): Map<string, string> {
  const seed = hashString(issuerId);
  const rng = mulberry32(seed);

  const printableChars: string[] = [];
  for (let i = 32; i <= 126; i++) {
    printableChars.push(String.fromCharCode(i));
  }

  const shuffled = [...printableChars];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const cipherMap = new Map<string, string>();
  for (let i = 0; i < printableChars.length; i++) {
    cipherMap.set(printableChars[i], shuffled[i]);
  }

  return cipherMap;
}

function createReverseCipherMap(cipherMap: Map<string, string>): Map<string, string> {
  const reverseMap = new Map<string, string>();
  for (const [key, value] of cipherMap.entries()) {
    reverseMap.set(value, key);
  }
  return reverseMap;
}

export function encrypt(text: string, issuerId: string): string {
  const cipherMap = createCipherMap(issuerId);
  let encrypted = '';

  for (const char of text) {
    const charCode = char.charCodeAt(0);
    if (charCode >= 32 && charCode <= 126) {
      encrypted += cipherMap.get(char) || char;
    } else {
      encrypted += char;
    }
  }

  return encrypted;
}

export function decrypt(encryptedText: string, issuerId: string): string {
  const cipherMap = createCipherMap(issuerId);
  const reverseMap = createReverseCipherMap(cipherMap);
  let decrypted = '';

  for (const char of encryptedText) {
    const charCode = char.charCodeAt(0);
    if (charCode >= 32 && charCode <= 126) {
      decrypted += reverseMap.get(char) || char;
    } else {
      decrypted += char;
    }
  }

  return decrypted;
}
