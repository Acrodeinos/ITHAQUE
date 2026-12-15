// Lit 140 x 190 de la chambre 1, tête contre la cloison côté circulation (emprise relevée sur le plan A3 ; hauteurs et finitions supposées).
// Même technique que les canapés (salon.js) : volumes capitonnés aux arêtes arrondies, plis et surpiqûres en creux.
//   tête de lit capitonnée à gaufrages verticaux, cadre garni sur quatre pieds de chêne, matelas, drap rabattu, couette
//   matelassée qui retombe sur les côtés, deux oreillers calés contre la tête, deux coussins et un plaid en pied de lit.
const { galbe, fuseau } = require("./formes.js");
module.exports = function lit(maille, mm, K) {
  const X0 = 322.2, YC = (545 + 597.9) / 2;          // nu de la cloison (pt PDF) et axe du lit
  let n = 0;
  // a : de la tête (0) vers le pied ; b : de part et d'autre de l'axe (+ vers le nord) ; z : hauteur (mm)
  const Q = (a, b, z) => [...mm([X0 + a / K, YC + b / K]), z];
  const pose = (nom, tri, mat) => maille("LIT" + String(++n).padStart(2, "0"), "Lit - " + nom, "lit", tri, mat, "Mobilier", true);
  const vol = (nom, boite, r, mat, o) => pose(nom, galbe(boite, r, o || {}).map(t => t.map(p => Q(...p))), mat);
  const L = 1900, W = 1400, h = W / 2;

  // pieds : chêne, fuselés, aux quatre coins du cadre
  for (const a of [95, L - 80]) for (const b of [-h + 45, h - 45])
    pose("pied", fuseau(a, b, [[22, 0], [28, 40], [34, 140]]).map(t => t.map(q => Q(...q))), "bois chêne lit");

  // tête de lit : panneau garni, gaufrages verticaux tous les 20 cm, légèrement bombé ; dépasse le cadre de 12 cm de chaque côté
  const plisTete = []; for (let b = -h - 80 + 200; b < h + 80; b += 200) plisTete.push([1, b]);
  vol("tête de lit", [-2, 105, -h - 120, h + 120, 160, 1150], 42, "lit tissu", { devant: 16, dessus: 0, plis: plisTete });
  vol("tête de lit, bandeau haut", [-2, 112, -h - 120, h + 120, 1070, 1150], 40, "lit tissu", { devant: 8 });

  // cadre garni : caisse basse aux angles arrondis, avec léger débord au pied
  vol("cadre", [115, L + 30, -h - 25, h + 25, 140, 330], 36, "lit tissu", { dessus: 6, devant: 0 });
  vol("cadre, liseré de pied", [L + 10, L + 55, -h - 25, h + 25, 160, 310], 22, "lit tissu", { devant: 6 });

  // sommier et matelas
  vol("sommier", [120, L - 5, -h + 10, h - 10, 330, 400], 20, "drap blanc", { dessus: 4 });
  vol("matelas", [125, L - 15, -h + 20, h - 20, 395, 600], 70, "matelas", { dessus: 18, devant: 10, plis: [[1, -h + 130], [1, h - 130]] });

  // drap de dessus rabattu sur la couette, en haut du lit
  vol("drap rabattu", [470, 760, -h - 20, h + 20, 585, 660], 34, "drap blanc", { dessus: 16, devant: 14 });

  // couette matelassée : dessus gonflé, quatre lignes de surpiqûre transversales, retombées latérales et au pied
  vol("couette", [700, L + 20, -h - 30, h + 30, 590, 690], 46, "couette grise", { dessus: 32, devant: 8, plis: [[0, 1000], [0, 1300], [0, 1600], [1, -h / 2], [1, 0], [1, h / 2]] });
  for (const s of [-1, 1]) vol("couette, retombée", [700, L + 10, s > 0 ? h + 8 : -h - 62, s > 0 ? h + 62 : -h - 8, 330, 640], 22, "couette grise", { devant: 8 });
  vol("couette, retombée de pied", [L + 8, L + 70, -h - 62, h + 62, 330, 640], 24, "couette grise", { devant: 6 });

  // oreillers : deux oreillers carrés 60 x 60 calés contre la tête, inclinés, aux angles pincés
  for (const c0 of [-h + 70, h - 660])
    vol("oreiller", [150, 570, c0, c0 + 590, 596, 760], 74, "oreiller", { dessus: 34, devant: 22, recul: 30 });
  // coussins décoratifs devant les oreillers : deux rectangles 50 x 30, ton sauge
  for (const b0 of [-h + 130, 60]) vol("coussin décoratif", [560, 800, b0, b0 + 480, 640, 790], 60, "coussin sauge", { dessus: 30, devant: 18, recul: 26 });

  // plaid roulé en pied de lit, large bande jetée en travers et retombant sur les côtés
  vol("plaid", [1380, 1740, -h - 35, h + 35, 685, 725], 16, "plaid", { dessus: 14, devant: 6, plis: [[0, 1560]] });
  for (const s of [-1, 1]) vol("plaid, retombée", [1380, 1740, s > 0 ? h + 40 : -h - 78, s > 0 ? h + 78 : -h - 40, 420, 715], 16, "plaid", { devant: 5 });
};
