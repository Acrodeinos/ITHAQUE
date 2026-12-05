// Salon : deux canapés droits Cuir Center "Opera", cuir coloris "Taupe" (fiche catalogue et dimensions du dossier "sallon").
//   2,5 places : L 200 x H 74 x P 106 cm, face au mur télé (parallèle à la cloison de la chambre 1)
//   2 places   : L 170 x H 74 x P 106 cm, dossier contre la façade qui sépare le séjour de la terrasse,
//                extrémité à 3 cm de la gaine technique, côté chambre 1
// Implantation d'après le croquis du propriétaire, recalée sur les murs du plan A3 (repère en points PDF).
module.exports = function salon(ajoute, K) {
  const CANAPES = [
    // centre (pt PDF), axe de la longueur u, axe "vers l'avant" f
    { id: "SA", nom: "Canapé 2,5 places", L: 2000, c: [436.54, 326.13], u: [0.9507, 0.3103], f: [-0.3103, 0.9507] },
    { id: "SB", nom: "Canapé 2 places", L: 1700, c: [476.77, 413.15], u: [-0.3099, 0.9508], f: [-0.9508, -0.3099] },
  ];
  const P = 1060, H = 740, ACC = 250;          // profondeur, hauteur, largeur d'accoudoir (mm)
  for (const s of CANAPES) {
    let n = 0;
    const pt = (a, b) => [s.c[0] + (s.u[0] * a + s.f[0] * b) / K, s.c[1] + (s.u[1] * a + s.f[1] * b) / K];
    // a : le long du canapé ; b : du dossier (-P/2) vers l'avant (+P/2) ; z : hauteur
    const bloc = (nom, a0, a1, b0, b1, z0, z1, mat) =>
      ajoute(s.id + String(++n).padStart(2, "0"), s.nom + " - " + nom, "Mobilier", "canapé", [pt(a0, b0), pt(a1, b0), pt(a1, b1), pt(a0, b1)], z0, z1, mat);
    const g = s.L / 2, p = P / 2;
    // piétement métal fin
    for (const a of [-g + 50, g - 90]) for (const b of [-p + 50, p - 90]) bloc("pied", a, a + 40, b, b + 40, 0, 150, "pied métal");
    // accoudoirs larges, surpiqués en quatre carreaux
    for (const a0 of [-g, g - ACC])
      for (const [b0, b1] of [[-p, 0], [0, p]])
        for (const [z0, z1] of [[150, 365], [365, 580]]) bloc("accoudoir", a0, a0 + ACC, b0, b1, z0, z1, "cuir taupe");
    // deux places : socle (avec repose-pieds de relaxation replié), assise, dossier et têtière réglable
    const w = (s.L - 2 * ACC) / 2;
    for (const i of [0, 1]) {
      const a0 = -g + ACC + i * w, a1 = a0 + w;
      bloc("socle", a0 + 3, a1 - 3, -p, p - 25, 150, 290, "cuir taupe");
      bloc("assise", a0 + 3, a1 - 3, -p + 300, p, 290, 450, "cuir taupe clair");
      bloc("dossier", a0 + 3, a1 - 3, -p, -p + 300, 290, 615, "cuir taupe clair");
      for (const a of [a0 + w * 0.25, a1 - w * 0.25 - 25]) bloc("tige de têtière", a, a + 25, -p + 110, -p + 135, 615, 630, "pied métal");
      bloc("têtière", a0 + 25, a1 - 25, -p + 30, -p + 250, 630, H, "cuir taupe");
    }
  }

  // ---- Table à manger ronde et 4 chaises ----
  // Position relevée sur la vue de dessus du cuisiniste (cuisine/IMG_5042.jpeg, 21/05/2026), redressée
  // d'après les murs ; style d'après sa visualisation 3D. Repère cuisiniste (mm) : u le long du Mur 2, v le long du Mur 3.
  const C = [4181, 3102], RT = 650;
  const A3 = (u, v) => [346 + u / K, 145.3 + v / K];
  const disque = (cu, cv, r, n = 32) => [...Array(n)].map((_, i) => A3(cu + r * Math.cos(2 * Math.PI * i / n), cv + r * Math.sin(2 * Math.PI * i / n)));
  let t = 0;
  const table = (nom, poly, z0, z1, mat) => ajoute("TAB" + (++t), "Table à manger - " + nom, "Mobilier", "table", poly, z0, z1, mat);
  table("plateau", disque(C[0], C[1], RT), 715, 750, "bois table");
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
    for (let k = 0; k < 4; k++) { const e0 = b - 1.05 + k * 0.525, e1 = e0 + 0.525; chaise("dossier matelassé", [pol(200, e0), pol(270, e0), pol(278, (e0 + e1) / 2), pol(270, e1), pol(200, e1)], 600, 825, "tissu chaise"); }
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
