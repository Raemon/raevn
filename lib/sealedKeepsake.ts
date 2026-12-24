import { createDecipheriv, createHmac, scryptSync } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { KeepsakeContent } from '@/app/keepsake/keepsakeTypes';

// This repository is public and the keepsake is not, so its photos and words
// are committed encrypted (see scripts/keepsake.mjs). The key is the last part
// of the page's URL: whoever has the link can read it, and the repo alone
// gives away neither the link nor the contents.

const SEALED_DIR = path.join(process.cwd(), 'content', 'keepsake');
const KEY_SHAPE = /^[a-z]+(-[a-z]+){4,}$/;
const IV_BYTES = 12;
const TAG_BYTES = 16;

const derivedKeys = new Map<string, Buffer>();

const deriveKey = async (urlKey: string): Promise<Buffer> => {
  const known = derivedKeys.get(urlKey);
  if (known) return known;
  const salt = await readFile(path.join(SEALED_DIR, 'salt'));
  return scryptSync(urlKey, salt, 32, { N: 2 ** 15, r: 8, p: 1, maxmem: 2 ** 27 });
};

const unseal = async (urlKey: string, name: string): Promise<Buffer | null> => {
  if (!KEY_SHAPE.test(urlKey)) return null;
  const key = await deriveKey(urlKey);
  const sealedName = createHmac('sha256', key).update(name).digest('hex').slice(0, 32);
  try {
    const sealed = await readFile(path.join(SEALED_DIR, sealedName));
    const decipher = createDecipheriv('aes-256-gcm', key, sealed.subarray(0, IV_BYTES));
    decipher.setAuthTag(sealed.subarray(IV_BYTES, IV_BYTES + TAG_BYTES));
    const opened = Buffer.concat([decipher.update(sealed.subarray(IV_BYTES + TAG_BYTES)), decipher.final()]);
    derivedKeys.set(urlKey, key);
    return opened;
  } catch {
    return null;
  }
};

export const openKeepsake = async (urlKey: string): Promise<KeepsakeContent | null> => {
  const opened = await unseal(urlKey, 'content.json');
  return opened && JSON.parse(opened.toString('utf8'));
};

export const openKeepsakePhoto = (urlKey: string, file: string): Promise<Buffer | null> =>
  unseal(urlKey, `photos/${file}`);
