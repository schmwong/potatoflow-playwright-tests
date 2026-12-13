/**
 * @fileoverview Test data: small pictures made in memory for the logo picker (contract 5.2i), so no picture file is kept in the
 * repository. Each is a file as `setInputFiles` takes it: a name, a media type and the bytes.
 * @module support/data/pictures
 *
 * Nothing here is a real logo. The PNG is a plain coloured block; the SVGs are a few shapes; the refused files are made to be
 * refused by the first check the picker makes (the size, or what the bytes are).
 */
import { deflateSync } from 'node:zlib';

export interface PictureFile {
  name: string;
  mimeType: string;
  buffer: Buffer;
}

/** The text an SVG that tries to run something or to reach outside is made of. A test looks for what the picker did with it. */
export const SVG_THAT_TRIES_TO_RUN = {
  /** The flag the script would set on the page if it ran. */
  flag: '__svgScriptRan',
  /** The address the SVG asks for: no machine answers here, and nothing should ask. */
  outsideAddress: 'http://svg-reference.invalid/outside.png',
} as const;

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

const crc32 = (bytes: Buffer): number => {
  let c = 0xffffffff;
  for (const byte of bytes) c = CRC_TABLE[(c ^ byte) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

const chunk = (type: string, data: Buffer): Buffer => {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
};

/** A PNG of one colour, `width` by `height` pixels (8 bit RGB). */
const png = (width: number, height: number, [red, green, blue]: [number, number, number]): Buffer => {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // bit depth
  header[9] = 2; // colour type: RGB
  const row = Buffer.concat([Buffer.from([0]), Buffer.from(Array.from({ length: width }, () => [red, green, blue]).flat())]);
  const pixels = Buffer.concat(Array.from({ length: height }, () => row));
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(pixels)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
};

const svgFile = (name: string, markup: string): PictureFile => ({ name, mimeType: 'image/svg+xml', buffer: Buffer.from(markup, 'utf8') });

export const Pictures = {
  /** A small PNG logo (a green block, 120 by 48). */
  aPng: (name = 'logo.png'): PictureFile => ({ name, mimeType: 'image/png', buffer: png(120, 48, [30, 140, 70]) }),

  /** A plain SVG logo: two shapes and nothing else. */
  anSvg: (name = 'logo.svg'): PictureFile =>
    svgFile(name, '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="96" viewBox="0 0 240 96"><rect width="240" height="96" fill="#1f6f43"/><circle cx="48" cy="48" r="30" fill="#ffffff"/></svg>'),

  /** An SVG with a script, an `onload` handler and a reference to a picture outside: the picker is to draw it without them. */
  anSvgThatTriesToRun: (name = 'tricky.svg'): PictureFile =>
    svgFile(
      name,
      `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="240" height="96" viewBox="0 0 240 96" onload="window.${SVG_THAT_TRIES_TO_RUN.flag}=true">` +
        `<script>window.${SVG_THAT_TRIES_TO_RUN.flag}=true</script>` +
        '<rect width="240" height="96" fill="#7a2a8a"/>' +
        `<image href="${SVG_THAT_TRIES_TO_RUN.outsideAddress}" width="40" height="40"/>` +
        '<circle cx="48" cy="48" r="30" fill="#ffffff"/></svg>',
    ),

  /** A file named like a picture that is plain text: "not a picture we can use". */
  notAPicture: (name = 'notes.png'): PictureFile => ({ name, mimeType: 'image/png', buffer: Buffer.from('This is a note, not a picture.\n', 'utf8') }),

  /** A file just over 10 MB (a PNG's first bytes, then zeros): refused for its size before it is opened. */
  overTenMegabytes: (name = 'huge.png'): PictureFile => ({
    name,
    mimeType: 'image/png',
    buffer: Buffer.concat([png(8, 8, [0, 0, 0]), Buffer.alloc(10 * 1024 * 1024 + 1)]),
  }),
} as const;
