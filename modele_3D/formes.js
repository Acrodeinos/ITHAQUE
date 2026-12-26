// Formes partagées par le mobilier : volume capitonné aux arêtes arrondies (galbe) et pied de révolution (fuseau).
// volume capitonné : boîte [a0,a1,b0,b1,z0,z1] aux arêtes arrondies de rayon r ; "dessus" et "devant" la bombent,
// "recul" l'incline vers l'arrière, "plis" creuse une surpiqûre à la cote donnée sur l'axe 0 (a), 1 (b) ou 2 (z)
function galbe([a0, a1, b0, b1, z0, z1], r, { dessus = 0, devant = 0, recul = 0, plis = [] }) {
  const c = [(a0 + a1) / 2, (b0 + b1) / 2, (z0 + z1) / 2], h = [(a1 - a0) / 2, (b1 - b0) / 2, (z1 - z0) / 2];
  r = Math.min(r, ...h.map(v => v - 1));
  const axes = h.map((H, k) => {
    const fin = H - r, bord = [45, 30, 15].map(d => fin + r * Math.tan(d * Math.PI / 180)), pas = Math.max(1, Math.min(5, Math.round(fin / 70)));
    let l = [...bord.map(v => -v), ...[...Array(pas + 1)].map((_, i) => -fin + 2 * fin * i / pas), ...bord.slice().reverse()];
    for (const [axe, cote] of plis) if (axe === k) { const q = cote - c[k]; l = [...l.filter(v => Math.abs(v - q) > 24), q - 18, q, q + 18]; }
    return l.sort((x, y) => x - y);
  });
  const forme = q => {
    const noyau = q.map((v, k) => Math.max(r - h[k], Math.min(h[k] - r, v))), d = q.map((v, k) => v - noyau[k]), L = Math.hypot(...d) || 1, N = d.map(v => v / L);
    const P = noyau.map((v, k) => v + r * N[k]), t = P.map((v, k) => v / h[k]), cl = k => Math.max(0, 1 - t[k] * t[k]);
    for (const [axe, cote] of plis) if (Math.abs(q[axe] - (cote - c[axe])) < 0.01) for (let k = 0; k < 3; k++) if (k !== axe) P[k] -= 7 * N[k];
    P[2] += dessus * cl(0) * cl(1) * Math.max(0, t[2]);
    P[1] += devant * cl(0) * cl(2) * Math.max(0, t[1]) - recul * (t[2] + 1) / 2;
    return P.map((v, k) => v + c[k]);
  };
  const tri = [];
  for (let k = 0; k < 3; k++) for (const sens of [-1, 1]) {
    const i = (k + 1) % 3, j = (k + 2) % 3, A = axes[i], B = axes[j];
    const S = (x, y) => { const q = []; q[k] = axes[k][sens < 0 ? 0 : axes[k].length - 1]; q[i] = A[x]; q[j] = B[y]; return forme(q); };
    for (let x = 0; x < A.length - 1; x++) for (let y = 0; y < B.length - 1; y++) {
      const [p0, p1, p2, p3] = [S(x, y), S(x + 1, y), S(x + 1, y + 1), S(x, y + 1)];
      tri.push(...(sens > 0 ? [[p0, p1, p2], [p0, p2, p3]] : [[p0, p2, p1], [p0, p3, p2]]));
    }
  }
  return tri;
}
// pied de révolution : profil [rayon, hauteur] de bas en haut
function fuseau(a, b, profil, seg = 12) {
  const R = profil.map(([r, z]) => [...Array(seg)].map((_, k) => { const t = k / seg * 2 * Math.PI; return [a + r * Math.cos(t), b + r * Math.sin(t), z]; }));
  const tri = [], h = R.length - 1, bas = [a, b, profil[0][1]], haut = [a, b, profil[h][1]];
  for (let k = 0; k < seg; k++) {
    const j = (k + 1) % seg;
    for (let i = 0; i < h; i++) tri.push([R[i][k], R[i][j], R[i + 1][j]], [R[i][k], R[i + 1][j], R[i + 1][k]]);
    tri.push([bas, R[0][j], R[0][k]], [haut, R[h][k], R[h][j]]);
  }
  return tri;
}

// volume fermé tendu entre des anneaux successifs de même nombre de points (points en 3D, repère quelconque) ;
// bouts fermés en éventail autour de leur centre, ou anneaux bouclés (ferme) pour un tore
function anneaux(R, ferme = false) {
  const tri = [], h = R.length - 1, m = R[0].length, c = r => [0, 1, 2].map(i => r.reduce((t, p) => t + p[i], 0) / m);
  for (let i = 0; i < (ferme ? R.length : h); i++) {
    const A = R[i], B = R[(i + 1) % R.length];
    for (let k = 0; k < m; k++) { const j = (k + 1) % m; tri.push([A[k], A[j], B[j]], [A[k], B[j], B[k]]); }
  }
  if (!ferme) { const b = c(R[0]), e = c(R[h]); for (let k = 0; k < m; k++) { const j = (k + 1) % m; tri.push([b, R[0][j], R[0][k]], [e, R[h][k], R[h][j]]); } }
  return tri;
}
// section ronde ou ovale (demi-axes p et q), en n points
const cercle = (p, n = 8, q = p) => [...Array(n)].map((_, k) => { const t = 2 * Math.PI * k / n; return [p * Math.cos(t), q * Math.sin(t)]; });
// section de profil balayée le long d'un chemin 3D : repère transporté d'un point au suivant, ou tenu par la direction
// "haut" ; ech : facteurs d'échelle [p, q] de la section en chaque point du chemin
function gaine(chemin, section, { ferme = false, haut = null, ech = null } = {}) {
  const n = chemin.length, sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const uni = a => { const l = Math.hypot(...a); return a.map(v => v / l); }, vec = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const T = chemin.map((p, i) => uni(ferme ? sub(chemin[(i + 1) % n], chemin[(i - 1 + n) % n]) : sub(chemin[Math.min(n - 1, i + 1)], chemin[Math.max(0, i - 1)])));
  let N = haut || (Math.abs(T[0][2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]);
  const R = chemin.map((p, i) => {
    N = uni(sub(haut || N, T[i].map(v => v * dot(haut || N, T[i])))); const B = vec(T[i], N), [sp, sq] = ech ? ech[i] : [1, 1];
    return section.map(([a, b]) => p.map((v, k) => v + N[k] * a * sp + B[k] * b * sq));
  });
  return anneaux(R, ferme);
}

module.exports = { galbe, fuseau, anneaux, cercle, gaine };
