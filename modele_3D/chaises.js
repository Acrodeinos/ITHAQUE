// Chaises de la table à manger, modèle choisi par le propriétaire : JYSK "Vostrup", structure en chêne, assise et dossier
// enveloppant en tissu bouclé, ici en gris à sa demande (la fiche consultée la montre en beige). Fiche : L 57 x H 78 x P 45 cm,
// assise à 48 cm, accoudoirs à 70 cm. Formes reconstituées d'après les photos. Repère local : f vers le dossier, y largeur.
module.exports = function chaises(maille, mm, K, places, table) {
  const { C, A3, RT } = table;
  const droit = tri => { const o = tri[0][0], v = tri.reduce((t, f) => { const [a, b, c] = f.map(p => p.map((x, i) => x - o[i])); return t + a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]); }, 0);
    return v < 0 ? tri.map(([a, b, c]) => [a, c, b]) : tri; };
  const tube = R => { const N = R[0].length, t = [];
    for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < N; i++) { const j = (i + 1) % N; t.push([R[k][i], R[k][j], R[k + 1][j]], [R[k][i], R[k + 1][j], R[k + 1][i]]); }
    const Z = R[R.length - 1], m = r => r[0].map((_, d) => r.reduce((s, p) => s + p[d], 0) / N), a = m(R[0]), b = m(Z);
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; t.push([a, R[0][j], R[0][i]], [b, Z[i], Z[j]]); }
    return droit(t); };
  const sub = (a, b) => a.map((v, i) => v - b[i]), nor = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
  const crx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // courbe lisse passant par les points donnés
  const lisse = (P, n = 6) => { const r = []; for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      for (let k = 0; k < n; k++) { const t = k / n; r.push(p1.map((_, d) => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t * t + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t * t * t))); } }
    r.push(P[P.length - 1]); return r; };
  // barre ronde le long d'un chemin ; rayon constant ou fonction de l'avancement
  const barre = (P, rayon, N = 10) => tube(P.map((p, i) => { const t = nor(sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)])), a = nor(crx(t, Math.abs(t[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), b = crx(t, a),
      r = typeof rayon === "function" ? rayon(i / (P.length - 1)) : rayon;
      return [...Array(N)].map((_, k) => { const q = 2 * Math.PI * k / N; return p.map((v, d) => v + r * (a[d] * Math.cos(q) + b[d] * Math.sin(q))); }); }));
  // galette à contour super-elliptique et chants arrondis : demi-largeurs en fonction de f
  const galette = (cf, cy, lf, ly, z0, z1, r, { bombe = 0, n = 4.5, evase = 0 } = {}) => {
    const N = 44, anneau = (retrait, z, b = 0) => [...Array(N)].map((_, i) => { const t = 2 * Math.PI * i / N, c = Math.cos(t), s = Math.sin(t), x = Math.sign(c) * Math.abs(c) ** (2 / n), y = Math.sign(s) * Math.abs(s) ** (2 / n);
      return [cf + x * (lf - retrait), cy + y * (ly - retrait) * (1 - evase * x), z + b]; });
    return tube([anneau(r, z0), anneau(r * 0.3, z0 + r * 0.3), anneau(0, z0 + r), anneau(0, z1 - r), anneau(r * 0.3, z1 - r * 0.3), anneau(r, z1), anneau(Math.min(lf, ly) * 0.45, z1, bombe * 0.8), anneau(Math.min(lf, ly) * 0.8, z1, bombe)]);
  };
  // bandeau courbe (dossier) : chemin en plan, bas et haut variables, épaisseur, chants arrondis
  const bandeau = (chemin, bas, haut, ep, cannelure = 0) => { const P = lisse(chemin, 10);
    return tube(P.map((p, i) => { const u = i / (P.length - 1), t = nor(sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)])), n = [t[1], -t[0]];
      const bout = Math.min(1, Math.min(u, 1 - u) * 14 + 0.45), e = ep / 2 * bout * (1 - cannelure * (Math.abs(((i % 5) / 5) - 0.5) < 0.15 ? 1 : 0));
      const z0 = bas(u), z1 = haut(u), m = (z0 + z1) / 2, h = (z1 - z0) / 2 * (0.75 + 0.25 * bout), r = Math.min(e, h) * 0.9;
      const prof = [];
      for (const [sx, sz, d0] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]]) for (let k = 0; k <= 4; k++) { const q = (d0 + 22.5 * k) * Math.PI / 180; prof.push([sx * (e - r) + r * Math.cos(q), m + sz * (h - r) + r * Math.sin(q)]); }
      return prof.map(([c, z]) => [p[0] + n[0] * c, p[1] + n[1] * c, z]); })); };

  const BOUCLETTE = "bouclette grise";
  // profondeur de la fiche (450 mm) et coefficient qui ajuste le tracé à cette cote
  const F = { P: 450, k: 0.93 };
  places.forEach(([az, d, dos], i) => {
    const a = az * Math.PI / 180, b = dos * Math.PI / 180;
    const back = [C[0] + d * Math.cos(a), C[1] + d * Math.sin(a)];
    // le repère de l'avant est fixé à 500 mm du point de référence du dossier : environ 30 cm de l'assise passent sous le plateau
    const S = [back[0] - (500 - F.P / 2) * Math.cos(b), back[1] - (500 - F.P / 2) * Math.sin(b)];
    const M = ([g, y, z]) => { const f = g * F.k; return [...mm(A3(S[0] + f * Math.cos(b) - y * Math.sin(b), S[1] + f * Math.sin(b) + y * Math.cos(b))), Math.max(0, z)]; };
    let n = 0;
    const pose = (nom, tri, mat) => maille("CH" + (i + 1) + "_" + String(++n).padStart(2, "0"), "Chaise " + (i + 1) + " - " + nom, "chaise", droit(tri.map(t => t.map(M))), mat, "Mobilier", true);
    const bois = (nom, P, r, mat = "chêne chaise") => pose(nom, barre(P, r), mat);
    for (const s of [-1, 1]) {
      bois("pied avant", [[-215, s * 268, 0], [-190, s * 252, 440], [-172, s * 246, 665]], t => 13 + 6 * Math.min(1, t * 1.6));
      bois("pied arrière", [[235, s * 235, 0], [185, s * 218, 440], [150, s * 222, 680]], t => 13 + 6 * Math.min(1, t * 1.6));
      bois("traverse latérale", [[-190, s * 250, 408], [188, s * 220, 408]], 17);
    }
    for (const f of [-180, 175]) bois("traverse", [[f, -238, 408], [f, 238, 408]], 15);
    pose("assise", galette(-5, 0, 215, 235, 418, 478, 24, { bombe: 6 }), BOUCLETTE);
    pose("dossier enveloppant", bandeau([[-190, -258, 0], [-60, -262, 0], [80, -245, 0], [175, -165, 0], [215, 0, 0], [175, 165, 0], [80, 245, 0], [-60, 262, 0], [-190, 258, 0]].map(p => [p[0], p[1]]),
      u => 640 - 22 * Math.sin(Math.PI * u), u => 702 + 78 * Math.sin(Math.PI * u) ** 1.5, 52), BOUCLETTE);
  });
};
