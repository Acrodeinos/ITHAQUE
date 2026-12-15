// Meuble bas sous la télévision, proposition à la demande du propriétaire : 40 cm de profondeur, 50 cm de haut, sur
// toute la longueur du mur (du retour côté entrée jusqu'à la façade, à fleur du mur qui nous sépare de l'extérieur : la gaine technique a été supprimée), teinte gris anthracite.
// Portes à gauche (bar, apéritifs), tiroirs à droite (appareils liés à la télévision), façade fixe derrière le canapé.
// Le décrochement du mur, côté gauche, est absorbé par le meuble : la façade reste d'un seul tenant et le caisson y est moins profond.
module.exports = function meubletv(ajoute, K) {
  const P0 = [352.3, 426.4], uw = [0.9507, 0.3103], nw = [0.3103, -0.9507];   // nu de la cloison télé (voir salon.js)
  // a : le long du mur depuis le décrochement (mm, vers la droite) ; d : distance au mur (mm, vers le séjour)
  const q = (a, d) => [P0[0] + (uw[0] * a + nw[0] * d) / K, P0[1] + (uw[1] * a + nw[1] * d) / K];
  const BOUT = ((481.8 - P0[0]) * uw[0] + (468.7 - P0[1]) * uw[1]) * K - 1;     // nu intérieur de la façade, à droite (la cloison lui est perpendiculaire)
  const gauche = d => (321.3 - P0[0] - nw[0] * d / K) / uw[0] * K;            // retour de cloison, à gauche (oblique)
  // emprise au sol jusqu'à la profondeur d, en suivant le mur et son décrochement
  const emprise = d => [[321.3, 415.4], [352.3, 415.4], P0, q(BOUT, 0), q(BOUT, d), q(gauche(d), d)];
  let n = 0;
  const bloc = (nom, poly, z0, z1, mat) => ajoute("MTV" + String(++n).padStart(2, "0"), "Meuble télé - " + nom, "Mobilier", "meuble télé", poly, z0, z1, mat);
  const rect = (nom, a0, a1, d0, d1, z0, z1, mat) => bloc(nom, [q(a0, d0), q(a1, d0), q(a1, d1), q(a0, d1)], z0, z1, mat);

  bloc("plinthe en retrait", emprise(330), 0, 60, "gris anthracite");
  bloc("caisson", emprise(380), 60, 480, "gris anthracite");
  bloc("plateau", emprise(400), 480, 500, "gris anthracite");

  // à la demande du propriétaire, de gauche à droite : façade fixe sur le décrochement du mur ; puis, une
  // fois celui-ci passé (a = 0), deux portes et deux colonnes de deux tiroirs, de largeurs égales, jusqu'à l'aplomb de
  // l'accoudoir du canapé 2 places (a = 2490) ; façade fixe jusqu'à la façade
  const DEBUT = -975, PASSE = 0, ACCOUDOIR = 2490, FIN = BOUT;
  const PORTE = (ACCOUDOIR - PASSE) / 4, TIROIRS = PASSE + 2 * PORTE, TIROIR = PORTE;
  // portes et tiroirs à ouverture automatique : aucune poignée
  const ouvrant = (nom, g, d, z0, z1) => rect(nom + " - façade", g + 2, d - 2, 380, 400, z0, z1, "gris anthracite");
  rect("façade fixe sur le décrochement", DEBUT + 2, PASSE - 2, 380, 400, 64, 478, "gris anthracite");
  for (let i = 0; i < 2; i++) ouvrant("porte", PASSE + i * PORTE, PASSE + (i + 1) * PORTE, 64, 478);
  for (let i = 0; i < 2; i++) {
    ouvrant("tiroir bas", TIROIRS + i * TIROIR, TIROIRS + (i + 1) * TIROIR, 64, 269);
    ouvrant("tiroir haut", TIROIRS + i * TIROIR, TIROIRS + (i + 1) * TIROIR, 273, 478);
  }
  rect("façade fixe", ACCOUDOIR + 2, FIN - 2, 380, 400, 64, 478, "gris anthracite");
};
