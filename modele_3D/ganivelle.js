// Clôture en ganivelle (lattes de châtaignier reliées par fil) le long de l'eau, à la demande du propriétaire, de la
// haie de droite (sud) à celle de gauche (nord), avec un portillon à droite de la cabane aux canards.
// Côté sud elle passe derrière le massif, près de la rive ; au nord elle s'écarte à 2,50 m pour laisser la cabane et les
// canards côté eau. Hauteur 1,20 m, lattes, poteaux et portillon de 1 m : dimensions proposées.
module.exports = function ganivelle(maille, mm, K) {
  const rive = [[882.9, 771.9], [912.6, 723.8], [935.2, 663.7], [1015.4, 449.7], [1042.5, 299.2], [1063.7, 224.1]];
  const distance = p => Math.min(...rive.slice(1).map((b, i) => { const a = rive[i], dx = b[0] - a[0], dy = b[1] - a[1],
    t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); })) * K;
  const bordEau = y => { const i = rive.findIndex((p, k) => k < rive.length - 1 && y <= p[1] && y >= rive[k + 1][1]), a = rive[i], b = rive[i + 1];
    return a[0] + (b[0] - a[0]) * (a[1] - y) / (a[1] - b[1]); };
  // point côté jardin, à l'ordonnée y et à d mm de la rive
  const aDistance = (y, d) => { let loin = bordEau(y) - 220, pres = bordEau(y); for (let i = 0; i < 40; i++) { const m = (loin + pres) / 2; if (distance([m, y]) > d) loin = m; else pres = m; } return [pres, y]; };
  const PRES = 200, LARGE = 2500, DEPART = 254, ECART0 = 525, ECART1 = 605, FIN = 737;      // y en points PDF : sud → nord
  const doux = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const trace = [];
  for (let y = DEPART; ; y = Math.min(FIN, y + 1)) { trace.push(mm(aDistance(y, PRES + (LARGE - PRES) * doux((y - ECART0) / (ECART1 - ECART0))))); if (y === FIN) break; }
  // abscisse curviligne (mm) le long du tracé
  const s = [0]; for (let i = 1; i < trace.length; i++) s.push(s[i - 1] + Math.hypot(trace[i][0] - trace[i - 1][0], trace[i][1] - trace[i - 1][1]));
  const L = s[s.length - 1];
  const en = v => { let i = 1; while (i < s.length - 1 && s[i] < v) i++; const a = trace[i - 1], b = trace[i], l = s[i] - s[i - 1], t = (v - s[i - 1]) / l,
    u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], u }; };
  // portillon : 1 m de passage, à droite (au sud) de la cabane, sur la partie élargie
  const PASSAGE = 1000, yPorte = mm([0, 634])[1], iPorte = trace.findIndex(p => p[1] >= yPorte), G0 = s[iPorte] - PASSAGE / 2, G1 = G0 + PASSAGE;

  let graine = 135791;
  const alea = (a, b) => { graine = (graine * 16807) % 2147483647; return a + (b - a) * (graine / 2147483647); };
  // solide fermé : orientation corrigée pour un volume positif
  const droit = tri => { const o = tri[0][0], vol = tri.reduce((t, f) => { const [a, b, c] = f.map(p => p.map((v, i) => v - o[i])); return t + a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]); }, 0);
    return vol < 0 ? tri.map(([a, b, c]) => [a, c, b]) : tri; };
  const FACES = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]];
  const hexa = p => droit(FACES.map(f => f.map(i => p[i])));
  // barre entre deux points (mm) du plan, d'épaisseur e, de z0 à z1 à chaque extrémité
  const barre = (a, b, e, za0, za1, zb0 = za0, zb1 = za1) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * e / 2, (b[0] - a[0]) / l * e / 2];
    const q = [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], bas = [za0, zb0, zb0, za0], haut = [za1, zb1, zb1, za1];
    return hexa([...q.map((p, i) => [...p, bas[i]]), ...q.map((p, i) => [...p, haut[i]])]); };
  // latte refendue, taillée en pointe, légèrement irrégulière
  const latte = v => { const { p, u } = en(v), n = [-u[1], u[0]], l = alea(30, 42) / 2, e = alea(18, 26) / 2, h = alea(1175, 1225), pente = alea(-9, 9), pan = alea(-5, 5);
    const Q = (a, b, z, dz) => [p[0] + u[0] * (a + dz) + n[0] * b, p[1] + u[1] * (a + dz) + n[1] * b, z];
    const v0 = [Q(-l, -e, 20, 0), Q(l, -e, 20, 0), Q(l, e, 20, 0), Q(-l, e, 20, 0)], v1 = [Q(-l, -e, h - 55, pente), Q(l, -e, h - 55, pente), Q(l, e, h - 55, pente), Q(-l, e, h - 55, pente)],
      v2 = [Q(pan - 3, -e / 2, h, pente), Q(pan + 3, -e / 2, h, pente), Q(pan + 3, e / 2, h, pente), Q(pan - 3, e / 2, h, pente)];
    return droit([[0, 2, 1], [0, 3, 2]].map(f => f.map(i => v0[i])).concat([0, 1, 2, 3].flatMap(i => { const j = (i + 1) % 4; return [[v0[i], v0[j], v1[j]], [v0[i], v1[j], v1[i]], [v1[i], v1[j], v2[j]], [v1[i], v2[j], v2[i]]]; }), [[v2[0], v2[1], v2[2]], [v2[0], v2[2], v2[3]]])); };
  const poteau = (p, r, h) => { const N = 8, an = (z, k) => [...Array(N)].map((_, i) => [p[0] + r * k * Math.cos(2 * Math.PI * i / N), p[1] + r * k * Math.sin(2 * Math.PI * i / N), z]);
    const R = [an(0, 1.05), an(h - 40, 0.95), an(h, 0.45)], t = [];
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; for (let k = 0; k < 2; k++) t.push([R[k][i], R[k][j], R[k + 1][j]], [R[k][i], R[k + 1][j], R[k + 1][i]]); }
    for (let i = 1; i < N - 1; i++) t.push([R[0][0], R[0][i + 1], R[0][i]], [R[2][0], R[2][i], R[2][i + 1]]);
    return droit(t); };

  let n = 0;
  const pose = (nom, type, tri, mat) => maille("GAN" + String(++n).padStart(3, "0"), nom, type, tri, mat, "Jardin", true);
  const PAS = 82;
  // deux tronçons de part et d'autre du portillon, découpés en travées d'environ 1,80 m entre poteaux
  for (const [a, b] of [[0, G0], [G1, L]]) {
    const nb = Math.ceil((b - a) / 1800), t = (b - a) / nb;
    for (let k = 0; k < nb; k++) {
      const v0 = a + k * t, v1 = v0 + t, lattes = [], fils = [];
      const nl = Math.floor((t - 90) / PAS), marge = (t - (nl - 1) * PAS) / 2;
      for (let i = 0; i < nl; i++) lattes.push(...latte(v0 + marge + i * PAS));
      for (const z of [270, 920]) for (let i = 0; i < 6; i++) { const p = en(v0 + t * i / 6), q = en(v0 + t * (i + 1) / 6);
        for (const c of [-16, 16]) fils.push(...barre([p.p[0] - p.u[1] * c, p.p[1] + p.u[0] * c], [q.p[0] - q.u[1] * c, q.p[1] + q.u[0] * c], 4, z, z + 4)); }
      pose("Ganivelle - lattes", "clôture", lattes, "châtaignier");
      pose("Ganivelle - fils", "herbacée", fils, "inox");
    }
    for (let k = 0; k <= nb; k++) { const v = a + k * t; if (Math.abs(v - G0) < 1 || Math.abs(v - G1) < 1) continue; pose("Ganivelle - poteau", "clôture", poteau(en(v).p, 45, 1300), "châtaignier foncé"); }
  }
  // portillon (fermé) : deux poteaux forts, cadre en bois avec écharpe, lattes et poignée
  const A = en(G0).p, B = en(G1).p, l = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / l, (B[1] - A[1]) / l];
  for (const p of [A, B]) pose("Portillon de la ganivelle - poteau", "poteau", poteau(p, 65, 1380), "châtaignier foncé");
  const le = (v, c = 0) => [A[0] + u[0] * v - u[1] * c, A[1] + u[1] * v + u[0] * c];
  const cadre = [], lattes = [];
  for (const [z0, z1] of [[170, 245], [960, 1035]]) cadre.push(...barre(le(80, 24), le(l - 80, 24), 28, z0, z1));
  cadre.push(...barre(le(100, 24), le(l - 100, 24), 26, 245, 305, 900, 960));
  for (let v = 110; v <= l - 100; v += PAS) lattes.push(...barre(le(v - 18, -2), le(v + 18, -2), 22, 80, alea(1175, 1215)));
  pose("Portillon de la ganivelle - cadre", "portillon", cadre, "châtaignier foncé");
  pose("Portillon de la ganivelle - lattes", "portillon", lattes, "châtaignier");
  pose("Portillon de la ganivelle - poignée", "portillon", barre(le(l - 190, 48), le(l - 100, 48), 20, 975, 1020), "noir");
  return { longueur: L, trace, distance, portillon: [A, B] };
};
