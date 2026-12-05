// Salon : deux canapés droits Cuir Center "Opera", cuir coloris "Taupe" (fiche catalogue et dimensions du dossier "sallon").
//   2,5 places : L 200 x H 74 x P 106 cm, face au mur télé (parallèle à la cloison de la chambre 1)
//   2 places   : L 170 x H 74 x P 106 cm, dossier contre la façade qui sépare le séjour de la terrasse,
//                extrémité à 3 cm de la gaine technique, côté chambre 1
// Implantation d'après le croquis du propriétaire, recalée sur les murs du plan A3 (repère en points PDF).
module.exports = function salon(ajoute, K, maille, mm) {
  const CANAPES = [
    // centre (pt PDF), axe de la longueur u, axe "vers l'avant" f
    { id: "SA", nom: "Canapé 2,5 places", L: 2000, c: [436.54, 326.13], u: [0.9507, 0.3103], f: [-0.3103, 0.9507] },
    { id: "SB", nom: "Canapé 2 places", L: 1700, c: [476.77, 413.15], u: [-0.3099, 0.9508], f: [-0.9508, -0.3099] },
  ];
  const P = 1060, ACC = 250;                   // profondeur, largeur d'accoudoir (mm) ; hauteur hors tout 74 cm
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

  // volume capitonné : boîte [a0,a1,b0,b1,z0,z1] aux arêtes arrondies de rayon r ; "dessus" et "devant" la bombent,
  // "recul" l'incline vers l'arrière, "plis" creuse une surpiqûre à la cote donnée sur l'axe 0 (a), 1 (b) ou 2 (z)
  function galbe([a0, a1, b0, b1, z0, z1], r, { dessus = 0, devant = 0, recul = 0, plis = [] }) {
    const c = [(a0 + a1) / 2, (b0 + b1) / 2, (z0 + z1) / 2], h = [(a1 - a0) / 2, (b1 - b0) / 2, (z1 - z0) / 2];
    r = Math.min(r, ...h.map(v => v - 1));
    const axes = h.map((H, k) => {
      const fin = H - r, bord = [45, 30, 15].map(d => fin + r * Math.tan(d * Math.PI / 180)), pas = Math.max(1, Math.min(5, Math.round(fin / 70)));
      let l = [...bord.map(v => -v), ...[...Array(pas + 1)].map((_, i) => -fin + 2 * fin * i / pas), ...bord.slice().reverse()];
      for (const [axe, cote] of plis) if (axe === k) { const q = cote - c[k]; l = [...l.filter(v => Math.abs(v - q) > 24), q - 18, q, q + 18]; }
      return l.sort((x, y) => x - y);
    });
    const forme = q => {
      const noyau = q.map((v, k) => Math.max(r - h[k], Math.min(h[k] - r, v))), d = q.map((v, k) => v - noyau[k]), L = Math.hypot(...d) || 1, N = d.map(v => v / L);
      const P = noyau.map((v, k) => v + r * N[k]), t = P.map((v, k) => v / h[k]), cl = k => Math.max(0, 1 - t[k] * t[k]);
      for (const [axe, cote] of plis) if (Math.abs(q[axe] - (cote - c[axe])) < 0.01) for (let k = 0; k < 3; k++) if (k !== axe) P[k] -= 7 * N[k];
      P[2] += dessus * cl(0) * cl(1) * Math.max(0, t[2]);
      P[1] += devant * cl(0) * cl(2) * Math.max(0, t[1]) - recul * (t[2] + 1) / 2;
      return P.map((v, k) => v + c[k]);
    };
    const tri = [];
    for (let k = 0; k < 3; k++) for (const sens of [-1, 1]) {
      const i = (k + 1) % 3, j = (k + 2) % 3, A = axes[i], B = axes[j];
      const S = (x, y) => { const q = []; q[k] = axes[k][sens < 0 ? 0 : axes[k].length - 1]; q[i] = A[x]; q[j] = B[y]; return forme(q); };
      for (let x = 0; x < A.length - 1; x++) for (let y = 0; y < B.length - 1; y++) {
        const [p0, p1, p2, p3] = [S(x, y), S(x + 1, y), S(x + 1, y + 1), S(x, y + 1)];
        tri.push(...(sens > 0 ? [[p0, p1, p2], [p0, p2, p3]] : [[p0, p2, p1], [p0, p3, p2]]));
      }
    }
    return tri;
  }
  // pied de révolution : profil [rayon, hauteur] de bas en haut
  function fuseau(a, b, profil, seg = 12) {
    const R = profil.map(([r, z]) => [...Array(seg)].map((_, k) => { const t = k / seg * 2 * Math.PI; return [a + r * Math.cos(t), b + r * Math.sin(t), z]; }));
    const tri = [], h = R.length - 1, bas = [a, b, profil[0][1]], haut = [a, b, profil[h][1]];
    for (let k = 0; k < seg; k++) {
      const j = (k + 1) % seg;
      for (let i = 0; i < h; i++) tri.push([R[i][k], R[i][j], R[i + 1][j]], [R[i][k], R[i + 1][j], R[i + 1][k]]);
      tri.push([bas, R[0][j], R[0][k]], [haut, R[h][k], R[h][j]]);
    }
    return tri;
  }

  // ---- Table basse Cuir Center "Barcelona", en position fermée (fiche du dossier "sallon") ----
  //   L 95 x H 42 x P 60 cm (163 cm plateaux déployés). Plateau supérieur céramique coloris "Acier" (3 mm sur verre 6 mm),
  //   plateau inférieur en verre trempé 10 mm, bras acier laqué noir évidés, base en tôle d'acier noire.
  //   Les cotes du piétement et du plateau inférieur ne figurent pas sur la fiche : proportions relevées sur les photos.
  //   Placée parallèle au canapé 2,5 places et centrée sur lui, avec un passage d'environ 70 cm devant chacun des deux canapés.
  {
    const sa = CANAPES[0], A = 0, B = 530 + 700 + 300;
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
    bloc("plateau supérieur céramique", -475, 475, -300, 300, 408, 420, "céramique acier");
  }

  // ---- Table à manger ronde et 4 chaises ----
  // Position relevée sur la vue de dessus du cuisiniste (cuisine/IMG_5042.jpeg, 21/05/2026), redressée
  // d'après les murs ; style d'après sa visualisation 3D. Repère cuisiniste (mm) : u le long du Mur 2, v le long du Mur 3.
  const C = [4181, 3102], RT = 650;
  const A3 = (u, v) => [346 + u / K, 145.3 + v / K];
  const disque = (cu, cv, r, n = 32) => [...Array(n)].map((_, i) => A3(cu + r * Math.cos(2 * Math.PI * i / n), cv + r * Math.sin(2 * Math.PI * i / n)));
  let t = 0;
  const table = (nom, poly, z0, z1, mat) => ajoute("TAB" + (++t), "Table à manger - " + nom, "Mobilier", "table", poly, z0, z1, mat);
  table("plateau", disque(C[0], C[1], RT), 715, 750, "chêne Treveris");     // même teinte que la commode
  table("platine", disque(C[0], C[1], 200, 16), 690, 715, "pied métal");
  table("fût", disque(C[0], C[1], 70, 12), 40, 690, "pied métal");
  const barre = (ang, r0, r1) => { const a = ang * Math.PI / 180, c = Math.cos(a), q = Math.sin(a), l = 45; return [[r0, -l], [r1, -l], [r1, l], [r0, l]].map(([r, e]) => A3(C[0] + c * r - q * e, C[1] + q * r + c * e)); };
  table("piétement", barre(45, -450, 450), 0, 40, "pied métal");
  table("piétement", barre(135, 45, 450), 0, 40, "pied métal");
  table("piétement", barre(315, 45, 450), 0, 40, "pied métal");
  // chaises : azimut depuis le centre de la table (0 = vers l'est), distance du dossier, orientation du dossier
  [[-1, 850, -1], [-88, 880, -88], [177, 845, 177], [109, 1125, 125]].forEach(([az, d, dos], i) => {
    const a = az * Math.PI / 180, b = dos * Math.PI / 180;
    const back = [C[0] + d * Math.cos(a), C[1] + d * Math.sin(a)], S = [back[0] - 270 * Math.cos(b), back[1] - 270 * Math.sin(b)];
    const pol = (r, ang) => A3(S[0] + r * Math.cos(ang), S[1] + r * Math.sin(ang));
    const loc = (x, y) => A3(S[0] + x * Math.cos(b) - y * Math.sin(b), S[1] + x * Math.sin(b) + y * Math.cos(b));
    let n = 0;
    const chaise = (nom, poly, z0, z1, mat) => ajoute("CH" + (i + 1) + "_" + (++n), "Chaise " + (i + 1) + " - " + nom, "Mobilier", "chaise", poly, z0, z1, mat);
    for (const x of [-190, 165]) for (const y of [-190, 165]) chaise("pied", [loc(x, y), loc(x + 25, y), loc(x + 25, y + 25), loc(x, y + 25)], 0, 420, "pied métal");
    chaise("assise", [loc(-230, -170), loc(-170, -230), loc(150, -230), loc(230, -150), loc(230, 150), loc(150, 230), loc(-170, 230), loc(-230, 170)], 420, 485, "tissu chaise");
    for (const e of [-0.85, 0.85]) chaise("montant", [pol(215, b + e - 0.05), pol(245, b + e - 0.05), pol(245, b + e + 0.05), pol(215, b + e + 0.05)], 485, 600, "pied métal");
    const cintre = r => [...Array(17)].map((_, k) => pol(r, b - 1.05 + k * 2.1 / 16));      // dossier d'un seul tenant
    chaise("dossier matelassé", [...cintre(200), ...cintre(272).reverse()], 600, 825, "tissu chaise");
  });

  // ---- Télévision : écran plat de format LG OLED 65 pouces (environ 144,1 x 82,6 cm), au mur face au canapé ----
  const P0 = [352.3, 426.4], uw = [0.9507, 0.3103], nw = [0.3103, -0.9507];       // nu de la cloison côté séjour
  const sofa = CANAPES[0], tc = (sofa.c[0] - P0[0]) * uw[0] + (sofa.c[1] - P0[1]) * uw[1];   // centrée sur le canapé 2,5 places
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
