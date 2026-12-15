// Dossier builder for make.fun game entries (Node 22, standard library
// only). buildDossier(dir, caps) reads dir/game and dir/screenshots and
// returns the canonical dossier bytes the grader rebuilds and compares:
// a Game block, then every source file in load order, then the screenshots
// as base64 with their digests.

import { createHash } from 'node:crypto';
import { lstatSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const DOSSIER_SCHEMA = 'makefun/dossier/v1';
export const DOSSIER_MAX_BYTES = 4 * 1024 * 1024;
export const DOSSIER_MAX_IMAGES = 8;
export const INDEX_HTML = 'index.html';
export const INDEX_HTML_MAX_BYTES = 1024 * 1024;
export const GAME_PATH_MAX_BYTES = 1000;

export type DossierLimit =
  | 'text_max_bytes'
  | 'screenshots.max'
  | 'screenshots.max_bytes'
  | 'game_max_files'
  | 'game_max_bytes'
  | 'game_path_max_bytes';

export class DossierError extends Error {
  readonly limit: DossierLimit | null;
  constructor(message: string, limit: DossierLimit | null = null) {
    super(message);
    this.name = 'DossierError';
    this.limit = limit;
  }
}

export interface GameCaps {
  game_max_files?: number;
  game_max_bytes?: number;
  game_path_max_bytes?: number;
}

export interface DossierCaps {
  text_max_bytes: number;
  screenshots?: { max: number; max_bytes: number };
  game_max_files?: number;
  game_max_bytes?: number;
  game_path_max_bytes?: number;
}

export type GameFileClass = 'source' | 'vendored' | 'asset';

export interface GameFile {
  path: string;
  bytes: number;
  cls: GameFileClass;
}

export interface GameTree {
  files: GameFile[];
  directories: string[];
  count: number;
  totalBytes: number;
}

const decoder = new TextDecoder('utf-8');
const codeUnitOrder = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
const utf8Length = (value: string): number => Buffer.byteLength(value, 'utf8');
const asText = (bytes: Uint8Array): string => decoder.decode(bytes);
const digestHex = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');

const SOURCE_NAME = /\.(?:html|js|mjs|css|glsl|vert|frag|wgsl|json)$/i;
const GENERATED_NAME = /\.min\.(?:js|mjs|css)$/i;
const MODULE_NAME = /\.(?:js|mjs)$/i;
const IMAGE_NAME = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/;
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG_MAGIC = [0xff, 0xd8, 0xff];

export function classifyGamePath(path: string): GameFileClass {
  const segments = path.split('/');
  const base = segments[segments.length - 1] ?? '';
  const dirs = segments.slice(0, -1);
  if (dirs.includes('vendor') || GENERATED_NAME.test(base)) return 'vendored';
  return SOURCE_NAME.test(base) ? 'source' : 'asset';
}

export function isSourcePath(path: string): boolean {
  return classifyGamePath(path) === 'source';
}

function resolveGameCaps(caps: GameCaps, who: string): Required<GameCaps> {
  const resolved: Required<GameCaps> = {
    game_max_files: Infinity,
    game_max_bytes: Infinity,
    game_path_max_bytes: GAME_PATH_MAX_BYTES,
  };
  for (const key of ['game_max_files', 'game_max_bytes', 'game_path_max_bytes'] as const) {
    const value = caps[key] as unknown;
    if (value === undefined) continue;
    if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
      throw new TypeError(`${who}: caps.${key} must be a whole number, not ${String(value)}`);
    }
    resolved[key] = value;
  }
  return resolved;
}

