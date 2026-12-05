// Dressing de la chambre 1, à la demande du propriétaire : sur toute la longueur de la cloison qui la sépare du séjour,
// toute la hauteur des murs, 70 cm de profondeur, cinq portes. Tout à droite, devant le décrochement du mur et son coffret
// technique, une porte blanche à ouverture automatique (sans rail ni poignée, comme le meuble du séjour) ; puis quatre
// portes coulissantes (les deux du milieu en miroir, les deux des extrémités en blanc comme le mur).
// À gauche, un retour blanc d'un seul tenant, à fleur, masque le décrochement de la gaine jusqu'à la façade.
// Profils, rails, prises de main et largeur des vantaux : proposés. L'intérieur n'est pas détaillé.
module.exports = function dressing(ajoute, K) {
  const P1 = [348.5, 429.2], FIN = [467.5, 467.9];                       // nu de la cloison, côté chambre (pt PDF)
  const l = Math.hypot(FIN[0] - P1[0], FIN[1] - P1[1]), u = [(FIN[0] - P1[0]) / l, (FIN[1] - P1[1]) / l], n = [-u[1], u[0]];
  // a : le long de la cloison (mm, vers la gaine) ; d : distance à la cloison (mm, vers la chambre)
  const q = (a, d) => [P1[0] + (u[0] * a + n[0] * d) / K, P1[1] + (u[1] * a + n[1] * d) / K];
  const PROF = 700, A1 = l * K, JOUE = 19;                                // flanc de la gaine technique, à gauche
  const FAC = A1 + ((474.3 - FIN[0]) * u[0] + (491.9 - FIN[1]) * u[1]) * K - 1;   // nu peint de la façade de l'immeuble
  const mur = d => (321.3 - P1[0] - n[0] * d / K) / u[0] * K;             // cloison de droite (oblique par rapport au dressing)
  const H = 2000, PLINTHE = 20, BANDEAU = 1950, AV = 600, JEU = 3;
  const A0 = mur(PROF) + 5, AG = A1 - JOUE;                               // limites des portes
  // à la demande du propriétaire, la porte du décrochement va jusqu'en face de la fin de celui-ci : le montant est dans
  // le prolongement du flanc du décrochement (x = P1), prolongé jusqu'à la façade du dressing
  const E = (-n[0] * PROF / K) / u[0] * K, M = JOUE / 2, S0 = E + M;
  let k = 0;
  const bloc = (nom, poly, z0, z1, mat, extra) => ajoute("DRS" + String(++k).padStart(2, "0"), "Dressing - " + nom, "Mobilier", "dressing", poly, z0, z1, mat, extra);
  const rect = (nom, a0, a1, d0, d1, z0, z1, mat, extra) => bloc(nom, [q(a0, d0), q(a1, d0), q(a1, d1), q(a0, d1)], z0, z1, mat, extra);
  const BLANC = "dressing blanc", UNI = { uni: 4 };                       // habillage blanc : arêtes fondues entre pièces

  // ---- habillage fixe : un cadre blanc continu autour des portes, sans joint apparent ----
  bloc("bandeau et dessus", [[321.3, 419.2], [P1[0], 419.2], P1, q(AG, 0), q(AG, PROF), q(mur(PROF), PROF)], BANDEAU, H, BLANC, UNI);
  bloc("plinthe", [q(mur(AV), AV), q(AG, AV), q(AG, PROF), q(mur(PROF), PROF)], 0, PLINTHE, BLANC, UNI);
  bloc("fileur contre la cloison", [q(mur(630), 630), q(A0, 630), q(A0, PROF), q(mur(PROF), PROF)], PLINTHE, BANDEAU, BLANC, UNI);
  rect("montant du décrochement", E - M, E + M, AV, PROF, PLINTHE, BANDEAU, BLANC, UNI);
  rect("joue côté gaine", AG, A1, 0, PROF, 0, H, BLANC, UNI);
  rect("retour de gauche", A1, FAC, AV, PROF, 0, H, BLANC, UNI);

  // ---- quatre vantaux coulissants sur deux rails : les miroirs devant, les portes blanches derrière ----
  const Z0 = PLINTHE + JEU, Z1 = BANDEAU - JEU, L = (AG - S0) / 4, REC = 25, PROFIL = 12;
  // porte du décrochement : à fleur de l'habillage, ouverture automatique, aucune poignée
  rect("porte automatique du décrochement", A0, E - M - JEU, 678, 698, Z0, Z1, BLANC);
  // porte blanche : panneau lisse, prise de main verticale discrète près du bord extérieur
  const blanche = (nom, a0, a1, prise) => {
    rect(nom, a0, a1, 628, 656, Z0, Z1, BLANC);
    rect(nom + ", prise de main", prise - 7, prise + 7, 656, 658, 850, 1250, "alu clair");
  };
  // porte miroir : glace presque affleurante dans un profil fin
  const miroir = (a0, a1) => {
    const cadre = (a, b, z0, z1) => rect("porte miroir, profil", a, b, 668, 696, z0, z1, "alu clair", { uni: 5 });
    cadre(a0, a0 + PROFIL, Z0, Z1); cadre(a1 - PROFIL, a1, Z0, Z1);
    cadre(a0 + PROFIL, a1 - PROFIL, Z0, Z0 + PROFIL); cadre(a0 + PROFIL, a1 - PROFIL, Z1 - PROFIL, Z1);
    rect("porte miroir, glace", a0 + PROFIL, a1 - PROFIL, 672, 694, Z0 + PROFIL, Z1 - PROFIL, "glace miroir", { reflet: n });
  };
  blanche("porte blanche de droite", S0 + 1, S0 + L + REC, S0 + 55);
  miroir(S0 + L, S0 + 2 * L - 1);
  miroir(S0 + 2 * L + 1, S0 + 3 * L);
  blanche("porte blanche de gauche", S0 + 3 * L - REC, AG - 1, AG - 55);
  return { longueur: FAC - mur(PROF), vantail: L + REC, automatique: E - M - JEU - A0, retour: FAC - AG };
};
