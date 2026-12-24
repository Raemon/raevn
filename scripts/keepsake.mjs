// Seals and opens the keepsake page's private content.
//
//   node scripts/keepsake.mjs open <url-key>   content/keepsake -> keepsake-private/
//   node scripts/keepsake.mjs seal <url-key>   keepsake-private/ -> content/keepsake
//
// keepsake-private/ is gitignored. Edit content.json or photos/ there, then seal.
import { createCipheriv, createDecipheriv, createHmac, randomBytes, scryptSync } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const SEALED = path.join('content', 'keepsake');
const PRIVATE = 'keepsake-private';
const [command, urlKey] = process.argv.slice(2);
if (!['open', 'seal'].includes(command) || !urlKey) {
  console.error('Usage: node scripts/keepsake.mjs <open|seal> <url-key>');
  process.exit(1);
}

const deriveKey = (salt) => scryptSync(urlKey, salt, 32, { N: 2 ** 15, r: 8, p: 1, maxmem: 2 ** 27 });
const sealedName = (key, name) => createHmac('sha256', key).update(name).digest('hex').slice(0, 32);

const unseal = (key, name) => {
  const file = path.join(SEALED, sealedName(key, name));
  if (!existsSync(file)) return null;
  const sealed = readFileSync(file);
  const decipher = createDecipheriv('aes-256-gcm', key, sealed.subarray(0, 12));
  decipher.setAuthTag(sealed.subarray(12, 28));
  return Buffer.concat([decipher.update(sealed.subarray(28)), decipher.final()]);
};

const existingKey = () => {
  const saltFile = path.join(SEALED, 'salt');
  if (!existsSync(saltFile)) return null;
  const key = deriveKey(readFileSync(saltFile));
  return unseal(key, 'content.json') && key;
};

const startOver = () => {
  rmSync(SEALED, { recursive: true, force: true });
  mkdirSync(SEALED, { recursive: true });
  const salt = randomBytes(16);
  writeFileSync(path.join(SEALED, 'salt'), salt);
  return deriveKey(salt);
};

// With the same key, files that haven't changed are left alone, so an edited
// sentence doesn't commit every photo again. A new key reseals everything.
const seal = () => {
  const names = ['content.json', ...readdirSync(path.join(PRIVATE, 'photos')).map((file) => `photos/${file}`)];
  const key = existingKey() ?? startOver();
  const changed = names.filter((name) => {
    const current = readFileSync(path.join(PRIVATE, name));
    if (unseal(key, name)?.equals(current)) return false;
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', key, iv);
    const body = Buffer.concat([cipher.update(current), cipher.final()]);
    writeFileSync(path.join(SEALED, sealedName(key, name)), Buffer.concat([iv, cipher.getAuthTag(), body]));
    return true;
  });
  const wanted = new Set(['salt', ...names.map((name) => sealedName(key, name))]);
  readdirSync(SEALED)
    .filter((file) => !wanted.has(file))
    .forEach((file) => rmSync(path.join(SEALED, file)));
  console.log(`Sealed ${changed.length} changed files of ${names.length}.`);
};

const open = () => {
  const key = existingKey();
  if (!key) {
    console.error('That key does not open the keepsake.');
    process.exit(1);
  }
  const content = unseal(key, 'content.json');
  mkdirSync(path.join(PRIVATE, 'photos'), { recursive: true });
  writeFileSync(path.join(PRIVATE, 'content.json'), content);
  const files = Object.keys(JSON.parse(content).photos).flatMap((id) => [`${id}-full.webp`, `${id}-small.webp`]);
  for (const file of files) writeFileSync(path.join(PRIVATE, 'photos', file), unseal(key, `photos/${file}`));
  console.log(`Opened content.json and ${files.length} photo files into ${PRIVATE}/.`);
};

command === 'seal' ? seal() : open();
