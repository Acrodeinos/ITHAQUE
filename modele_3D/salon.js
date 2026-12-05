// Salon : deux canapés droits Cuir Center "Opera" (fiche catalogue et dimensions du dossier "sallon").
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
        for (const [z0, z1] of [[150, 365], [365, 580]]) bloc("accoudoir", a0, a0 + ACC, b0, b1, z0, z1, "cuir navy");
    // deux places : socle (avec repose-pieds de relaxation replié), assise, dossier et têtière réglable
    const w = (s.L - 2 * ACC) / 2;
    for (const i of [0, 1]) {
      const a0 = -g + ACC + i * w, a1 = a0 + w;
      bloc("socle", a0 + 3, a1 - 3, -p, p - 25, 150, 290, "cuir navy");
      bloc("assise", a0 + 3, a1 - 3, -p + 300, p, 290, 450, "cuir navy clair");
      bloc("dossier", a0 + 3, a1 - 3, -p, -p + 300, 290, 615, "cuir navy clair");
      for (const a of [a0 + w * 0.25, a1 - w * 0.25 - 25]) bloc("tige de têtière", a, a + 25, -p + 110, -p + 135, 615, 630, "pied métal");
      bloc("têtière", a0 + 25, a1 - 25, -p + 30, -p + 250, 630, H, "cuir navy");
    }
  }
};
