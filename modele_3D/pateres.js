// Rangée de patères pour les serviettes dans la douche, sur le mur de droite en entrant (mur est de la salle d'eau).
// Demande du propriétaire ; nombre, hauteur, finition inox et serviettes supposés.
module.exports = function pateres(maille, mm, K) {
  const NU = 269.2 - 10 / K, CENTRE = 512.6;                  // nu du carrelage et milieu du pan de mur dans la douche
  // repère local (mm) : d depuis le carrelage vers la douche ; l le long du mur depuis le milieu ; z hauteur
  const P = (d, l, z) => [...mm([NU - d / K, CENTRE + l / K]), z];
  let n = 0;
  const pose = (nom, mat, tri) => maille("PAT" + String(++n).padStart(2, "0"), nom, "appareillage", tri, mat, "Sanitaires", true);
  // volume tendu entre des sections successives de même nombre de points ; section tournant dans le sens direct
  const tendu = R => {
    const tri = [], h = R.length - 1, m = R[0].length, c = i => [0, 1, 2].map(k => R[i].reduce((s, p) => s + p[k], 0) / m), b = c(0), e = c(h);
    for (let j = 0; j < m; j++) {
      const l = (j + 1) % m;
      for (let i = 0; i < h; i++) tri.push([R[i][j], R[i][l], R[i + 1][l]], [R[i][j], R[i + 1][l], R[i + 1][j]]);
      tri.push([b, R[0][l], R[0][j]], [e, R[h][j], R[h][l]]);
    }
    return tri;
  };
  // pièce ronde d'axe perpendiculaire au mur : profil [d, rayon]
  const rond = (l, z, profil, seg = 12) => tendu(profil.map(([d, r]) => [...Array(seg)].map((_, k) => { const t = -k / seg * 2 * Math.PI; return P(d, l + r * Math.cos(t), z + r * Math.sin(t)); })));
  const boite = (d0, d1, l0, l1, z0, z1) => tendu([d0, d1].map(d => [P(d, l0, z0), P(d, l0, z1), P(d, l1, z1), P(d, l1, z0)]));

  const PLACES = [-300, -100, 100, 300], Z = 1650;
  pose("Patères - barre", "inox", boite(0, 14, -360, 360, Z - 22, Z + 22));
  pose("Patères - crochets", "inox", PLACES.flatMap(l => rond(l, Z, [[14, 11], [62, 11], [66, 20], [78, 20], [82, 12]])));

  // deux serviettes pendues à leur patère : étroites au crochet, élargies et plissées vers le bas
  const serviette = (nom, mat, l, long) => {
    const N = 14, R = [[0, 22, 16], [0.07, 40, 22], [0.22, 68, 20], [0.45, 80, 17], [0.75, 86, 15], [1, 88, 13]].map(([t, demi, ep]) => {
      const z = Z + 12 - long * t, pli = i => 7 * Math.sin(i / N * Math.PI * 5) * Math.min(1, t * 3);
      const dos = [...Array(N + 1)].map((_, i) => P(34 + pli(i), l - demi + 2 * demi * i / N, z));
      const face = [...Array(N + 1)].map((_, i) => P(34 + ep + pli(i), l - demi + 2 * demi * i / N, z));
      return [...dos, ...face.reverse()];
    });
    // des sections empilées de haut en bas : on les remet de bas en haut pour garder les faces tournées vers l'extérieur
    pose(nom, mat, tendu(R.reverse()));
  };
  serviette("Serviette", "serviette grise", -100, 720);
  serviette("Serviette", "serviette claire", 300, 560);
};
