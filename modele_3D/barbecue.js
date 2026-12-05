// Barbecue à charbon Weber Performer Ø 57 cm, noir (lien du dossier "terrasse", réf. 1501630).
// Cotes de la fiche, couvercle fermé : 102 cm de large x 71 cm de profondeur x 114 cm de haut ; cuve Ø 57 cm.
// Le détail des formes (chariot, tablette, roues) est interprété d'après la photo de la fiche.
// Posé dans le jardin, à 2 m de la cabane aux canards et à 2 m de la haie gauche (distances libres entre volumes).
// La façade du barbecue est tournée vers la terrasse : tablette à droite et roues à gauche vues depuis la terrasse.
module.exports = function barbecue(ajoute, maille, mm, K) {
  const e = [0.3096, -0.9509], w = [0.9509, 0.3096];             // a : parallèle à la façade (vers le sud) ; b : vers la rivière
  // déplacé de 45 cm vers la gauche (nord), à la demande du propriétaire, pour ne plus être en face du portillon
  const C = [788.67 - e[0] * 450 / K, 638.71 - e[1] * 450 / K];   // axe (points PDF)
  const pt = (a, b) => [C[0] + (e[0] * a + w[0] * b) / K, C[1] + (e[1] * a + w[1] * b) / K];
  const P = (a, b, z) => [...mm(pt(a, b)), z];
  let n = 0;
  const id = () => "BBQ" + String(++n).padStart(2, "0"), N = "Barbecue Weber Performer 57 - ";
  const bloc = (nom, a0, a1, b0, b1, z0, z1, mat) => ajoute(id(), N + nom, "Jardin", "barbecue", [pt(a0, b0), pt(a1, b0), pt(a1, b1), pt(a0, b1)], z0, z1, mat);
  // volume de révolution d'axe vertical : profil [rayon, hauteur] de bas en haut, fermé aux deux bouts
  const tour = (nom, a, b, profil, mat, seg = 24) => {
    const R = profil.map(([r, z]) => [...Array(seg)].map((_, k) => { const t = k / seg * 2 * Math.PI; return P(a + r * Math.cos(t), b + r * Math.sin(t), z); }));
    const tri = [], h = R.length - 1, bas = P(a, b, profil[0][1]), haut = P(a, b, profil[h][1]);
    for (let k = 0; k < seg; k++) {
      const j = (k + 1) % seg;
      for (let i = 0; i < h; i++) tri.push([R[i][k], R[i][j], R[i + 1][j]], [R[i][k], R[i + 1][j], R[i + 1][k]]);
      tri.push([bas, R[0][j], R[0][k]], [haut, R[h][k], R[h][j]]);
    }
    maille(id(), N + nom, "barbecue", tri, mat);
  };
  // volume obtenu en poussant le long de b une section (a, z) décrite dans le sens direct
  const profil = (nom, S, b0, b1, mat) => {
    const Q = (i, b) => P(S[i][0], b, S[i][1]), tri = [];
    for (let i = 1; i < S.length - 1; i++) tri.push([Q(0, b0), Q(i, b0), Q(i + 1, b0)], [Q(0, b1), Q(i + 1, b1), Q(i, b1)]);
    S.forEach((_, i) => { const j = (i + 1) % S.length; tri.push([Q(i, b0), Q(i, b1), Q(j, b1)], [Q(i, b0), Q(j, b1), Q(j, b0)]); });
    maille(id(), N + nom, "barbecue", tri, mat);
  };
  const disque = (a, z, r, seg = 20) => [...Array(seg)].map((_, k) => { const t = k / seg * 2 * Math.PI; return [a + r * Math.cos(t), z + r * Math.sin(t)]; });

  const A = -140;                                                // axe de la cuve
  // cuve, cerclage et couvercle émaillés
  tour("cuve", A, 0, [[70, 610], [150, 628], [220, 668], [265, 725], [284, 790], [287, 845]], "émail noir");
  tour("cerclage", A, 0, [[296, 845], [296, 862]], "inox");
  tour("couvercle", A, 0, [[291, 862], [286, 905], [262, 960], [218, 1008], [150, 1045], [75, 1066], [20, 1072]], "émail noir");
  tour("clapet du couvercle", A, 0, [[52, 1072], [48, 1084], [20, 1090]], "inox", 16);
  bloc("bouton du clapet", A - 10, A + 10, -10, 10, 1090, 1140, "émail noir");
  for (const a of [-95, 80]) bloc("support de poignée", A + a, A + a + 15, -272, -245, 940, 975, "inox");
  bloc("poignée du couvercle", A - 105, A + 105, -305, -272, 945, 975, "émail noir");
  tour("thermomètre", A, -225, [[28, 990], [28, 1008], [14, 1014]], "inox", 12);
  // récupérateur de cendres et tiges des clapets de la cuve
  tour("cendrier", A, 0, [[75, 420], [112, 445], [118, 540]], "inox");
  tour("col du cendrier", A, 0, [[52, 540], [52, 610]], "émail noir", 16);
  // tablette latérale grise à droite, rail et bandeau rouge en façade
  bloc("tablette latérale", 160, 510, -300, 300, 828, 866, "tablette grise");
  bloc("rail avant", A + 220, 505, -330, -300, 842, 862, "inox");
  bloc("bandeau Weber", 235, 450, -308, -300, 776, 828, "tablette grise");
  bloc("liseré rouge", 235, 450, -312, -308, 776, 790, "rouge Weber");
  bloc("plaque Weber", 300, 390, -312, -308, 800, 820, "émail noir");
  // plateau avant et arrière du cadre autour de la cuve
  for (const b of [-318, 292]) bloc("traverse haute du cadre", -440, 160, b, b + 26, 800, 828, "pied métal");
  // chariot : quatre montants, étagère basse
  for (const b of [-290, 250]) {
    bloc("montant gauche", -420, -372, b, b + 40, 150, 800, "pied métal");
    bloc("montant droit", 400, 448, b, b + 40, 0, 828, "pied métal");
    bloc("pied gauche", -415, -377, b + 2, b + 38, 105, 150, "pied métal");
  }
  bloc("étagère basse", -372, 400, -250, 250, 215, 250, "pied métal");
  bloc("traverse basse droite", 400, 448, -250, 250, 215, 250, "pied métal");
  bloc("traverse basse gauche", -420, -372, -250, 250, 215, 250, "pied métal");
  // deux roues à gauche, d'axe perpendiculaire à la façade
  for (const b of [-340, 295]) {
    profil("roue", disque(-405, 105, 105), b, b + 45, "émail noir");
    profil("moyeu", disque(-405, 105, 38, 12), b < 0 ? b - 8 : b + 45, b < 0 ? b : b + 53, "inox");
  }
  // poignée latérale du chariot
  for (const b of [-250, 220]) bloc("support de la poignée", -495, -420, b, b + 30, 760, 785, "pied métal");
  bloc("poignée du chariot", -510, -485, -250, 250, 760, 790, "inox");
};
