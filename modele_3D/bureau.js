// Chambre 2 : bureau assis-debout à quatre pieds FlexiSpot E7 Plus (lien du dossier "chambre 2"), plateau en bois
// massif "Hêtre massif" (hêtre naturel, choix du propriétaire) de 160 x 80 cm, piètement noir. Adossé au mur qui sépare les chambres 1 et 2, côté chambre 2,
// et rangé vers la façade nord pour laisser le passage devant la porte, à 12 cm de la façade : la tour de l'ordinateur
// (28 cm de large) tient au sol entre la façade et le pied du bureau (demande du propriétaire).
// Représenté en position assise (dessus à 750 mm ; le piètement se règle de 660 à 1310 mm sans le plateau).
// Épaisseur du plateau (25 mm) et sections du piètement supposées d'après les photos de la fiche.
module.exports = function bureau(ajoute, K) {
  const MUR = 314.5, NORD = 645.2;                       // nus intérieurs (points PDF) : cloison M26 et façade nord
  const L = 1600, P = 800, H = 750, EP = 25;
  const JEU_NORD = 120;                                  // de la façade nord au bout du plateau (mm)
  const x1 = MUR - 30 / K, y1 = NORD - JEU_NORD / K;
  const c = [x1 - P / 2 / K, y1 - L / 2 / K];            // centre du plateau
  let n = 0;
  // a : le long du mur (vers le nord) ; b : profondeur, du côté assis (ouest, -) vers le mur (+) ; en mm depuis le centre
  const pt = (a, b) => [c[0] + b / K, c[1] + a / K];
  const bloc = (nom, a0, a1, b0, b1, z0, z1, mat) =>
    ajoute("BU" + String(++n).padStart(2, "0"), "Bureau E7 Plus - " + nom, "Mobilier", "bureau", [pt(a0, b0), pt(a1, b0), pt(a1, b1), pt(a0, b1)], z0, z1, mat);
  bloc("plateau, chant", -L / 2, L / 2, -P / 2, P / 2, H - EP, H - 2, "hêtre chant");
  bloc("plateau", -L / 2, L / 2, -P / 2, P / 2, H - 2, H, "hêtre massif");
  for (const s of [-1, 1]) {
    const a = s * (L / 2 - 220);
    bloc("semelle", a - 37, a + 37, -350, 350, 8, 38, "pied métal");
    for (const b of [-320, 290]) bloc("patin", a - 20, a + 20, b, b + 30, 0, 8, "noir");
    for (const b of [-215, 215]) {                       // colonne en trois sections, la plus large en bas
      bloc("colonne, base", a - 32, a + 32, b - 46, b + 46, 38, 320, "pied métal");
      bloc("colonne, milieu", a - 27, a + 27, b - 40, b + 40, 320, 520, "pied métal");
      bloc("colonne, haut", a - 22, a + 22, b - 34, b + 34, 520, H - EP - 35, "pied métal");
    }
    bloc("platine", a - 35, a + 35, -300, 300, H - EP - 35, H - EP, "pied métal");
  }
  for (const b of [-215, 215]) bloc("traverse", -(L / 2 - 255), L / 2 - 255, b - 20, b + 20, H - EP - 30, H - EP, "pied métal");
  bloc("boîtier de commande", 300, 460, -P / 2 + 12, -P / 2 + 60, H - EP - 24, H - EP, "noir");
  bloc("écran de commande", 345, 415, -P / 2 + 10, -P / 2 + 12, H - EP - 18, H - EP - 6, "led");
  return { origine: pt(-L / 2, -P / 2), pt, dessus: H, L, P, mur: L / 2 + JEU_NORD, pied: L / 2 - 220 + 37 };
};
