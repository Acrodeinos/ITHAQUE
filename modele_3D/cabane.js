// Petite cabane de type niche, abri pour les canards : à l'extrémité gauche (nord) du jardin, au bord de l'eau,
// entrée tournée vers le cours d'eau. Dimensions supposées : 80 x 90 cm au sol, 85 cm au faîte.
module.exports = function cabane(ajoute, maille, mm, K) {
  // repère local (mm) : a le long de la rive, b vers l'eau ; centre à environ 90 cm de la rive
  const C = [884.5, 695], e = [0.352, -0.936], w = [0.936, 0.352];   // décalée vers le sud pour laisser passer la haie
  const pt = (a, b) => [C[0] + (e[0] * a + w[0] * b) / K, C[1] + (e[1] * a + w[1] * b) / K];
  let n = 0;
  const id = () => "CAB" + String(++n).padStart(2, "0"), N = "Cabane aux canards - ";
  const bloc = (nom, a0, a1, b0, b1, z0, z1, mat, type = "cabane") => ajoute(id(), N + nom, "Jardin", type, [pt(a0, b0), pt(a1, b0), pt(a1, b1), pt(a0, b1)], z0, z1, mat);
  // volume obtenu en poussant le long de b une section (a, z) décrite dans le sens direct
  const profil = (nom, S, b0, b1, mat) => {
    const P = (i, b) => [...mm(pt(S[i][0], b)), S[i][1]], tri = [];
    for (let i = 1; i < S.length - 1; i++) tri.push([P(0, b0), P(i, b0), P(i + 1, b0)], [P(0, b1), P(i + 1, b1), P(i, b1)]);
    S.forEach((_, i) => { const j = (i + 1) % S.length; tri.push([P(i, b0), P(i, b1), P(j, b1)], [P(i, b0), P(j, b1), P(j, b0)]); });
    maille(id(), N + nom, "cabane", tri, mat);
  };
  for (const a of [-390, 330]) for (const b of [-440, 380]) bloc("pied", a, a + 60, b, b + 60, 0, 40, "pied métal");
  bloc("plancher", -400, 400, -450, 450, 40, 70, "bois cabane");
  bloc("paille", -340, 340, -390, 300, 70, 95, "paille", "herbacée");
  bloc("mur du fond", -400, 400, -450, -420, 70, 520, "bois cabane");
  bloc("fond de l'abri", -370, 370, -420, -416, 95, 520, "ombre cabane", "herbacée");
  for (const s of [-1, 1]) {
    // parois latérales en lames horizontales
    for (let i = 0; i < 5; i++) bloc("paroi latérale", s * 400, s * 370, -420, 420, 70 + i * 90, 70 + (i + 1) * 90, "bois cabane");
    bloc("façade", s * 400, s * 165, 420, 450, 70, 420, "bois cabane");
    bloc("montant d'entrée", s * 190, s * 165, 450, 462, 70, 420, "bois foncé");
    bloc("cornière d'angle", s * 412, s * 385, 438, 462, 70, 520, "bois foncé");
  }
  bloc("linteau", -400, 400, 420, 450, 420, 520, "bois cabane");
  bloc("encadrement", -190, 190, 450, 462, 420, 448, "bois foncé");
  profil("pignon avant", [[-400, 520], [400, 520], [0, 800]], 420, 450, "bois cabane");
  profil("pignon arrière", [[-400, 520], [400, 520], [0, 800]], -450, -420, "bois cabane");
  profil("toit, pan gauche", [[-480, 464], [0, 800], [0, 842], [-480, 506]], -520, 540, "toit cabane");
  profil("toit, pan droit", [[0, 800], [480, 464], [480, 506], [0, 842]], -520, 540, "toit cabane");
  profil("faîtière", [[-55, 808], [0, 842], [55, 808], [0, 866]], -530, 550, "bois foncé");
};
