// Bosquets du jardin privatif, le long du cours d'eau, composés comme le ferait un paysagiste : groupes irréguliers,
// sujets hauts côté eau, couvre-sol et graminées côté jardin, quelques pierres sur un paillage.
// À la demande du propriétaire, la berge située face au mur de la chambre 1 reste dégagée.
// Essences, tailles et implantation supposées. Volumes libres (maillages), sur une base de hasard reproductible.
module.exports = function bosquets(ajoute, maille, mm, K) {
  // rive côté jardin (voir generer.js), du nord au sud
  const rive = [[882.9, 771.9], [912.6, 723.8], [935.2, 663.7], [1015.4, 449.7], [1042.5, 299.2], [1063.7, 224.1]];
  const u = p => -0.3099 * p[0] + 0.9508 * p[1];             // abscisse le long de la façade est
  const LIMITE = 274 - 300 / K;                              // le mur de la chambre 1 commence à 274 environ
  // point de la rive à une ordonnée donnée, décalé vers le jardin de d (mm) ; renvoie des mm
  const au = (y, d) => {
    const i = rive.findIndex((p, k) => k < rive.length - 1 && y <= p[1] && y >= rive[k + 1][1]), a = rive[i], b = rive[i + 1];
    const t = (a[1] - y) / (a[1] - b[1]), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
    return [a[0] + dx * t + dy / l * d / K, y - dx / l * d / K];
  };
  let graine = 20261205;
  const alea = (a = 0, b = 1) => { graine = (graine * 16807) % 2147483647; return a + (b - a) * (graine / 2147483647); };

  // ---- formes de base (mm), faces orientées vers l'extérieur ----
  const F = (1 + Math.sqrt(5)) / 2;
  const ICO = [[-1, F, 0], [1, F, 0], [-1, -F, 0], [1, -F, 0], [0, -1, F], [0, 1, F], [0, -1, -F], [0, 1, -F], [F, 0, -1], [F, 0, 1], [-F, 0, -1], [-F, 0, 1]].map(v => v.map(c => c / Math.hypot(1, F)));
  const FACES = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const bloc = (c, rx, rz, bruit) => {                       // touffe de feuillage ou pierre : icosaèdre déformé
    const a = alea(0, 6.28), co = Math.cos(a), si = Math.sin(a), b = alea(-0.5, 0.5), cb = Math.cos(b), sb = Math.sin(b);
    const v = ICO.map(([x, y, z]) => { [y, z] = [y * cb - z * sb, y * sb + z * cb]; const k = alea(1 - bruit, 1 + bruit);
      return [c[0] + (x * co - y * si) * rx * k, c[1] + (x * si + y * co) * rx * k, Math.max(6, c[2] + z * rz * k)]; });
    return FACES.map(f => f.map(i => v[i]));
  };
  const brin = (p, q, l) => {                                // brin de graminée ou tige : tétraèdre effilé
    const a = alea(0, 6.28), s = [0, 1, 2].map(i => [p[0] + l * Math.cos(a + i * 2.094), p[1] + l * Math.sin(a + i * 2.094), p[2]]);
    return [[s[0], s[2], s[1]], [s[0], s[1], q], [s[1], s[2], q], [s[2], s[0], q]];
  };

  // ---- plantes ----
  let n = 0;
  const pose = (nom, type, tri, mat) => {
    for (const t of tri) for (const p of t) if (u([-42.5 + p[0] / K, 133.7 + p[1] / K]) > 274) throw new Error("plantation face à la chambre 1");
    maille("BQ" + String(++n).padStart(3, "0"), nom, type, tri, mat);
  };
  const arbuste = (nom, c, r, h, mat, mat2) => {             // masse centrale et touffes réparties sur le dôme
    pose(nom, "bosquet", bloc([c[0], c[1], h * 0.42], r * 0.74, h * 0.46, 0.16), mat);
    const a = [], b = [], N = Math.round(8 + r / 110);
    for (let i = 0; i < N; i++) {
      const az = i * 2.399 + alea(-0.4, 0.4), e = alea(-0.15, 1.25), k = alea(0.62, 0.86), t = r * alea(0.27, 0.43);
      (i % 3 ? a : b).push(...bloc([c[0] + r * k * Math.cos(e) * Math.cos(az), c[1] + r * k * Math.cos(e) * Math.sin(az), h * 0.43 + h * 0.5 * k * Math.sin(e)], t, t * alea(0.7, 0.95), 0.28));
    }
    pose(nom, "herbacée", a, mat); pose(nom, "herbacée", b, mat2 || mat);
  };
  const fleurs = (nom, c, r, h, mat, nb, t) => {
    const tri = [];
    for (let i = 0; i < nb; i++) {
      const az = i * 2.399 + alea(-0.3, 0.3), e = alea(0.25, 1.35), k = alea(0.92, 1.02), s = t * alea(0.75, 1.2);
      tri.push(...bloc([c[0] + r * k * Math.cos(e) * Math.cos(az), c[1] + r * k * Math.cos(e) * Math.sin(az), h * 0.44 + h * 0.54 * k * Math.sin(e)], s, s * 0.78, 0.1));
    }
    pose(nom, "herbacée", tri, mat);
  };
  const graminee = (c, r, h, mat) => {
    const tri = [];
    for (let i = 0; i < 26; i++) {
      const az = i * 2.399 + alea(-0.5, 0.5), p = alea(0, 0.35) * r, e = alea(0.15, 1) * r, z = h * (1 - 0.42 * e / r) * alea(0.82, 1.08);
      tri.push(...brin([c[0] + p * Math.cos(az), c[1] + p * Math.sin(az), 8], [c[0] + e * Math.cos(az), c[1] + e * Math.sin(az), z], 17));
    }
    pose("Graminée ornementale", "herbacée", tri, mat);
  };
  const lavande = (c, r) => {
    arbuste("Lavande", c, r, r * 0.95, "feuillage argenté");
    const tiges = [], epis = [];
    for (let i = 0; i < 16; i++) {
      const az = i * 2.399, e = alea(0.1, 1) * r, p = [c[0] + e * 0.6 * Math.cos(az), c[1] + e * 0.6 * Math.sin(az), r * 0.55],
        q = [c[0] + e * 1.12 * Math.cos(az), c[1] + e * 1.12 * Math.sin(az), r * alea(1.3, 1.65) - e * 0.25];
      tiges.push(...brin(p, q, 7)); epis.push(...brin([q[0], q[1], q[2] - 15], [q[0] + (q[0] - p[0]) * 0.25, q[1] + (q[1] - p[1]) * 0.25, q[2] + 115], 20));
    }
    pose("Lavande - tiges", "herbacée", tiges, "feuillage argenté"); pose("Lavande - fleurs", "herbacée", epis, "fleur lavande");
  };
  const pierre = (c, r) => pose("Pierre de paysage", "herbacée", bloc([c[0], c[1], r * 0.28], r, r * 0.55, 0.25), "pierre");
  let m = 0;
  const paillage = (y, d, a, b) => {                         // massif au contour libre, allongé le long de la rive
    const c = au(y, d), v = au(y - 6, d), l = Math.hypot(v[0] - c[0], v[1] - c[1]), e = [(v[0] - c[0]) / l, (v[1] - c[1]) / l];
    const poly = [...Array(18)].map((_, i) => { const t = 2 * Math.PI * i / 18, k = alea(0.82, 1.16), s = a * Math.cos(t) * k / K, w = b * Math.sin(t) * k / K;
      return [c[0] + e[0] * s - e[1] * w, c[1] + e[1] * s + e[0] * w]; });
    if (poly.some(p => u(p) > 274)) throw new Error("massif face à la chambre 1");
    ++m; ajoute("MAS" + m, "Massif - paillage d'écorces", "Jardin", "massif", poly, 5, 12 + m, "paillage");
  };
  const P = (y, d) => mm(au(y, d));

  // ---- composition : quatre massifs de tailles différentes, espacés irrégulièrement ----
  // massif 1 : petit, discret, au plus près de la partie dégagée
  paillage(512, 880, 900, 560);
  arbuste("Photinia pourpre", P(505, 760), 360, 760, "feuillage pourpre", "feuillage sombre");
  graminee(P(532, 980), 330, 640, "graminée");
  lavande(P(496, 1250), 215);
  pierre(P(521, 1330), 150);
  // massif 2 : le plus important, avec hortensia
  paillage(433, 980, 1350, 720);
  arbuste("Laurier-tin", P(447, 700), 520, 1180, "feuillage sombre", "feuillage");
  arbuste("Hortensia", P(422, 1050), 460, 780, "feuillage", "feuillage clair"); fleurs("Hortensia - fleurs", P(422, 1050), 460, 780, "fleur blanche", 30, 66);
  arbuste("Spirée", P(461, 1230), 300, 520, "feuillage clair"); fleurs("Spirée - fleurs", P(461, 1230), 300, 520, "fleur rose", 22, 48);
  graminee(P(404, 690), 380, 900, "graminée");
  lavande(P(441, 1520), 230); lavande(P(411, 1500), 190);
  pierre(P(397, 1340), 210); pierre(P(392, 1580), 105);
  // touffe isolée entre deux massifs
  graminee(P(368, 760), 300, 720, "graminée"); pierre(P(361, 1010), 125);
  // massif 3 : feuillages clairs et argentés
  paillage(317, 1000, 1100, 650);
  arbuste("Saule crevette", P(327, 760), 480, 1020, "feuillage clair", "feuillage argenté");
  arbuste("Fusain", P(303, 1010), 340, 620, "feuillage", "feuillage sombre");
  graminee(P(341, 1230), 340, 600, "feuillage clair");
  lavande(P(313, 1420), 225);
  arbuste("Boule de buis", P(293, 1400), 210, 380, "feuillage sombre");
  pierre(P(337, 1520), 140);
  // ---- parterre devant la haie de limite droite (sud), mêmes essences ; il reprend à l'angle de la rive les sujets
  // de l'ancien massif de fin de berge, dont la haie occupe désormais l'emplacement ----
  const limite = x => 150.8 + (x - 685.2) * (208.7 - 150.8) / (984.2 - 685.2), FACE = 33;   // limite sud et épaisseur de la haie
  const s = Math.hypot(1, 0.19365), le = [1 / s, 0.19365 / s], dv = [-le[1], le[0]];          // le long de la haie, et vers le jardin
  const pt = (x, d) => [x + dv[0] * d / K, limite(x) + FACE + dv[1] * d / K];                 // d : mm devant la haie
  const S = (x, d) => mm(pt(x, d));
  const lit = (x, a, b) => {
    const c = pt(x, b * 1.08);
    const poly = [...Array(18)].map((_, i) => { const t = 2 * Math.PI * i / 18, k = alea(0.84, 1.12), u1 = a * Math.cos(t) * k / K, w = b * Math.sin(t) * k / K;
      return [c[0] + le[0] * u1 + dv[0] * w, c[1] + le[1] * u1 + dv[1] * w]; });
    ++m; ajoute("MAS" + m, "Massif - paillage d'écorces", "Jardin", "massif", poly, 5, 12 + m, "paillage");
  };
  // près de la terrasse : bas et fleuri
  lit(722, 640, 480);
  arbuste("Spirée", S(715, 400), 300, 520, "feuillage clair"); fleurs("Spirée - fleurs", S(715, 400), 300, 520, "fleur rose", 22, 48);
  lavande(S(736, 720), 215); lavande(S(702, 760), 180);
  pierre(S(740, 330), 120);
  // massif principal, avec hortensia
  lit(800, 1300, 610);
  arbuste("Laurier-tin", S(808, 440), 460, 1150, "feuillage sombre", "feuillage");
  arbuste("Hortensia", S(779, 650), 430, 760, "feuillage", "feuillage clair"); fleurs("Hortensia - fleurs", S(779, 650), 430, 760, "fleur blanche", 30, 66);
  graminee(S(834, 600), 360, 860, "graminée");
  lavande(S(763, 1010), 200); lavande(S(820, 1000), 225);
  arbuste("Boule de buis", S(842, 980), 200, 370, "feuillage sombre");
  pierre(S(798, 1090), 140);
  // feuillages clairs et argentés
  lit(895, 1060, 560);
  arbuste("Saule crevette", S(886, 450), 440, 1000, "feuillage clair", "feuillage argenté");
  arbuste("Photinia pourpre", S(918, 560), 340, 740, "feuillage pourpre", "feuillage sombre");
  arbuste("Spirée", S(868, 800), 270, 470, "feuillage clair"); fleurs("Spirée - fleurs", S(868, 800), 270, 470, "fleur blanche", 18, 45);
  lavande(S(902, 920), 205);
  pierre(S(928, 960), 115);
  // angle de la rive
  lit(975, 760, 520);
  arbuste("Cornouiller", S(982, 420), 390, 900, "feuillage", "feuillage pourpre");
  arbuste("Spirée", S(958, 650), 260, 460, "feuillage clair"); fleurs("Spirée - fleurs", S(958, 650), 260, 460, "fleur rose", 18, 45);
  graminee(S(988, 820), 260, 520, "graminée");
};
