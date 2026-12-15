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


module.exports = { galbe, fuseau };
