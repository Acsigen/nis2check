// Web Crypto API utilities for localStorage integrity protection (Finding #2)

const ALGORITHM = 'HMAC';
const HASH = 'SHA-256';
const KEY_STORAGE_KEY = '__nis2check_integrity_key';

// Generate or retrieve integrity key from sessionStorage
async function getIntegrityKey() {
  let keyData = sessionStorage.getItem(KEY_STORAGE_KEY);

  if (!keyData) {
    // Generate new key for this session
    const key = await crypto.subtle.generateKey(
      { name: ALGORITHM, hash: HASH },
      true,
      ['sign', 'verify']
    );

    const exported = await crypto.subtle.exportKey('jwk', key);
    sessionStorage.setItem(KEY_STORAGE_KEY, JSON.stringify(exported));
    return key;
  }

  try {
    const keyJson = JSON.parse(keyData);
    return await crypto.subtle.importKey(
      'jwk',
      keyJson,
      { name: ALGORITHM, hash: HASH },
      true,
      ['sign', 'verify']
    );
  } catch (e) {
    console.error('Failed to import integrity key, regenerating:', e);
    sessionStorage.removeItem(KEY_STORAGE_KEY);
    return getIntegrityKey();
  }
}

// Generate HMAC signature for data
async function sign(data) {
  const key = await getIntegrityKey();
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data);
  const signature = await crypto.subtle.sign(ALGORITHM, key, dataBuffer);

  // Convert to hex string
  return Array.from(new Uint8Array(signature))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

// Verify HMAC signature
async function verify(data, signatureHex) {
  const key = await getIntegrityKey();
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data);

  // Convert hex string to Uint8Array
  const signature = new Uint8Array(
    signatureHex.match(/.{1,2}/g).map(byte => parseInt(byte, 16))
  );

  try {
    return await crypto.subtle.verify(ALGORITHM, key, signature, dataBuffer);
  } catch (e) {
    console.error('Signature verification error:', e);
    return false;
  }
}

// Securely save data to localStorage with integrity protection
export async function secureSetItem(key, value) {
  const jsonData = JSON.stringify(value);
  const signature = await sign(jsonData);

  localStorage.setItem(key, jsonData);
  localStorage.setItem(key + '.sig', signature);
}

// Securely load data from localStorage with integrity verification
export async function secureGetItem(key) {
  const jsonData = localStorage.getItem(key);
  const signature = localStorage.getItem(key + '.sig');

  if (!jsonData) return null;

  // If no signature exists, data was stored before integrity protection was added
  if (!signature) {
    console.warn(`No integrity signature for ${key}, migrating...`);
    // Re-save with signature
    try {
      const data = JSON.parse(jsonData);
      await secureSetItem(key, data);
      return data;
    } catch (e) {
      console.error(`Failed to migrate ${key}:`, e);
      return null;
    }
  }

  // Verify integrity
  const isValid = await verify(jsonData, signature);
  if (!isValid) {
    console.error(`Integrity check failed for ${key} - data may have been tampered with`);
    throw new Error('DATA_INTEGRITY_VIOLATION');
  }

  try {
    return JSON.parse(jsonData);
  } catch (e) {
    console.error(`Failed to parse ${key}:`, e);
    return null;
  }
}

// Check localStorage quota usage
export function getStorageUsage() {
  let total = 0;
  for (let key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      total += localStorage[key].length + key.length;
    }
  }

  // Estimate quota (5-10MB typical, use conservative 5MB)
  const estimatedQuota = 5 * 1024 * 1024;
  const usagePercent = (total / estimatedQuota) * 100;

  return {
    used: total,
    estimatedQuota,
    usagePercent: Math.round(usagePercent),
    remainingBytes: estimatedQuota - total
  };
}
