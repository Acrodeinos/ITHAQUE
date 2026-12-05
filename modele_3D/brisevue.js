// Brise-vue en bout de terrasse (limite sud, côté voisin), entre la façade de l'immeuble et la haie : panneau à lames
// horizontales anthracite de 1,85 m, jardinière d'herbes aromatiques de 45 cm de haut au pied et glycine palissée.
// Aménagement demandé par le propriétaire ; dimensions, teintes et essences supposées.
module.exports = function brisevue(ajoute, maille, mm, K) {
  // repère local (mm) : u le long de la rive sud de la terrasse, depuis la façade ; v vers l'intérieur de la terrasse
  const O = [602.14, 140.9], e = [0.9818, 0.1902], n = [-0.1902, 0.9818];
  const pt = (u, v) => [O[0] + (e[0] * u + n[0] * v) / K, O[1] + (e[1] * u + n[1] * v) / K];
  const P = (u, v, z) => [...mm(pt(u, v)), z];
  let k = 0;
  const bloc = (nom, type, u0, u1, v0, v1, z0, z1, mat) =>
    ajoute("BV" + String(++k).padStart(2, "0"), nom, "Terrasse", type, [pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1)], z0, z1, mat);

  // ---- panneau : trois poteaux et douze lames ----
  for (const u of [20, 1060, 2065]) bloc("Brise-vue - poteau", "brise-vue", u, u + 60, 0, 60, 0, 1850, "alu anthracite");
  for (let i = 0; i < 12; i++) for (const [u0, u1] of [[80, 1060], [1120, 2065]])
    bloc("Brise-vue - lame", "brise-vue", u0, u1, 18, 42, 45 + i * 150, 180 + i * 150, "clôture");

  // ---- jardinière : 1,64 m x 40 cm, 45 cm de haut ----
  const U0 = 260, U1 = 1900, V0 = 65, V1 = 465, J = "Jardinière aromatique - ";
  bloc(J + "face", "jardinière", U0, U1, V1 - 30, V1, 0, 450, "alu anthracite");
  bloc(J + "dos", "jardinière", U0, U1, V0, V0 + 30, 0, 450, "alu anthracite");
  for (const u of [U0, U1 - 30]) bloc(J + "côté", "jardinière", u, u + 30, V0 + 30, V1 - 30, 0, 450, "alu anthracite");
  bloc(J + "terre", "jardinière", U0 + 30, U1 - 30, V0 + 30, V1 - 30, 380, 415, "terre");

  // ---- végétaux (mm), regroupés par teinte pour garder la page légère ----
  let graine = 424242;
  const alea = (a, b) => { graine = (graine * 16807) % 2147483647; return a + (b - a) * (graine / 2147483647); };
  const lots = {};
  const ajout = (nom, mat, tri) => (lots[nom + "|" + mat] = lots[nom + "|" + mat] || []).push(...tri);
  const FACES = [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]];
  const touffe = (u, v, z, r, h) => {                           // petite masse de feuillage : octaèdre irrégulier
    const a = alea(0, 6.28), c = Math.cos(a), s = Math.sin(a), q = () => alea(0.75, 1.25);
    const S = [[r, 0, 0], [-r, 0, 0], [0, r, 0], [0, -r, 0], [0, 0, h], [0, 0, -h]]
      .map(([x, y, w]) => { const f = q(); return P(u + (x * c - y * s) * f, v + (x * s + y * c) * f, z + w * f); });
    return FACES.map(f => f.map(i => S[i]));
  };
  const tige = (a, b, r) => {                                   // brin effilé de a vers b (coordonnées u, v, z)
    const t = alea(0, 6.28), s = [0, 1, 2].map(i => P(a[0] + r * Math.cos(t + i * 2.094), a[1] + r * Math.sin(t + i * 2.094), a[2])), q = P(...b);
    return [[s[0], s[2], s[1]], [s[0], s[1], q], [s[1], s[2], q], [s[2], s[0], q]];
  };
  const branche = (pts, r0, r1) => {                            // tronc ou sarment : tube à trois pans
    const R = pts.map(([u, v, z], i) => { const r = r0 + (r1 - r0) * i / (pts.length - 1); return [0, 1, 2].map(j => P(u + r * Math.cos(j * 2.094), v + r * Math.sin(j * 2.094), z)); });
    const t = [[R[0][0], R[0][2], R[0][1]], R[R.length - 1].slice()];
    for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < 3; j++) { const l = (j + 1) % 3; t.push([R[i][j], R[i][l], R[i + 1][l]], [R[i][j], R[i + 1][l], R[i + 1][j]]); }
    ajout("Glycine - bois", "bois foncé", t);
  };

  // glycine plantée à l'extrémité de la jardinière côté façade : deux troncs torsadés puis sarments en tête de panneau
  const tronc = ph => [...Array(9)].map((_, i) => [340 + 45 * Math.cos(i * 1.25 + ph) + i * 9, 130 + 32 * Math.sin(i * 1.25 + ph) - i * 4, 405 + i * 170]);
  branche(tronc(0), 26, 15); branche(tronc(3.14), 18, 11);
  const haut = [[410, 96, 1765], [640, 88, 1800], [880, 92, 1735], [1120, 90, 1795], [1360, 88, 1725], [1600, 92, 1790], [1830, 88, 1715], [2040, 90, 1755]];
  branche(haut, 15, 7);
  const bas = [[400, 94, 1060], [560, 84, 1190], [780, 86, 1290], [980, 84, 1265], [1210, 86, 1385]];
  branche(bas, 11, 5);
  const feuiller = (pts, parTroncon, r) => {
    for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < parTroncon; j++) {
      const t = (j + alea(0.1, 0.9)) / parTroncon, p = [0, 1, 2].map(d => pts[i][d] + (pts[i + 1][d] - pts[i][d]) * t);
      ajout("Glycine - feuillage", j % 3 ? "feuillage" : "feuillage clair", touffe(p[0] + alea(-60, 60), p[1] + alea(0, 55), p[2] + alea(-75, 85), r * alea(0.75, 1.2), r * 0.55));
    }
  };
  feuiller(haut, 8, 82); feuiller(bas, 4, 62); feuiller([[330, 118, 900], [390, 100, 1400], [420, 96, 1720]], 6, 62);
  const grappe = (u, v, z, l) => {                              // grappe pendante : fleurons de plus en plus fins
    for (let i = 0; i < 4; i++) ajout("Glycine - grappes", "fleur lavande", touffe(u + alea(-9, 9), v + alea(-7, 7), z - i * l / 4, 40 - i * 7.5, l / 7));
  };
  for (const [u, z, l] of [[520, 1700, 260], [700, 1735, 330], [860, 1660, 240], [1010, 1700, 350], [1190, 1720, 280], [1330, 1650, 310], [1480, 1690, 230], [1650, 1710, 340], [1780, 1650, 250], [1970, 1670, 290],
    [620, 1170, 200], [900, 1230, 230], [1180, 1330, 190], [455, 1520, 220]]) grappe(u, alea(112, 150), z, l);

  // herbes aromatiques, d'un bout à l'autre de la jardinière
  const Z = 415, H = "Herbes aromatiques";
  const masse = (u, v, mat, nb, R, r, z0, z1) => { for (let i = 0; i < nb; i++) { const a = i * 2.399, d = R * Math.sqrt((i + 0.5) / nb); ajout(H, mat, touffe(u + d * Math.cos(a), v + d * Math.sin(a), Z + alea(z0, z1) * (1 - 0.35 * d / R), r, r * 0.6)); } };
  const brins = (u, v, mat, nb, R, h, r, fl) => {
    for (let i = 0; i < nb; i++) {
      const a = i * 2.399, d = R * Math.sqrt((i + 0.5) / nb), p = [u + d * 0.45 * Math.cos(a), v + d * 0.45 * Math.sin(a), Z], q = [u + d * Math.cos(a), v + d * Math.sin(a), Z + h * alea(0.7, 1.1)];
      ajout(H, mat, tige(p, q, r));
      if (fl && i % 3 === 0) ajout(H, fl, touffe(q[0], q[1], q[2], 17, 15));
    }
  };
  masse(560, 300, "feuillage clair", 14, 105, 48, 40, 150);                  // basilic
  brins(770, 220, "feuillage sombre", 22, 100, 270, 15);                     // romarin
  masse(960, 320, "feuillage argenté", 14, 110, 38, 15, 60);                 // thym
  brins(1150, 250, "feuillage", 24, 85, 240, 7, "fleur rose");               // ciboulette
  masse(1350, 300, "feuillage", 13, 100, 45, 30, 120);                       // persil
  masse(1540, 230, "feuillage argenté", 11, 95, 52, 50, 170);                // sauge
  brins(1540, 230, "feuillage argenté", 7, 80, 250, 6, "fleur lavande");
  masse(1740, 300, "feuillage clair", 13, 100, 46, 35, 140);                 // menthe

  let m = 0;
  for (const [cle, tri] of Object.entries(lots)) { const [nom, mat] = cle.split("|"); maille("BVV" + String(++m).padStart(2, "0"), nom, "herbacée", tri, mat); }
};