export function readGameTree(gameDir: string, caps: GameCaps = {}): GameTree {
  const limits = resolveGameCaps(caps, 'readGameTree');
  let rootStat;
  try {
    rootStat = lstatSync(gameDir);
  } catch {
    throw new DossierError('game/: no such directory: a game is a directory of static files, its index.html at its root');
  }
  if (!rootStat.isDirectory()) {
    throw new DossierError('game/: not a directory (a game is a directory of static files)');
  }
  const files: GameFile[] = [];
  const directories: string[] = [];
  const pending: string[] = [''];
  let count = 0;
  let totalBytes = 0;
  while (pending.length > 0) {
    const rel = pending.pop()!;
    let entries;
    try {
      entries = readdirSync(rel === '' ? gameDir : join(gameDir, rel), { withFileTypes: true });
    } catch (err) {
      throw new DossierError(`game/${rel === '' ? '' : `${rel}/`}: cannot be read (${(err as Error).message})`);
    }
    for (const entry of entries) {
      const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
      const pathBytes = utf8Length(path);
      if (pathBytes > limits.game_path_max_bytes) {
        throw new DossierError(
          `game/${path}: a path of ${pathBytes} bytes, over the ${limits.game_path_max_bytes} allowed (game_path_max_bytes)`,
          'game_path_max_bytes',
        );
      }
      let stat;
      try {
        stat = lstatSync(join(gameDir, path));
      } catch {
        throw new DossierError(`game/${path}: cannot be read`);
      }
      count += 1;
      if (count > limits.game_max_files) {
        throw new DossierError(`game/: holds more than the ${limits.game_max_files} files and directories allowed (game_max_files)`, 'game_max_files');
      }
      if (stat.isDirectory()) {
        directories.push(path);
        pending.push(path);
      } else if (stat.isFile()) {
        totalBytes += stat.size;
        if (totalBytes > limits.game_max_bytes) {
          throw new DossierError(`game/: its files come to more than the ${limits.game_max_bytes} bytes allowed (game_max_bytes)`, 'game_max_bytes');
        }
        files.push({ path, bytes: stat.size, cls: classifyGamePath(path) });
      } else {
        throw new DossierError(`game/${path}: a symbolic link or special file (game/ holds plain files and directories only)`);
      }
    }
  }
  files.sort((a, b) => codeUnitOrder(a.path, b.path));
  directories.sort(codeUnitOrder);
  return { files, directories, count, totalBytes };
}

function readIndexBytes(gameDir: string, tree: GameTree): Uint8Array {
  const indexFile = tree.files.find((file) => file.path === INDEX_HTML);
  if (indexFile === undefined) {
    if (tree.directories.includes(INDEX_HTML)) {
      throw new DossierError('buildDossier: game/index.html: a directory, not the page');
    }
    throw new DossierError('buildDossier: game/index.html: no such file: a game is a directory of static files, its index.html at its root');
  }
  if (indexFile.bytes > INDEX_HTML_MAX_BYTES) {
    throw new DossierError(`buildDossier: game/index.html: ${indexFile.bytes} bytes, over the ${INDEX_HTML_MAX_BYTES} a page may be`);
  }
  try {
    return new Uint8Array(readFileSync(join(gameDir, INDEX_HTML)));
  } catch (err) {
    throw new DossierError(`buildDossier: game/index.html: cannot be read (${(err as Error).message})`);
  }
}

interface ScriptTag {
  src: string | null;
  type: string;
  text: string;
}

function scriptTagsOf(html: string): ScriptTag[] {
  const tags: ScriptTag[] = [];
  const pattern = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(html)) !== null) {
    const attrs = match[1] ?? '';
    const srcMatch = /\bsrc\s*=\s*"([^"]*)"|\bsrc\s*=\s*'([^']*)'/i.exec(attrs);
    const typeMatch = /\btype\s*=\s*"([^"]*)"|\btype\s*=\s*'([^']*)'/i.exec(attrs);
    const src = srcMatch ? (srcMatch[1] ?? srcMatch[2] ?? '') : null;
    const type = (typeMatch ? (typeMatch[1] ?? typeMatch[2] ?? '') : '').trim().toLowerCase();
    if (type === 'importmap') continue;
    tags.push({ src, type, text: src === null ? (match[2] ?? '') : '' });
  }
  return tags;
}

