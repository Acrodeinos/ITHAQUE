// Coffre-fort du dressing de la chambre 1 : Haffner Newton S2, 55 L (670 x 440 x 450 mm hors tout), cotes du devis du
// propriétaire. Posé au sol dans la niche basse de la colonne de droite, large de 453 mm ; façade en retrait pour que le bouton
// ne touche pas la porte coulissante. Aspect d'après les vues du fabricant (laque gris clair, charnières apparentes à droite,
// bouton rond et clavier) ; la version de la serrure (électronique ou à clé) n'est pas précisée au devis : électronique supposée.
const { anneaux, cercle } = require("./formes.js");
module.exports = function coffre({ rect, maille, id, mm, q }, a0, a1, z0) {
  const L = 440, P = 450, H = 670, AV = 560;                             // AV : distance de la façade à la cloison
  const g = (a0 + a1) / 2 + L / 2, D0 = AV - P;                          // g : flanc gauche vu de la chambre (côté façade du logement)
  const LAQUE = "coffre laque", IMAGE = "coffre façade", INOX = "inox";
  // x : depuis la gauche de la façade, vue de la chambre ; h : depuis le bas du coffre
  const piece = (nom, x0, x1, d0, d1, h0, h1, mat, extra) => rect("coffre-fort, " + nom, g - x1, g - x0, d0, d1, z0 + h0, z0 + h1, mat, extra);
  const image = d => ({ cal: mm(q(g - L, d))[0] });                      // place l'image de la façade au droit du coffre
  piece("caisse", 0, L, D0, AV - 5, 0, H, LAQUE);
  piece("façade", 0, L, AV - 5, AV, 0, H, IMAGE, image(AV));
  // charnières en équerre, laquées comme la caisse
  for (const h of [506, 99]) {
    piece("charnière", 381, 417, AV, AV + 14, h + 36, h + 76, LAQUE, { uni: 7 });
    piece("charnière", 417, 440, AV, AV + 18, h, h + 76, LAQUE, { uni: 7 });
  }
  // serrure : plaque, clavier (la même image, à sa place), bouton tournant
  piece("plaque de serrure", 169, 306, AV, AV + 9, 332 - 38, 332 + 38, INOX);
  piece("clavier", 211, 297, AV + 9, AV + 11, 332 - 32, 332 + 32, IMAGE, image(AV + 11));
  const disque = (r, d) => cercle(r, 20).map(([x, h]) => [...mm(q(g - 169 - x, d)), z0 + 332 + h]);
  maille(id(), "Dressing - coffre-fort, bouton", "dressing", anneaux([disque(46, AV), disque(46, AV + 10), disque(41, AV + 13), disque(38, AV + 13.5), disque(35, AV + 20)]), INOX, "Mobilier", true);
  const barre = (d, l, e) => [[-l, -e], [l, -e], [l, e], [-l, e]].map(([x, h]) => [...mm(q(g - 169 - x, d)), z0 + 332 + h]);
  maille(id(), "Dressing - coffre-fort, poignée du bouton", "dressing", anneaux([barre(AV + 20, 34, 10), barre(AV + 34, 33, 7), barre(AV + 38, 30, 5)]), INOX, "Mobilier", true);
  return { x: image(AV).cal, largeur: Math.abs(mm(q(g, AV))[0] - mm(q(g - L, AV))[0]), haut: z0 + H };
};
