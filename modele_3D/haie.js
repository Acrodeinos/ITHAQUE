// Haie en bordure gauche (nord) du jardin : 2 m de haut, silhouette irrégulière, habillée d'une texture de feuillage
// dessinée par textures/Haie.cs. Emprise du plan A3 conservée.
module.exports = function haie(maille, mm) {
  let graine = 987654;
  const alea = (a, b) => { graine = (graine * 16807) % 2147483647; return a + (b - a) * (graine / 2147483647); };
  // section en travers (y du plan en points PDF, z en mm), du pied côté jardin au pied côté limite
  const S = [[739.5, 0], [739, 450], [738.6, 1000], [739.6, 1500], [743, 1830], [750, 1960], [756, 1990], [762, 1960], [768.5, 1830], [771, 1450], [771.6, 900], [771.6, 450], [771.4, 0]];
  const N = 30, X0 = 180.5;
  const anneaux = [...Array(N + 1)].map((_, i) => {
    const t = i / N, creux = alea(-55, 45);                                    // le sommet ondule d'un bout à l'autre
    return S.map(([y, z], k) => {
      const v = (y - 739) / 33, x1 = 655.6 + (686.2 - 655.6) * v, x = X0 + (x1 - X0) * t + (i % N ? alea(-3, 3) : alea(-1, 1));
      const bord = k === 0 || k === S.length - 1;
      const yy = Math.min(772.3, Math.max(736.5, y + (bord ? 0 : alea(-2.6, 2.6)))), zz = bord ? 0 : Math.min(2000, z + alea(-75, 75) + (z > 1700 ? creux : 0));
      return [...mm([x, yy]), Math.round(zz)];
    });
  });
  const tri = [], M = S.length;
  for (let i = 0; i < N; i++) {
    const A = anneaux[i], B = anneaux[i + 1];
    for (let k = 0; k < M; k++) { const j = (k + 1) % M; tri.push([A[k], B[k], B[j]], [A[k], B[j], A[j]]); }    // k = M-1 : le dessous
  }
  for (const [i, sens] of [[0, 1], [N, -1]]) {                                  // les deux bouts
    const A = anneaux[i], c = [0, 1, 2].map(d => A.reduce((s, p) => s + p[d], 0) / M);
    for (let k = 0; k < M; k++) { const j = (k + 1) % M; tri.push(sens > 0 ? [c, A[k], A[j]] : [c, A[j], A[k]]); }
  }
  maille("J03", "Haie", "haie", tri, "haie feuillage");

  // jeunes pousses qui débordent du volume taillé
  for (const [n, mat] of [[1, "feuillage"], [2, "feuillage clair"]]) {
    const pousses = [];
    for (let i = 0; i < 70; i++) {
      const a = anneaux[1 + Math.floor(alea(0, N - 1))], k = 1 + Math.floor(alea(0, 7)), p = a[k], dehors = k < 4 ? -1 : k > 6 ? 1 : 0;
      const q = [p[0] + alea(-70, 70), p[1] + dehors * alea(40, 110) + alea(-25, 25), Math.min(2080, p[2] + (dehors ? alea(-60, 90) : alea(70, 140)))];
      const r = alea(28, 45), s = [[p[0] - r, p[1], p[2] - 15], [p[0] + r, p[1], p[2] - 15], [p[0], p[1], p[2] + r]];
      pousses.push([s[0], s[2], s[1]], [s[0], s[1], q], [s[1], s[2], q], [s[2], s[0], q]);
    }
    maille("J03P" + n, "Haie - jeunes pousses", "herbacée", pousses, mat);
  }
};
