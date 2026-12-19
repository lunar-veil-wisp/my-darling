/**
 * Pixel-art to SVG compiler.
 * Converts 2D ASCII pixel grids + color palettes into run-length merged SVG <rect> elements
 * for ultra-crisp, tiny vector pixel art compatible with GitHub README image proxying.
 */

/**
 * Compile a string-array pixel matrix into compact SVG <rect> markup.
 * Adjacent pixels of the same color on the same row are merged into a single <rect>.
 *
 * @param {string[]} grid - Array of equal-length strings representing pixel rows.
 * @param {Record<string, string>} palette - Map from single-char key to hex/css color.
 * @param {object} [opts]
 * @param {number} [opts.pixelSize=5] - Width/height of each pixel in SVG units.
 * @param {number} [opts.offsetX=0] - Horizontal offset in SVG units.
 * @param {number} [opts.offsetY=0] - Vertical offset in SVG units.
 * @returns {string} SVG rect elements joined by newlines.
 */
export function renderPixelGrid(grid, palette, opts = {}) {
  const pixelSize = opts.pixelSize ?? 5;
  const offsetX = opts.offsetX ?? 0;
  const offsetY = opts.offsetY ?? 0;
  const rects = [];

  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      const fill = palette[ch];
      if (!fill) {
        x++;
        continue;
      }
      let run = 1;
      while (x + run < row.length && row[x + run] === ch) {
        run++;
      }
      const rx = offsetX + x * pixelSize;
      const ry = offsetY + y * pixelSize;
      const rw = run * pixelSize;
      rects.push(
        `<rect x="${rx}" y="${ry}" width="${rw}" height="${pixelSize}" fill="${fill}"/>`
      );
      x += run;
    }
  }

  return rects.join('');
}

/**
 * Escape text safely for SVG XML content.
 * @param {string} value
 * @returns {string}
 */
export function escapeXml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
