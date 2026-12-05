// Haie en bordure gauche (nord) du jardin : 2 m de haut, silhouette irrégulière, habillée d'une texture de feuillage
// dessinée par textures/Haie.cs. Départ et épaisseur du plan A3 ; prolongée jusqu'à la rivière à la demande du propriétaire.
module.exports = function haie(maille, mm) {
  let graine = 987654;
  const alea = (a, b) => { graine = (graine * 16807) % 2147483647; return a + (b - a) * (graine / 2147483647); };
  // section en travers (y du plan en points PDF, z en mm), du pied côté jardin au pied côté limite
  const S = [[739.5, 0], [739, 450], [738.6, 1000], [739.6, 1500], [743, 1830], [750, 1960], [756, 1990], [762, 1960], [768.5, 1830], [771, 1450], [771.6, 900], [771.6, 450], [771.4, 0]];
  const N = 46, X0 = 180.5;
  const anneaux = [...Array(N + 1)].map((_, i) => {
    const t = i / N, creux = alea(-55, 45);                                    // le sommet ondule d'un bout à l'autre
    return S.map(([y, z], k) => {
      const x1 = 882.6 + (771.9 - y) * 0.6175, x =                   // x1 : bord de l'eau (rive côté jardin)
        X0 + (x1 - X0) * t + (i % N ? alea(-3, 3) : alea(-1, 1));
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
    for (let i = 0; i < 105; i++) {
      const a = anneaux[1 + Math.floor(alea(0, N - 1))], k = 1 + Math.floor(alea(0, 7)), p = a[k], dehors = k < 4 ? -1 : k > 6 ? 1 : 0;
      const q = [p[0] + alea(-70, 70), p[1] + dehors * alea(40, 110) + alea(-25, 25), Math.min(2080, p[2] + (dehors ? alea(-60, 90) : alea(70, 140)))];
      const r = alea(28, 45), s = [[p[0] - r, p[1], p[2] - 15], [p[0] + r, p[1], p[2] - 15], [p[0], p[1], p[2] + r]];
      pousses.push([s[0], s[2], s[1]], [s[0], s[1], q], [s[1], s[2], q], [s[2], s[0], q]);
    }
    maille("J03P" + n, "Haie - jeunes pousses", "herbacée", pousses, mat);
  }

  // ---- Haie de part et d'autre du portillon (place PMR / jardin) : même feuillage et même silhouette, 1,20 m ----
  const X = [158.9, 180.5], HB = 1200;
  for (const [id, y0, y1, nb, jeunes] of [["HA1", 706.8, 772.2, 5, 16], ["HA2", 658.1, 663, 1, 0]]) {
    const R = [...Array(nb + 1)].map((_, i) => {
      const y = y0 + (y1 - y0) * i / nb, creux = alea(-35, 25);
      return S.map(([s, z], k) => {
        const bord = k === 0 || k === M - 1, f = Math.min(1, Math.max(0, (s - 738.6) / 33));
        const x = Math.min(X[1], Math.max(X[0], X[0] + (X[1] - X[0]) * f + (bord ? 0 : alea(-1.6, 1.6))));
        const zz = bord ? 0 : Math.min(HB, z * HB / 2000 + alea(-45, 45) + (z > 1700 ? creux : 0));
        return [...mm([x, i % nb ? y + alea(-2, 2) : y]), Math.round(zz)];
      });
    });
    const t = [];
    for (let i = 0; i < nb; i++) for (let k = 0; k < M; k++) { const j = (k + 1) % M; t.push([R[i][k], R[i + 1][j], R[i + 1][k]], [R[i][k], R[i][j], R[i + 1][j]]); }
    for (const [i, sens] of [[0, -1], [nb, 1]]) {
      const A = R[i], c = [0, 1, 2].map(d => A.reduce((s, p) => s + p[d], 0) / M);
      for (let k = 0; k < M; k++) { const j = (k + 1) % M; t.push(sens > 0 ? [c, A[k], A[j]] : [c, A[j], A[k]]); }
    }
    maille(id, "Haie du portillon", "haie", t, "haie feuillage");
    const pousses = [];
    for (let i = 0; i < jeunes; i++) {
      const p = R[Math.floor(alea(0, nb + 0.99))][3 + Math.floor(alea(0, 6))], r = alea(24, 38);
      const q = [p[0] + alea(-70, 70), p[1] + alea(-70, 70), Math.min(HB + 80, p[2] + alea(50, 120))];
      const b = [[p[0], p[1] - r, p[2] - 15], [p[0], p[1] + r, p[2] - 15], [p[0] + r, p[1], p[2] + r]];
      pousses.push([b[0], b[2], b[1]], [b[0], b[1], q], [b[1], b[2], q], [b[2], b[0], q]);
    }
    if (jeunes) maille(id + "P", "Haie - jeunes pousses", "herbacée", pousses, "feuillage");
  }

  // ---- Haie en limite droite (sud) du terrain, de la terrasse à la rivière : même feuillage et même hauteur, 2 m ----
  {
    const limite = x => 150.8 + (x - 685.2) * (208.7 - 150.8) / (984.2 - 685.2);     // limite sud du jardin (points PDF)
    const NS = 34, E = 33;                                                          // tronçons, épaisseur comme la haie nord
    const R = [...Array(NS + 1)].map((_, i) => {
      const t = i / NS, creux = alea(-55, 45);
      return S.map(([s, z], k) => {
        const v = Math.min(1, Math.max(0, (s - 739) / 33)), d = (1 - v) * E;       // v = 1 côté limite
        let xa = 685.5, xb = 1055;
        for (let it = 0; it < 4; it++) {                                            // bouts calés sur la terrasse et sur la rive
          xa = 685.8 - 0.3255 * (limite(xa) + d - 153.7);
          xb = 1063.4 - 0.282 * (limite(xb) + d - 224.1);
        }
        const x = xa + (xb - xa) * t + (i % NS ? alea(-3, 3) : 0);
        const bord = k === 0 || k === M - 1;
        const y = Math.min(limite(x) + E + 2.5, Math.max(limite(x), limite(x) + d + (bord ? 0 : alea(-2.6, 2.6))));
        const zz = bord ? 0 : Math.min(2000, z + alea(-75, 75) + (z > 1700 ? creux : 0));
        return [...mm([x, y]), Math.round(zz)];
      });
    });
    const t = [];
    for (let i = 0; i < NS; i++) for (let k = 0; k < M; k++) { const j = (k + 1) % M; t.push([R[i][k], R[i + 1][j], R[i + 1][k]], [R[i][k], R[i][j], R[i + 1][j]]); }
    for (const [i, sens] of [[0, -1], [NS, 1]]) {
      const A = R[i], c = [0, 1, 2].map(d => A.reduce((s, p) => s + p[d], 0) / M);
      for (let k = 0; k < M; k++) { const j = (k + 1) % M; t.push(sens > 0 ? [c, A[k], A[j]] : [c, A[j], A[k]]); }
    }
    maille("J04", "Haie limite droite", "haie", t, "haie feuillage");
    for (const [n, mat] of [[1, "feuillage"], [2, "feuillage clair"]]) {
      const pousses = [];
      for (let i = 0; i < 75; i++) {
        const a = R[1 + Math.floor(alea(0, NS - 1))], k = 1 + Math.floor(alea(0, 7)), p = a[k], dehors = k < 4 ? 1 : k > 6 ? -1 : 0;
        const q = [p[0] + alea(-70, 70), p[1] + dehors * alea(40, 110) + alea(-25, 25), Math.min(2080, p[2] + (dehors ? alea(-60, 90) : alea(70, 140)))];
        const r = alea(28, 45), s = [[p[0] - r, p[1], p[2] - 15], [p[0] + r, p[1], p[2] - 15], [p[0], p[1], p[2] + r]];
        pousses.push([s[0], s[2], s[1]], [s[0], s[1], q], [s[1], s[2], q], [s[2], s[0], q]);
      }
      maille("J04P" + n, "Haie limite droite - jeunes pousses", "herbacée", pousses, mat);
    }
  }
};
