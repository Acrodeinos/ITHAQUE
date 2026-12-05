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
  // ---- composition : un seul massif continu, en ruban au bord ondulé, qui longe la haie de limite droite (sud) depuis
  // la terrasse, tourne à l'angle et suit la rive jusqu'à la partie dégagée. Trois étages (arbustes au fond, fleurs et
  // graminées au milieu, bordure basse devant) et les mêmes essences répétées d'un bout à l'autre ----
  const limite = x => 150.8 + (x - 685.2) * (208.7 - 150.8) / (984.2 - 685.2), FACE = 33;   // limite sud et épaisseur de la haie
  const g = Math.hypot(1, 0.19365), dv = [-0.19365 / g, 1 / g];
  const H = (x, d) => [x + dv[0] * d / K, limite(x) + FACE + dv[1] * d / K];                // d : mm devant la haie
  // couples [bord du fond, bord côté jardin], de la terrasse à l'extrémité côté rivière
  const COUPES = [
    [H(699, -40), H(698, 300)], [H(730, -60), H(728, 980)], [H(775, -60), H(776, 1230)], [H(825, -60), H(824, 1020)],
    [H(875, -60), H(876, 1280)], [H(925, -60), H(924, 1090)], [H(975, -60), H(962, 1350)], [[1041, 251], [984, 298]],
    [au(300, 380), au(320, 1520)], [au(350, 380), au(355, 1740)], [au(398, 380), au(400, 1430)], [au(445, 380), au(446, 1760)],
    [au(492, 380), au(492, 1450)], [au(537, 520), au(532, 820)]];
  const N = COUPES.length - 1;
  const courbe = (c, s) => {                                   // spline de Catmull-Rom sur le bord c (0 : fond, 1 : jardin)
    const k = Math.min(N - 1, Math.floor(s)), t = s - k, P = n => COUPES[Math.max(0, Math.min(N, n))][c];
    const [a, b, d, e] = [P(k - 1), P(k), P(k + 1), P(k + 2)];
    return [0, 1].map(i => 0.5 * (2 * b[i] + (d[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * d[i] - e[i]) * t * t + (3 * b[i] - a[i] - 3 * d[i] + e[i]) * t * t * t));
  };
  const Q = (s, t) => { const a = courbe(0, s), b = courbe(1, s); return mm([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); };
  {
    const pas = [...Array(N * 5 + 1)].map((_, i) => i / 5);
    const poly = [...pas.map(s => courbe(0, s)), ...pas.slice().reverse().map(s => courbe(1, s))];
    if (poly.some(p => u(p) > 274)) throw new Error("massif face à la chambre 1");
    ajoute("MAS1", "Massif continu - paillage d'écorces", "Jardin", "massif", poly, 5, 13, "paillage");
  }
  const spiree = (s, t, r, h, fl) => { arbuste("Spirée", Q(s, t), r, h, "feuillage clair"); fleurs("Spirée - fleurs", Q(s, t), r, h, fl, 15, 48); };
  const hortensia = (s, t, r, h) => { arbuste("Hortensia", Q(s, t), r, h, "feuillage", "feuillage clair"); fleurs("Hortensia - fleurs", Q(s, t), r, h, "fleur blanche", 22, 66); };

  // fond : arbustes persistants et feuillages pourpres en rappel, point haut à l'angle
  for (const [s, nom, r, h, a, b] of [
    [1.55, "Laurier-tin", 390, 920, "feuillage sombre", "feuillage"], [2.95, "Photinia pourpre", 330, 760, "feuillage pourpre", "feuillage sombre"],
    [4.3, "Saule crevette", 420, 1040, "feuillage clair", "feuillage argenté"], [5.6, "Laurier-tin", 380, 900, "feuillage sombre", "feuillage"],
    [6.95, "Cornouiller", 500, 1220, "feuillage", "feuillage clair"], [8.5, "Photinia pourpre", 340, 780, "feuillage pourpre", "feuillage sombre"],
    [9.9, "Saule crevette", 420, 980, "feuillage clair", "feuillage argenté"], [11.3, "Laurier-tin", 440, 1050, "feuillage sombre", "feuillage"],
    [12.35, "Photinia pourpre", 260, 560, "feuillage pourpre", "feuillage"]]) arbuste(nom, Q(s, 0.3), r, h, a, b);
  // milieu : floraisons blanches et roses alternées, graminées en fil conducteur
  spiree(0.9, 0.5, 270, 470, "fleur rose"); hortensia(2.25, 0.5, 390, 690); spiree(4.95, 0.56, 280, 490, "fleur blanche");
  hortensia(7.75, 0.52, 420, 730); spiree(9.2, 0.58, 270, 470, "fleur rose"); spiree(10.65, 0.55, 280, 480, "fleur blanche");
  for (const [s, t, r, h] of [[1.95, 0.4, 260, 650], [3.6, 0.52, 340, 800], [6.15, 0.55, 330, 760], [7.2, 0.68, 270, 560], [8.95, 0.35, 320, 840], [10.2, 0.6, 280, 620], [11.9, 0.55, 300, 720]]) graminee(Q(s, t), r, h, "graminée");
  // devant : lavandes régulièrement rappelées
  const LAV = [[0.7, 190], [2.85, 215], [4.5, 205], [6.45, 220], [8.25, 200], [10.4, 220], [12.15, 185]];
  for (const [s, r] of LAV) lavande(Q(s, 0.76), r);
  // couvre-sols : coussins bas qui se touchent et lient les sujets, par nappes de même teinte
  const tapis = {};
  const coussin = (c, r, h, mat) => (tapis[mat] = tapis[mat] || []).push(...bloc([c[0], c[1], h * 0.3], r, h * 0.7, 0.24));
  const NAPPES = ["feuillage argenté", "feuillage", "feuillage clair", "feuillage sombre"];
  for (let s = 0.3, i = 0; s < 12.8; s += 0.235, i++) {
    if (!LAV.some(l => Math.abs(l[0] - s) < 0.17)) coussin(Q(s + alea(-0.04, 0.04), alea(0.74, 0.86)), alea(140, 200), alea(105, 165), NAPPES[Math.floor(s / 1.15) % 3]);
    if (i % 2) coussin(Q(s, alea(0.48, 0.64)), alea(170, 240), alea(170, 270), NAPPES[1 + Math.floor(s / 1.7) % 3]);
    else if (i % 4) coussin(Q(s, alea(0.16, 0.3)), alea(170, 220), alea(200, 300), "feuillage sombre");
  }
  for (const mat of Object.keys(tapis)) pose("Couvre-sol", "herbacée", tapis[mat], mat);
  // quelques pierres, groupées
  for (const [s, t, r] of [[1.25, 0.9, 120], [1.38, 0.93, 70], [5.42, 0.84, 190], [5.62, 0.92, 95], [9.55, 0.88, 150], [11.05, 0.9, 110]]) pierre(Q(s, t), r);
};
