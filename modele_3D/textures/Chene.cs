// Plateau en chêne massif teinté brun foncé : texture dessinée (aucune photo) et répétable.
// Elle couvre 800 mm en largeur et 2000 mm en longueur ; les lames courent dans le sens de la longueur.
// PowerShell, depuis le dossier modele_3D\textures :
//   Add-Type -TypeDefinition (Get-Content -Raw -Encoding UTF8 .\Chene.cs) -ReferencedAssemblies System.Drawing,System.Core
//   [TextureChene]::Fabriquer("$PWD")
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;

public static class TextureChene
{
    const int W = 512, H = 1024, LAMES = 8;

    public static void Fabriquer(string dossier)
    {
        var r = new Random(800);
        var grain = Grille(r, 256, 32);      // fil du bois : fin en travers, très étiré en long
        var nuage = Grille(r, 32, 32);       // marbrures de teinte
        var pores = Grille(r, 512, 256);
        // chaque lame : deux ou trois longueurs aboutées, de teintes différentes
        var coupes = new int[LAMES][];
        var teinte = new double[LAMES][];
        for (int i = 0; i < LAMES; i++)
        {
            int n = r.Next(2, 4), d = r.Next(H);
            coupes[i] = Enumerable.Range(0, n).Select(k => (d + k * H / n + r.Next(-70, 70) + H) % H).OrderBy(v => v).ToArray();
            teinte[i] = Enumerable.Range(0, n).Select(k => 0.82 + r.NextDouble() * 0.34).ToArray();
        }
        var p = new byte[W * H * 3];
        for (int y = 0; y < H; y++)
            for (int x = 0; x < W; x++)
            {
                int l = x * LAMES / W;
                var c = coupes[l];
                int s = c.Length - 1, joint = H;
                for (int k = 0; k < c.Length; k++)
                {
                    if (y >= c[k]) s = k;
                    joint = Math.Min(joint, Math.Min(Math.Abs(y - c[k]), H - Math.Abs(y - c[k])));
                }
                double u = (double)x / W, v = (double)y / H;
                double deforme = Bruit(nuage, u * 3 + s * 0.37, v * 5 + l * 0.61);
                double fil = Bruit(grain, u + deforme * 0.035 + s * 0.13 + l * 0.07, v * 2 + s * 0.29);
                double veine = Math.Pow(Math.Abs(Math.Sin((fil * 4.2 + deforme * 2.1) * Math.PI)), 6);
                double t = teinte[l][s] * (0.80 + 0.42 * fil + 0.22 * (deforme - 0.5)) - 0.20 * veine;
                if (Bruit(pores, u, v) > 0.74) t -= 0.13;
                bool bord = x * LAMES % W < LAMES || joint < 1;
                if (bord) t *= 0.72;
                int o = (y * W + x) * 3;
                p[o] = Borne(39 * t); p[o + 1] = Borne(57 * t); p[o + 2] = Borne(91 * t);   // ordre bleu, vert, rouge
            }
        using (var img = new Bitmap(W, H, PixelFormat.Format24bppRgb))
        {
            var d = img.LockBits(new Rectangle(0, 0, W, H), ImageLockMode.WriteOnly, PixelFormat.Format24bppRgb);
            for (int y = 0; y < H; y++) Marshal.Copy(p, y * W * 3, new IntPtr(d.Scan0.ToInt64() + (long)y * d.Stride), W * 3);
            img.UnlockBits(d);
            img.Save(Path.Combine(dossier, "chene_brun.jpg"), Jpeg(), Qualite(84));
            using (var web = new Bitmap(128, 256, PixelFormat.Format24bppRgb))
            {
                using (var g = Graphics.FromImage(web))
                {
                    g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                    g.PixelOffsetMode = PixelOffsetMode.HighQuality;
                    g.DrawImage(img, 0, 0, 128, 256);
                }
                web.Save(Path.Combine(dossier, "chene_brun_web.jpg"), Jpeg(), Qualite(55));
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
