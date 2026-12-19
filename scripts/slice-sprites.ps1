param(
  [Parameter(Mandatory=$true)][string]$InputPath,
  [Parameter(Mandatory=$true)][string]$Prefix,
  [ValidateSet('green','magenta')][string]$KeyMode = 'green',
  [string]$WebOutDir = 'docs\sprites',
  [string]$SvgOutDir = 'assets\sprites'
)

Add-Type -AssemblyName System.Drawing

$csharp = @"
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;

public static class SpriteSlicer {
    private static bool IsKey(byte r, byte g, byte b, bool isMagenta, int tol) {
        if (!isMagenta) {
            int maxRB = Math.Max(r, b);
            return g > 95 && (g - maxRB) > tol;
        } else {
            int minRB = Math.Min(r, b);
            return r > 105 && b > 105 && (minRB - g) > tol;
        }
    }

    private static float KeyStrength(byte r, byte g, byte b, bool isMagenta) {
        if (!isMagenta) {
            return g - Math.Max(r, b);
        } else {
            return Math.Min(r, b) - g;
        }
    }

    public static void ProcessSheet(string inputPath, string prefix, string keyMode, string webOutDir, string svgOutDir) {
        bool isMagenta = keyMode == "magenta";
        Directory.CreateDirectory(webOutDir);
        Directory.CreateDirectory(svgOutDir);

        using (Bitmap orig = new Bitmap(inputPath))
        using (Bitmap bmp = new Bitmap(orig.Width, orig.Height, PixelFormat.Format32bppArgb)) {
            using (Graphics g = Graphics.FromImage(bmp)) {
                g.DrawImage(orig, 0, 0, orig.Width, orig.Height);
            }

            int w = bmp.Width;
            int h = bmp.Height;
            BitmapData data = bmp.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
            int bytes = Math.Abs(data.Stride) * h;
            byte[] px = new byte[bytes];
            Marshal.Copy(data.Scan0, px, 0, bytes);
            int stride = data.Stride;

            bool[] isBg = new bool[w * h];
            Queue<int> q = new Queue<int>();

            Action<int, int> tryEnqueue = (x, y) => {
                if (x < 0 || x >= w || y < 0 || y >= h) return;
                int idx = y * w + x;
                if (isBg[idx]) return;
                int off = y * stride + x * 4;
                byte b = px[off], g = px[off + 1], r = px[off + 2];
                if (IsKey(r, g, b, isMagenta, 42)) {
                    isBg[idx] = true;
                    q.Enqueue(idx);
                }
            };

            // Seed BFS from image borders + vertical divider lines (1/3 and 2/3)
            for (int x = 0; x < w; x++) { tryEnqueue(x, 0); tryEnqueue(x, h - 1); }
            for (int y = 0; y < h; y++) {
                tryEnqueue(0, y);
                tryEnqueue(w - 1, y);
                tryEnqueue(w / 3, y);
                tryEnqueue((2 * w) / 3, y);
            }

            while (q.Count > 0) {
                int cur = q.Dequeue();
                int cx = cur % w;
                int cy = cur / w;
                tryEnqueue(cx - 1, cy);
                tryEnqueue(cx + 1, cy);
                tryEnqueue(cx, cy - 1);
                tryEnqueue(cx, cy + 1);
            }

            // Also key isolated interior pockets of pure chroma (e.g., between arms/legs)
            for (int y = 0; y < h; y++) {
                for (int x = 0; x < w; x++) {
                    int idx = y * w + x;
                    if (isBg[idx]) continue;
                    int off = y * stride + x * 4;
                    if (IsKey(px[off + 2], px[off + 1], px[off], isMagenta, 68)) {
                        isBg[idx] = true;
                    }
                }
            }

            // Apply transparency + 2-pixel fringe alpha feathering & color despill
            for (int y = 0; y < h; y++) {
                for (int x = 0; x < w; x++) {
                    int idx = y * w + x;
                    int off = y * stride + x * 4;
                    if (isBg[idx]) {
                        px[off + 3] = 0;
                        continue;
                    }
                    // Check 2-px neighborhood for bg adjacency
                    bool nearBg = false;
                    for (int dy = -2; dy <= 2 && !nearBg; dy++) {
                        int ny = y + dy;
                        if (ny < 0 || ny >= h) continue;
                        for (int dx = -2; dx <= 2; dx++) {
                            int nx = x + dx;
                            if (nx < 0 || nx >= w) continue;
                            if (isBg[ny * w + nx]) { nearBg = true; break; }
                        }
                    }
                    if (nearBg) {
                        byte b = px[off], g = px[off + 1], r = px[off + 2];
                        float strength = KeyStrength(r, g, b, isMagenta);
                        if (strength > 10f) {
                            float alphaF = Math.Max(0f, Math.Min(1f, 1f - (strength - 10f) / 36f));
                            px[off + 3] = (byte)(alphaF * 255);
                        }
                        // Despill chroma color cast on edges
                        if (!isMagenta) {
                            byte cap = (byte)Math.Min(255, (r + b) / 2 + 8);
                            if (g > cap) px[off + 1] = cap;
                        } else {
                            byte cap = (byte)Math.Min(255, g + 20);
                            if (r > cap && b > cap) {
                                px[off + 2] = (byte)Math.Min(r, (r + g) / 2);
                                px[off] = (byte)Math.Min(b, (b + g) / 2);
                            }
                        }
                    }
                }
            }

            // Global gentle green despill on non-green-costume sheets (removes translucent ribbon tint)
            if (!isMagenta) {
                for (int y = 0; y < h; y++) {
                    for (int x = 0; x < w; x++) {
                        int idx = y * w + x;
                        if (isBg[idx]) continue;
                        int off = y * stride + x * 4;
                        byte b = px[off], g = px[off + 1], r = px[off + 2];
                        int maxRB = Math.Max(r, b);
                        if (g > maxRB + 6) {
                            px[off + 1] = (byte)Math.Min(255, maxRB + 6);
                        }
                    }
                }
            }

            Marshal.Copy(px, 0, data.Scan0, bytes);
            bmp.UnlockBits(data);

            // Compute column occupancy to find optimal 3-panel split boundaries
            int[] colCount = new int[w];
            for (int y = 0; y < h; y++) {
                for (int x = 0; x < w; x++) {
                    if (px[y * stride + x * 4 + 3] > 25) colCount[x]++;
                }
            }

            int cut1 = FindValley(colCount, (int)(w * 0.22), (int)(w * 0.44), w / 3);
            int cut2 = FindValley(colCount, (int)(w * 0.56), (int)(w * 0.78), (2 * w) / 3);

            string[] stages = new[] { "baby", "teen", "queen" };
            int[] xStarts = new[] { 0, cut1, cut2 };
            int[] xEnds = new[] { cut1, cut2, w };

            for (int s = 0; s < 3; s++) {
                int minX = xEnds[s], maxX = xStarts[s], minY = h, maxY = 0;
                for (int y = 0; y < h; y++) {
                    for (int x = xStarts[s]; x < xEnds[s]; x++) {
                        if (px[y * stride + x * 4 + 3] > 30) {
                            if (x < minX) minX = x;
                            if (x > maxX) maxX = x;
                            if (y < minY) minY = y;
                            if (y > maxY) maxY = y;
                        }
                    }
                }
                if (maxX <= minX || maxY <= minY) {
                    throw new Exception("Empty slice for " + prefix + "-" + stages[s]);
                }

                int pad = 6;
                minX = Math.Max(0, minX - pad);
                minY = Math.Max(0, minY - pad);
                maxX = Math.Min(w - 1, maxX + pad);
                maxY = Math.Min(h - 1, maxY + pad);
                Rectangle cropRect = new Rectangle(minX, minY, maxX - minX + 1, maxY - minY + 1);

                SaveResized(bmp, cropRect, 360, Path.Combine(webOutDir, prefix + "-" + stages[s] + ".png"));
                SaveResized(bmp, cropRect, 200, Path.Combine(svgOutDir, prefix + "-" + stages[s] + ".png"));
                Console.WriteLine(string.Format("Sliced {0}-{1}: crop={2}x{3}", prefix, stages[s], cropRect.Width, cropRect.Height));
            }
        }
    }

