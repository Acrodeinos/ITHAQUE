// Chambre 2 : ordinateur posé sur le bureau E7 Plus (demande du propriétaire, matériel qu'il possède déjà : à ne jamais
// ajouter à la page Mobilier). Modèle supposé, sans marque : écran de 27 pouces sur pied, clavier, souris et tapis.
// Tour de 28 cm de large (mesure du propriétaire ; hauteur et profondeur supposées) posée au sol, à gauche, entre la
// façade nord et le pied du bureau, façade vers la place assise. Écran éteint.
const { anneaux, cercle } = require("./formes.js");
module.exports = function ordinateur(ajoute, maille, mm, K, { pt, dessus: H, mur, pied }) {
  // repère du bureau (mm) : a le long du mur, vers le nord (à gauche de la personne assise) ; b de la place assise (-) vers le mur (+)
  let n = 0;
  const id = () => "ORD" + String(++n).padStart(2, "0"), N = "Ordinateur - ";
  const bloc = (nom, a0, a1, b0, b1, z0, z1, mat) =>
    ajoute(id(), N + nom, "Mobilier", "ordinateur", [pt(a0, b0), pt(a1, b0), pt(a1, b1), pt(a0, b1)], z0, z1, mat);
  // écran 27 pouces : dalle de 615 x 365 mm, bas de l'écran à 12 cm du plateau, face tournée vers la place assise
  bloc("pied, socle", -125, 125, 175, 335, H, H + 8, "alu anthracite");
  bloc("pied, colonne", -32, 32, 290, 312, H + 8, H + 330, "alu anthracite");
  bloc("écran, coque arrière", -205, 205, 246, 290, H + 160, H + 400, "noir");
  bloc("écran, cadre", -308, 308, 228, 246, H + 120, H + 485, "noir");
  bloc("écran, dalle", -298, 298, 226, 228, H + 134, H + 471, "tv écran");
  // clavier et souris devant la place assise, tapis de souris à droite
  bloc("clavier", -222, 222, -262, -118, H, H + 16, "alu anthracite");
  bloc("clavier, touches", -212, 212, -254, -126, H + 16, H + 24, "noir");
  bloc("tapis de souris", -470, -250, -300, -70, H, H + 3, "noir");
  const souris = [[-58, 14, 10], [-45, 28, 26], [-10, 32, 37], [25, 29, 33], [50, 22, 22], [60, 12, 12]]
    .map(([v, l, h]) => cercle(1, 14).map(([x, y]) => [-360 + l * x, -185 + v, H + 3 + h * Math.max(0.12, (y + 1) / 2)]));
  maille(id(), N + "souris", "ordinateur", anneaux(souris).map(t => t.map(([a, b, z]) => [...mm(pt(a, b)), z])), "noir", "Mobilier", true);
  // tour de 28 x 47 x 48 cm au sol, à 1 cm de la façade, recul de 5 cm sur le mur du fond pour les câbles
  const T1 = mur - 10, T0 = T1 - 280;
  if (T0 < pied + 10) throw new Error("tour : pas assez de place entre la façade et le pied du bureau");
  bloc("tour", T0, T1, -90, 380, 14, 494, "noir");
  bloc("tour, façade", T0 + 8, T1 - 8, -95, -90, 22, 486, "alu anthracite");
  bloc("tour, voyant", T0 + 120, T0 + 160, -97, -95, 446, 454, "led");
  for (const a of [T0 + 10, T1 - 40]) for (const b of [-80, 340]) bloc("tour, pied", a, a + 30, b, b + 30, 0, 14, "noir");
};
