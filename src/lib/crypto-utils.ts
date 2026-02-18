import * as bip39 from "@scure/bip39";
import { wordlist } from "@scure/bip39/wordlists/english.js";
import * as ed25519 from "@noble/ed25519";
import { sha512 } from "@noble/hashes/sha2.js";
import { base64 } from "@scure/base";

// @noble/ed25519 v2 requires explicit hash function registration
ed25519.hashes.sha512 = (message) => sha512(message);
ed25519.hashes.sha512Async = (message) => Promise.resolve(sha512(message));

/**
 * Generates a random 12-word mnemonic phrase.
 */
export function generateMnemonic(): string {
  return bip39.generateMnemonic(wordlist);
}

/**
 * Derives an Ed25519 keypair from a mnemonic phrase.
 */
export async function deriveKeyPair(mnemonic: string) {
  const seed = await bip39.mnemonicToSeed(mnemonic);
  // Use the first 32 bytes of the seed as the private key
  const privateKey = seed.slice(0, 32);
  const publicKey = await ed25519.getPublicKey(privateKey);
  return { publicKey, privateKey };
}

/**
 * Signs a challenge string using the private key.
 * Returns the signature as a base64 string.
 */
export async function signChallenge(
  privateKey: Uint8Array,
  challenge: string,
): Promise<string> {
  const message = new TextEncoder().encode(challenge);
  const signature = await ed25519.sign(message, privateKey);
  return base64.encode(signature);
}

/**
 * Hashes the individual words of a mnemonic for recovery phrase verification on the backend.
 * Uses SHA-256 for each word.
 */
export async function hashMnemonicWords(mnemonic: string): Promise<string[]> {
  const words = mnemonic.trim().split(/\s+/);
  const hashes = await Promise.all(
    words.map(async (word) => {
      const data = new TextEncoder().encode(word.toLowerCase());
      const hashBuffer = await crypto.subtle.digest("SHA-256", data);
      return base64.encode(new Uint8Array(hashBuffer));
    }),
  );
  return hashes;
}

/**
 * Encrypts data with a PIN using AES-GCM.
 */
export async function encryptWithPIN(
  data: string,
  pin: string,
): Promise<string> {
  const encoder = new TextEncoder();
  const pinData = encoder.encode(pin);

  // Derive a key from the PIN
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const baseKey = await crypto.subtle.importKey(
    "raw",
    pinData,
    "PBKDF2",
    false,
    ["deriveKey"],
  );

  const key = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: 100000,
      hash: "SHA-256",
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt"],
  );

  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoder.encode(data),
  );

  const combined = new Uint8Array(
    salt.length + iv.length + encrypted.byteLength,
  );
  combined.set(salt, 0);
  combined.set(iv, salt.length);
  combined.set(new Uint8Array(encrypted), salt.length + iv.length);

  return base64.encode(combined);
}

/**
 * Decrypts data with a PIN using AES-GCM.
 */
export async function decryptWithPIN(
  encryptedBase64: string,
  pin: string,
): Promise<string> {
  const combined = new Uint8Array(base64.decode(encryptedBase64));
  const salt = combined.slice(0, 16);
  const iv = combined.slice(16, 28);
  const data = combined.slice(28);

  const encoder = new TextEncoder();
  const pinData = encoder.encode(pin);

  const baseKey = await crypto.subtle.importKey(
    "raw",
    pinData,
    "PBKDF2",
    false,
    ["deriveKey"],
  );

  const key = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: 100000,
      hash: "SHA-256",
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"],
  );

  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    data,
  );

  return new TextDecoder().decode(decrypted);
}

export { base64 };
