// Robots (tondeuse au jardin, aspirateur dans la cuisine).
// Tondeuse : Mammotion LUBA mini 2 AWD 1500 (lien du dossier "terrasse"), posé sur sa station de charge au pied
// de la façade nord (chambre 2), sous la prise extérieure. Cotes du robot publiées par les revendeurs :
// 584 x 460 x 290 mm. Station et détails de carrosserie supposés. Coordonnées en mm.
module.exports = function tondeuse(maille, mm) {
  const [PX, MUR] = mm([257.6, 658.1]);   // prise extérieure et nu extérieur de la façade
  let n = 0, piece = "Jardin";
  const pose = (nom, tri, mat) => maille("RT" + String(++n).padStart(2, "0"), nom, "robot", tri, mat, piece, true);
  // prisme fermé : profil [a, b] tourné dans le sens direct, extrudé de h0 à h1 ; pt place (a, b, h) dans l'espace
  const prisme = (nom, profil, h0, h1, pt, mat) => {
    const A = profil.map(([a, b]) => pt(a, b, h0)), B = profil.map(([a, b]) => pt(a, b, h1)), N = profil.length, tri = [];
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; tri.push([A[i], A[j], B[j]], [A[i], B[j], B[i]]); }
    for (let i = 1; i < N - 1; i++) tri.push([A[0], A[i + 1], A[i]], [B[0], B[i], B[i + 1]]);
    pose(nom, tri, mat);
  };
  // rectangle à coins arrondis, centré
  const arrondi = (l, p, r) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([sx, sy], q) =>
    [0, 1, 2, 3, 4].map(k => { const t = (q + k / 4) * Math.PI / 2; return [sx * (l / 2 - r) + r * Math.cos(t), sy * (p / 2 - r) + r * Math.sin(t)]; }));
  const cercle = r => [...Array(20)].map((_, i) => [r * Math.cos(i * Math.PI / 10), r * Math.sin(i * Math.PI / 10)]);
  // vue de dessus : a le long du mur, b vers le jardin
  const plat = (cb) => (a, b, z) => [PX + a, MUR + cb + b, z];

  // station : platine au sol et borne contre le mur
  prisme("Station de charge - platine", arrondi(520, 560, 40), 0, 28, plat(285), "robot gris foncé");
  prisme("Station de charge - borne", arrondi(260, 100, 30), 28, 300, plat(58), "robot gris foncé");
  prisme("Station de charge - voyant", arrondi(60, 12, 5), 250, 268, plat(113), "ampoule");

  // robot, 584 x 460 x 290 mm, nez contre la borne
  const C = 120 + 292;                                   // distance de son centre à la façade
  prisme("LUBA mini 2 - châssis", arrondi(340, 500, 60), 75, 160, plat(C), "robot noir");
  prisme("LUBA mini 2 - capot", arrondi(330, 540, 90), 160, 220, plat(C), "robot gris");
  prisme("LUBA mini 2 - dessus", arrondi(250, 400, 80), 220, 242, plat(C + 20), "robot gris foncé");
  prisme("LUBA mini 2 - liseré", arrondi(200, 24, 8), 220, 232, plat(C + 253), "robot orange");
  prisme("LUBA mini 2 - socle du capteur", cercle(52), 242, 258, plat(C - 130), "robot noir");
  prisme("LUBA mini 2 - capteur LiDAR", cercle(40), 258, 290, plat(C - 130), "robot noir");
  prisme("LUBA mini 2 - arrêt d'urgence", cercle(30), 242, 256, plat(C + 90), "robot orange");
  // quatre roues motrices : profil dans le plan (b, z), épaisseur le long de a
  for (const cote of [-1, 1]) for (const [b, r] of [[-180, 88], [185, 104]]) {
    const flanc = (u, v, h) => [PX + cote * h, MUR + C + b + u * cote, r + 4 + v];
    prisme("LUBA mini 2 - roue", cercle(r), 172, 230, flanc, "robot noir");
    prisme("LUBA mini 2 - moyeu", cercle(r * 0.45), 230, 234, flanc, "robot gris");
  }

  // Aspirateur Roborock Saros 20 Flow Complete (lien du dossier "cuisine") sur sa station, au pied du mur de la hotte,
  // à côté de la prise basse. Robot 352 x 353 x 89,8 mm, station 381 x 454 x 451 mm (fiche Roborock) ; formes simplifiées.
  piece = "Espace de vie";
  const X = 14909 + 50 + 190.5, Y = 307;                   // milieu de la station : à 5 cm du meuble de la cuisine (dont la joue finit à x = 14909), côté baie ; nu du mur
  const sol = cb => (a, b, z) => [X + a, Y + cb + b, z];
  prisme("Station aspirateur - socle", arrondi(381, 454, 40), 4, 14, sol(227), "robot gris foncé");
  prisme("Station aspirateur - dosseret", arrondi(381, 90, 25), 14, 112, sol(45), "robot noir");
  prisme("Station aspirateur - réservoirs", arrondi(381, 250, 60), 112, 425, sol(125), "robot noir");
  prisme("Station aspirateur - couvercle", arrondi(370, 240, 60), 425, 451, sol(125), "robot gris foncé");
  prisme("Station aspirateur - liseré", arrondi(200, 4, 1), 330, 342, sol(252), "robot gris");
  prisme("Saros 20 Flow - corps", cercle(176), 14, 94, sol(272), "robot noir");
  prisme("Saros 20 Flow - dessus", cercle(150), 94, 100, sol(272), "robot gris foncé");
  prisme("Saros 20 Flow - bouton", cercle(22), 100, 104, sol(372), "robot gris");
};