export function sourceImports(source: string): string[] {
  const specifiers: string[] = [];
  for (const line of source.split('\n')) {
    const trimmed = line.trim();
    const importMatch = /^import\s+(?:[^'"]*?\sfrom\s*)?['"]([^'"]+)['"]/.exec(trimmed);
    if (importMatch) {
      specifiers.push(importMatch[1]!);
      continue;
    }
    const exportMatch = /^export\s+(?:\*|\{[^}]*\})\s+from\s*['"]([^'"]+)['"]/.exec(trimmed);
    if (exportMatch) specifiers.push(exportMatch[1]!);
  }
  return specifiers;
}

const URI_SCHEME = /^[A-Za-z][A-Za-z0-9+.-]*:/;

export function isRelativeRef(ref: string): boolean {
  return ref.length > 0 && !URI_SCHEME.test(ref) && !ref.startsWith('//') && !ref.startsWith('/');
}

export function isRelativeSpecifier(specifier: string): boolean {
  return specifier === '.' || specifier === '..' || specifier.startsWith('./') || specifier.startsWith('../');
}

export function resolveGamePath(ref: string, from: string): string | null {
  if (!isRelativeRef(ref)) return null;
  const cut = ref.search(/[?#]/);
  const raw = cut < 0 ? ref : ref.slice(0, cut);
  if (raw === '') return null;
  const parts = from.split('/').slice(0, -1);
  for (const segment of raw.split('/')) {
    if (segment === '' || segment === '.') continue;
    if (segment === '..') {
      if (parts.length === 0) return null;
      parts.pop();
      continue;
    }
    parts.push(segment);
  }
  if (parts.length === 0) return null;
  return parts.join('/');
}

export interface GameSource {
  path: string;
  bytes: Uint8Array;
}

export function importOrder(sources: readonly GameSource[], html: string): string[] {
  const byPath = new Map(sources.map((source) => [source.path, source]));
  const order: string[] = [];
  const seen = new Set<string>();
  const visit = (path: string, walk = true): void => {
    if (seen.has(path) || !MODULE_NAME.test(path) || !byPath.has(path)) return;
    seen.add(path);
    order.push(path);
    if (!walk) return;
    const text = asText(byPath.get(path)!.bytes);
    for (const specifier of sourceImports(text)) {
      if (!isRelativeSpecifier(specifier)) continue;
      const target = resolveGamePath(specifier, path);
      if (target !== null) visit(target);
    }
  };
  for (const tag of scriptTagsOf(html)) {
    if (tag.type !== 'module') {
      if ((tag.type === '' || tag.type.startsWith('text/javascript') || tag.type.startsWith('application/javascript')) && tag.src !== null && isRelativeRef(tag.src)) {
        const target = resolveGamePath(tag.src, INDEX_HTML);
        if (target !== null) visit(target, false);
      }
      continue;
    }
    if (tag.src !== null) {
      const target = isRelativeRef(tag.src) ? resolveGamePath(tag.src, INDEX_HTML) : null;
      if (target !== null) visit(target);
    } else {
      for (const specifier of sourceImports(tag.text)) {
        if (!isRelativeSpecifier(specifier)) continue;
        const target = resolveGamePath(specifier, INDEX_HTML);
        if (target !== null) visit(target);
      }
    }
  }
  return order;
}

export function canonicalJson(value: unknown): string {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') {
    return JSON.stringify(value);
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new TypeError(`canonicalJson: ${value} is not a finite number`);
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) return `[${value.map((item) => canonicalJson(item)).join(',')}]`;
  if (typeof value === 'object') {
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) {
      throw new TypeError('canonicalJson: only plain objects and arrays');
    }
    const record = value as Record<string, unknown>;
    return `{${Object.keys(record)
      .sort(codeUnitOrder)
      .map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`)
      .join(',')}}`;
  }
  throw new TypeError(`canonicalJson: a ${typeof value} has no JSON form`);
}

function countLines(bytes: Uint8Array): number {
  if (bytes.length === 0) return 0;
  let total = 0;
  for (const byte of bytes) if (byte === 0x0a) total += 1;
  return bytes[bytes.length - 1] === 0x0a ? total : total + 1;
}

function fenceFor(body: string): string {
  let longest = 0;
  for (const run of body.match(/`+/g) ?? []) longest = Math.max(longest, run.length);
  return '`'.repeat(Math.max(3, longest + 1));
}

