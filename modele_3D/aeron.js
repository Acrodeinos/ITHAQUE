// Chambre 2 : fauteuil de bureau Herman Miller Aeron face au bureau, rapproché du plateau (demande du propriétaire, siège
// qu'il possède déjà : à ne jamais ajouter à la page Mobilier). Taille B et finition graphite supposées : assise à 46 cm,
// dossier à 1,05 m, largeur aux accoudoirs 68 cm, piètement à cinq branches de 66 cm de diamètre sur roulettes.
// Formes reconstituées et simplifiées : cadres d'assise et de dossier, toile tendue (pellicule), dossier galbé plus large
// en haut, appui lombaire, accoudoirs sur bras courbes, mécanisme, vérin et piètement.
const { anneaux, cercle, gaine } = require("./formes.js");
module.exports = function aeron(maille, mm, K, { pt }) {
  const RECUL = 660;                                       // axe du vérin, en avant du bord du plateau côté place assise
  const O = mm(pt(0, -RECUL)), E = mm(pt(0, -RECUL + 1000)), F = [(E[0] - O[0]) / 1000, (E[1] - O[1]) / 1000], L = [-F[1], F[0]];
  // repère du fauteuil (mm) : f vers le bureau, l vers la gauche de la personne assise, z hauteur
  const P = ([f, l, z]) => [O[0] + F[0] * f + L[0] * l, O[1] + F[1] * f + L[1] * l, z];
  let n = 0;
  const pose = (nom, mat, tri) => maille("AER" + String(++n).padStart(2, "0"), "Fauteuil Aeron - " + nom, "fauteuil", tri.map(t => t.map(P)), mat, "Mobilier", true);
  const tube = (a, b, r, k = 8, q = r) => gaine([a, b], cercle(r, k, q));
  // galette fermée sous une toile : contour plan (x, y), toile creusée au centre (creux), épaisseur ep ; place(x, y, z)
  const toile = (contour, creux, ep, place) => {
    const c = [0, 1].map(i => contour.reduce((t, p) => t + p[i], 0) / contour.length), m = 5;
    const anneau = (i, dz) => contour.map(([x, y]) => { const k = i / m; return place(c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k, dz - creux * (1 - k * k)); });
    const R = [];
    for (let i = 1; i <= m; i++) R.push(anneau(i, -ep));
    for (let i = m; i >= 1; i--) R.push(anneau(i, 0));
    return anneaux(R);
  };
  const ovale = (a, b, e, k = 36, d = 0) => [...Array(k)].map((_, i) => {   // super-ellipse, élargie vers +x de d
    const t = 2 * Math.PI * i / k, c = Math.cos(t), s = Math.sin(t), x = a * Math.sign(c) * Math.abs(c) ** e;
    return [x, b * Math.sign(s) * Math.abs(s) ** e * (1 + d * x / a)];
  });

  // ---- piètement : cinq branches (une vers l'arrière), roulettes doubles ----
  const branches = [], roulettes = [];
  for (let k = 0; k < 5; k++) {
    const a = Math.PI + k * 2 * Math.PI / 5, u = [Math.cos(a), Math.sin(a)], q = (r, z) => [u[0] * r, u[1] * r, z];
    branches.push(...gaine([q(30, 118), q(150, 110), q(270, 100), q(318, 96)], [[-1, -0.5], [1, -0.5], [0.8, 0.5], [-0.8, 0.5]],
      { haut: [0, 0, 1], ech: [[30, 34], [25, 30], [20, 24], [17, 20]] }));
    roulettes.push(...tube(q(322, 92), q(322, 62), 8, 6));
    const v = [-u[1] * 23, u[0] * 23];
    roulettes.push(...gaine([[u[0] * 336 - v[0], u[1] * 336 - v[1], 31], [u[0] * 336 + v[0], u[1] * 336 + v[1], 31]], cercle(30, 14), { haut: [0, 0, 1] }));
  }
  pose("piètement", "alu anthracite", [...branches, ...gaine([[0, 0, 92], [0, 0, 112], [0, 0, 140], [0, 0, 152]], cercle(1, 14), { ech: [[44, 44], [50, 50], [46, 46], [32, 32]] })]);
  pose("roulettes", "noir", roulettes);
  pose("vérin", "noir", [...tube([0, 0, 150], [0, 0, 300], 26, 14), ...tube([0, 0, 298], [0, 0, 345], 17, 12)]);

  // ---- mécanisme et assise ----
  pose("mécanisme", "noir", gaine([[-110, 0, 368], [-60, 0, 372], [60, 0, 375], [100, 0, 378]], [[-1, -1], [1, -1], [1, 1], [-1, 1]], { haut: [0, 0, 1], ech: [[70, 28], [88, 36], [88, 36], [72, 30]] }));
  const ASSISE = ovale(235, 238, 0.42, 36, 0.06).map(([x, y]) => [x + 40, y]);       // 47 x 50 cm, plus large à l'avant
  const zAssise = x => 462 - 10 * Math.max(0, (x - 200) / 75) ** 2 + 8 * Math.max(0, -x / 200);  // bord avant tombant, arrière relevé
  pose("cadre d'assise", "noir", gaine(ASSISE.map(([x, y]) => [x, y, zAssise(x)]), cercle(15, 8, 12), { ferme: true, haut: [0, 0, 1] }));
  pose("toile d'assise", "pellicule graphite", toile(ASSISE.map(([x, y]) => [x * 0.95 + 2, y * 0.95]), 22, 5, (x, y, dz) => [x, y, zAssise(x) + 4 + dz]));
  pose("plaque d'assise", "noir", gaine([[-150, 0, 400], [170, 0, 404]], [[-1, -1], [1, -1], [1, 1], [-1, 1]], { haut: [0, 0, 1], ech: [[150, 20], [150, 20]] }));

  // ---- dossier : galbé, incliné, plus large en haut ----
  const HD = 540, largeur = h => 168 + 70 * (h / HD) ** 1.4 - 14 * Math.exp(-(((h - 130) / 70) ** 2));
  const D = (l, h, d) => [-205 - h * 0.2 + 0.0011 * l * l + d, l, 505 + h * 0.98];   // l, hauteur le long du dossier, recul d
  const CONT = [...Array(40)].map((_, i) => {
    const t = 2 * Math.PI * i / 40, c = Math.cos(t), s = Math.sin(t), h = HD / 2 + HD / 2 * Math.sign(s) * Math.abs(s) ** 0.45;
    return [largeur(h) * Math.sign(c) * Math.abs(c) ** 0.45, h];
  });
  pose("cadre de dossier", "noir", gaine(CONT.map(([l, h]) => D(l, h, 0)), cercle(13, 8), { ferme: true }));
  pose("toile de dossier", "pellicule graphite", toile(CONT.map(([l, h]) => [l * 0.96, HD / 2 + (h - HD / 2) * 0.96]), 10, 4, (l, h, d) => D(l, h, -d - 2)));
  const bras = [];
  for (const s of [-1, 1]) bras.push(...gaine([[-95, s * 55, 372], [-170, s * 95, 420], [-205, s * 140, 470], D(s * 152, 40, -4)], cercle(18, 8, 13)));
  pose("bras de dossier", "noir", bras);
  pose("appui lombaire", "noir", [...gaine([-150, -75, 0, 75, 150].map(l => D(l, 125, -16)), cercle(14, 8, 22)),
    ...[-1, 1].flatMap(s => gaine([D(s * 40, 125, -14), D(s * 115, 125, -14)], cercle(26, 10, 34)))]);

  // ---- accoudoirs ----
  const acc = [];
  for (const s of [-1, 1]) {
    acc.push(...gaine([[-40, s * 70, 380], [-40, s * 215, 388]], [[-1, -1], [1, -1], [1, 1], [-1, 1]], { ech: [[16, 26], [16, 26]] }));
    acc.push(...gaine([[-40, s * 212, 388], [-42, s * 246, 430], [-34, s * 262, 520], [-20, s * 262, 612], [-12, s * 260, 640]], cercle(17, 8, 13)));
    acc.push(...gaine([[-150, s * 262, 652], [-60, s * 264, 654], [60, s * 264, 654], [130, s * 260, 652]], ovale(13, 32, 0.5, 14).map(([z, w]) => [w, z]), { haut: [0, 0, 1] }));
  }
  pose("accoudoirs", "noir", acc);
};
