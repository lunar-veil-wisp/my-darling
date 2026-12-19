param(
  [Parameter(Mandatory=$true)][string]$InputPath,
  [Parameter(Mandatory=$true)][string]$Prefix,
  [Parameter(Mandatory=$true)][string]$NamesCsv,
  [ValidateSet('green','magenta')][string]$KeyMode = 'green',
  [string]$OutDir = 'docs\sprites\actions'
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

public static class ActionSheetSlicer {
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
        return !isMagenta ? (g - Math.Max(r, b)) : (Math.Min(r, b) - g);
    }

    public static void Process(string inputPath, string prefix, string[] names, string keyMode, string outDir) {
        bool isMagenta = keyMode == "magenta";
        int count = names.Length;
        Directory.CreateDirectory(outDir);

        using (Bitmap orig = new Bitmap(inputPath))
        using (Bitmap bmp = new Bitmap(orig.Width, orig.Height, PixelFormat.Format32bppArgb)) {
            using (Graphics g = Graphics.FromImage(bmp)) g.DrawImage(orig, 0, 0, orig.Width, orig.Height);
            int w = bmp.Width, h = bmp.Height;
            BitmapData data = bmp.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
            int bytes = Math.Abs(data.Stride) * h;
            byte[] px = new byte[bytes];
            Marshal.Copy(data.Scan0, px, 0, bytes);
            int stride = data.Stride;

            bool[] isBg = new bool[w * h];
            Queue<int> q = new Queue<int>();
            Action<int, int> enq = (x, y) => {
                if (x < 0 || x >= w || y < 0 || y >= h) return;
                int idx = y * w + x;
                if (isBg[idx]) return;
                int off = y * stride + x * 4;
                if (IsKey(px[off + 2], px[off + 1], px[off], isMagenta, 40)) {
                    isBg[idx] = true;
                    q.Enqueue(idx);
                }
            };

            for (int x = 0; x < w; x++) { enq(x, 0); enq(x, h - 1); }
            for (int y = 0; y < h; y++) {
                enq(0, y);
                enq(w - 1, y);
                for (int k = 1; k < count; k++) enq((k * w) / count, y);
            }
            while (q.Count > 0) {
                int cur = q.Dequeue();
                int cx = cur % w, cy = cur / w;
                enq(cx - 1, cy); enq(cx + 1, cy); enq(cx, cy - 1); enq(cx, cy + 1);
            }
            // Interior pure chroma pockets (between arms/legs/hair)
            for (int y = 0; y < h; y++) {
                for (int x = 0; x < w; x++) {
                    int idx = y * w + x;
                    if (isBg[idx]) continue;
                    int off = y * stride + x * 4;
                    if (IsKey(px[off + 2], px[off + 1], px[off], isMagenta, 64)) isBg[idx] = true;
                }
            }
            // Edge anti-aliasing + global gentle despill
            for (int y = 0; y < h; y++) {
                for (int x = 0; x < w; x++) {
                    int idx = y * w + x;
                    int off = y * stride + x * 4;
                    if (isBg[idx]) { px[off + 3] = 0; continue; }
                    bool nearBg = false;
                    for (int dy = -2; dy <= 2 && !nearBg; dy++) {
                        int ny = y + dy;
                        if (ny < 0 || ny >= h) continue;
                        for (int dx = -2; dx <= 2; dx++) {
                            int nx = x + dx;
                            if (nx >= 0 && nx < w && isBg[ny * w + nx]) { nearBg = true; break; }
                        }
                    }
                    byte b = px[off], g = px[off + 1], r = px[off + 2];
                    if (nearBg) {
                        float st = KeyStrength(r, g, b, isMagenta);
                        if (st > 10f) {
                            float af = Math.Max(0f, Math.Min(1f, 1f - (st - 10f) / 36f));
                            px[off + 3] = (byte)(af * 255);
                        }
                    }
                    if (!isMagenta) {
                        int maxRB = Math.Max(r, b);
                        if (g > maxRB + 6) px[off + 1] = (byte)Math.Min(255, maxRB + 6);
                    }
                }
            }

            Marshal.Copy(px, 0, data.Scan0, bytes);
            bmp.UnlockBits(data);

            int[] colCount = new int[w];
            for (int y = 0; y < h; y++)
                for (int x = 0; x < w; x++)
                    if (px[y * stride + x * 4 + 3] > 25) colCount[x]++;

            int[] cuts = new int[count + 1];
            cuts[0] = 0;
            cuts[count] = w;
            for (int k = 1; k < count; k++) {
                int nominal = (k * w) / count;
                int span = (int)(w / (count * 3.0));
                int bestX = nominal, bestVal = int.MaxValue;
                for (int x = Math.Max(1, nominal - span); x <= Math.Min(w - 1, nominal + span); x++) {
                    if (colCount[x] < bestVal || (colCount[x] == bestVal && Math.Abs(x - nominal) < Math.Abs(bestX - nominal))) {
                        bestVal = colCount[x];
                        bestX = x;
                    }
                }
                cuts[k] = bestX;
            }

            // Compute consistent crop boxes + uniform sheet scale so paired frames never jump in size
            Rectangle[] crops = new Rectangle[count];
            int maxDim = 1;
            for (int s = 0; s < count; s++) {
                int minX = cuts[s + 1], maxX = cuts[s], minY = h, maxY = 0;
                for (int y = 0; y < h; y++) {
                    for (int x = cuts[s]; x < cuts[s + 1]; x++) {
                        if (px[y * stride + x * 4 + 3] > 30) {
                            if (x < minX) minX = x;
                            if (x > maxX) maxX = x;
                            if (y < minY) minY = y;
                            if (y > maxY) maxY = y;
                        }
                    }
                }
                if (maxX <= minX || maxY <= minY) throw new Exception("Empty pose slice: " + names[s]);
                int pad = 6;
                minX = Math.Max(0, minX - pad); minY = Math.Max(0, minY - pad);
                maxX = Math.Min(w - 1, maxX + pad); maxY = Math.Min(h - 1, maxY + pad);
                crops[s] = new Rectangle(minX, minY, maxX - minX + 1, maxY - minY + 1);
                maxDim = Math.Max(maxDim, Math.Max(crops[s].Width, crops[s].Height));
            }

            double uniformScale = Math.Min(1.0, 260.0 / maxDim);
            for (int s = 0; s < count; s++) {
                int nw = Math.Max(1, (int)Math.Round(crops[s].Width * uniformScale));
                int nh = Math.Max(1, (int)Math.Round(crops[s].Height * uniformScale));
                string dest = Path.Combine(outDir, prefix + "-" + names[s] + ".png");
                using (Bitmap dst = new Bitmap(nw, nh, PixelFormat.Format32bppArgb)) {
                    using (Graphics g = Graphics.FromImage(dst)) {
                        g.Clear(Color.Transparent);
                        g.CompositingQuality = CompositingQuality.HighQuality;
                        g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                        g.SmoothingMode = SmoothingMode.HighQuality;
                        g.DrawImage(bmp, new Rectangle(0, 0, nw, nh), crops[s], GraphicsUnit.Pixel);
                    }
                    dst.Save(dest, ImageFormat.Png);
                }
                Console.WriteLine(string.Format("Action frame {0}-{1}: {2}x{3} -> {4}x{5}", prefix, names[s], crops[s].Width, crops[s].Height, nw, nh));
            }
        }
    }
}
"@

Add-Type -TypeDefinition $csharp -ReferencedAssemblies System.Drawing
$namesArr = $NamesCsv.Split(',') | ForEach-Object { $_.Trim() }
[ActionSheetSlicer]::Process($InputPath, $Prefix, $namesArr, $KeyMode, $OutDir)
