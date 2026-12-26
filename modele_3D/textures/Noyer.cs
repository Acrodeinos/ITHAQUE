// Intérieur du dressing de la chambre 1 : décor bois imitation noyer, d'après l'échantillon choisi par le propriétaire.
// Texture dessinée (aucune photo) et répétable. Elle couvre 600 mm en largeur et 1200 mm en hauteur ; le fil court dans le
// sens de la hauteur (la page la tourne pour les étagères). Noyer clair : lames de tons voisins, veines en flamme peu
// marquées, liseré sombre à la jointure des lames, et surtout les pores du bois, milliers de petits traits fins et courts.
// PowerShell, depuis le dossier modele_3D\textures :
//   Add-Type -TypeDefinition (Get-Content -Raw -Encoding UTF8 .\Noyer.cs) -ReferencedAssemblies System.Drawing,System.Core
//   [TextureNoyer]::Fabriquer("$PWD")
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;

public static class TextureNoyer
{
    const int W = 1024, H = 2048;                      // 0,59 mm par point ; puissances de deux, exigées par la page
    static readonly double[] Bords = { 0.0, 0.40, 0.62, 1.0 };              // trois lames
    static readonly double[] Tons = { 1.03, 0.93, 1.0 };                    // nuance de chacune
    static readonly double[] Axes = { 0.21, 0.53, 0.79 };                   // axe de la flamme

    public static void Fabriquer(string dossier)
    {
        var r = new Random(2026);
        var lent = Grille(r, 4, 3); var nuage = Grille(r, 7, 5); var trouble = Grille(r, 40, 6); var fil = Grille(r, 512, 32);
        var k = new double[W * H];                     // 0 bois clair, 1 brun foncé
        var ton = new double[W * H];
        for (int y = 0; y < H; y++)
            for (int x = 0; x < W; x++)
            {
                double u = (x + .5) / W, v = (y + .5) / H, uu = u + 0.012 * (Bruit(lent, u, v) - 0.5);
                int b = uu < Bords[1] ? 0 : uu < Bords[2] ? 1 : 2;
                double du = (uu - Axes[b]) / 0.2, dv = v - 0.27 * b;
                // cernes coupés à plat : flammes allongées au milieu de la lame, veines droites et serrées sur ses bords
                double c = 5.5 * Math.Sqrt(du * du + 0.05) * (1.0 + 0.10 * Math.Cos(2 * Math.PI * dv)) + 0.9 * Math.Cos(2 * Math.PI * dv) + 0.5 * (Bruit(trouble, uu, v) - 0.5);
                double f = c - Math.Floor(c), cerne = Lisse(0.35, 0.88, f) * (1 - Lisse(0.90, 1.0, f));
                double jo = Math.Min(Math.Abs(uu - Bords[1]), Math.Abs(uu - Bords[2])); jo = Math.Min(jo, Math.Min(Math.Abs(uu), Math.Abs(1 - uu)));
                double lisere = Math.Exp(-jo * jo / 0.000012) * (0.35 + 0.65 * Lisse(0.35, 0.7, Bruit(nuage, u + 0.4, v)));
                k[y * W + x] = 0.17 * cerne * (0.5 + 0.9 * Bruit(nuage, u, v)) + 0.42 * lisere + 0.10 * (Bruit(fil, u, v) - 0.5);
                ton[y * W + x] = Tons[b] * (1 + 0.05 * (Bruit(nuage, u + 0.2, v + 0.3) - 0.5));
            }
        // pores : traits d'un demi-millimètre à un millimètre de large, de 5 à 40 mm de long, plus serrés dans les veines sombres
        for (int n = 0; n < 26000; n++)
        {
            double x0 = r.NextDouble() * W, y0 = r.NextDouble() * H;
            if (r.NextDouble() > 0.45 + 2.6 * Math.Max(0, k[(int)y0 * W + (int)x0])) continue;
            double L = 8 + 60 * Math.Pow(r.NextDouble(), 2.2), force = 0.14 + 0.34 * Math.Pow(r.NextDouble(), 2.0), l = 0.6 + 0.45 * r.NextDouble(), pente = 0.012 * (r.NextDouble() - 0.5);
            for (int i = 0; i < (int)L; i++)
            {
                double bout = Math.Min(1, 4 * Math.Min(i + 1, L - i) / L), xc = x0 + pente * i + 0.35 * Math.Sin((y0 + i) / 23.0);
                int yy = ((int)y0 + i) % H;
                for (int dx = -1; dx <= 1; dx++)
                {
                    double d = Math.Abs(Math.Floor(xc) + dx + .5 - xc); double a = force * bout * Math.Max(0, 1 - d / (l + .5));
                    int o = yy * W + ((((int)Math.Floor(xc) + dx) % W) + W) % W; k[o] = Math.Max(k[o], k[o] * 0.6 + a);
                }
            }
        }
        var p = new byte[W * H * 3];
        for (int i = 0; i < W * H; i++)
        {
            double q = Math.Max(-0.06, Math.Min(0.85, k[i])), t = ton[i];
            int o = i * 3;                             // ordre bleu, vert, rouge ; du noyer clair au brun foncé des pores
            p[o] = Borne((136 * (1 - q) + 64 * q) * t); p[o + 1] = Borne((165 * (1 - q) + 82 * q) * t); p[o + 2] = Borne((193 * (1 - q) + 104 * q) * t);
        }
        using (var img = new Bitmap(W, H, PixelFormat.Format24bppRgb))
        {
            var d = img.LockBits(new Rectangle(0, 0, W, H), ImageLockMode.WriteOnly, PixelFormat.Format24bppRgb);
            for (int y = 0; y < H; y++) Marshal.Copy(p, y * W * 3, new IntPtr(d.Scan0.ToInt64() + (long)y * d.Stride), W * 3);
            img.UnlockBits(d);
            img.Save(Path.Combine(dossier, "noyer_dressing.jpg"), Jpeg(), Qualite(66));
            using (var web = new Bitmap(W / 2, H / 2, PixelFormat.Format24bppRgb))
            {
                using (var g = Graphics.FromImage(web))
                {
                    g.InterpolationMode = InterpolationMode.HighQualityBicubic; g.PixelOffsetMode = PixelOffsetMode.HighQuality;
                    // image répétée au-delà de ses bords : sinon la réduction les assombrit et dessine un trait à chaque raccord
                    using (var bords = new ImageAttributes()) { bords.SetWrapMode(WrapMode.Tile); g.DrawImage(img, new Rectangle(0, 0, web.Width, web.Height), 0, 0, img.Width, img.Height, GraphicsUnit.Pixel, bords); }
                }
                web.Save(Path.Combine(dossier, "noyer_dressing_web.jpg"), Jpeg(), Qualite(58));
            }
        }
    }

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
