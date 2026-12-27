// Salon : deux canapés droits Cuir Center "Opera", cuir coloris "Taupe" (fiche catalogue et dimensions du dossier "sallon").
//   2,5 places : L 200 x H 74 x P 106 cm, face au mur télé (parallèle à la cloison de la chambre 1)
//   2 places   : L 170 x H 74 x P 106 cm, dossier contre la façade qui sépare le séjour de la terrasse,
//                extrémité à 3 cm de la gaine technique, côté chambre 1
// Implantation d'après le croquis du propriétaire, recalée sur les murs du plan A3 (repère en points PDF).
module.exports = function salon(ajoute, K, maille, mm) {
  const { galbe, fuseau } = require("./formes.js");
  const CANAPES = [
    // centre (pt PDF), axe de la longueur u, axe "vers l'avant" f
    { id: "SA", nom: "Canapé 2,5 places", L: 2000, c: [436.54, 326.13], u: [0.9507, 0.3103], f: [-0.3103, 0.9507] },
    { id: "SB", nom: "Canapé 2 places", L: 1700, c: [476.77, 413.15], u: [-0.3099, 0.9508], f: [-0.9508, -0.3099] },
  ];
  const P = 1060, ACC = 250;                   // profondeur, largeur d'accoudoir (mm) ; hauteur hors tout 74 cm
  // Demandes du propriétaire : 70 cm entre la table basse et chacun des deux canapés (du bord du plateau à l'avant de l'assise),
  // table à 75 cm du meuble télé, canapé face à la télé décalé de 15 cm vers sa gauche (vu de l'assise, -u).
  // La télé reste calée sur la première position du canapé (c0).
  const SA0 = CANAPES[0], SB0 = CANAPES[1], c0 = SA0.c.slice(), ECART_TB = 700, TB = { L: 950, P: 600 };
  const selon = (p, v) => ((p[0] - c0[0]) * v[0] + (p[1] - c0[1]) * v[1]) * K;     // distance à c0 le long d'un axe (mm)
  // centre de la table : A le long du canapé 2,5 places, B vers la télé (meuble télé 40 cm, passage 75 cm, demi-plateau 30 cm)
  const TA = selon(SB0.c, SA0.u) - P / 2 - ECART_TB - TB.L / 2, TBV = selon([352.3, 426.4], SA0.f) - 400 - 750 - TB.P / 2;
  const av = TBV - TB.P / 2 - ECART_TB - P / 2;                                    // avancée du canapé vers la télé
  SA0.c = [c0[0] + (-150 * SA0.u[0] + av * SA0.f[0]) / K, c0[1] + (-150 * SA0.u[1] + av * SA0.f[1]) / K];
  for (const s of CANAPES) {
    let n = 0;
    const pt = (a, b) => [s.c[0] + (s.u[0] * a + s.f[0] * b) / K, s.c[1] + (s.u[1] * a + s.f[1] * b) / K];
    // a : le long du canapé ; b : du dossier (-P/2) vers l'avant (+P/2) ; z : hauteur
    const Q = (a, b, z) => [...mm(pt(a, b)), z];
    const pose = (nom, tri, mat) => maille(s.id + String(++n).padStart(2, "0"), s.nom + " - " + nom, "canapé", tri, mat, "Mobilier", true);
    const coussin = (nom, boite, r, mat, o) => pose(nom, galbe(boite, r, o || {}).map(t => t.map(p => Q(...p))), mat);
    const g = s.L / 2, p = P / 2;
    // piétement métal : quatre pieds ronds fuselés
    for (const a of [-g + 90, g - 90]) for (const b of [-p + 90, p - 100]) pose("pied", fuseau(a, b, [[16, 0], [20, 8], [27, 175]]).map(t => t.map(q => Q(...q))), "pied métal");
    // accoudoirs enveloppants aux angles très arrondis, avec les deux surpiqûres marquées en creux
    for (const a0 of [-g, g - ACC]) coussin("accoudoir", [a0, a0 + ACC, -p, p - 6, 150, 578], 105, "cuir taupe", { dessus: 12, plis: [[1, 0], [2, 365]] });
    // socle d'un seul tenant, puis deux places : assise moelleuse, dossier incliné et galbé, têtière arrondie
    coussin("socle", [-g + ACC - 45, g - ACC + 45, -p + 15, p - 45, 148, 305], 55, "cuir taupe", { plis: [[0, 0]] });
    const w = (s.L - 2 * ACC) / 2;
    for (const i of [0, 1]) {
      const a0 = -g + ACC + i * w, a1 = a0 + w;
      coussin("assise", [a0 - 4, a1 + 4, -p + 250, p - 12, 278, 442], 72, "cuir taupe clair", { dessus: 26, devant: 12 });
      coussin("dossier", [a0 - 2, a1 + 2, -p + 45, -p + 330, 285, 645], 105, "cuir taupe clair", { devant: 34, recul: 40, plis: [[2, 520]] });
      coussin("têtière", [a0 + 30, a1 - 30, -p + 8, -p + 225, 618, 734], 56, "cuir taupe", { devant: 18, dessus: 8, recul: 8 });
    }
  }

  // ---- Table basse Cuir Center "Barcelona", en position fermée (fiche du dossier "sallon") ----
  //   L 95 x H 42 x P 60 cm (163 cm plateaux déployés). Plateau supérieur céramique coloris "Acier" (3 mm sur verre 6 mm),
  //   plateau inférieur en verre trempé 10 mm, bras acier laqué noir évidés, base en tôle d'acier noire.
  //   Les cotes du piétement et du plateau inférieur ne figurent pas sur la fiche : proportions relevées sur les photos.
  //   Placée parallèle au canapé 2,5 places, à 75 cm du meuble télé et à 70 cm de chaque canapé (demandes du propriétaire).
  {
    const sa = { ...CANAPES[0], c: c0 }, A = TA, B = TBV;
    const q = (a, b) => [sa.c[0] + (sa.u[0] * (A + a) + sa.f[0] * (B + b)) / K, sa.c[1] + (sa.u[1] * (A + a) + sa.f[1] * (B + b)) / K];
    let n = 0;
    const bloc = (nom, a0, a1, b0, b1, z0, z1, mat) =>
      ajoute("TB" + ++n, "Table basse Barcelona - " + nom, "Mobilier", "table basse", [q(a0, b0), q(a1, b0), q(a1, b1), q(a0, b1)], z0, z1, mat);
    for (const a of [-300, 220]) bloc("patin", a, a + 80, -190, 190, 0, 25, "pied métal");
    bloc("base", -330, 330, -210, 210, 25, 75, "pied métal");
    // bras évidés : deux lames inclinées parallèles de chaque côté, évasées vers le haut (approchées par paliers)
    const PAS = 13, z0 = 75, z1 = 396;
    for (const s of [-1, 1])
      for (let i = 0; i < PAS; i++) {
        const x = 255 + 90 * (i + 0.5) / PAS;                        // axe du bras, du bas (255) vers le haut (345)
        for (const d of [-32, 14]) {
          const a = s * x + d;
          bloc("bras", a, a + 18, -35, 35, z0 + (z1 - z0) * i / PAS, z0 + (z1 - z0) * (i + 1) / PAS, "pied métal");
        }
      }
    for (const s of [-1, 1]) bloc("platine de bras", s * 345 - 50, s * 345 + 50, -60, 60, 396, 408, "pied métal");
    bloc("plateau inférieur en verre", -400, 215, -260, 260, 295, 305, "verre table");
    bloc("plateau supérieur céramique", -TB.L / 2, TB.L / 2, -TB.P / 2, TB.P / 2, 408, 420, "céramique acier");
  }

  // ---- Table à manger ovale (180 x 100 cm) et 6 chaises ----
  // Demande du propriétaire : grand axe parallèle à la façade qui sépare le séjour de la terrasse. Le centre est choisi pour
  // répartir le recul derrière les chaises : environ 80 cm côté baie, côté îlot et côté salon, 1,50 m côté cuisine.
  // Repère cuisiniste (mm) : u le long du Mur 2, v le long du Mur 3 ; repère de la table : a le long de la façade (vers la
  // chambre 1), b vers la terrasse.
  const A3 = (u, v) => [346 + u / K, 145.3 + v / K];
  const FA = [-0.3099, 0.9508], FB = [0.9508, 0.3099], C = [3997, 3201], DL = 900, DP = 500, EXP = 2.3;
  const T3 = (a, b) => [C[0] + a * FA[0] + b * FB[0], C[1] + a * FA[1] + b * FB[1]];
  // ovale légèrement plus plein qu'une ellipse, pour laisser de la place aux couverts des longs côtés
  const ovale = (l, p, n) => [...Array(n)].map((_, i) => { const q = 2 * Math.PI * i / n, c = Math.cos(q), s = Math.sin(q);
    return A3(...T3(l * Math.sign(c) * Math.abs(c) ** (2 / EXP), p * Math.sign(s) * Math.abs(s) ** (2 / EXP))); }).reverse();
  let t = 0;
  const table = (nom, poly, z0, z1, mat) => ajoute("TAB" + (++t), "Table à manger - " + nom, "Mobilier", "table", poly, z0, z1, mat);
  table("plateau", ovale(DL, DP, 56), 725, 750, "chêne Treveris");          // même teinte que la commode
  table("platine", ovale(480, 200, 24), 700, 725, "pied métal");
  table("fût", ovale(110, 80, 16), 40, 700, "pied métal");
  // piétement en croix : chaque branche passe entre les pieds avant d'une chaise
  const barre = (sa, sb, r0, r1) => { const g = Math.hypot(420, 350), x = sa * 420 / g, y = sb * 350 / g, l = 45; return [[r0, -l], [r1, -l], [r1, l], [r0, l]].map(([r, e]) => A3(...T3(x * r - y * e, y * r + x * e))); };
  table("piétement", barre(1, 1, -547, 547), 0, 40, "pied métal");
  table("piétement", barre(-1, 1, 46, 547), 0, 40, "pied métal");
  table("piétement", barre(1, -1, 46, 547), 0, 40, "pied métal");
  // chaises (voir chaises.js) : deux par long côté, une à chaque bout, avancées jusqu'à ce que le dossier arrive au plateau (accoudoirs dessous) ; azimut depuis le centre,
  // distance du dossier, orientation du dossier
  const chaise = (a, b, da, db) => { const x = a * FA[0] + b * FB[0], y = a * FA[1] + b * FB[1], deg = 180 / Math.PI; return [Math.atan2(y, x) * deg, Math.hypot(x, y), Math.atan2(da * FA[1] + db * FB[1], da * FA[0] + db * FB[0]) * deg]; };
  require("./chaises.js")(maille, mm, K, [chaise(-320, 810, 0, 1), chaise(320, 810, 0, 1), chaise(-320, -810, 0, -1), chaise(320, -810, 0, -1), chaise(-1165, 0, -1, 0), chaise(1165, 0, 1, 0)], { C, A3 });

  // ---- Télévision : écran plat de format LG OLED 65 pouces (environ 144,1 x 82,6 cm), au mur face au canapé ----
  const P0 = [352.3, 426.4], uw = [0.9507, 0.3103], nw = [0.3103, -0.9507];       // nu de la cloison côté séjour
  const sofa = { c: c0 }, tc = (sofa.c[0] - P0[0]) * uw[0] + (sofa.c[1] - P0[1]) * uw[1];   // calée sur la première position du canapé 2,5 places
  const AXE = 1100;                                                                // hauteur du centre de l'écran (mm)
  let m = 0;
  const tv = (nom, a0, a1, d0, d1, z0, z1, mat) => {
    const q = (a, d) => [P0[0] + uw[0] * (tc + a / K) + nw[0] * d / K, P0[1] + uw[1] * (tc + a / K) + nw[1] * d / K];
    ajoute("TV" + (++m), "Télévision 65 pouces - " + nom, "Mobilier", "télévision", [q(a0, d0), q(a1, d0), q(a1, d1), q(a0, d1)], z0, z1, mat);
  };
  tv("support mural", -200, 200, 0, 25, AXE - 200, AXE + 200, "pied métal");
  tv("châssis", -720.5, 720.5, 25, 68, AXE - 413, AXE + 413, "tv cadre");
  tv("dalle", -712, 712, 68, 71, AXE - 393, AXE + 405, "tv écran");
  tv("bandeau", -720.5, 720.5, 68, 70, AXE - 413, AXE - 397, "inox");
  tv("logo", -32, 32, 70, 72, AXE - 410, AXE - 400, "marquage");
};
