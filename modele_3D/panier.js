// Panier pour chien Cafide "Snozy" en velours côtelé noir (lien du dossier "sallon"), taille M supposée : 75 x 60 x 20 cm
// (dimensions relevées chez les revendeurs, forme d'après la photo du produit). Posé contre la façade qui sépare le
// séjour de la terrasse, à côté du canapé 2 places, grand côté contre le mur, entrée tournée vers la pièce.
module.exports = function panier(maille, mm, K) {
  const L = 750, P = 600, EP = 135;                                    // longueur, profondeur, épaisseur du boudin (mm)
  const U = [-0.3099, 0.9508], F = [-0.9508, -0.3099];                 // axe de la façade, normale vers la pièce
  const CANAPE = [476.77, 413.15];                                     // centre du canapé 2 places (voir salon.js)
  // 10 cm entre l'extrémité du canapé et le panier ; dos du panier à 2 cm du mur
  const le = -(850 + 100 + L / 2), versMur = 581.6 - (20 + P / 2);
  const C = [CANAPE[0] + (U[0] * le - F[0] * versMur) / K, CANAPE[1] + (U[1] * le - F[1] * versMur) / K];
  // a : le long du mur ; b : du mur (-P/2) vers la pièce (+P/2) ; z : hauteur
  const Q = ([a, b, z]) => [...mm([C[0] + (U[0] * a + F[0] * b) / K, C[1] + (U[1] * a + F[1] * b) / K]), z];
  let n = 0;
  const pose = (nom, tri, mat) => {
    const m = tri.map(t => t.map(Q)), o = m[0][0];
    const vol = m.reduce((s, f) => { const [a, b, c] = f.map(p => p.map((v, i) => v - o[i])); return s + a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]); }, 0);
    maille("PAN" + String(++n).padStart(2, "0"), "Panier pour chien Snozy - " + nom, "panier", vol < 0 ? m.map(([a, b, c]) => [a, c, b]) : m, mat, "Mobilier", true);
  };
  // contour rectangulaire aux angles arrondis, toujours échantillonné avec le même nombre de points
  const contour = (l, p, r) => {
    const pts = [], coin = (cx, cy, d) => { for (let i = 0; i <= 12; i++) { const t = (d + 90 * i / 12) * Math.PI / 180; pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } };
    const droit = (x0, y0, x1, y1, k) => { for (let i = 1; i < k; i++) pts.push([x0 + (x1 - x0) * i / k, y0 + (y1 - y0) * i / k]); };
    const x = l / 2, y = p / 2;
    coin(x - r, y - r, 0); droit(x - r, y, r - x, y, 40); coin(r - x, y - r, 90); droit(-x, y - r, -x, r - y, 30);
    coin(r - x, r - y, 180); droit(r - x, -y, x - r, -y, 40); coin(x - r, r - y, 270); droit(x, r - y, x, y - r, 30);
    return pts;
  };
  const ext = contour(L, P, 120), int = contour(L - 2 * EP, P - 2 * EP, 75), N = ext.length;
  const doux = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  // hauteur du boudin : 20 cm au dos, un peu moins vers l'avant, échancrure au milieu de l'entrée
  const haut = ([a, b]) => 200 - 32 * doux((b + P / 2) / P) - 68 * doux((b - 120) / 160) * doux((250 - Math.abs(a)) / 130);
  // section : [part de l'épaisseur depuis le bord extérieur, part de la hauteur ou cote fixe]
  const section = h => [[0.2, 0], [0.03, h * 0.14], [-0.01, h * 0.45], [0.07, h * 0.76], [0.27, h * 0.95], [0.5, h], [0.74, h * 0.95], [0.93, h * 0.76], [1.02, 62], [0.98, 0]];
  const anneau = ext.map((e, j) => {
    const i = int[j], h = haut(e), cote = j % 2 ? 0.035 : 0;               // côtes verticales du velours
    return section(h).map(([s, z], k) => { const t = s + (k > 0 && k < 8 ? cote : 0); return [e[0] + (i[0] - e[0]) * t, e[1] + (i[1] - e[1]) * t, z]; });
  });
  const boudin = [], S = anneau[0].length;
  for (let j = 0; j < N; j++) for (let k = 0; k < S; k++) {
    const l = (j + 1) % N, m = (k + 1) % S;
    boudin.push([anneau[j][k], anneau[l][k], anneau[l][m]], [anneau[j][k], anneau[l][m], anneau[j][m]]);
  }
  pose("rebord en velours côtelé", boudin, "velours noir");
  // coussin du fond, légèrement bombé
  const niveaux = [[1, 8], [1, 55], [0.93, 74], [0.7, 86], [0.35, 93]].map(([e, z]) => int.map(([a, b]) => [a * e * 1.01, b * e * 1.01, z]));
  const coussin = [];
  for (let j = 0; j < N; j++) {
    const l = (j + 1) % N;
    for (let k = 0; k < niveaux.length - 1; k++) coussin.push([niveaux[k][j], niveaux[k][l], niveaux[k + 1][l]], [niveaux[k][j], niveaux[k + 1][l], niveaux[k + 1][j]]);
    coussin.push([[0, 0, 8], niveaux[0][l], niveaux[0][j]], [[0, 0, 95], niveaux[niveaux.length - 1][j], niveaux[niveaux.length - 1][l]]);
  }
  pose("coussin", coussin, "velours noir coussin");
  // petite étiquette sur la face avant, côté droit vu de la pièce
  const boite = (a0, a1, b0, b1, z0, z1) => {
    const p = [[a0, b0, z0], [a1, b0, z0], [a1, b1, z0], [a0, b1, z0], [a0, b0, z1], [a1, b0, z1], [a1, b1, z1], [a0, b1, z1]];
    return [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]].map(f => f.map(i => p[i]));
  };
  pose("étiquette", boite(-250, -190, P / 2 - 8, P / 2 + 4, 52, 84), "étiquette olive");
};
