// Vêtements, chaussures et rangements du dressing de la chambre 1, ajoutés à la demande du propriétaire pour donner vie au
// meuble ouvert. Formes dessinées ici, sans modèle ni marque : chemises, vestes et manteaux sur cintres, pantalons pliés sur le
// porte-pantalons, piles de pulls, t-shirts et jeans, chaussures, boîtes en toile, sac de voyage, contenu des deux tiroirs tirés.
// Une seule maille par matière, pour une page légère ; la disposition est tirée au sort une fois pour toutes (graine fixe).
const { anneaux, cercle, gaine } = require("./formes.js");
module.exports = function vetements(maille, mm, { q, col, tires }) {
  let graine = 20261;
  const alea = (a = 0, b = 1) => { graine = graine + 0x6D2B79F5 | 0; let t = Math.imul(graine ^ graine >>> 15, 1 | graine); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return a + (b - a) * ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // tas : triangles rassemblés par matière et par état du dressing (po : 2 = visible seulement tiroirs tirés)
  const tas = new Map();
  let etat = 0;
  const jeter = (mat, tri) => { const k = mat + "|" + etat; if (!tas.has(k)) tas.set(k, []); tas.get(k).push(...tri); };
  // repère local [s, w, z] : s le long de la cloison, w vers la chambre ; tourné de t (radians) et posé en (a, d, z0)
  const pose = (a, d, z0, t = 0) => { const c = Math.cos(t), i = Math.sin(t); return ([s, w, z]) => [...mm(q(a + s * c - w * i, d + s * i + w * c)), z0 + z]; };
  const placer = (P, tri) => tri.map(f => f.map(P));
  const puis = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);

  // ---- pièces suspendues : z = 0 à l'axe de la tringle, cou à -55 mm ----
  // corps : anneaux empilés [z, demi-largeur, demi-épaisseur] ; le tissu tombe en plis droits, plus creusés vers le bas, et se
  // froisse un peu en travers sous les bras ; point(rang, angle) donne un point du tissu
  const drape = (rangs, plis, ph) => { const z1 = rangs[rangs.length - 1][0]; return ([z, W, T], t) => {
    const chute = Math.max(0, (z + 150) / (z1 + 150)), w = W * puis(Math.sin(t), .85), creux = plis * (.25 + .75 * chute) * (z < -120 ? 1 : 0);
    const s = T * puis(Math.cos(t), .6) + creux * (.65 * Math.sin(w / 41 + ph + z / 520) + .35 * Math.sin(w / 19 + 2.3 * ph - z / 300)) + 2.2 * Math.sin(z / 27 + w / 60 + ph) * Math.max(0, 1 - Math.abs(z + 260) / 200);
    return [s, w, z + chute * 5 * Math.sin(w / 70 + ph)]; }; };
  const corps = (rangs, point) => anneaux(rangs.map(r => [...Array(22)].map((_, k) => point(r, 2 * Math.PI * (k + .5) / 22))));
  // patte de boutonnage : bande cousue sur le devant, et ses boutons
  const patte = (P, rangs, point, mat, bouton, l = 15, pas = 88) => {
    const R = rangs.filter(r => r[0] <= -100), bord = (r, s) => { const t = Math.asin(Math.pow(l / r[1], 1 / .85)); return point(r, s * t); };
    jeter(mat, placer(P, anneaux(R.map(r => { const a = bord(r, -1), b = bord(r, 1); return [[a[0] - 2, a[1], a[2]], [b[0] - 2, b[1], b[2]], [b[0] + 3, b[1], b[2]], [a[0] + 3, a[1], a[2]]]; }))));
    if (bouton) for (let z = -125; z > R[R.length - 1][0] + 90; z -= pas) {
      const i = R.findIndex(r => r[0] <= z), A = R[Math.max(0, i - 1)], B = R[i], f = A == B ? 0 : (z - A[0]) / (B[0] - A[0]), s = point(A, 0)[0] * (1 - f) + point(B, 0)[0] * f + 2;
      jeter(bouton, placer(P, gaine([[s, 0, z], [s + 3, 0, z]], cercle(5.5, 7), { haut: [0, 1, 0] })));
    }
  };
  const crochet = P => {
    jeter("inox", placer(P, gaine([[0, 0, -62], [0, 0, -36], [0, 9, -27], [0, 18, -10], [0, 17, 6], [0, 7, 17], [0, -7, 17], [0, -17, 6]], cercle(3, 5))));
  };
  // haut : L longueur, W demi-largeur d'épaules, T demi-épaisseur, M longueur des manches (0 : sans)
  const haut = (a, zc, mat, { L, W, T, M, plis = 8, col: colMat = null, evase = 0, devant = "" }) => {
    const P = pose(a, 300, zc, alea(-.07, .07)), ph = alea(0, 6.28);
    const rangs = [[-52, 48, T * .55], [-62, 66, T * .75], [-78, W * .62, T * .8], [-100, W * .93, T * .85], [-128, W, T * .95], [-185, W * .965, T * 1.05], [-260, W * .935, T * 1.1], [-L * .5, W * .91, T * 1.1], [-L * .65, W * .925 + evase * .3, T * 1.1], [-L * .8, W * .95 + evase * .55, T * 1.08], [-L + 8, W * .97 + evase, T], [-L, W * .95 + evase, T * .8]], point = drape(rangs, plis, ph);
    jeter(mat, placer(P, corps(rangs, point)));
    if (devant) patte(P, rangs, point, mat, devant, ...(T > 30 ? [24, 130] : []));
    if (M) for (const c of [-1, 1]) {
      const b = alea(-5, 5), k = T / 26, f = alea(0, 6), froisse = (i, e) => [k * e * (1 + .07 * Math.sin(i * 2.4 + f)), 1];
      const x = [[0, W * .86, -98], [b * .4, W + 8, -165], [b * .7, W + 13, -165 - (M - 165) * .22], [b, W + 17, -M * .5], [b * 1.2, W + 14, -M * .66], [b * 1.3, W + 11, -M * .82], [b * 1.1, W + 7, -M + 62], [b, W + 6, -M + 56], [b, W + 5, -M]], l = [.95, 1, .96, .9, .85, .76, .67, .74, .73];
      const y = M < 300 ? [0, 1, 3, 8] : [0, 1, 2, 3, 4, 5, 6, 7, 8];
      jeter(mat, placer(P, gaine(y.map(i => [x[i][0], c * x[i][1], x[i][2]]), cercle(20, 10, 40), { haut: [1, 0, 0], ech: y.map((i, j) => { const e = froisse(i, i > 6 ? .8 : [.8, 1, .97, .92, .88, .8, .72][i]); return [e[0], M < 300 ? [.95, 1, .97, .96][j] : l[i]]; }) })));
    }
    // col rabattu : deux anneaux autour du cou
    if (colMat) jeter(colMat, placer(P, anneaux([[-84, 76, T * .95], [-60, 66, T * .95], [-40, 54, T * .75]].map(([z, w, t]) => cercle(t, 12, w).map(([x, y]) => [x, y, z])))));
    crochet(P);
  };
  // cintre nu, en bois
  const cintre = (a, zc) => {
    const P = pose(a, 300, zc, alea(-.1, .1));
    jeter("bois foncé", placer(P, gaine([[0, -208, -116], [0, -120, -84], [0, -30, -62], [0, 30, -62], [0, 120, -84], [0, 208, -116]], cercle(5, 7, 10))));
    jeter("bois foncé", placer(P, gaine([[0, -186, -112], [0, 0, -113], [0, 186, -112]], cercle(4, 6))));
    crochet(P);
  };
  const penderie = (a0, zc, liste) => { let a = a0; for (const [mat, o, pas] of liste) { a += pas / 2; o ? haut(a, zc, mat, o) : cintre(a, zc); a += pas / 2 + alea(-3, 5); } };
  const chemise = (c = "drap blanc") => ({ L: 770 + alea(-20, 20), W: 212, T: 23, M: 610, plis: 9, col: c, devant: "appareillage blanc" }), tshirt = () => ({ L: 690 + alea(-20, 20), W: 208, T: 20, M: 250, plis: 8 });
  const veste = () => ({ L: 780 + alea(-15, 15), W: 226, T: 37, M: 650, plis: 5, col: "tissu anthracite", devant: "noir" }), pull = () => ({ L: 680 + alea(-15, 15), W: 214, T: 32, M: 600, plis: 6 });
  const manteau = c => ({ L: 1090 + alea(-40, 40), W: 230, T: 46, M: 680, plis: 9, col: c, evase: 14, devant: "noir" });
  const C1 = col[1][0], C2 = col[2][0], C3 = col[3][0];
  penderie(C1 + 45, 1960, [["drap blanc", chemise(), 66], ["tissu bleu ciel", chemise("tissu bleu ciel"), 64], ["drap blanc", chemise(), 64], ["tissu écru", chemise("tissu écru"), 64], ["tissu denim", chemise("tissu denim"), 66], ["tissu bleu ciel", chemise(), 64], ["tissu chiné", tshirt(), 58], ["tissu marine", tshirt(), 58], ["", null, 46], ["", null, 46]]);
  penderie(C2 + 60, 1960, [["tissu marine", veste(), 98], ["tissu anthracite", veste(), 98], ["tissu camel", veste(), 98], ["tissu kaki", pull(), 84], ["tissu écru", pull(), 84], ["tissu bordeaux", pull(), 84], ["", null, 50]]);
  penderie(C3 + 80, 1710, [["tissu camel", manteau("tissu camel"), 122], ["tissu marine", manteau("tissu marine"), 122], ["tissu anthracite", manteau("tissu anthracite"), 122], ["tissu kaki", { ...veste(), L: 860, col: "tissu kaki" }, 104], ["tissu chiné", { ...veste(), col: "tissu chiné" }, 100], ["", null, 50]]);
  penderie(col[0][0] + 55, 1835, [["tissu bleu ciel", chemise("tissu bleu ciel"), 70], ["drap blanc", chemise(), 70], ["tissu camel", pull(), 88], ["tissu anthracite", veste(), 100]]);   // petite penderie de droite

  // ---- pantalons pliés sur les barreaux du porte-pantalons (dessus des barreaux à 592 mm) ----
  const pantalon = (a, mat) => {
    const P = pose(a, 306, 592, alea(-.02, .02)), g = 455 + alea(-25, 15), d = 425 + alea(-25, 20), b = alea(-3, 3);
    const chemin = [[-13 + b, 0, -g], [-15, 0, -g * .55], [-13, 0, -40], [-11, 0, -4], [0, 0, 8], [11, 0, -4], [13, 0, -40], [15, 0, -d * .55], [13 + b, 0, -d]];
    jeter(mat, placer(P, gaine(chemin, cercle(140, 14, 9).map(([x, y]) => [140 * puis(x / 140, .7), y]), { haut: [0, 1, 0], ech: [[.84, 1], [.88, 1.05], [.9, 1], [.93, 1], [.95, 1], [.97, 1], [1, 1], [1, 1.1], [.98, 1]] })));
  };
  for (const [[c0, c1], liste] of [[col[1], ["tissu anthracite", "tissu camel", "tissu marine", "tissu chiné", "tissu denim", null, "tissu kaki"]], [col[2], ["tissu marine", null, "tissu écru", "tissu anthracite", "tissu chiné", "tissu denim"]]]) {
    const pas = (c1 - c0 - 68) / 9; liste.forEach((m, i) => { if (m) pantalon(c0 + 34 + pas * (i + 1), m); });
  }

  // ---- linge plié : galette aux bords arrondis, La le long de la cloison, Ld vers la chambre, h de haut ----
  const contour = (la, ld, n = 14) => [...Array(n)].map((_, k) => { const t = 2 * Math.PI * (k + .5) / n; return [la / 2 * puis(Math.cos(t), .35), ld / 2 * puis(Math.sin(t), .35)]; });
  const galette = (P, mat, la, ld, h, bord = 7, pli = true) => jeter(mat, placer(P, anneaux([[1, bord], [h * .24, 0], ...(pli ? [[h * .46, 1], [h * .5, 6], [h * .54, 1]] : []), [h * .76, 0], [h - 1, bord], [h + 2, bord + Math.min(la, ld) * .22]].map(([z, r]) => contour(la - 2 * r, ld - 2 * r).map(([x, y]) => [x, y, z])))));
  const pile = (a, d, z, la, ld, liste) => { for (const [mat, h] of liste) { galette(pose(a + alea(-5, 5), d + alea(-6, 6), z, alea(-.03, .03)), mat, la + alea(-8, 6), ld + alea(-10, 6), h); z += h; } };
  const suite = (h, ...mats) => mats.map(m => [m, h + alea(-3, 3)]);
  const N0 = (-21 + col[0][1]) / 2;                                       // milieu de la niche de 45 cm (au-dessus du coffre)
  pile(N0 - 5, 370, 715, 300, 330, suite(44, "tissu denim", "tissu marine", "tissu denim"));
  pile(N0 + 8, 360, 950, 310, 330, suite(52, "tissu écru", "tissu chiné", "tissu camel", "tissu bordeaux", "tissu marine"));
  pile(N0 - 95, 370, 1400, 215, 300, suite(27, "drap blanc", "drap blanc", "tissu chiné", "drap blanc", "tissu bleu ciel", "tissu marine", "tissu marine"));
  pile(N0 + 118, 375, 1400, 200, 300, suite(27, "tissu anthracite", "tissu anthracite", "tissu kaki", "tissu écru", "drap blanc"));
  pile(C1 + 690, 380, 1050, 300, 340, suite(50, "tissu camel", "tissu écru", "tissu chiné"));
  pile(C2 + 745, 380, 1050, 250, 340, suite(46, "tissu anthracite", "tissu marine"));
  pile(C1 + 660, 350, 2050, 360, 400, suite(74, "tissu écru", "tissu chiné", "tissu kaki"));
  pile(C2 + 240, 350, 2050, 380, 400, suite(80, "tissu chiné", "tissu marine"));

  // ---- boîtes de rangement en toile : corps et couvercle débordant ----
  const boite = (a, d, z, la, ld, h, mat, couv) => {
    const P = pose(a, d, z, alea(-.03, .03)), r = (dz, e) => contour(la + e, ld + e, 16).map(([x, y]) => [x, y, dz]);
    jeter(mat, placer(P, anneaux([r(1, -10), r(8, 0), r(h - 52, 0)]))); jeter(couv, placer(P, anneaux([r(h - 52, 8), r(h - 48, 12), r(h - 6, 12), r(h, 0)])));
  };
  boite(C1 + 235, 350, 2050, 370, 420, 260, "taupe clair", "tissu écru"); boite(C2 + 665, 350, 2050, 350, 420, 260, "taupe clair", "tissu écru");
  boite(C3 + 250, 350, 2169, 380, 420, 240, "tissu anthracite", "tissu anthracite"); boite(C3 + 670, 350, 2169, 380, 420, 240, "tissu anthracite", "tissu anthracite");
  boite(170, 340, 1924, 380, 400, 260, "taupe clair", "tissu écru"); boite(-250, 330, 1924, 380, 400, 260, "taupe clair", "tissu écru");

  // ---- sac de voyage en cuir, posé au sol dans la petite penderie ----
  {
    const P = pose(-262, 350, 6, .04), r = (z, la, ld) => contour(la, ld, 18).map(([x, y]) => [x, y, z]);
    jeter("cuir brun", placer(P, anneaux([r(2, 330, 190), r(16, 356, 218), r(110, 366, 230), r(180, 350, 190), r(220, 330, 110), r(232, 310, 60)])));
    for (const c of [-1, 1]) jeter("cuir noir", placer(P, gaine([[-85, c * 104, 120], [-82, c * 90, 215], [-60, c * 62, 280], [0, c * 52, 302], [60, c * 62, 280], [82, c * 90, 215], [85, c * 104, 120]], cercle(6, 6))));
  }

  // ---- chaussures : semelle, tige en sections du talon à la pointe, ouverture sombre ; pointe vers la chambre ----
  const TIGE = [[3, 22, 74], [14, 32, 90], [50, 35, 90], [92, 35, 85], [130, 37, 72], [170, 42, 59], [212, 45, 50], [246, 40, 43], [270, 27, 35], [282, 12, 28]];
  const soulier = (P, mat, semelle, botte = 0) => {
    const e = 19, coupe = ([x, l, h]) => [[-.9, 0], [.9, 0], [1, .3], [.8, .72], [.4, 1], [-.4, 1], [-.8, .72], [-1, .3]].map(([y, z]) => [y * l, x - 140, e - 1 + z * (h - e)]);
    jeter(mat, placer(P, anneaux(TIGE.map(coupe))));
    const bord = [...TIGE.map(([x, l]) => [l + 4, x - 140]), ...[...TIGE].reverse().map(([x, l]) => [-l - 4, x - 140])], dalle = z => bord.map(([y, x]) => [y, x, z]);
    jeter(semelle, placer(P, anneaux([dalle(0), dalle(e)])));
    const ovale = (z, l, L, cx = 50) => cercle(l, 12, L).map(([y, x]) => [y, x + cx - 140, z]);
    if (botte) { jeter(mat, placer(P, anneaux([ovale(60, 33, 46, 52), ovale(120, 35, 48, 52), ovale(botte - 4, 39, 52, 50), ovale(botte, 36, 49, 50)]))); jeter("cuir noir", placer(P, anneaux([ovale(botte - 6, 33, 46), ovale(botte + 2, 32, 45)]))); }
    else jeter("cuir noir", placer(P, anneaux([ovale(72, 24, 36, 52), ovale(92, 23, 35, 52)])));
  };
  const paire = (a, d, z, mat, semelle, botte) => { for (const c of [-1, 1]) soulier(pose(a + c * 52, d + alea(-6, 6), z, c * -.05 + alea(-.03, .03)), mat, semelle, botte); };
  [["drap blanc", "drap blanc"], ["cuir brun", "cuir noir"], ["tissu marine", "drap blanc"], ["cuir noir", "cuir noir"]].forEach(([m, s], i) => paire(C3 + 125 + i * 218, 400, 349, m, s));
  paire(C3 + 170, 410, 6, "cuir brun", "cuir noir", 235); paire(C3 + 420, 410, 6, "cuir noir", "cuir noir", 220); paire(C3 + 680, 400, 6, "tissu chiné", "drap blanc");

  // ---- contenu des deux tiroirs tirés ----
  etat = 2;
  tires.forEach((t, i) => {
    const D = t.d1 - t.d0, L = t.a1 - t.a0;
    if (t.h < 120) {                                                      // petit tiroir : t-shirts et linge rangés sur chant, deux rangs
      const M = ["drap blanc", "tissu chiné", "tissu marine", "drap blanc", "tissu bleu ciel", "tissu anthracite", "tissu écru", "tissu marine", "tissu kaki", "tissu bordeaux"], n = 10, pas = (L - 24) / n;
      for (let r = 0; r < 2; r++) for (let k = 0; k < n; k++) galette(pose(t.a0 + 12 + pas * (k + .5), t.d0 + D * (r ? .745 : .255), t.z, alea(-.02, .02)), M[(k + 3 * r) % M.length], pas - 7, D * .45, 74 + alea(-6, 4), 12, false);
    } else [["tissu camel", "tissu écru", "tissu chiné"], ["tissu marine", "tissu anthracite", "tissu bleu ciel"], ["tissu bordeaux", "tissu kaki", "tissu écru"]].forEach((l, k) => pile(t.a0 + L * (k + .5) / 3, t.d0 + D * .52, t.z, 250, 420, suite(58, ...l)));
  });

  let n = 0;
  for (const [k, tri] of tas) { const [mat, e] = k.split("|"); maille("VET" + String(++n).padStart(2, "0"), "Dressing - vêtements et rangements (" + mat + ")", "vêtement", tri, mat, "Mobilier", true, +e ? { po: +e } : {}); }
  return [...tas.values()].reduce((s, t) => s + t.length, 0);
};
