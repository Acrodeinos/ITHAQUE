// Façade du coffre-fort du dressing (440 x 670 mm) : image dessinée (aucune photo), d'après l'aspect du modèle choisi.
// Laque gris clair, joint sombre de la porte, nom en haut à gauche, plaque et clavier de la serrure électronique.
// L'image est enregistrée en miroir : la page la projette dans le sens de la cloison, de la droite vers la gauche du meuble.
// PowerShell, depuis le dossier modele_3D\textures :
//   Add-Type -TypeDefinition (Get-Content -Raw -Encoding UTF8 .\Coffre.cs) -ReferencedAssemblies System.Drawing,System.Core
//   [TextureCoffre]::Fabriquer("$PWD")
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Drawing.Text;
using System.IO;
using System.Linq;

public static class TextureCoffre
{
    const int W = 512, H = 1024;
    const float L = 440f, HT = 670f;                      // dimensions réelles, en mm

    public static void Fabriquer(string dossier)
    {
        using (var img = new Bitmap(W, H, PixelFormat.Format24bppRgb))
        {
            using (var g = Graphics.FromImage(img))
            {
                g.SmoothingMode = SmoothingMode.AntiAlias; g.TextRenderingHint = TextRenderingHint.AntiAlias;
                g.ScaleTransform(W / L, H / HT);          // on dessine en mm, origine en haut à gauche
                var laque = Color.FromArgb(214, 207, 204);
                g.Clear(laque);
                // cadre : légère arête, puis joint sombre autour de la porte
                Trait(g, Color.FromArgb(226, 220, 217), 1.6f, 22, 20.5f, 396, 629);
                Trait(g, Color.FromArgb(128, 119, 116), 2.2f, 25, 23.5f, 390, 623);
                Trait(g, Color.FromArgb(200, 193, 190), 1.4f, 27.5f, 26, 385, 618);
                // nom de la marque, souligné
                using (var encre = new SolidBrush(Color.FromArgb(62, 56, 56)))
                {
                    using (var chemin = new GraphicsPath())
                    {
                        chemin.AddString("haffner", new FontFamily("Segoe UI"), (int)FontStyle.Bold, 26f, new PointF(0, 0), StringFormat.GenericTypographic);
                        var b = chemin.GetBounds();
                        using (var m = new Matrix()) { m.Translate(38, 37); m.Scale(83f / b.Width, 20f / b.Height); m.Translate(-b.X, -b.Y); chemin.Transform(m); }
                        g.FillPath(encre, chemin);
                    }
                    g.FillRectangle(encre, 38, 59.5f, 83, 2.2f);
                }
                // plaque de la serrure : fond argent, pastille et clavier à douze touches
                float zc = HT - 332;
                using (var argent = new LinearGradientBrush(new RectangleF(150, zc - 38, 170, 76), Color.FromArgb(222, 221, 221), Color.FromArgb(188, 186, 186), 90f)) g.FillRectangle(argent, 160, zc - 38, 146, 76);
                using (var noir = new SolidBrush(Color.FromArgb(58, 52, 54)))
                {
                    g.FillRectangle(noir, 214, zc - 13, 15, 26);
                    g.FillRectangle(noir, 234, zc - 30, 60, 60);
                }
                using (var clair = new Pen(Color.FromArgb(214, 208, 208), 1.1f)) using (var blanc = new SolidBrush(Color.FromArgb(232, 228, 228)))
                using (var police = new Font("Segoe UI", 7.5f, FontStyle.Bold, GraphicsUnit.Pixel)) using (var centre = new StringFormat { Alignment = StringAlignment.Center, LineAlignment = StringAlignment.Center })
                {
                    string[] touches = { "1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "E" };
                    for (int i = 0; i < 12; i++)
                    {
                        float x = 245 + 19 * (i % 3), y = zc - 21.5f + 14.4f * (i / 3);
                        g.DrawEllipse(clair, x - 5.8f, y - 5.8f, 11.6f, 11.6f);
                        g.DrawString(touches[i], police, blanc, new PointF(x, y + .3f), centre);
                    }
                    g.DrawLine(clair, 218, zc - 6, 225, zc - 6); g.DrawLine(clair, 218, zc, 225, zc); g.DrawLine(clair, 218, zc + 6, 225, zc + 6);
                }
            }
            img.RotateFlip(RotateFlipType.RotateNoneFlipX);
            img.Save(Path.Combine(dossier, "coffre_facade.jpg"), Jpeg(), Qualite(88));
            using (var web = new Bitmap(img)) web.Save(Path.Combine(dossier, "coffre_facade_web.jpg"), Jpeg(), Qualite(78));
        }
    }

    static void Trait(Graphics g, Color c, float e, float x, float y, float l, float h) { using (var p = new Pen(c, e)) g.DrawRectangle(p, x, y, l, h); }
    static ImageCodecInfo Jpeg() { return ImageCodecInfo.GetImageEncoders().First(c => c.MimeType == "image/jpeg"); }
    static EncoderParameters Qualite(long q) { var p = new EncoderParameters(1); p.Param[0] = new EncoderParameter(System.Drawing.Imaging.Encoder.Quality, q); return p; }
}