function languageOf(path: string): string {
  const ext = /\.([A-Za-z0-9]+)$/.exec(path)?.[1]?.toLowerCase() ?? '';
  if (ext === 'mjs' || ext === 'js') return 'js';
  if (ext === 'glsl' || ext === 'vert' || ext === 'frag') return 'glsl';
  if (ext === 'wgsl') return 'wgsl';
  if (ext === 'html') return 'html';
  if (ext === 'css') return 'css';
  if (ext === 'json') return 'json';
  return 'text';
}

function extensionOf(path: string): string {
  const base = path.split('/').pop() ?? '';
  const dot = base.lastIndexOf('.');
  return dot > 0 ? base.slice(dot + 1).toLowerCase() : '(none)';
}

function gameBlockLines(tree: GameTree): string[] {
  const sourceFiles = tree.files.filter((file) => file.cls === 'source');
  const vendoredFiles = tree.files.filter((file) => file.cls === 'vendored');
  const assetFiles = tree.files.filter((file) => file.cls === 'asset');
  const sumBytes = (list: readonly GameFile[]): number => list.reduce((sum, file) => sum + file.bytes, 0);
  const lines = [
    '## Game',
    '',
    `Source files: ${sourceFiles.length} (${sumBytes(sourceFiles)} bytes)`,
    `Vendored files: ${vendoredFiles.length} (${sumBytes(vendoredFiles)} bytes)`,
  ];
  if (vendoredFiles.length > 0) {
    const listed = vendoredFiles.slice(0, 24).map((file) => `game/${file.path} (${file.bytes} bytes)`);
    const more = vendoredFiles.length > 24 ? `, and ${vendoredFiles.length - 24} more` : '';
    lines.push(`  ${listed.join(', ')}${more}`);
  }
  const byExtension = new Map<string, { n: number; bytes: number }>();
  for (const file of assetFiles) {
    const ext = extensionOf(file.path);
    const bucket = byExtension.get(ext) ?? { n: 0, bytes: 0 };
    bucket.n += 1;
    bucket.bytes += file.bytes;
    byExtension.set(ext, bucket);
  }
  const assetText = [...byExtension]
    .sort((a, b) => codeUnitOrder(a[0], b[0]))
    .map(([ext, bucket]) => `${ext} ${bucket.n} (${bucket.bytes} bytes)`)
    .join(', ');
  lines.push(`Assets: ${assetText === '' ? 'none' : assetText}`);
  lines.push(`Totals: ${tree.count} files and directories (${tree.totalBytes} bytes)`);
  return lines;
}

const startsWithMagic = (bytes: Uint8Array, magic: readonly number[]): boolean =>
  bytes.length >= magic.length && magic.every((byte, index) => bytes[index] === byte);

