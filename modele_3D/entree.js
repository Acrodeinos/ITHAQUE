// Miroir de l'entrée, à la demande du propriétaire : à gauche en entrant (mur ouest), face au séjour, centré sur le
// passage vers celui-ci pour le refléter. 90 x 180 cm, fin cadre anthracite (dimensions et finition proposées).
module.exports = function entree(ajoute, K) {
  const MUR = 170.6, AXE = (348.6 + 389.9) / 2;                              // nu du mur ; axe du passage vers le séjour (pt PDF)
  const L = 900, BAS = 150, HAUT = 1950, CADRE = 25;
  const x = d => MUR + d / K, y = a => AXE + a / K;                          // d : saillie du mur ; a : le long du mur (mm)
  let n = 0;
  const bloc = (nom, a0, a1, d1, z0, z1, mat) => ajoute("MIR" + String(++n).padStart(2, "0"), "Miroir d'entrée - " + nom, "Mobilier", "miroir",
    [[x(2), y(a0)], [x(d1), y(a0)], [x(d1), y(a1)], [x(2), y(a1)]], z0, z1, mat);
  bloc("glace", -L / 2 + CADRE, L / 2 - CADRE, 22, BAS + CADRE, HAUT - CADRE, "glace miroir");
  bloc("cadre, bas", -L / 2, L / 2, 32, BAS, BAS + CADRE, "alu anthracite");
  bloc("cadre, haut", -L / 2, L / 2, 32, HAUT - CADRE, HAUT, "alu anthracite");
  bloc("cadre, montant", -L / 2, -L / 2 + CADRE, 32, BAS + CADRE, HAUT - CADRE, "alu anthracite");
  bloc("cadre, montant", L / 2 - CADRE, L / 2, 32, BAS + CADRE, HAUT - CADRE, "alu anthracite");
};
