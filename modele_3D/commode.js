// Commode 6 tiroirs Treveris (SKLUM, lien du dossier "sallon"), placage chêne : 120 x 40 x 85 cm, pieds de 17 cm,
// tiroirs de 21 cm de haut. Adossée au mur ouest du séjour, dans le prolongement des colonnes de cuisine, à 35 cm de la
// colonne four et micro-ondes. Prises de main, angles et piètement interprétés d'après les photos de la fiche.
module.exports = function commode(ajoute, maille, mm, K) {
  const FIN_COLONNES = 2512, ECART = 350, L = 1200, P = 400, H = 850, PIED = 170;
  const V0 = FIN_COLONNES + ECART, V1 = V0 + L, U0 = 15, U1 = U0 + P;    // u : depuis le mur ouest ; v : vers le nord
  const pt = (u, v) => [346 + u / K, 145.3 + v / K];                     // repère de cuisine.js
  let n = 0;
  const id = () => "COM" + String(++n).padStart(2, "0"), N = "Commode Treveris - ";
  const bloc = (nom, u0, u1, v0, v1, z0, z1, mat) => ajoute(id(), N + nom, "Mobilier", "commode", [pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1)], z0, z1, mat);
  // caisson aux arêtes de façade arrondies : section (v, z) à coins arrondis, poussée de u0 à u1
  const arrondi = (nom, v0, v1, z0, z1, r, u0, u1, mat) => {
    const S = [];
    for (const [cv, cz, a0] of [[v1 - r, z0 + r, -90], [v1 - r, z1 - r, 0], [v0 + r, z1 - r, 90], [v0 + r, z0 + r, 180]])
      for (let i = 0; i <= 3; i++) { const a = (a0 + i * 30) * Math.PI / 180; S.push([cv + r * Math.cos(a), cz + r * Math.sin(a)]); }
    const Q = (i, u) => [...mm(pt(u, S[i][0])), S[i][1]], tri = [];
    for (let i = 1; i < S.length - 1; i++) tri.push([Q(0, u0), Q(i, u0), Q(i + 1, u0)], [Q(0, u1), Q(i + 1, u1), Q(i, u1)]);
    S.forEach((_, i) => { const j = (i + 1) % S.length; tri.push([Q(i, u0), Q(i, u1), Q(j, u1)], [Q(i, u0), Q(j, u1), Q(j, u0)]); });
    maille(id(), N + nom, "commode", tri, mat, "Mobilier", true);
  };
  arrondi("caisson", V0, V1, PIED, H, 38, U0, U1 - 20, "chêne Treveris");
  // chants avant : dessus, dessous, côtés et séparation centrale, en léger débord devant les tiroirs
  bloc("dessus", U1 - 20, U1, V0 + 30, V1 - 30, H - 24, H, "chêne Treveris");
  bloc("traverse basse", U1 - 20, U1, V0 + 30, V1 - 30, PIED, PIED + 22, "chêne Treveris");
  for (const [a, b] of [[V0 + 3, V0 + 30], [V1 - 30, V1 - 3]]) bloc("montant", U1 - 20, U1, a, b, PIED + 12, H - 12, "chêne Treveris");
  const mi = (V0 + V1) / 2;
  bloc("montant central", U1 - 20, U1 - 6, mi - 4, mi + 4, PIED + 22, H - 24, "chêne ombre");
  // six tiroirs : deux colonnes de trois, prise de main en creux au-dessus de chaque façade
  const bas = PIED + 22, pas = (H - 24 - bas) / 3;
  for (const [a, b] of [[V0 + 30, mi - 4], [mi + 4, V1 - 30]]) for (let i = 0; i < 3; i++) {
    const z = bas + i * pas;
    bloc("tiroir", U1 - 20, U1 - 3, a + 2, b - 2, z + 3, z + pas - 17, "chêne Treveris clair");
    bloc("prise de main", U1 - 20, U1 - 16, a + 2, b - 2, z + pas - 17, z + pas, "chêne ombre");
  }
  // piètement : six pieds et deux longerons
  for (const v of [V0 + 55, mi - 19, V1 - 93]) {
    for (const u of [U0 + 30, U1 - 75]) {
      bloc("pied", u, u + 38, v, v + 38, 12, PIED, "chêne Treveris");
      bloc("patin", u + 6, u + 32, v + 6, v + 32, 0, 12, "pied métal");
    }
    bloc("traverse de pied", U0 + 68, U1 - 75, v + 7, v + 31, PIED - 42, PIED, "chêne Treveris");
  }
};
