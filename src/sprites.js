/**
 * Node.js sprite data-URI loader for GitHub Action / CLI SVG embedding.
 * Reads pre-sliced transparent PNG sprites from assets/sprites/<pet>-<form>.png
 * and caches base64 Data URIs so GitHub README SVGs work 100% offline/self-contained.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SPRITES_DIR = path.resolve(__dirname, '../assets/sprites');
const cache = new Map();

/**
 * Load a transparent PNG sprite as a base64 data URI, or return null if not found.
 * @param {string} petId
 * @param {'baby'|'teen'|'queen'} form
 * @returns {string|null}
 */
export function loadSpriteDataUri(petId, form) {
  const key = `${petId}-${form}`;
  if (cache.has(key)) return cache.get(key);

  const filePath = path.join(SPRITES_DIR, `${key}.png`);
  if (!fs.existsSync(filePath)) {
    cache.set(key, null);
    return null;
  }

  const b64 = fs.readFileSync(filePath).toString('base64');
  const uri = `data:image/png;base64,${b64}`;
  cache.set(key, uri);
  return uri;
}
