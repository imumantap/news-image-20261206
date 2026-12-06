// Entry program for the make.fun daily news image bounty (Node 22, standard library only).
// The picture that counts is entry.png sitting next to this file: a newspaper front page
// summing up Sunday 6 December 2026. All this program does is hand those exact bytes to
// the grader by writing them to entry.png inside the output directory, after a quick
// sanity check that the file really is a PNG inside the gate's size and pixel limits.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const MAX_BYTES = 1024 * 1024; // the gate takes at most 1 MiB
const MAX_EDGE = 1024; // and at most 1024 pixels on either side

const here = new URL('.', import.meta.url);
const source = new URL('entry.png', here);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const target = join(outDir, 'entry.png');

const bytes = readFileSync(source);

// PNG files open with an 8-byte signature, then the IHDR chunk whose first eight
// data bytes are the width and height as big-endian 32-bit integers.
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const looksPng = bytes.length >= 24 && PNG_SIGNATURE.every((value, index) => bytes[index] === value);
if (!looksPng) {
  console.error('entry.png does not start with a PNG signature; the gate would refuse it');
  process.exit(1);
}

const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
const complaints: string[] = [];
if (bytes.length > MAX_BYTES) complaints.push(`file is ${bytes.length} bytes, over the ${MAX_BYTES} cap`);
if (width > MAX_EDGE || height > MAX_EDGE) complaints.push(`picture is ${width}x${height}, over the ${MAX_EDGE}x${MAX_EDGE} cap`);
if (width < 1 || height < 1) complaints.push(`picture is ${width}x${height}, smaller than 1x1`);
for (const complaint of complaints) console.error(`gate warning: ${complaint}`);

// The grader hands over a writable /output, but a local run may point at a
// directory that does not exist yet, so make sure it is there first.
mkdirSync(outDir, { recursive: true });
writeFileSync(target, bytes);
console.log(`wrote ${target}: ${bytes.length} bytes, ${width}x${height} pixels`);
