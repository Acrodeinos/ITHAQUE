// Plateau du bureau en hêtre massif : texture dessinée (aucune photo) et répétable.
// Elle couvre 800 mm en largeur et 2000 mm en longueur ; les lames courent dans le sens de la longueur.
// PowerShell, depuis le dossier modele_3D	extures :
//   Add-Type -TypeDefinition (Get-Content -Raw -Encoding UTF8 .Bois.cs) -ReferencedAssemblies System.Drawing,System.Core
//   [TextureBois]::Fabriquer("$PWD")
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;

public static class TextureBois
{
    const int W = 512, H = 1024, LAMES = 8;

    public static void Fabriquer(string dossier)
    {
        var r = new Random(160);
        var grain = Grille(r, 192, 24);      // fil serré et discret du hêtre
        var nuage = Grille(r, 24, 24);       // légères nuances
        var mailles = Grille(r, 256, 128);   // petites mailles en tirets, signature du hêtre
        var teinte = Enumerable.Range(0, LAMES).Select(k => 0.955 + r.NextDouble() * 0.085).ToArray();
        var p = new byte[W * H * 3];
        for (int y = 0; y < H; y++)
            for (int x = 0; x < W; x++)
            {
                int l = x * LAMES / W;
                double u = (double)x / W, v = (double)y / H;
                double deforme = Bruit(nuage, u * 2 + l * 0.37, v * 3 + l * 0.61);
                double fil = Bruit(grain, u + deforme * 0.025 + l * 0.07, v * 2 + l * 0.29);
                double t = teinte[l] + 0.09 * (fil - 0.5) + 0.07 * (deforme - 0.5);
                double m = Bruit(mailles, u + l * 0.13, v * 2);
                if (m > 0.70) t -= (m - 0.70) * 0.55;
                if (x * LAMES % W < LAMES) t *= 0.94;
                int o = (y * W + x) * 3;
                p[o] = Borne(125 * t); p[o + 1] = Borne(176 * t); p[o + 2] = Borne(221 * t);   // ordre bleu, vert, rouge
            }
        using (var img = new Bitmap(W, H, PixelFormat.Format24bppRgb))
        {
            var d = img.LockBits(new Rectangle(0, 0, W, H), ImageLockMode.WriteOnly, PixelFormat.Format24bppRgb);
            for (int y = 0; y < H; y++) Marshal.Copy(p, y * W * 3, new IntPtr(d.Scan0.ToInt64() + (long)y * d.Stride), W * 3);
            img.UnlockBits(d);
            img.Save(Path.Combine(dossier, "hetre.jpg"), Jpeg(), Qualite(84));
            using (var web = new Bitmap(128, 256, PixelFormat.Format24bppRgb))
            {
                using (var g = Graphics.FromImage(web))
                {
                    g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                    g.PixelOffsetMode = PixelOffsetMode.HighQuality;
                    g.DrawImage(img, 0, 0, 128, 256);
                }
                web.Save(Path.Combine(dossier, "hetre_web.jpg"), Jpeg(), Qualite(55));
            }
        }
    }

    static double[,] Grille(Random r, int nx, int ny)
    {
        var g = new double[nx, ny];
        for (int i = 0; i < nx; i++) for (int j = 0; j < ny; j++) g[i, j] = r.NextDouble();
        return g;
    }

    // bruit périodique de période 1 dans les deux sens
    static double Bruit(double[,] g, double u, double v)
    {
        int nx = g.GetLength(0), ny = g.GetLength(1);
        double x = (u - Math.Floor(u)) * nx, y = (v - Math.Floor(v)) * ny;
        int i = (int)x % nx, j = (int)y % ny, i1 = (i + 1) % nx, j1 = (j + 1) % ny;
        double a = x - Math.Floor(x), b = y - Math.Floor(y);
        a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
        return (g[i, j] * (1 - a) + g[i1, j] * a) * (1 - b) + (g[i, j1] * (1 - a) + g[i1, j1] * a) * b;
    }

    static byte Borne(double v) { return (byte)Math.Max(0, Math.Min(255, v)); }
    static ImageCodecInfo Jpeg() { return ImageCodecInfo.GetImageEncoders().First(c => c.MimeType == "image/jpeg"); }
    static EncoderParameters Qualite(long q) { var p = new EncoderParameters(1); p.Param[0] = new EncoderParameter(System.Drawing.Imaging.Encoder.Quality, q); return p; }
}
