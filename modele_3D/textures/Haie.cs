// Texture de feuillage de haie, dessinée (aucune photo) et répétable sans raccord.
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;

public static class TextureHaie
{
    const int T = 1024;

    public static void Fabriquer(string dossier)
    {
        var r = new Random(2012);
        using (var img = new Bitmap(T, T, PixelFormat.Format24bppRgb))
        {
            using (var g = Graphics.FromImage(img))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias;
                g.Clear(Color.FromArgb(28, 46, 20));
                // trois couches, de l'ombre intérieure aux feuilles éclairées
                Couche(g, r, 2600, new[] { Color.FromArgb(34, 58, 24), Color.FromArgb(42, 70, 28), Color.FromArgb(50, 66, 30) }, 22, 36);
                Couche(g, r, 2400, new[] { Color.FromArgb(55, 92, 34), Color.FromArgb(68, 108, 39), Color.FromArgb(60, 100, 45) }, 20, 34);
                Couche(g, r, 1500, new[] { Color.FromArgb(88, 130, 46), Color.FromArgb(108, 148, 54), Color.FromArgb(126, 160, 62), Color.FromArgb(80, 122, 52) }, 17, 30);
                Couche(g, r, 150, new[] { Color.FromArgb(158, 184, 82), Color.FromArgb(140, 120, 56) }, 14, 24);
            }
            img.Save(Path.Combine(dossier, "haie.jpg"), Jpeg(), Qualite(82));
            using (var web = new Bitmap(256, 256, PixelFormat.Format24bppRgb))
            {
                using (var g = Graphics.FromImage(web))
                {
                    g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                    g.PixelOffsetMode = PixelOffsetMode.HighQuality;
                    g.DrawImage(img, 0, 0, 256, 256);
                }
                web.Save(Path.Combine(dossier, "haie_web.jpg"), Jpeg(), Qualite(45));
            }
        }
    }

    static void Couche(Graphics g, Random r, int n, Color[] teintes, int min, int max)
    {
        for (int i = 0; i < n; i++)
        {
            float x = r.Next(T), y = r.Next(T), l = r.Next(min, max), h = l * (0.45f + (float)r.NextDouble() * 0.2f), a = r.Next(360);
            var c = teintes[r.Next(teintes.Length)];
            // la feuille est répétée de l'autre côté lorsqu'elle déborde : le motif se raccorde
            for (int dx = -T; dx <= T; dx += T)
                for (int dy = -T; dy <= T; dy += T)
                {
                    if (x + dx < -max || x + dx > T + max || y + dy < -max || y + dy > T + max) continue;
                    var etat = g.Save();
                    g.TranslateTransform(x + dx, y + dy);
                    g.RotateTransform(a);
                    using (var p = new GraphicsPath())
                    {
                        p.AddBezier(-l / 2, 0, -l / 4, -h * 0.75f, l / 4, -h * 0.6f, l / 2, 0);
                        p.AddBezier(l / 2, 0, l / 4, h * 0.6f, -l / 4, h * 0.75f, -l / 2, 0);
                        using (var ombre = new SolidBrush(Color.FromArgb(90, 8, 18, 6)))
                        {
                            g.TranslateTransform(2, 3); g.FillPath(ombre, p); g.TranslateTransform(-2, -3);
                        }
                        using (var b = new SolidBrush(c)) g.FillPath(b, p);
                        using (var nervure = new Pen(Color.FromArgb(70, 215, 230, 160), 1f)) g.DrawLine(nervure, -l * 0.42f, 0, l * 0.36f, 0);
                    }
                    g.Restore(etat);
                }
        }
    }

    static ImageCodecInfo Jpeg() { return ImageCodecInfo.GetImageEncoders().First(c => c.MimeType == "image/jpeg"); }
    static EncoderParameters Qualite(long q) { var p = new EncoderParameters(1); p.Param[0] = new EncoderParameter(System.Drawing.Imaging.Encoder.Quality, q); return p; }
}
