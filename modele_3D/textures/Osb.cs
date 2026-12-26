// Casier du garage en OSB 3 : deux textures dessinées (aucune photo) et répétables.
// - osb.jpg : la face, 900 mm sur 1800 mm. Grands copeaux plats de 6 à 15 cm posés les uns sur les autres, orientés pour la
//   plupart dans la longueur du panneau ; chacun a sa teinte, ses fibres, ses bouts déchirés et une ombre fine au bord.
// - chant_osb.jpg : le chant, 22 mm d'épaisseur sur 176 mm de long : copeaux vus par la tranche, longs près des faces, courts
//   et en vrac au cœur, avec de petits vides sombres.
// Dessinées au double de leur taille puis réduites. PowerShell, depuis le dossier modele_3D\textures :
//   Add-Type -TypeDefinition (Get-Content -Raw -Encoding UTF8 .\Osb.cs) -ReferencedAssemblies System.Drawing,System.Core
//   [TextureOsb]::Fabriquer("$PWD")
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;

public static class TextureOsb
{
    static Random r;
    static double Cloche() { return (r.NextDouble() + r.NextDouble() + r.NextDouble()) / 1.5 - 1; }     // entre -1 et 1, centré sur 0
    static Color Ton(int[] c, double e, int a) { return Color.FromArgb(a, Borne(c[0] * e), Borne(c[1] * e), Borne(c[2] * e)); }

    public static void Fabriquer(string dossier)
    {
        r = new Random(2200);
        const int W = 2048, H = 4096;                       // réduits à 1024 x 2048 : puissances de deux, exigées par la page
        const double k = W / 900.0;                         // points par millimètre
        var tons = new[] { new[]{232,201,147}, new[]{222,187,131}, new[]{213,174,116}, new[]{202,160,101}, new[]{237,210,162}, new[]{190,146,88}, new[]{217,180,122}, new[]{174,128,74} };
        using (var img = new Bitmap(W, H, PixelFormat.Format24bppRgb))
        {
            using (var g = Graphics.FromImage(img))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias; g.Clear(Color.FromArgb(178, 134, 80));
                for (int n = 0; n < 5600; n++)
                {
                    double L = (55 + 95 * r.NextDouble()) * k, l = (6 + 26 * Math.Pow(r.NextDouble(), 1.7)) * k, x = r.NextDouble() * W, y = r.NextDouble() * H;
                    double a = 90 + 47 * Cloche() + (r.NextDouble() < 0.14 ? 70 * Cloche() : 0), e = 0.93 + 0.14 * r.NextDouble();
                    var ton = tons[r.Next(tons.Length)];
                    var p = Contour(L, l); var ombre = p.Select(q => new PointF(q.X - 1.5f, q.Y + 2.2f)).ToArray();
                    var fibres = Enumerable.Range(0, (int)Math.Max(4, l / k / 1.1)).Select(i => new { y0 = (r.NextDouble() - .5) * l, d = Cloche() * l * .05, c = r.NextDouble() < .72 ? Color.FromArgb(12 + r.Next(38), 122, 76, 34) : Color.FromArgb(14 + r.Next(40), 255, 238, 204), e = 1 + 1.6 * r.NextDouble() }).ToArray();
                    foreach (var ox in new[] { -W, 0, W }) foreach (var oy in new[] { -H, 0, H })
                    {
                        if (x + ox < -L || x + ox > W + L || y + oy < -L || y + oy > H + L) continue;
                        var etat = g.Save(); g.TranslateTransform((float)(x + ox), (float)(y + oy)); g.RotateTransform((float)a);
                        using (var b = new SolidBrush(Color.FromArgb(78, 66, 38, 14))) g.FillPolygon(b, ombre);
                        using (var b = new SolidBrush(Ton(ton, e, 255))) g.FillPolygon(b, p);
                        using (var forme = new GraphicsPath()) { forme.AddPolygon(p); g.SetClip(forme, CombineMode.Intersect); }
                        foreach (var f in fibres) using (var s = new Pen(f.c, (float)f.e)) g.DrawLine(s, (float)(-L / 2), (float)f.y0, (float)(L / 2), (float)(f.y0 + f.d));
                        g.Restore(etat);
                    }
                }
            }
            using (var web = Reduite(img, 2)) web.Save(Path.Combine(dossier, "osb.jpg"), Jpeg(), Qualite(62));
            using (var web = Reduite(img, 4)) web.Save(Path.Combine(dossier, "osb_web.jpg"), Jpeg(), Qualite(52));
        }

