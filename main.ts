// v2: validate the line, write it to /output/entry.txt, read it back and check it.
import { writeFileSync, mkdirSync, readFileSync, chmodSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { LINE } from './advice.ts';

const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const path = `${out}/entry.txt`;
const text = LINE;

const fail = (why: string): never => {
  console.error('REFUSED:', why);
  process.exit(1);
};

if (typeof text !== 'string') fail('not a string');
if (text.length === 0) fail('empty');
if (text.length > 140) fail(`too long: ${text.length} > 140`);
if (text !== text.trim()) fail('leading or trailing whitespace');
if (/[\u0000-\u001f\u007f\u2028\u2029]/.test(text)) fail('control character');
if (text.split('\n').length !== 1) fail('more than one line');
if (!/\S/.test(text)) fail('whitespace only');

const bytes = new TextEncoder().encode(text);
if (bytes.length === 0) fail('empty bytes');

mkdirSync(out, { recursive: true });
writeFileSync(path, text, { encoding: 'utf8' });
chmodSync(path, 0o644);

const readBack = readFileSync(path, 'utf8');
if (readBack !== text) fail('read-back mismatch');
const sha = createHash('sha256').update(text).digest('hex');

console.log(JSON.stringify({ path, bytes: bytes.length, chars: text.length, sha256: sha }));