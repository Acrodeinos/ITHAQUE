// Bois de châtaignier de la ganivelle et du portillon : textures dessinées (aucune photo) et répétables.
//   chataignier.jpg         bois refendu, fil vertical, gerces et petits nœuds (320 x 1200 mm)
//   chataignier_travers.jpg le même, fil horizontal, pour les traverses (1200 x 320 mm)
//   chataignier_ecorce.jpg  écorce crevassée des poteaux et de quelques lattes (320 x 640 mm)
// PowerShell, depuis le dossier modele_3D/textures :
//   Add-Type -TypeDefinition (Get-Content -Raw -Encoding UTF8 .\Chataignier.cs) -ReferencedAssemblies System.Drawing,System.Core
//   [TextureChataignier]::Fabriquer("$PWD")
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;

public static class TextureChataignier
{
    const int W = 512, H = 1024;

    public static void Fabriquer(string dossier)
    {
        var r = new Random(417);
        var fil = Grille(r, 128, 10);        // fibres longues
        var fin = Grille(r, 256, 40);        // fil serré
        var onde = Grille(r, 8, 12);         // ondulation du fil
        var nuage = Grille(r, 10, 14);       // nuances brunes
        var gris = Grille(r, 14, 8);         // patine grise
        var gerce = Grille(r, 96, 9);        // fentes de séchage
        var noeud = new double[7, 3];
        for (int k = 0; k < 7; k++) { noeud[k, 0] = r.NextDouble(); noeud[k, 1] = r.NextDouble(); noeud[k, 2] = 0.012 + r.NextDouble() * 0.014; }

        var p = new byte[W * H * 3];
        for (int y = 0; y < H; y++)
            for (int x = 0; x < W; x++)
            {
                double u = (double)x / W, v = (double)y / H;
                double d = (Bruit(onde, u, v) - 0.5) * 0.07, noir = 0;
                for (int k = 0; k < 7; k++)
                {
                    double dx = Ecart(u - noeud[k, 0]), dy = Ecart(v - noeud[k, 1]) * 1.4, R = noeud[k, 2];
                    double q = Math.Sqrt(dx * dx / (R * R) + dy * dy / (R * R * 4));
                    d += Math.Sign(dx) * R * 1.3 * Math.Exp(-q * q / 5);              // le fil contourne le nœud
                    if (q < 1) noir = Math.Max(noir, (1 - q) * 0.9 + 0.15);
                }
                double a = Bruit(fil, u + d, v), b = Bruit(fin, u + d * 1.1, v);
                double t = 1 + 0.25 * (a - 0.5) + 0.16 * (b - 0.5) + 0.20 * (Bruit(nuage, u, v) - 0.5);
                double g = Bruit(gerce, u + d, v);
                if (g > 0.76) t -= (g - 0.76) * 1.7;
                t -= noir * 0.42;
                double patine = Math.Max(0, Math.Min(1, (Bruit(gris, u + d, v) - 0.45) * 2.6)) * 0.75;
                double R_ = 178 * (1 - patine) + 160 * patine, V = 138 * (1 - patine) + 150 * patine, B = 94 * (1 - patine) + 136 * patine;
                int o = (y * W + x) * 3;
                p[o] = Borne(B * t); p[o + 1] = Borne(V * t); p[o + 2] = Borne(R_ * t);   // ordre bleu, vert, rouge
            }
        using (var img = Image(p, W, H))
        {
            Enregistrer(img, dossier, "chataignier", 128, 256);
            img.RotateFlip(RotateFlipType.Rotate90FlipNone);
            Enregistrer(img, dossier, "chataignier_travers", 256, 128);
        }

        var crete = Grille(r, 22, 7);
        var detail = Grille(r, 90, 70);
        var tord = Grille(r, 6, 9);
        var lichen = Grille(r, 18, 36);
        const int w = 256, h = 512;
        var e = new byte[w * h * 3];
        for (int y = 0; y < h; y++)
            for (int x = 0; x < w; x++)
            {
                double u = (double)x / w, v = (double)y / h;
                double d = (Bruit(tord, u, v) - 0.5) * 0.16;
                double c = Math.Abs(Bruit(crete, u + d, v) - 0.5) * 2;             // sillons là où c est proche de 0
                double t = 0.52 + 0.62 * Math.Pow(c, 0.45) + 0.34 * (Bruit(detail, u + d, v) - 0.5);
                double l = Math.Max(0, Math.Min(1, (Bruit(lichen, u, v) - 0.70) * 5)) * c;
                double R_ = 118 * (1 - l) + 150 * l, V = 100 * (1 - l) + 154 * l, B = 82 * (1 - l) + 128 * l;
                int o = (y * w + x) * 3;
                e[o] = Borne(B * t); e[o + 1] = Borne(V * t); e[o + 2] = Borne(R_ * t);
            }
        using (var img = Image(e, w, h)) Enregistrer(img, dossier, "chataignier_ecorce", 128, 256);
    }

    static Bitmap Image(byte[] p, int w, int h)
    {
        var img = new Bitmap(w, h, PixelFormat.Format24bppRgb);
        var d = img.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.WriteOnly, PixelFormat.Format24bppRgb);
        for (int y = 0; y < h; y++) Marshal.Copy(p, y * w * 3, new IntPtr(d.Scan0.ToInt64() + (long)y * d.Stride), w * 3);
        img.UnlockBits(d);
        return img;
    }

    static void Enregistrer(Bitmap img, string dossier, string nom, int w, int h)
    {
        img.Save(Path.Combine(dossier, nom + ".jpg"), Jpeg(), Qualite(80));
        using (var web = new Bitmap(w, h, PixelFormat.Format24bppRgb))
        {
            using (var g = Graphics.FromImage(web))
            using (var bord = new ImageAttributes())
            {
                g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                g.PixelOffsetMode = PixelOffsetMode.HighQuality;
                bord.SetWrapMode(WrapMode.TileFlipXY);
                g.DrawImage(img, new Rectangle(0, 0, w, h), 0, 0, img.Width, img.Height, GraphicsUnit.Pixel, bord);
            }
            web.Save(Path.Combine(dossier, nom + "_web.jpg"), Jpeg(), Qualite(60));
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

    static double Ecart(double d) { return d - Math.Round(d); }
    static byte Borne(double v) { return (byte)Math.Max(0, Math.Min(255, v)); }
    static ImageCodecInfo Jpeg() { return ImageCodecInfo.GetImageEncoders().First(c => c.MimeType == "image/jpeg"); }
    static EncoderParameters Qualite(long q) { var p = new EncoderParameters(1); p.Param[0] = new EncoderParameter(System.Drawing.Imaging.Encoder.Quality, q); return p; }
}
