// Fabrique les textures de revêtement à partir des photos des dossiers "carrelage" et "salle de bain".
// PowerShell, depuis le dossier modele_3D\textures :
//   Add-Type -TypeDefinition (Get-Content -Raw -Encoding UTF8 .\Textures.cs) -ReferencedAssemblies System.Drawing
//   [Textures]::Fabriquer("$PWD\..\..", "$PWD")   # renvoie les teintes moyennes
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class Textures
{
    class Img
    {
        public int W, H; public byte[] P;
        public Img(int w, int h) { W = w; H = h; P = new byte[w * h * 3]; }
        public static Img Charger(string f)
        {
            using (var src = Image.FromFile(f))
            {
                if (Array.IndexOf(src.PropertyIdList, 274) >= 0)
                {
                    int o = src.GetPropertyItem(274).Value[0];
                    if (o == 3) src.RotateFlip(RotateFlipType.Rotate180FlipNone);
                    else if (o == 6) src.RotateFlip(RotateFlipType.Rotate90FlipNone);
                    else if (o == 8) src.RotateFlip(RotateFlipType.Rotate270FlipNone);
                }
                using (var b = new Bitmap(src.Width, src.Height, PixelFormat.Format24bppRgb))
                {
                    using (var g = Graphics.FromImage(b)) g.DrawImage(src, 0, 0, src.Width, src.Height);
                    var r = new Img(b.Width, b.Height);
                    var d = b.LockBits(new Rectangle(0, 0, b.Width, b.Height), ImageLockMode.ReadOnly, PixelFormat.Format24bppRgb);
                    for (int y = 0; y < r.H; y++) Marshal.Copy(new IntPtr(d.Scan0.ToInt64() + (long)y * d.Stride), r.P, y * r.W * 3, r.W * 3);
                    b.UnlockBits(d);
                    return r;
                }
            }
        }
        // Version allégée pour la visionneuse HTML
        public Img Moitie()
        {
            var r = new Img(W / 2, H / 2);
            for (int y = 0; y < r.H; y++) for (int x = 0; x < r.W; x++) for (int c = 0; c < 3; c++)
                r.P[(y * r.W + x) * 3 + c] = (byte)((P[(2 * y * W + 2 * x) * 3 + c] + P[(2 * y * W + 2 * x + 1) * 3 + c] + P[((2 * y + 1) * W + 2 * x) * 3 + c] + P[((2 * y + 1) * W + 2 * x + 1) * 3 + c]) / 4);
            return r;
        }
        // Quart de tour : pour une pose horizontale
        public Img Pivoter()
        {
            var r = new Img(H, W);
            for (int y = 0; y < r.H; y++) for (int x = 0; x < r.W; x++) for (int c = 0; c < 3; c++)
                r.P[(y * r.W + x) * 3 + c] = P[((H - 1 - x) * W + y) * 3 + c];
            return r;
        }
        public void Enregistrer(string f, long qualite = 86L)
        {
            using (var b = new Bitmap(W, H, PixelFormat.Format24bppRgb))
            {
                var d = b.LockBits(new Rectangle(0, 0, W, H), ImageLockMode.WriteOnly, PixelFormat.Format24bppRgb);
                for (int y = 0; y < H; y++) Marshal.Copy(P, y * W * 3, new IntPtr(d.Scan0.ToInt64() + (long)y * d.Stride), W * 3);
                b.UnlockBits(d);
                ImageCodecInfo jpg = null;
                foreach (var c in ImageCodecInfo.GetImageEncoders()) if (c.MimeType == "image/jpeg") jpg = c;
                var p = new EncoderParameters(1);
                p.Param[0] = new EncoderParameter(System.Drawing.Imaging.Encoder.Quality, qualite);
                b.Save(f, jpg, p);
            }
        }
    }

    static byte Borne(double v) { return (byte)Math.Max(0, Math.Min(255, v)); }

    // Redresse un quadrilatère de la photo (HG, HD, BD, BG, en pixels d'affichage) vers un rectangle w x h
    static Img Redresser(Img s, double affichage, double[] q, int w, int h)
    {
        double k = s.W / affichage;
        double x0 = q[0] * k, y0 = q[1] * k, x1 = q[2] * k, y1 = q[3] * k, x2 = q[4] * k, y2 = q[5] * k, x3 = q[6] * k, y3 = q[7] * k;
        double dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
        double den = dx1 * dy2 - dx2 * dy1;
        double g = (dx3 * dy2 - dx2 * dy3) / den, hh = (dx1 * dy3 - dx3 * dy1) / den;
        double a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3;
        var r = new Img(w, h); const int N = 4;
        for (int j = 0; j < h; j++) for (int i = 0; i < w; i++)
        {
            double R = 0, G = 0, B = 0;
            for (int sj = 0; sj < N; sj++) for (int si = 0; si < N; si++)
            {
                double u = (i + (si + .5) / N) / w, v = (j + (sj + .5) / N) / h, z = g * u + hh * v + 1;
                int X = Math.Max(0, Math.Min(s.W - 1, (int)((a * u + b * v + x0) / z)));
                int Y = Math.Max(0, Math.Min(s.H - 1, (int)((d * u + e * v + y0) / z)));
                int o = (Y * s.W + X) * 3; B += s.P[o]; G += s.P[o + 1]; R += s.P[o + 2];
            }
            int t = (j * w + i) * 3; r.P[t] = (byte)(B / (N * N)); r.P[t + 1] = (byte)(G / (N * N)); r.P[t + 2] = (byte)(R / (N * N));
        }
        return r;
    }

    static double[] Moyenne(Img s)
    {
        var m = new double[3];
        for (int i = 0; i < s.P.Length; i++) m[i % 3] += s.P[i];
        for (int c = 0; c < 3; c++) m[c] /= s.W * s.H;
        return m;
    }

    static string Teinte(Img s) { var m = Moyenne(s); return string.Format("{0:0.00} {1:0.00} {2:0.00}", m[2] / 255, m[1] / 255, m[0] / 255); }

    // Gomme le dégradé d'éclairage du magasin : retire la composante floue et recale sur la teinte cible
    static void Egaliser(Img s, int rx, int ry, double force, double[] cible)
    {
        int W = s.W, H = s.H;
        var moy = Moyenne(s);
        for (int c = 0; c < 3; c++)
        {
            var I = new double[(W + 1) * (H + 1)];
            for (int y = 0; y < H; y++) { double l = 0; for (int x = 0; x < W; x++) { l += s.P[(y * W + x) * 3 + c]; I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + l; } }
            var o = new byte[W * H];
            for (int y = 0; y < H; y++) for (int x = 0; x < W; x++)
            {
                int a = Math.Max(0, x - rx), b = Math.Min(W, x + rx + 1), t = Math.Max(0, y - ry), u = Math.Min(H, y + ry + 1);
                double flou = (I[u * (W + 1) + b] - I[u * (W + 1) + a] - I[t * (W + 1) + b] + I[t * (W + 1) + a]) / ((b - a) * (u - t));
                o[y * W + x] = Borne(s.P[(y * W + x) * 3 + c] - force * (flou - moy[c]) + (cible[c] - moy[c]));
            }
            for (int i = 0; i < W * H; i++) s.P[i * 3 + c] = o[i];
        }
    }

    // Copie une dalle dans la texture, avec rotation par quarts de tour ou miroirs
    static void Poser(Img dst, Img s, int ox, int oy, bool miroirX, bool miroirY, int quarts)
    {
        for (int j = 0; j < s.H; j++) for (int i = 0; i < s.W; i++)
        {
            int x = miroirX ? s.W - 1 - i : i, y = miroirY ? s.H - 1 - j : j;
            for (int q = 0; q < quarts; q++) { int n = s.W - 1 - y; y = x; x = n; }
            int X = (ox + i) % dst.W, Y = (oy + j) % dst.H;
            for (int c = 0; c < 3; c++) dst.P[(Y * dst.W + X) * 3 + c] = s.P[(y * s.W + x) * 3 + c];
        }
    }

    static void Joint(Img t, int x, int y, int w, int h, double f)
    {
        for (int j = 0; j < h; j++) for (int i = 0; i < w; i++)
        {
            int o = (((y + j) % t.H) * t.W + ((x + i) % t.W)) * 3;
            for (int c = 0; c < 3; c++) t.P[o + c] = Borne(t.P[o + c] * f);
        }
    }

    // ---------------- Lames de parquet : chaque lame est composée différemment ----------------
    const int LL = 2048, LW = 256;   // lame de travail : longueur x largeur

    // Zones de bois sans défaut de la lame photographiée (début, fin sur la longueur)
    static readonly int[][] Saines = { new[] { 515, 885 }, new[] { 1500, 2046 } };
    // Motifs de la lame : centre x, centre y, rayon x, rayon y
    static readonly int[][] Motifs = {
        new[] { 1375, 185, 150, 66 },   // 0 noeud fendu
        new[] { 1015,  60, 185,  95 },  // 1 grand noeud et fente en biais
        new[] {  465,  98,  75,  36 },  // 2 petit noeud
        new[] { 1260,  24,  48,  44 },  // 3 patte de noeud
        new[] { 1015, 170, 170,  80 },  // 4 ramage sans fente
        new[] {  190, 122, 210,  24 },  // 5 gerce longue
        new[] {  305, 195, 170,  70 },  // 6 veine en biais
        new[] { 1885, 110, 165,  95 } };// 7 flamme du fil

    static Img Lame(Img src, Random h, int famille)
    {
        var acc = new double[LL * LW * 3]; var poids = new double[LL];
        const int F = 95;   // fondu entre deux tronçons
        int x0 = -h.Next(0, F);
        while (x0 < LL)
        {
            var z = Saines[h.Next(Saines.Length)];
            int n = Math.Min(z[1] - z[0], h.Next(300, 540));
            int dep = h.Next(z[0], z[1] - n + 1);
            bool mx = h.Next(2) == 0, my = h.Next(2) == 0;
            double bande = 0.50 + 0.50 * h.NextDouble(), haut = h.NextDouble() * (1 - bande) * (LW - 1);
            double amp = 3 + 16 * h.NextDouble(), periode = 350 + 900 * h.NextDouble(), phase = 6.28 * h.NextDouble();   // ondulation du fil
            for (int i = 0; i < n; i++)
            {
                int X = x0 + i; if (X < 0 || X >= LL) continue;
                double w = Math.Min(1.0, Math.Min((i + 1.0) / F, (n - i) / (double)F));
                poids[X] += w;
                int sx = dep + (mx ? n - 1 - i : i);
                for (int y = 0; y < LW; y++)
                {
                    int sy = Math.Max(0, Math.Min(LW - 1, (int)(haut + (my ? LW - 1 - y : y) * bande + amp * Math.Sin(phase + 6.28 * X / periode))));
                    for (int c = 0; c < 3; c++) acc[(y * LL + X) * 3 + c] += w * src.P[(sy * LL + sx) * 3 + c];
                }
            }
            x0 += n - F;
        }
        var l = new Img(LL, LW);
        for (int y = 0; y < LW; y++) for (int x = 0; x < LL; x++) for (int c = 0; c < 3; c++)
            l.P[(y * LL + x) * 3 + c] = Borne(acc[(y * LL + x) * 3 + c] / poids[x]);

        // famille 0 : bois calme ; 1 : un noeud ; 2 : deux motifs ; 3 : gerce et noeud
        int[] noeuds = { 0, 1, 2, 3, 4 }, calmes = { 4, 6, 7 };
        if (famille == 0) { if (h.Next(2) == 0) Coller(l, src, h, calmes[h.Next(3)], 300 + h.Next(1400)); }
        else if (famille == 1) Coller(l, src, h, noeuds[h.Next(5)], 250 + h.Next(1550));
        else if (famille == 2) { Coller(l, src, h, noeuds[h.Next(5)], 200 + h.Next(700)); Coller(l, src, h, h.Next(8) == 5 ? 6 : noeuds[h.Next(5)], 1100 + h.Next(750)); }
        else { Coller(l, src, h, 5, h.Next(2) == 0 ? 170 : LL - 170); Coller(l, src, h, noeuds[h.Next(3)], 600 + h.Next(850)); }
        return l;
    }

    static void Coller(Img l, Img src, Random h, int motif, int cx)
    {
        var m = Motifs[motif];
        double ech = 0.75 + 0.5 * h.NextDouble(); bool mx = h.Next(2) == 0, my = h.Next(2) == 0;
        double rx = m[2] * ech, ry = m[3] * ech;
        int cy = (int)(Math.Min(ry, LW / 2) * 0.7 + h.NextDouble() * Math.Max(1, LW - 1.4 * Math.Min(ry, LW / 2)));
        for (int y = (int)(cy - ry); y <= cy + ry; y++) for (int x = (int)(cx - rx); x <= cx + rx; x++)
        {
            if (x < 0 || y < 0 || x >= LL || y >= LW) continue;
            double dx = (x - cx) / rx, dy = (y - cy) / ry, d = Math.Sqrt(dx * dx + dy * dy);
            if (d >= 1) continue;
            double a = d < 0.55 ? 1 : (1 - d) / 0.45; a = a * a * (3 - 2 * a);
            int sx = (int)(m[0] + (mx ? -1 : 1) * (x - cx) / ech), sy = (int)(m[1] + (my ? -1 : 1) * (y - cy) / ech);
            if (sx < 0 || sy < 0 || sx >= LL || sy >= LW) continue;
            for (int c = 0; c < 3; c++) { int o = (y * LL + x) * 3 + c; l.P[o] = Borne(l.P[o] * (1 - a) + src.P[(sy * LL + sx) * 3 + c] * a); }
        }
    }

    // Cinq nuances : multiplicateurs R, V, B puis contraste du veinage
    static readonly double[][] Nuances = {
        new[] { 1.000, 1.000, 1.000, 1.05 },   // chêne naturel
        new[] { 1.045, 1.055, 1.070, 0.90 },   // chêne clair blanchi
        new[] { 0.995, 0.945, 0.865, 1.18 },   // miel
        new[] { 0.915, 0.925, 0.940, 1.08 },   // beige grisé
        new[] { 0.875, 0.830, 0.765, 1.25 } }; // chêne soutenu

    static Img Parquet(Img src, out string bilan)
    {
        const int RANGS = 16, PAS = 128, T = 2048;       // 16 rangs x 20 cm = 3,20 m ; 3 lames de 1,20 m = 3,60 m
        var h = new Random(20261205);
        var t = new Img(T, T);
        var dec = new int[RANGS];
        for (int r = 0; r < RANGS; r++)
        {
            bool ok;
            do
            {
                dec[r] = h.Next(683); ok = true;
                foreach (int v in new[] { r - 1, r == RANGS - 1 ? 0 : -1 })
                    if (v >= 0 && v != r) { int e = Math.Abs(dec[r] - dec[v]) % 683; if (Math.Min(e, 683 - e) < 150) ok = false; }
            } while (!ok);
        }
        var familles = new int[] { 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 2, 2, 2, 3, 3 };
        var precedent = new int[3] { -1, -1, -1 };
        var compte = new int[Nuances.Length];
        for (int r = 0; r < RANGS; r++)
        {
            int y = dec[r];
            for (int n = 0; n < 3; n++)
            {
                int lg = n == 1 ? 682 : (n == 0 ? 683 : 683);
                var l = Lame(src, h, familles[h.Next(familles.Length)]);
                int nu; do { nu = h.Next(Nuances.Length); } while (nu == precedent[n]);
                precedent[n] = nu; compte[nu]++;
                var k = Nuances[nu]; double lum = 0.98 + 0.04 * h.NextDouble(); var m = Moyenne(l);
                for (int j = 0; j < lg; j++) for (int i = 0; i < PAS; i++)
                {
                    int a = j * LL / lg, b = Math.Max(a + 1, (j + 1) * LL / lg);
                    int Y = (y + j) % T, X = r * PAS + i;
                    for (int c = 0; c < 3; c++)
                    {
                        double s = 0; int nb = 0;
                        for (int u = a; u < b; u++) for (int v = 2 * i; v < 2 * i + 2; v++) { s += l.P[(v * LL + u) * 3 + c]; nb++; }
                        double val = m[c] + (s / nb - m[c]) * k[3];
                        t.P[(Y * T + X) * 3 + c] = Borne(val * k[2 - c] * lum);
                    }
                }
                Joint(t, r * PAS, y, PAS, 3, 0.62);
                y += lg;
            }
        }
        for (int r = 0; r < RANGS; r++) Joint(t, r * PAS, 0, 2, T, 0.68);
        bilan = string.Join("/", Array.ConvertAll(compte, x => x.ToString()));
        return t;
    }

    // ---------------- Textures dessinées par calcul (sans photo) : gazon et eau, raccordables ----------------
    static double Grille(int ix, int iy, int graine) { unchecked { int n = ix * 374761393 + iy * 668265263 + graine * 1442695041; n = (n ^ (n >> 13)) * 1274126177; n ^= n >> 16; return (n & 0xffff) / 65535.0; } }
    // bruit lissé, périodique : "cellules" mailles sur toute la largeur de l'image
    static double Bruit(double u, double v, int cellules, int graine)
    {
        double x = u * cellules, y = v * cellules; int ix = (int)Math.Floor(x), iy = (int)Math.Floor(y);
        double fx = x - ix, fy = y - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
        int a = ((ix % cellules) + cellules) % cellules, b = (a + 1) % cellules, c = ((iy % cellules) + cellules) % cellules, d = (c + 1) % cellules;
        return (Grille(a, c, graine) * (1 - fx) + Grille(b, c, graine) * fx) * (1 - fy) + (Grille(a, d, graine) * (1 - fx) + Grille(b, d, graine) * fx) * fy;
    }
    static void Pixel(Img t, int x, int y, double r, double v, double b, double alpha)
    {
        x = ((x % t.W) + t.W) % t.W; y = ((y % t.H) + t.H) % t.H; int o = (y * t.W + x) * 3;
        t.P[o] = Borne(t.P[o] * (1 - alpha) + b * alpha); t.P[o + 1] = Borne(t.P[o + 1] * (1 - alpha) + v * alpha); t.P[o + 2] = Borne(t.P[o + 2] * (1 - alpha) + r * alpha);
    }
    static Img Gazon(int N)
    {
        var t = new Img(N, N);
        for (int y = 0; y < N; y++) for (int x = 0; x < N; x++)
        {
            double u = (double)x / N, v = (double)y / N;
            double touffe = 0.45 * Bruit(u, v, 5, 1) + 0.30 * Bruit(u, v, 17, 2) + 0.25 * Bruit(u, v, 71, 3), sec = Bruit(u, v, 7, 4);
            double lum = 0.76 + 0.50 * touffe, jaune = Math.Max(0, sec - 0.55) * 1.3;
            Pixel(t, x, y, (104 + 46 * jaune) * lum, (137 + 16 * jaune) * lum, (62 - 6 * jaune) * lum, 1);
        }
        var h = new Random(2612);
        for (int n = 0; n < 30000; n++)
        {
            double x = h.NextDouble() * N, y = h.NextDouble() * N, a = h.NextDouble() * 6.2832, l = 4 + h.NextDouble() * 9, c = h.NextDouble();
            double r = 62 + 105 * c, v = 98 + 105 * c, b = 38 + 58 * c;
            if (h.Next(22) == 0) { r = 178; v = 170; b = 106; }
            for (int k = 0; k < l; k++) { double f = k / l; Pixel(t, (int)(x + Math.Cos(a) * k), (int)(y + Math.Sin(a) * k), r + 22 * f, v + 22 * f, b + 10 * f, 0.72 * (1 - 0.5 * f)); }
        }
        return t;
    }
    static Img Eau(int N)
    {
        var h = new Random(907);
        // vagues à nombres d'onde entiers (raccord parfait), crêtes à peu près perpendiculaires au courant
        var kx = new int[16]; var ky = new int[16]; var ph = new double[16]; var am = new double[16];
        for (int i = 0; i < 16; i++)
        {
            int m = 2 + i / 2;
            kx[i] = (int)Math.Round(m * 0.45 + (h.NextDouble() - 0.5) * (2 + i * 0.5)); ky[i] = (int)Math.Round(m * 1.35 + (h.NextDouble() - 0.5) * (2 + i * 0.4));
            ph[i] = h.NextDouble() * 6.2832; am[i] = 1.0 / Math.Pow(1.0 + Math.Sqrt(kx[i] * kx[i] + ky[i] * ky[i]), 0.95);
        }
        var z = new double[N * N];
        for (int y = 0; y < N; y++) for (int x = 0; x < N; x++)
        {
            double u = (double)x / N, v = (double)y / N, du = 0.050 * (Bruit(u, v, 6, 11) - 0.5), dv = 0.050 * (Bruit(u, v, 6, 12) - 0.5), s = 0;
            for (int i = 0; i < 16; i++) s += am[i] * Math.Sin(6.283185 * (kx[i] * (u + du) + ky[i] * (v + dv)) + ph[i]);
            z[y * N + x] = s + 0.16 * (Bruit(u, v, 43, 13) - 0.5);
        }
        var t = new Img(N, N);
        for (int y = 0; y < N; y++) for (int x = 0; x < N; x++)
        {
            double s = z[y * N + x], gx = z[y * N + (x + 3) % N] - s, gy = z[((y + 3) % N) * N + x] - s;
            double n = Math.Max(0, Math.Min(1, 0.5 + s * 0.55)), reflet = Math.Pow(Math.Max(0, Math.Min(1, (-gx * 0.5 - gy) * 9.0)), 2.2), fond = Bruit((double)x / N, (double)y / N, 4, 14);
            double r = 34 + 56 * n + 10 * fond, v = 82 + 70 * n + 8 * fond, b = 92 + 70 * n - 6 * fond;
            Pixel(t, x, y, r + (214 - r) * reflet * 0.8, v + (236 - v) * reflet * 0.8, b + (240 - b) * reflet * 0.8, 1);
        }
        return t;
    }
    public static string Nature(string sortie)
    {
        var g = Gazon(1024); g.Enregistrer(sortie + "\\gazon.jpg", 80L); g.Moitie().Enregistrer(sortie + "\\gazon_web.jpg", 48L);
        var e = Eau(1024); e.Enregistrer(sortie + "\\eau.jpg", 82L); e.Moitie().Enregistrer(sortie + "\\eau_web.jpg", 55L);
        return "gazon " + Teinte(g) + " | eau " + Teinte(e);
    }

    public static string Fabriquer(string projet, string sortie)
    {
        string carrelage = projet + "\\carrelage", bain = projet + "\\salle de bain";

        // ---- Carrelage 60 x 60 Novastone White (gris clair) : 4 x 4 carreaux = 2,40 x 2,40 m, 512 px par carreau
        var p56 = Img.Charger(carrelage + "\\IMG_1056.jpeg");
        var p57 = Img.Charger(carrelage + "\\IMG_1057.jpeg");
        var d = new Img[] {
            Redresser(p57, 2212, new double[] { 400,185, 1755,183, 1885,1645, 262,1645 }, 512, 512),
            Redresser(p56, 2212, new double[] { 505,222, 1098,230, 1083,682, 285,666 }, 512, 512),
            Redresser(p56, 2212, new double[] { 1110,712, 1850,718, 2040,1395, 1085,1420 }, 512, 512),
            Redresser(p56, 2212, new double[] { 285,705, 1075,718, 1040,1520, 75,1480 }, 512, 512) };
        var cible = new double[3];
        foreach (var x in d) { var m = Moyenne(x); for (int c = 0; c < 3; c++) cible[c] += m[c] / d.Length; }
        foreach (var x in d) Egaliser(x, 70, 70, 0.92, cible);
        var tc = new Img(2048, 2048);
        for (int j = 0; j < 4; j++) for (int i = 0; i < 4; i++)
        {
            int n = (i + 2 * j + (j / 2)) % 4;
            Poser(tc, d[n], i * 512, j * 512, false, false, (i * 3 + j) % 4);
        }
        for (int i = 0; i < 4; i++) { Joint(tc, i * 512, 0, 3, 2048, 0.80); Joint(tc, 0, i * 512, 2048, 3, 0.80); }
        tc.Enregistrer(sortie + "\\novastone_gris_clair_60x60.jpg");
        tc.Moitie().Enregistrer(sortie + "\\novastone_gris_clair_60x60_web.jpg", 52L);

        // ---- Même grès Novastone White au format 60 x 120 posé à l'horizontale (murs de la salle d'eau) : 2 x 2 dalles = 2,40 x 1,20 m
        // chaque grande dalle fond deux relevés de 60 x 60 sur 25 cm, pour garder l'échelle du grain sans raccord visible
        var tm = new Img(2048, 1024);
        int[][] paires = { new[] { 0, 1 }, new[] { 2, 3 }, new[] { 1, 2 }, new[] { 3, 0 } };
        for (int n = 0; n < 4; n++)
        {
            var g1 = d[paires[n][0]]; var g2 = d[paires[n][1]];
            for (int y = 0; y < 512; y++) for (int x = 0; x < 1024; x++)
            {
                double a = Math.Max(0, Math.Min(1, (x - 405) / 214.0)); a = a * a * (3 - 2 * a);
                int x1 = x < 512 ? x : 1023 - x, x2 = x >= 512 ? x - 512 : 511 - x;
                int yy = n >= 2 ? 511 - y : y;
                int X = (n % 2) * 1024 + x, Y = (n / 2) * 512 + y;
                for (int c = 0; c < 3; c++) tm.P[(Y * 2048 + X) * 3 + c] = Borne(g1.P[(yy * 512 + x1) * 3 + c] * (1 - a) + g2.P[(yy * 512 + x2) * 3 + c] * a);
            }
        }
        for (int i = 0; i < 2; i++) { Joint(tm, i * 1024, 0, 3, 1024, 0.80); Joint(tm, 0, i * 512, 2048, 3, 0.80); }
        tm.Enregistrer(sortie + "\\novastone_gris_clair_60x120.jpg");
        tm.Moitie().Enregistrer(sortie + "\\novastone_gris_clair_60x120_web.jpg", 55L);

        // ---- Grès imitation parquet 20 x 120 : 48 lames différentes sur 3,20 x 3,60 m, sens vertical
        var p60 = Img.Charger(carrelage + "\\IMG_1060.jpeg");
        var src = Redresser(p60, 2212, new double[] { 201,751, 1860,772, 1848,1034, 213,1025 }, LL, LW);
        Egaliser(src, 85, 256, 0.92, Moyenne(src));
        string bilan; var tb = Parquet(src, out bilan);
        tb.Enregistrer(sortie + "\\parquet_solorovere_loft_20x120.jpg");
        tb.Moitie().Enregistrer(sortie + "\\parquet_solorovere_loft_20x120_web.jpg", 52L);

        // ---- Grès mural de douche 60 x 120 Uniq Intensity Purest Black, posé à l'horizontale : 2 x 2 dalles = 2,40 x 1,20 m
        var p61 = Img.Charger(bain + "\\IMG_1061.jpeg");
        var n61 = Redresser(p61, 1659, new double[] { 250,310, 1345,310, 1118,1840, 535,2035 }, 512, 1024);
        var mn = Moyenne(n61);
        Egaliser(n61, 110, 110, 0.9, new double[] { mn[0] * 0.86, mn[1] * 0.88, mn[2] * 0.89 });
        var tn = new Img(1024, 2048);
        Poser(tn, n61, 0, 0, false, false, 0); Poser(tn, n61, 512, 0, true, true, 0);
        Poser(tn, n61, 0, 1024, true, false, 0); Poser(tn, n61, 512, 1024, false, true, 0);
        for (int i = 0; i < 2; i++) { Joint(tn, i * 512, 0, 3, 2048, 1.45); Joint(tn, 0, i * 1024, 1024, 3, 1.45); }
        tn = tn.Pivoter();
        tn.Enregistrer(sortie + "\\uniq_purest_black_60x120.jpg");
        tn.Moitie().Moitie().Enregistrer(sortie + "\\uniq_purest_black_60x120_web.jpg", 72L);

        Nature(sortie);
        return "carrelage " + Teinte(tc) + " | parquet " + Teinte(tb) + " | lames par nuance " + bilan + " | noir " + Teinte(tn);
    }
}