export function buildDossier(dir: string, caps: DossierCaps): Uint8Array {
  const maxText = caps.text_max_bytes;
  if (!Number.isSafeInteger(maxText) || maxText <= 0) {
    throw new DossierError(`buildDossier: caps.text_max_bytes must be a positive integer, not ${String(maxText)}`, 'text_max_bytes');
  }
  let maxImages = { n: DOSSIER_MAX_IMAGES, whose: 'a dossier holds' };
  let maxImageBytes = { n: DOSSIER_MAX_BYTES, whose: 'a dossier holds' };
  if (caps.screenshots !== undefined) {
    const shots = caps.screenshots as { max?: unknown; max_bytes?: unknown } | null;
    if (typeof shots !== 'object' || shots === null) {
      throw new DossierError('buildDossier: caps.screenshots must be an object {max, max_bytes}');
    }
    for (const key of ['max', 'max_bytes'] as const) {
      const value = shots[key];
      if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0) {
        throw new DossierError(`buildDossier: caps.screenshots.${key} must be a positive integer, not ${String(value)}`, `screenshots.${key}`);
      }
    }
    if ((shots.max as number) < maxImages.n) maxImages = { n: shots.max as number, whose: 'caps.screenshots.max allows' };
    if ((shots.max_bytes as number) < maxImageBytes.n) maxImageBytes = { n: shots.max_bytes as number, whose: 'caps.screenshots.max_bytes allows' };
  }
  const gameCaps: GameCaps = {};
  for (const key of ['game_max_files', 'game_max_bytes', 'game_path_max_bytes'] as const) {
    const value = caps[key] as unknown;
    if (value === undefined) continue;
    if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
      throw new DossierError(`buildDossier: caps.${key} must be a whole number, not ${String(value)}`, key);
    }
    gameCaps[key] = value;
  }

  const gameDir = join(dir, 'game');
  const tree = readGameTree(gameDir, gameCaps);
  const htmlBytes = readIndexBytes(gameDir, tree);
  const html = asText(htmlBytes);

  const sources = tree.files
    .filter((file) => file.cls === 'source')
    .map((file) => ({ path: file.path, bytes: new Uint8Array(readFileSync(join(gameDir, file.path))) }));
  const byPath = new Map(sources.map((source) => [source.path, source]));
  const ordered = importOrder(sources, html).filter((path) => path !== INDEX_HTML);
  const seenPaths = new Set<string>([INDEX_HTML, ...ordered]);
  const rest = sources.map((source) => source.path).filter((path) => !seenPaths.has(path)).sort(codeUnitOrder);
  const order = [INDEX_HTML, ...ordered, ...rest];

  const shotsDir = join(dir, 'screenshots');
  let shotStat;
  try {
    shotStat = lstatSync(shotsDir);
  } catch {
    throw new DossierError('buildDossier: no screenshots/ directory: an entry hands in 3 or 4 renders of its game, the first by name the cover');
  }
  if (!shotStat.isDirectory()) {
    throw new DossierError('buildDossier: screenshots is not a directory: an entry hands in 3 or 4 renders of its game, the first by name the cover');
  }
  let shotNames: string[];
  try {
    shotNames = readdirSync(shotsDir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
      .map((entry) => entry.name)
      .sort(codeUnitOrder);
  } catch (err) {
    throw new DossierError(`buildDossier: screenshots/ cannot be read (${(err as Error).message})`);
  }
  if (shotNames.length === 0) throw new DossierError('buildDossier: screenshots/ holds no image: the first is the cover');
  if (shotNames.length > maxImages.n) {
    throw new DossierError(`buildDossier: screenshots/ holds ${shotNames.length} files, over the ${maxImages.n} ${maxImages.whose}`, 'screenshots.max');
  }
  const images = shotNames.map((name) => {
    if (!IMAGE_NAME.test(name)) {
      throw new DossierError(`buildDossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
    }
    const size = lstatSync(join(dir, 'screenshots', name)).size;
    if (size > maxImageBytes.n) {
      throw new DossierError(`buildDossier: screenshots/${name} is ${size} bytes, over the ${maxImageBytes.n} ${maxImageBytes.whose}`, 'screenshots.max_bytes');
    }
    const bytes = new Uint8Array(readFileSync(join(dir, 'screenshots', name)));
    if (bytes.length > maxImageBytes.n) {
      throw new DossierError(`buildDossier: screenshots/${name} is ${bytes.length} bytes, over the ${maxImageBytes.n} ${maxImageBytes.whose}`, 'screenshots.max_bytes');
    }
    const mediaType = startsWithMagic(bytes, PNG_MAGIC) ? 'image/png' : startsWithMagic(bytes, JPEG_MAGIC) ? 'image/jpeg' : null;
    if (mediaType === null) throw new DossierError(`buildDossier: screenshots/${name} is neither a PNG nor a JPEG`);
    return { name, media_type: mediaType, sha256: digestHex(bytes), base64: Buffer.from(bytes).toString('base64') };
  });

  interface Section {
    heading: string;
    block: string | null;
    size: number;
    sourceBytes: number;
    path: string;
  }
  const sections: Section[] = order.map((path) => {
    const source = byPath.get(path);
    const lines = source === undefined ? 0 : countLines(source.bytes);
    const byteCount = source === undefined ? 0 : source.bytes.length;
    const heading = `### game/${path} (${lines} ${lines === 1 ? 'line' : 'lines'}, ${byteCount} bytes)\n\n`;
    let block: string | null = null;
    if (source !== undefined && lines > 0) {
      const text = asText(source.bytes);
      const fence = fenceFor(text);
      block = `${fence}${languageOf(path)}\n${text}${text.endsWith('\n') ? '' : '\n'}${fence}\n\n`;
    }
    return { heading, block, size: utf8Length(heading) + (block === null ? 0 : utf8Length(block)), sourceBytes: byteCount, path };
  });

  const head = [...gameBlockLines(tree), '', '## Sources', '', ''].join('\n');
  const cutLine = (files: number, bytes: number): string =>
    `[Cut at ${maxText} bytes: ${files} file${files === 1 ? '' : 's'} and ${bytes} bytes of source left out.]\n`;

  let out = head;
  let used = utf8Length(head);
  let kept = 0;
  for (; kept < sections.length; kept += 1) {
    const section = sections[kept]!;
    const restSections = sections.slice(kept + 1);
    const tail = restSections.length === 0
      ? 0
      : utf8Length(cutLine(restSections.length, restSections.reduce((sum, item) => sum + item.sourceBytes, 0)));
    if (used + section.size + tail > maxText) break;
    out += section.block === null ? section.heading : `${section.heading}${section.block}`;
    used += section.size;
  }
  if (kept < sections.length) {
    const first = sections[kept]!;
    const restSections = sections.slice(kept + 1);
    const restBytes = restSections.reduce((sum, item) => sum + item.sourceBytes, 0);
    const room = maxText - used;
    let partial: string | null = null;
    if (first.block !== null) {
      const source = byPath.get(first.path)!;
      const text = asText(source.bytes);
      const fence = fenceFor(text);
      const totalLines = countLines(source.bytes);
      const textLines = text.split('\n');
      const open = `${fence}${languageOf(first.path)}\n`;
      const close = `${fence}\n\n`;
      const note = (shownCount: number): string => `[${totalLines - shownCount} of this file's ${totalLines} lines not shown.]\n`;
      const fixed = utf8Length(first.heading) + utf8Length(open) + utf8Length(close);
      let best = 0;
      let shownBytes = 0;
      let rawOffset = 0;
      for (let k = 1; k < totalLines; k += 1) {
        shownBytes += utf8Length(textLines[k - 1]!) + 1;
        rawOffset = source.bytes.indexOf(0x0a, rawOffset) + 1;
        const hidden = source.bytes.length - rawOffset;
        if (fixed + shownBytes + utf8Length(note(k)) + utf8Length(cutLine(restSections.length, restBytes + hidden)) <= room) {
          best = k;
        }
      }
      if (best > 0) {
        let rawEnd = 0;
        for (let k = 0; k < best; k += 1) rawEnd = source.bytes.indexOf(0x0a, rawEnd) + 1;
        const headText = textLines.slice(0, best).map((line) => `${line}\n`).join('');
        partial = `${first.heading}${open}${headText}${close}${note(best)}${cutLine(restSections.length, restBytes + (source.bytes.length - rawEnd))}`;
      }
    }
    out += partial ?? cutLine(restSections.length + 1, restBytes + first.sourceBytes);
  }
  if (utf8Length(out) > maxText) {
    throw new DossierError(`buildDossier: caps.text_max_bytes ${maxText} cannot hold even the Game block and the cut line`, 'text_max_bytes');
  }

  const doc = { schema: DOSSIER_SCHEMA, cover: 0, text: out.replace(/\n+$/, '\n'), images };
  const bytes = Buffer.from(canonicalJson(doc), 'utf8');
  if (bytes.length > DOSSIER_MAX_BYTES) {
    throw new DossierError(`buildDossier: the dossier is ${bytes.length} bytes, over the ${DOSSIER_MAX_BYTES} one holds`);
  }
  return new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.length);
}
