// news-image-20261203: copy entry.png to the output directory and
// self-check it against the competition gates.
//
// Gates (checked after the copy, on the copied file):
//   - file size at most 1,048,576 bytes
//   - width and height at most 1024 px each
//   - PNG or JPEG, judged by the leading magic bytes
// Every violation is reported as one line on stderr; a clean file
// produces no stderr output at all.
//
// Node 22, standard library only, no network access.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576;
const MAX_SIDE_PX = 1024;

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG_MAGIC = [0xff, 0xd8];

// Directory this script lives in; entry.png sits next to it.
function scriptDir(): string {
  return dirname(fileURLToPath(import.meta.url));
}

function startsWith(bytes: Buffer, magic: number[]): boolean {
  if (bytes.length < magic.length) return false;
  return magic.every((b, i) => bytes[i] === b);
}

// Read width/height out of a PNG header. The IHDR chunk starts at
// offset 8 (length) + 4 ("IHDR"), with width then height as big-endian
// 32-bit values at offsets 16 and 20.
function readPngSize(bytes: Buffer): { width: number; height: number } | null {
  if (bytes.length < 24) return null;
  if (bytes.toString("ascii", 12, 16) !== "IHDR") return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

// Walk JPEG markers until a start-of-frame marker gives the size.
// Each segment is: 0xFF, marker byte, 16-bit big-endian length
// (length includes its own two bytes). A frame segment holds one
// precision byte, then height and width as big-endian 16-bit values.
function readJpegSize(bytes: Buffer): { width: number; height: number } | null {
  let pos = 2; // skip the SOI marker
  while (pos + 9 < bytes.length) {
    if (bytes[pos] !== 0xff) return null;
    const marker = bytes[pos + 1];
    // Standalone markers carry no length field.
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
      pos += 2;
      continue;
    }
    const segmentLen = bytes.readUInt16BE(pos + 2);
    if (segmentLen < 2) return null;
    const isFrame =
      marker >= 0xc0 &&
      marker <= 0xcf &&
      marker !== 0xc4 && // DHT: Huffman table, not a frame
      marker !== 0xc8 && // JPG: reserved, not a frame
      marker !== 0xcc; // DAC: arithmetic coding, not a frame
    if (isFrame) {
      return {
        height: bytes.readUInt16BE(pos + 5),
        width: bytes.readUInt16BE(pos + 7),
      };
    }
    pos += 2 + segmentLen;
  }
  return null;
}

// Check one copied file against every gate, collecting one message
// per violation found.
function checkGates(fileName: string, bytes: Buffer): string[] {
  const problems: string[] = [];

  if (bytes.length > MAX_BYTES) {
    problems.push(
      `${fileName}: size ${bytes.length} bytes exceeds the ${MAX_BYTES} byte limit`,
    );
  }

  const isPng = startsWith(bytes, PNG_MAGIC);
  const isJpeg = startsWith(bytes, JPEG_MAGIC);
  if (!isPng && !isJpeg) {
    problems.push(`${fileName}: not a PNG or JPEG file (unrecognised magic bytes)`);
    return problems;
  }

  const size = isPng ? readPngSize(bytes) : readJpegSize(bytes);
  if (size === null) {
    problems.push(`${fileName}: could not read image dimensions from the header`);
    return problems;
  }
  if (size.width > MAX_SIDE_PX) {
    problems.push(
      `${fileName}: width ${size.width}px exceeds the ${MAX_SIDE_PX}px limit ` +
        `(image is ${size.width}x${size.height}px)`,
    );
  }
  if (size.height > MAX_SIDE_PX) {
    problems.push(
      `${fileName}: height ${size.height}px exceeds the ${MAX_SIDE_PX}px limit ` +
        `(image is ${size.width}x${size.height}px)`,
    );
  }
  return problems;
}

// The copy is only trustworthy if nothing was lost on the way: the
// destination must hold exactly as many bytes as the source.
function checkCopyIntegrity(
  fileName: string,
  sourceBytes: number,
  copiedBytes: number,
): string[] {
  if (sourceBytes !== copiedBytes) {
    return [
      `${fileName}: copy is incomplete (source ${sourceBytes} bytes, ` +
        `copied ${copiedBytes} bytes)`,
    ];
  }
  return [];
}

function main(): void {
  const source = join(scriptDir(), "entry.png");
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const dest = join(outDir, "entry.png");
  copyFileSync(source, dest);

  const copied = readFileSync(dest);
  const sourceBytes = readFileSync(source).length;
  const problems = [
    ...checkCopyIntegrity("entry.png", sourceBytes, copied.length),
    ...checkGates("entry.png", copied),
  ];
  for (const problem of problems) {
    console.error(`gate violation: ${problem}`);
  }
}

main();
