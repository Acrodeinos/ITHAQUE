// Hotte décorative murale inclinée Elica WISE BL/A/90, verre noir (lien du dossier "cuisine").
// Cotes du dessin technique du fabricant : façade en verre de 898 mm, 385 mm suivant la pente (361 mm de haut),
// à 188 mm du mur en bas et 326 mm en haut ; caisson arrière de 325 mm ; cheminée télescopique 200 x 200 mm ;
// hauteur totale réglable de 665 à 950 mm, arrêtée ici à 930 mm (plafond supposé à 2,50 m). Bas de la hotte à 1,57 m.
// Fente d'aspiration, filet, touches et marque interprétés d'après le dessin et la photo du fabricant.
module.exports = function hotte(maille, mm, K) {
  const pt = (u, v) => [346 + u / K, 145.3 + v / K];                       // repère de cuisine.js (mm)
  const P = (u, v, z) => [...mm(pt(u, v)), z];
  const AXE = 3431, Z = 1570, L = 898, HAUT = 361, PENTE = Math.hypot(138, HAUT);
  let n = 0;
  const pose = (nom, mat, tri) => maille("HOT" + String(++n).padStart(2, "0"), "Hotte Elica Wise - " + nom, "hotte", tri, mat, "Cuisine", true);
  // prisme entre deux contours (u, v, z) de même nombre de points
  const prisme = (A, B) => {
    const tri = [];
    for (let i = 1; i < A.length - 1; i++) tri.push([A[0], A[i + 1], A[i]], [B[0], B[i], B[i + 1]]);
    A.forEach((_, i) => { const j = (i + 1) % A.length; tri.push([A[i], A[j], B[j]], [A[i], B[j], B[i]]); });
    // sens des faces choisi pour un volume positif, quel que soit le sens du contour fourni
    const vol = tri.reduce((t, [a, b, c]) => t + (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])), 0);
    return vol < 0 ? tri.map(([a, b, c]) => [a, c, b]) : tri;
  };
  // plaque posée sur la façade inclinée : contour (x depuis l'axe, s le long de la pente depuis le bas), entre
  // les décalages d0 et d1 mesurés perpendiculairement au verre (positifs vers la cuisine)
  const N = [HAUT / PENTE, -138 / PENTE];                                  // normale sortante (v, z)
  const F = (x, s, d) => P(AXE + x, 188 + 138 * s / PENTE + N[0] * d, Z + HAUT * s / PENTE + N[1] * d);
  const plaque = (contour, d0, d1) => prisme(contour.map(([x, s]) => F(x, s, d0)), contour.map(([x, s]) => F(x, s, d1)));
  const arrondi = (x0, x1, s0, s1, r) => [[x1 - r, s1 - r, 0], [x0 + r, s1 - r, 90], [x0 + r, s0 + r, 180], [x1 - r, s0 + r, 270]]
    .flatMap(([cx, cs, a]) => [0, 22.5, 45, 67.5, 90].map(e => [cx + r * Math.cos((a + e) * Math.PI / 180), cs + r * Math.sin((a + e) * Math.PI / 180)]));
  const boite = (x0, x1, v0, v1, z0, z1) => prisme([[x0, v0], [x1, v0], [x1, v1], [x0, v1]].map(([x, v]) => P(AXE + x, v, z0)), [[x0, v0], [x1, v0], [x1, v1], [x0, v1]].map(([x, v]) => P(AXE + x, v, z1)));

  // façade en verre noir aux angles arrondis
  pose("façade en verre", "noir brillant", plaque(arrondi(-L / 2, L / 2, 0, PENTE, 30), -9, 0));
  // caisson métallique derrière le verre, de profil trapézoïdal
  const profil = [[0, Z + 4], [172, Z + 4], [296, Z + 325], [0, Z + 325]];
  pose("caisson", "acier noir", prisme(profil.map(([v, z]) => P(AXE - 434, v, z)), profil.map(([v, z]) => P(AXE + 434, v, z))));
  // filet clair à mi-hauteur, interrompu par la longue fente d'aspiration aux bouts arrondis
  const MI = PENTE * 0.5;
  pose("filet", "inox", [...plaque([[-L / 2 + 2, MI - 2.5], [-318, MI - 2.5], [-318, MI + 2.5], [-L / 2 + 2, MI + 2.5]], 0, 1.5), ...plaque([[318, MI - 2.5], [L / 2 - 2, MI - 2.5], [L / 2 - 2, MI + 2.5], [318, MI + 2.5]], 0, 1.5)]);
  pose("fente - liseré", "inox", plaque(arrondi(-320, 320, MI - 24, MI + 24, 22), 0, 2));
  pose("fente d'aspiration", "ombre fente", plaque(arrondi(-316, 316, MI - 20, MI + 20, 18), 2, 4));
  // touches sensitives et marque
  pose("touches", "inox", [-62, -31, 0, 31, 62].flatMap(x => plaque(arrondi(x - 5, x + 5, PENTE * 0.78 - 5, PENTE * 0.78 + 5, 4.8), 0, 1.5)));
  pose("marque", "inox", plaque([[-24, 38], [24, 38], [24, 46], [-24, 46]], 0, 1.5));
  // cheminée télescopique en deux fûts
  pose("cheminée", "acier noir", boite(-100, 100, 0, 200, Z + 325, Z + 660));
  pose("cheminée - rallonge", "acier noir", boite(-97, 97, 0, 197, Z + 660, Z + 930));
};
