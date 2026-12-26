// Casier du garage en contreplaqué de bouleau : deux textures dessinées (aucune photo) et répétables.
// - contreplaque.jpg : la face, un panneau de 1220 mm sur 2440 mm ; le fil court dans la longueur. Placage déroulé : larges
//   veines en flamme aux bords nets, fil fin, petits traits bruns du bouleau, quelques nœuds.
// - chant_contreplaque.jpg : le chant, 19 mm d'épaisseur sur 152 mm de long : onze plis collés, tour à tour clairs (fil
//   en long) et sombres (bois de bout), avec leurs joints de colle.
// PowerShell, depuis le dossier modele_3D\textures :
//   Add-Type -TypeDefinition (Get-Content -Raw -Encoding UTF8 .\Contreplaque.cs) -ReferencedAssemblies System.Drawing,System.Core
//   [TextureContreplaque]::Fabriquer("$PWD")
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;

public static class TextureContreplaque
{
    const int W = 1024, H = 2048;                       // puissances de deux, exigées par la page

    public static void Fabriquer(string dossier)
    {
        var r = new Random(1220);
        var lent = Grille(r, 5, 4); var moyen = Grille(r, 11, 16); var fil = Grille(r, 256, 24); var nuage = Grille(r, 8, 9);
        var noeuds = Enumerable.Range(0, 3).Select(i => new[] { r.NextDouble(), r.NextDouble(), 0.005 + r.NextDouble() * 0.006 }).ToArray();
        var k = new double[W * H]; var t = new double[W * H];
        for (int y = 0; y < H; y++)
            for (int x = 0; x < W; x++)
            {
                double u = (x + .5) / W, v = (y + .5) / H;
                double ondule = 2.6 * (Bruit(lent, u, v) - 0.5) + 0.5 * (Bruit(moyen, u, v) - 0.5), c = u * 15 + ondule, dn = 1e9;
                foreach (var n in noeuds)
                {
                    double dx = Proche(u - n[0]), dy = Proche(v - n[1]) * 2, d = Math.Sqrt(dx * dx + dy * dy), e = d / (n[2] * 6);
                    c += 1.3 * Math.Exp(-e * e); dn = Math.Min(dn, d / n[2]);
                }
                double f = c - Math.Floor(c), ete = Lisse(0.30, 0.92, f) * (1 - Lisse(0.94, 1.0, f));   // bois d'été, net d'un côté
                double g = c * 4 - Math.Floor(c * 4), fin = Lisse(0.7, 0.95, g) * (1 - Lisse(0.95, 1.0, g));
                double b = 0.40 * ete + 0.10 * fin + 0.16 * (Bruit(fil, u + ondule * 0.004, v) - 0.5);
                if (dn < 1.5) b = Math.Max(b, 0.95 * (1 - Lisse(0.5, 1.5, dn)));
                k[y * W + x] = b; t[y * W + x] = 1 + 0.07 * (Bruit(nuage, u, v) - 0.5);
            }
        for (int n = 0; n < 5200; n++)                  // petits traits bruns du bouleau, dans le sens du fil
        {
            double x0 = r.NextDouble() * W, y0 = r.NextDouble() * H, L = 3 + 16 * Math.Pow(r.NextDouble(), 2), a = 0.10 + 0.22 * r.NextDouble();
            for (int i = 0; i < (int)L; i++) { int o = (((int)y0 + i) % H) * W + (int)x0; k[o] = k[o] * 0.7 + a; }
        }
        var p = new byte[W * H * 3];
        for (int i = 0; i < W * H; i++)
        {
            double q = Math.Max(-0.1, Math.Min(1, k[i])); int o = i * 3;
            p[o] = Borne((146 * (1 - q) + 74 * q) * t[i]); p[o + 1] = Borne((186 * (1 - q) + 120 * q) * t[i]); p[o + 2] = Borne((216 * (1 - q) + 164 * q) * t[i]);
        }
        using (var img = Image(p, W, H))
        {
            img.Save(Path.Combine(dossier, "contreplaque.jpg"), Jpeg(), Qualite(66));
            Reduite(img, 2).Save(Path.Combine(dossier, "contreplaque_web.jpg"), Jpeg(), Qualite(52));
        }

        // chant : 64 points pour 19 mm, 256 points pour 152 mm
        const int w = 64, h = 256, PLIS = 11;
        var grain = Grille(r, 64, 128); var long_ = Grille(r, 64, 10);
        var c2 = new byte[w * h * 3];
        for (int y = 0; y < h; y++)
            for (int x = 0; x < w; x++)
            {
                double u = (x + .5) / w, v = (y + .5) / h, z = u * PLIS; int pli = (int)z; double e = z - pli;
                bool bout = pli % 2 == 1;               // bois de bout : plus sombre et piqueté ; fil en long : clair et rayé
                double q = bout ? 0.62 + 0.45 * (Bruit(grain, u, v) - 0.5) : 0.10 + 0.22 * (Bruit(long_, u, v) - 0.5);
                double colle = Math.Min(e, 1 - e); if (pli > 0 || e > 0.5) q += 0.35 * (1 - Lisse(0.0, 0.16, colle));
                q = Math.Max(0, Math.Min(1, q)); int o = (y * w + x) * 3;
                c2[o] = Borne(150 * (1 - q) + 66 * q); c2[o + 1] = Borne(190 * (1 - q) + 104 * q); c2[o + 2] = Borne(220 * (1 - q) + 142 * q);
            }
        using (var img = Image(c2, w, h)) foreach (var s in new[] { "", "_web" }) img.Save(Path.Combine(dossier, "chant_contreplaque" + s + ".jpg"), Jpeg(), Qualite(80));
    }

    static Bitmap Image(byte[] p, int w, int h)
    {
        var img = new Bitmap(w, h, PixelFormat.Format24bppRgb);
        var d = img.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.WriteOnly, PixelFormat.Format24bppRgb);
        for (int y = 0; y < h; y++) Marshal.Copy(p, y * w * 3, new IntPtr(d.Scan0.ToInt64() + (long)y * d.Stride), w * 3);
        img.UnlockBits(d); return img;
    }

    static Bitmap Reduite(Bitmap img, int n)
    {
        var web = new Bitmap(img.Width / n, img.Height / n, PixelFormat.Format24bppRgb);
        // image répétée au-delà de ses bords : sinon la réduction les assombrit et dessine un trait à chaque raccord
        using (var g = Graphics.FromImage(web)) using (var bords = new ImageAttributes()) { g.InterpolationMode = InterpolationMode.HighQualityBicubic; g.PixelOffsetMode = PixelOffsetMode.HighQuality; bords.SetWrapMode(WrapMode.Tile); g.DrawImage(img, new Rectangle(0, 0, web.Width, web.Height), 0, 0, img.Width, img.Height, GraphicsUnit.Pixel, bords); }
        return web;
    }

    static double Proche(double d) { return d - Math.Round(d); }        // écart le plus court sur une texture qui se répète
    static double Lisse(double a, double b, double x) { double t = Math.Max(0, Math.Min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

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
