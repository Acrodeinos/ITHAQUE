// Garage G7 : casier ouvert en OSB hydrofuge (OSB 3), adossé au mur qui sépare le garage du logement (refend M17, côté chambre 2),
// calé dans le coin gauche quand on lui fait face (contre la façade nord). Demande du propriétaire, d'après une vidéo de
// rangements de garage à construire soi-même (modèle « Shelf Tower Locker 48 ») : 47-1/2" de large, 78" de haut, panneaux
// de 3/4" à l'origine, ici en OSB 3 de 22 mm (choix du propriétaire) ; profondeur portée à 65 cm à l'intérieur, dos non
// compris (demande du propriétaire, 18" sur le modèle d'origine). Mêmes cotes que le plan de fabrication remis à part.
// Colonne d'étagères au milieu, penderie de chaque côté, étagère haute sur toute la largeur.
// Interprété d'après la vue de présentation : hauteurs des étagères, largeur de la colonne, socle et tringles supposés.
// Assemblage vissé : têtes de vis fraisées sur le côté visible et sur les montants, tringles dans des coupelles.
const { cercle, gaine } = require("./formes.js");
module.exports = function casier(ajoute, maille, mm, K) {
  const L = 1207, H = 1981, E = 22, P = E + 650;         // largeur, hauteur, épaisseur de l'OSB, profondeur hors tout (mm)
  const JEU = 10;                                         // jeu contre les murs
  const MUR = 183.5, NORD = 607.1, CENTRE = NORD - (JEU + L / 2) / K;   // nus intérieurs du refend M17 et de la façade nord (points PDF)
  const SOCLE = 89, HAUT = 1640, COLONNE = 419;           // dessus du socle, dessous de l'étagère haute, largeur de la colonne
  // repère local (mm) : a le long du mur depuis le milieu du meuble, vers le nord (à gauche, face au meuble) ; b depuis le mur vers le garage ; z hauteur
  const pt = (a, b) => [MUR - (JEU + b) / K, CENTRE + a / K];
  let n = 0;
  const id = () => "CAS" + String(++n).padStart(2, "0"), N = "Casier du garage - ";
  // cl : lumière calculée en cases de 16 mm (60 mm ailleurs au garage), pour que l'ombre de chaque niche reste nette
  const pose = (nom, a0, a1, b0, b1, z0, z1, mat, extra) => ajoute(id(), N + nom, "Mobilier", "casier", [pt(a0, b0), pt(a1, b0), pt(a1, b1), pt(a0, b1)], z0, z1, mat, { cl: 16, ...extra });
  // panneau ; s'il arrive en façade, son chant est posé à part sur 3 mm : on y voit les copeaux par la tranche, dans le
  // sens du panneau (cal : cote où commence l'épaisseur)
  const bloc = (nom, a0, a1, b0, b1, z0, z1, mat = "OSB") => {
    if (b1 < P || !/^OSB/.test(mat)) return pose(nom, a0, a1, b0, b1, z0, z1, mat);
    const couche = z1 - z0 < a1 - a0, cal = couche ? Math.round(z0) : Math.round(mm(pt(a0, 0))[1]);
    pose(nom, a0, a1, b0, P - 3, z0, z1, mat); pose(nom + ", chant", a0, a1, P - 3, P, z0, z1, couche ? "chant OSB couché" : "chant OSB", { cal });
  };
  const g = -L / 2 + E, d = L / 2 - E, c0 = -COLONNE / 2, c1 = COLONNE / 2;
  // caisse : dos, côtés, dessus, socle et fond
  // dos en deux moitiés de 603 mm, emboîtées au milieu par la rainure des dalles : un joint fin reste visible, et chacune a
  // son propre dessin de copeaux (cal) ; un ton plus soutenu que le reste, pour détacher les niches
  const DEMI = 603, JOINT = 1.5;
  pose("demi-dos droit", -DEMI, -JOINT / 2, 0, E, 0, H, "OSB fond");
  pose("demi-dos gauche", JOINT / 2, DEMI, 0, E, 0, H, "OSB fond", { cal: 367 });
  bloc("côté droit", -L / 2, g, E, P, 0, H);
  bloc("côté gauche", d, L / 2, E, P, 0, H);
  const PLAT = "OSB à plat";                              // panneaux couchés : copeaux dans la longueur, vus de dessus
  bloc("dessus", g, d, E, P, H - E, H, PLAT);
  bloc("plinthe", g, d, P - 21 - E, P - 21, 0, SOCLE);
  bloc("traverse arrière", g, d, E, 2 * E, 0, SOCLE);
  bloc("fond", g, d, E, P, SOCLE, SOCLE + E, PLAT);
  bloc("étagère haute", g, d, E, P, HAUT, HAUT + E, PLAT);
  // colonne d'étagères au milieu : deux montants et quatre tablettes, posées avec une même cale de 288 mm
  bloc("montant de colonne", c0, c0 + E, E, P, SOCLE + E, HAUT);
  bloc("montant de colonne", c1 - E, c1, E, P, SOCLE + E, HAUT);
  const CALE = 288, tablettes = [1, 2, 3, 4].map(i => SOCLE + E + i * (CALE + E) - E / 2);   // milieu de chaque tablette
  for (const z of tablettes) bloc("tablette", c0 + E, c1 - E, E, P, z - E / 2, z + E / 2, PLAT);
  // vis : une rangée de quatre au droit de chaque panneau couché, sur le côté droit (visible depuis le vélo) et les montants
  const vis = [], rangee = (a, s, z) => { for (const b of [70, 250, 440, 610]) vis.push(...gaine([[a - s, b, z], [a + s * .8, b, z]], cercle(4.5, 8), { haut: [0, 0, 1] })); };
  for (const z of [SOCLE + E / 2, HAUT + E / 2, H - E / 2]) rangee(-L / 2, -1, z);
  for (const z of tablettes) { rangee(c0, -1, z); rangee(c1, 1, z); }
  const monter = tri => tri.map(f => f.map(([a, b, z]) => [...mm(pt(a, b)), z]));
  maille(id(), N + "vis", "casier", monter(vis), "acier galvanisé", "Mobilier", 1);
  // penderies : une tringle ronde de 25 mm de chaque côté, sous l'étagère haute, tenue par deux coupelles vissées
  const zc = HAUT - 70, bc = E + (P - E) / 2, tringles = [], tour = (a0, a1, r, k = 16) => tringles.push(...gaine([[a0, bc, zc], [a1, bc, zc]], cercle(r, k), { haut: [0, 0, 1] }));
  for (const [a0, a1] of [[g, c0], [c1, d]]) {
    tringles.push(...gaine([0, .25, .5, .75, 1].map(x => [a0 + 2 + (a1 - a0 - 4) * x, bc, zc]), cercle(12.5, 16), { haut: [0, 0, 1] }));
    for (const [a, s] of [[a0, 1], [a1, -1]]) { tour(a, a + s * 4, 31, 20); tour(a + s * 3, a + s * 18, 17); }
  }
  maille(id(), N + "tringles de penderie", "casier", monter(tringles), "acier noir", "Mobilier", 1);
  return { sud: CENTRE - L / 2 / K };                     // flanc sud du casier (point PDF), pour placer le vélo à côté
};