    private static int FindValley(int[] colCount, int from, int to, int fallback) {
        int bestX = fallback;
        int bestVal = int.MaxValue;
        for (int x = from; x <= to; x++) {
            int val = colCount[x];
            if (val < bestVal || (val == bestVal && Math.Abs(x - fallback) < Math.Abs(bestX - fallback))) {
                bestVal = val;
                bestX = x;
            }
        }
        return bestX;
    }

    private static void SaveResized(Bitmap src, Rectangle crop, int maxHeight, string outPath) {
        double scale = Math.Min(1.0, (double)maxHeight / crop.Height);
        int nw = Math.Max(1, (int)Math.Round(crop.Width * scale));
        int nh = Math.Max(1, (int)Math.Round(crop.Height * scale));
        using (Bitmap dst = new Bitmap(nw, nh, PixelFormat.Format32bppArgb)) {
            using (Graphics g = Graphics.FromImage(dst)) {
                g.Clear(Color.Transparent);
                g.CompositingQuality = CompositingQuality.HighQuality;
                g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                g.SmoothingMode = SmoothingMode.HighQuality;
                g.PixelOffsetMode = PixelOffsetMode.HighQuality;
                g.DrawImage(src, new Rectangle(0, 0, nw, nh), crop, GraphicsUnit.Pixel);
            }
            dst.Save(outPath, ImageFormat.Png);
        }
    }
}
"@

Add-Type -TypeDefinition $csharp -ReferencedAssemblies System.Drawing
[SpriteSlicer]::ProcessSheet($InputPath, $Prefix, $KeyMode, $WebOutDir, $SvgOutDir)