        const int w = 128, h = 1024;                        // chant : 22 mm sur 176 mm, réduit à 64 x 512
        const double c1 = w / 22.0;
        using (var img = new Bitmap(w, h, PixelFormat.Format24bppRgb))
        {
            using (var g = Graphics.FromImage(img))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias; g.Clear(Color.FromArgb(170, 126, 76));
                for (int n = 0; n < 1500; n++)
                {
                    double x = r.NextDouble() * w, y = r.NextDouble() * h, t = r.NextDouble(); bool coeur = Math.Abs(x / w - .5) < .27;
                    double L = (coeur ? 4 + 20 * r.NextDouble() : 14 + 42 * r.NextDouble()) * c1, l = (.45 + .65 * r.NextDouble()) * c1, a = 90 + (coeur ? 9 : 3) * Cloche();
                    var ton = t < .46 ? new[] { 214, 176, 120 } : t < .80 ? new[] { 190, 146, 90 } : t < .96 ? new[] { 146, 102, 58 } : new[] { 84, 54, 28 };
                    if (t >= .96) { L *= .45; l *= .7; }
                    foreach (var oy in new[] { -h, 0, h })
                    {
                        var etat = g.Save(); g.TranslateTransform((float)x, (float)(y + oy)); g.RotateTransform((float)a);
                        using (var b = new SolidBrush(Ton(ton, .94 + .12 * r.NextDouble(), 215))) g.FillEllipse(b, (float)(-L / 2), (float)(-l / 2), (float)L, (float)l);
                        g.Restore(etat);
                    }
                }
            }
            using (var web = Reduite(img, 2)) foreach (var s in new[] { "", "_web" }) web.Save(Path.Combine(dossier, "chant_osb" + s + ".jpg"), Jpeg(), Qualite(74));
        }
    }

    // copeau : bande irrégulière, bouts déchirés en biais
    static PointF[] Contour(double L, double l)
    {
        const int N = 6; var p = new PointF[2 * N + 4]; int o = 0;
        for (int i = 0; i <= N; i++) p[o++] = new PointF((float)(L * (i / (double)N - .5)), (float)(-l / 2 * (1 + .2 * Cloche())));
        p[o++] = new PointF((float)(L * (.5 + .05 * Cloche())), (float)(l * .2 * Cloche()));
        for (int i = N; i >= 0; i--) p[o++] = new PointF((float)(L * (i / (double)N - .5)), (float)(l / 2 * (1 + .2 * Cloche())));
        p[o++] = new PointF((float)(L * (-.5 + .05 * Cloche())), (float)(l * .2 * Cloche()));
        foreach (var i in new[] { 0, N, N + 2, 2 * N + 2 }) p[i].X += (float)(L * .055 * Cloche());
        return p;
    }

    static Bitmap Reduite(Bitmap img, int n)
    {
        var web = new Bitmap(img.Width / n, img.Height / n, PixelFormat.Format24bppRgb);
        // image répétée au-delà de ses bords : sinon la réduction les assombrit et dessine un trait à chaque raccord
        using (var g = Graphics.FromImage(web)) using (var bords = new ImageAttributes()) { g.InterpolationMode = InterpolationMode.HighQualityBicubic; g.PixelOffsetMode = PixelOffsetMode.HighQuality; bords.SetWrapMode(WrapMode.Tile); g.DrawImage(img, new Rectangle(0, 0, web.Width, web.Height), 0, 0, img.Width, img.Height, GraphicsUnit.Pixel, bords); }
        return web;
    }

    static byte Borne(double v) { return (byte)Math.Max(0, Math.Min(255, v)); }
    static ImageCodecInfo Jpeg() { return ImageCodecInfo.GetImageEncoders().First(c => c.MimeType == "image/jpeg"); }
    static EncoderParameters Qualite(long q) { var p = new EncoderParameters(1); p.Param[0] = new EncoderParameter(System.Drawing.Imaging.Encoder.Quality, q); return p; }
}
