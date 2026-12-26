// Garage G7 : vélo rangé à la verticale sur le mur qui sépare le garage du logement (refend M17), à côté du casier.
// Demande du propriétaire : roue arrière au sol, roue avant vers le haut, vélo parallèle au mur pour gagner de la place,
// bout droit du cintre contre le mur, pneus tout près du flanc du casier.
// Support supposé : long crochet gainé de vinyle (environ 40 cm, sur platine murale) qui passe entre les rayons et porte la
// jante avant ; bac au sol qui tient la roue arrière dans l'axe. Vélo supposé : vélo adulte en 700 / 29 pouces,
// empattement de 1,08 m, cintre plat de 68 cm ; formes simplifiées, sans marque.
const { anneaux, cercle, gaine } = require("./formes.js");
module.exports = function velo(maille, mm, K, { sud }) {
  const MUR = 183.5, CINTRE = 680, ECART = 15;            // nu du refend (points PDF) ; largeur du cintre, écart des pneus au casier (mm)
  const O = mm([MUR, sud]);                               // pied du mur au droit du flanc sud du casier
  // repère du mur (mm) : u le long du mur, vers le nord ; s depuis le mur vers le garage ; t hauteur
  const W = ([u, s, t]) => [O[0] - s, O[1] + u, t];
  // repère du vélo en position de roulage : X vers l'avant, Y vers le haut, Z vers la droite ; une fois accroché, l'avant
  // monte (X devient la hauteur), le dessous des roues regarde le casier (Y part vers le sud) et la droite regarde le mur
  const R = 360, PLAN = CINTRE / 2 + 4;                    // rayon de roue, pneus ; écart du plan des roues au mur
  const V = ([X, Y, Z]) => W([-ECART - Y, PLAN - Z, X + R + 1]);
  let n = 0;
  const pose = (nom, mat, tri, f = V) => maille("VEL" + String(++n).padStart(2, "0"), nom, "vélo", tri.map(t => t.map(f)), mat, "Mobilier", 1);
  const tube = (a, b, r, k = 10) => gaine([a, b], cercle(r, k));
  const disque = (c, r, z0, z1, k = 24) => gaine([[c[0], c[1], z0], [c[0], c[1], z1]], cercle(r, k), { haut: [1, 0, 0] });
  const tore = (c, rayon, p, q, k = 48) => gaine(cercle(rayon, k).map(([x, y]) => [c[0] + x, c[1] + y, 0]), cercle(p, 8, q), { ferme: true, haut: [0, 0, 1] });
  const N = "Vélo - ";

  // ---- roues ----
  const RA = [0, R, 0], FA = [1080, R, 0];
  let pneus = [], jantes = [], moyeux = [], rayons = [], valves = [], disques = [];
  for (const c of [RA, FA]) {
    pneus.push(...tore(c, 338, 21, 22, 64));
    for (let i = 0; i < 44; i++) for (const z of [-8, 8]) {                 // pavés de la bande de roulement, en quinconce
      const a = 2 * Math.PI * (i + (z > 0 ? .5 : 0)) / 44, C = [Math.cos(a), Math.sin(a)], T = [-C[1], C[0]], r0 = 354, r1 = 360;
      pneus.push(...anneaux([r0, r1].map((r, j) => [[-13, -6], [13, -6], [13, 6], [-13, 6]].map(([x, y]) => [c[0] + C[0] * r + T[0] * x * (j ? .85 : 1), c[1] + C[1] * r + T[1] * x * (j ? .85 : 1), z + y]))));
    }
    jantes.push(...gaine(cercle(304, 64).map(([x, y]) => [c[0] + x, c[1] + y, 0]), [[-13, -9], [-13, 7], [-9, 9], [9, 9], [13, 7], [13, -9], [7, -14], [-7, -14]].map(([z, r]) => [z, r]), { ferme: true, haut: [0, 0, 1] }));
    valves.push(...tube([c[0], c[1] - 292, 0], [c[0], c[1] - 252, 0], 3, 6));
    moyeux.push(...gaine([[c[0], c[1], -52], [c[0], c[1], 52]], cercle(17, 10), { haut: [1, 0, 0] }));
    for (const z of [-32, 32]) moyeux.push(...gaine([[c[0], c[1], z - 2], [c[0], c[1], z + 2]], cercle(28, 12), { haut: [1, 0, 0] }));
    for (let k = 0; k < 28; k++) {                          // 28 rayons croisés, une nappe de chaque côté
      const a = 2 * Math.PI * k / 28, cote = k % 2 ? 1 : -1, b = a + cote * 0.34 * (k % 4 < 2 ? 1 : -1);
      rayons.push(...tube([c[0] + 25 * Math.cos(a), c[1] + 25 * Math.sin(a), cote * 31], [c[0] + 293 * Math.cos(b), c[1] + 293 * Math.sin(b), cote * 3], 1.8, 4));
    }
  }
  // freins à disque : piste ajourée, étoile et étriers, côté gauche
  for (const [c, r] of [[RA, 80], [FA, 90]]) {
    disques.push(...gaine(cercle(r - 7, 40).map(([x, y]) => [c[0] + x, c[1] + y, -40]), [[-1, -8], [1, -8], [1, 8], [-1, 8]], { ferme: true, haut: [0, 0, 1] }));
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3, b = a + .45; disques.push(...tube([c[0] + 24 * Math.cos(a), c[1] + 24 * Math.sin(a), -40], [c[0] + (r - 14) * Math.cos(b), c[1] + (r - 14) * Math.sin(b), -40], 3.5, 6)); }
  }
  pose(N + "disques de frein et valves", "alu anthracite", [...disques, ...valves]);
  pose(N + "pneus", "pneu", pneus);
  pose(N + "jantes", "alu anthracite", jantes);
  pose(N + "moyeux", "alu anthracite", moyeux);
  pose(N + "rayons", "inox", rayons);

  // ---- cadre et fourche ----
  const BB = [430, 290, 0], cadre = [];
  // tubes ovalisés aux extrémités, cordons de soudure aux jonctions
  const soudure = (p, dir, r) => { const L = Math.hypot(...dir), e = dir.map(v => v / L * 4); cadre.push(...gaine([p.map((v, i) => v - e[i]), p, p.map((v, i) => v + e[i])], cercle(1, 14), { ech: [[r + .5, r + .5], [r + 2.5, r + 2.5], [r + .5, r + .5]] })); };
  const profile = (a, b, r0, r1, r2) => cadre.push(...gaine([0, .18, .5, .82, 1].map(t => a.map((v, i) => v + (b[i] - v) * t)), cercle(1, 14), { ech: [r0, r0, r1, r2, r2].map(r => [r, r]) }));
  profile(BB, [285, 800, 0], 17, 15.5, 16);                                // tube de selle
  profile([292, 775, 0], [912, 812, 0], 15, 16, 19);                       // tube supérieur
  profile(BB, [946, 702, 0], 25, 24, 22);                                  // tube oblique
  profile([952, 680, 0], [903, 835, 0], 23, 20.5, 23);                     // douille de direction
  soudure([434, 312, 0], [-145, 510, 0], 17); soudure([305, 776, 0], [620, 37, 0], 15); soudure([893, 811, 0], [620, 37, 0], 19); soudure([925, 685, 0], [516, 412, 0], 22); soudure([453, 308, 0], [516, 412, 0], 25);
  for (const z of [-1, 1]) {
    cadre.push(...gaine([[14, R + 4, z * 62], [90, R - 8, z * 60], [250, 326, z * 46], [412, 294, z * 30]], cercle(10, 10), { ech: [[.8, .9], [1, 1], [1.05, 1.1], [1.1, 1.2]] }));       // bases
    cadre.push(...gaine([[16, R + 8, z * 60], [120, 512, z * 52], [220, 650, z * 34], [296, 758, z * 14]], cercle(8, 10)));                                                    // haubans
    cadre.push(...gaine([[-10, R - 10, z * 62], [20, R + 16, z * 62]], cercle(3, 8, 20), { haut: [0, 0, 1] }));                                                               // pattes arrière
    cadre.push(...gaine([[962, 662, z * 50], [990, 590, z * 52], [1022, 490, z * 53], [1066, 386, z * 54], [1080, R + 4, z * 54]], cercle(15, 12), { ech: [[1, 1.1], [1, 1.05], [.95, 1], [.8, .85], [.75, .8]] }));   // fourreaux
  }
  cadre.push(...gaine([[958, 668, -64], [958, 668, -58], [958, 668, 58], [958, 668, 64]], cercle(26, 12, 18), { haut: [1, 0, 0], ech: [[.75, .75], [1, 1], [1, 1], [.75, .75]] }));     // tê de fourche
  cadre.push(...gaine([[430, 290, -42], [430, 290, 42]], cercle(25, 14), { haut: [1, 0, 0] }));        // boîtier de pédalier
  pose(N + "cadre", "vélo cadre", cadre);
  // étriers, jeu de direction, collier de selle, câbles gainés du cintre au cadre
  const noirs = [...gaine([[-52, R + 52, -44], [-30, R + 88, -44]], cercle(11, 8, 15), { haut: [0, 0, 1] }), ...gaine([[1036, R + 74, -44], [1018, R + 104, -44]], cercle(11, 8, 15), { haut: [0, 0, 1] }),
    ...gaine([[901, 836, 0], [898, 850, 0]], cercle(24, 14)), ...gaine([[953, 677, 0], [956, 668, 0]], cercle(24, 14)), ...gaine([[287, 793, 0], [283, 810, 0]], cercle(19.5, 14))];
  noirs.push(...gaine([[1004, 884, 190], [1040, 850, 120], [1010, 800, 45], [930, 770, 24], [860, 640, 22], [640, 456, 24], [470, 330, 28]], cercle(2.5, 5)),
    ...gaine([[1004, 884, -190], [1048, 840, -120], [1024, 770, -50], [990, 660, -62], [1012, 560, -66], [1022, 470, -58]], cercle(2.5, 5)));
  pose(N + "étriers, câbles et colliers", "noir", noirs);

  // ---- poste de pilotage, selle, transmission ----
  pose(N + "tige de selle", "alu anthracite", tube([287, 795, 0], [256, 925, 0], 13, 10));
  const selle = [[-152, 52, 13, 4], [-142, 68, 20, 2], [-118, 76, 25, 0], [-80, 74, 25, -2], [-40, 63, 23, -4], [0, 47, 21, -4], [40, 33, 18, -2], [80, 24, 15, 1], [112, 18, 13, 2], [130, 12, 10, 2], [136, 6, 6, 1]]
    .map(([x, l, h, y]) => cercle(1, 18).map(([a, b]) => [258 + x, 940 + y + h * (b > 0 ? b * .8 : b), l * Math.sign(a) * Math.pow(Math.abs(a), .8)]));
  pose(N + "selle", "cuir noir", anneaux(selle));
  pose(N + "rails de selle", "inox", [-22, 22].flatMap(z => gaine([[140, 930, z * 1.4], [190, 916, z], [300, 916, z], [366, 934, z * .4]], cercle(3.5, 6))));
  const pilote = [...tube([903, 830, 0], [897, 872, 0], 17, 10), ...tube([895, 866, 0], [990, 884, 0], 16, 10),
    ...gaine([[990, 884, -340], [994, 884, -150], [994, 884, 150], [990, 884, 340]], cercle(11, 10))];
  pose(N + "potence et cintre", "alu anthracite", pilote);
  const poignees = [], leviers = [];
  for (const z of [-1, 1]) {
    poignees.push(...gaine([[991, 884, z * 228], [990, 884, z * 342]], cercle(16, 10), { haut: [1, 0, 0] }));
    leviers.push(...gaine([[996, 890, z * 205], [1052, 872, z * 238], [1078, 852, z * 250]], cercle(6, 6)));
  }
  pose(N + "poignées et freins", "noir", [...poignees, ...leviers]);
  // plateau en étoile, cassette à pignons, chaîne qui passe par le dérailleur
  const anneau = (c, r, z, e, l, k = 40) => gaine(cercle(r, k).map(([x, y]) => [c[0] + x, c[1] + y, z]), [[-e, -l], [e, -l], [e, l], [-e, l]], { ferme: true, haut: [0, 0, 1] });
  const transmission = [...anneau(BB, 84, 46, 2, 10)];
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .6; transmission.push(...tube([430, 290, 46], [430 + 78 * Math.cos(a), 290 + 78 * Math.sin(a), 46], 7, 6)); }
  for (const [i, r] of [58, 50, 42, 35, 28, 22].entries()) transmission.push(...disque(RA, r, 24 + i * 4.6, 26 + i * 4.6, 24));
  pose(N + "plateau et cassette", "inox", transmission);
  const maillon = [[-3.5, -4], [3.5, -4], [3.5, 4], [-3.5, 4]], arc = (c, r, z, a0, a1, n) => [...Array(n + 1)].map((_, i) => { const a = a0 + (a1 - a0) * i / n; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), z]; });
  const chaine = [...arc(BB, 96, 46, -1.45, 1.62, 12), ...arc(RA, 44, 38, 1.62, 3.9, 8), [22, 282, 38], [38, 250, 38], [30, 222, 38], [52, 208, 38], [78, 222, 38]];
  pose(N + "chaîne et dérailleur", "alu anthracite", [...gaine(chaine, maillon, { ferme: true, haut: [0, 0, 1] }), ...disque([28, 262], 17, 34, 42, 14), ...disque([58, 218], 17, 34, 42, 14),
    ...gaine([[28, 262, 46], [58, 218, 46]], cercle(4, 6, 12), { haut: [0, 0, 1] }), ...gaine([[10, R - 14, 52], [26, 300, 56], [28, 262, 48]], cercle(9, 8, 12), { haut: [0, 0, 1] })]);
  const pedales = [];
  for (const [z, x] of [[1, 1], [-1, -1]]) {
    pedales.push(...gaine([[430, 290, z * 50], [430 + x * 40, 290, z * 62], [430 + x * 150, 290, z * 68], [430 + x * 176, 290, z * 68]], cercle(8, 8, 15), { haut: [0, 0, 1], ech: [[1.1, 1.3], [1, 1], [.9, .85], [.8, .8]] }));
    pedales.push(...tube([430 + x * 170, 290, z * 70], [430 + x * 170, 290, z * 176], 9, 8));                 // axe, puis cage ajourée et ses picots
    const px = 430 + x * 170; for (const s of [-1, 1]) pedales.push(...gaine([[px + s * 38, 290, z * 80], [px + s * 38, 290, z * 174]], [[-6, -7], [6, -7], [6, 7], [-6, 7]], { haut: [1, 0, 0] }));
    for (const w of [84, 128, 170]) pedales.push(...gaine([[px - 40, 290, z * w], [px + 40, 290, z * w]], [[-5, -6], [5, -6], [5, 6], [-5, 6]], { haut: [0, 0, 1] }));
  }
  pose(N + "manivelles et pédales", "noir", pedales);

  // ---- support mural ----
  const S = "Support vélo vertical - ";
  const boite = (u0, u1, s0, s1, t0, t1) => anneaux([[[u0, s0, t0], [u1, s0, t0], [u1, s1, t0], [u0, s1, t0]], [[u0, s0, t1], [u1, s0, t1], [u1, s1, t1], [u0, s1, t1]]]);
  // axe avant à 1,44 m : le haut de la jante (rayon 292 à l'intérieur) repose sur le crochet, relevé au-delà de la roue
  const UA = -ECART - R, HC = 1441 + 292 - 7;               // aplomb des axes le long du mur ; hauteur du crochet
  pose(S + "platine", "acier noir", boite(UA - 26, UA + 26, 0, 8, HC - 70, HC + 70), W);
  pose(S + "crochet gainé", "noir", gaine([[UA, 6, HC], [UA, PLAN + 36, HC], [UA, PLAN + 50, HC + 12], [UA, PLAN + 55, HC + 44]], cercle(7, 8), { haut: [1, 0, 0] }), W);
  pose(S + "bac de la roue arrière", "acier noir", [...boite(UA - 100, UA + 100, PLAN - 34, PLAN + 34, 0, 4),
    ...boite(UA - 100, UA + 100, PLAN - 34, PLAN - 26, 3, 52), ...boite(UA - 100, UA + 100, PLAN + 26, PLAN + 34, 3, 52)], W);
};
