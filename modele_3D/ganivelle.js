// Clôture en ganivelle (lattes de châtaignier reliées par fil) le long de l'eau, à la demande du propriétaire, de la
// haie de droite (sud) à celle de gauche (nord), avec un portillon à droite de la cabane aux canards.
// Lattes refendues irrégulières, fils torsadés, poteaux écorcés et portillon ferré (textures dessinées par
// textures/Chataignier.cs).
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
  // volume fermé tendu entre des sections successives ayant le même nombre de points
  const tube = R => { const N = R[0].length, t = [];
    for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < N; i++) { const j = (i + 1) % N; t.push([R[k][i], R[k][j], R[k + 1][j]], [R[k][i], R[k + 1][j], R[k + 1][i]]); }
    const Z = R[R.length - 1];
    for (let i = 1; i < N - 1; i++) t.push([R[0][0], R[0][i + 1], R[0][i]], [Z[0], Z[i], Z[i + 1]]);
    return droit(t); };
  // repère local d'un point du tracé : a le long de la clôture, c vers le jardin
  const repere = (p, u) => (a, c, z) => [p[0] + u[0] * a - u[1] * c, p[1] + u[1] * a + u[0] * c, z];

  // ---- latte de châtaignier refendu : section irrégulière (un dos bombé, des faces éclatées), faux aplomb, pointe en biseau
  const latte = (Q, o = {}) => {
    const l = alea(31, 45) / 2, e = alea(19, 27) / 2, h = o.h ?? alea(1165, 1235), z0 = o.z0 ?? alea(18, 45), tour = alea(-0.2, 0.2);
    const profil = [[-l, -e * alea(0.5, 1)], [l, -e * alea(0.5, 1)], [l * alea(0.82, 1), e * alea(0.15, 0.55)], [l * alea(-0.3, 0.3), e * alea(0.95, 1.25)], [-l * alea(0.82, 1), e * alea(0.15, 0.55)]];
    const penche = alea(-11, 11), ventre = alea(-5, 5), dos = alea(-4, 4);
    const section = (z, k, da, dc) => profil.map(([a, c]) => Q((a * Math.cos(tour) - c * Math.sin(tour)) * k + da, (a * Math.sin(tour) + c * Math.cos(tour)) * k + dc, z));
    const biais = alea(-0.55, 0.55), pointe = alea(55, 85);
    const haut = section(h - pointe, 0.96, penche, dos);
    const bout = profil.map(([a, c]) => Q(a * 0.14 + l * biais + penche, c * 0.3 + dos, h - alea(0, 5)));
    return tube([section(z0, 1, 0, 0), section(z0 + (h - z0) * 0.34, alea(0.94, 1.06), penche * 0.3 + ventre, dos * 0.3), section(z0 + (h - z0) * 0.68, alea(0.9, 1.04), penche * 0.65 - ventre * 0.4, dos * 0.7), haut, bout]);
  };
  // essences mêlées : cœur refendu, bois grisé par le temps, quelques dos laissés en écorce
  const TEINTES = ["châtaignier", "châtaignier grisé", "châtaignier écorce"];
  const teinte = () => { const t = alea(0, 1); return t < 0.58 ? 0 : t < 0.86 ? 1 : 2; };

  // ---- poteau rond écorcé de façon irrégulière, tête chanfreinée laissant voir le bois de bout
  const poteau = (p, r, h) => {
    const N = 11, bosse = [...Array(N)].map(() => alea(0.9, 1.1)), px = alea(-7, 7), py = alea(-7, 7), tour = alea(0, 6.3);
    const anneau = (z, k, bruit = 1) => bosse.map((b, i) => { const t = tour + 2 * Math.PI * i / N, q = r * k * (1 + (b - 1) * bruit) * alea(0.975, 1.025); return [p[0] + q * Math.cos(t) + px * z / h, p[1] + q * Math.sin(t) + py * z / h, z]; });
    const col = anneau(h - 26, 0.97);
    return { fut: tube([anneau(0, 1.1), anneau(60, 1.02), anneau(h * 0.38, 0.98), anneau(h * 0.7, 1), col]),
      tete: tube([col.map(q => [q[0], q[1], h - 24]), anneau(h - 6, 0.74, 0.5), anneau(h + 10, 0.2, 0.2)]) };
  };

  let n = 0;
  const pose = (nom, type, tri, mat) => { if (tri.length) maille("GAN" + String(++n).padStart(3, "0"), nom, type, tri, mat, "Jardin", true); };

  // ---- fils de fer galvanisé : deux brins qui enserrent chaque latte puis se croisent (torsade) entre deux lattes
  const NIVEAUX = [240, 610, 985];
  const brin = pts => tube(pts.map(([Q, a, c, z]) => [Q(a, c - 2, z - 2), Q(a, c + 2, z - 2), Q(a, c + 2, z + 2), Q(a, c - 2, z + 2)]));
  const surTrace = v => { const { p, u } = en(v); return repere(p, u); };
  const fils = (v0, v1, places) => {
    const t = [];
    for (const z of NIVEAUX) for (const sens of [1, -1]) {
      const pts = [[surTrace(v0 + 40), 0, sens * 6, z]];
      places.forEach((v, i) => {
        const Q = surTrace(v);
        pts.push([Q, -19, sens * 16, z + sens * 2], [Q, 19, sens * 16, z + sens * 2]);
        if (i < places.length - 1) pts.push([surTrace((v + places[i + 1]) / 2), 0, 0, z + sens * 6]);
      });
      pts.push([surTrace(v1 - 40), 0, sens * 6, z]);
      t.push(...brin(pts));
    }
    return t;
  };
  // ligature des fils autour d'un poteau
  const ligatures = (p, r) => { const t = [], N = 14;
    for (const z of NIVEAUX) { const R = [...Array(N)].map((_, i) => { const a = 2 * Math.PI * i / N, c = Math.cos(a), s = Math.sin(a);
      return [[r - 2, -5], [r + 5, -5], [r + 5, 5], [r - 2, 5]].map(([q, dz]) => [p[0] + q * c, p[1] + q * s, z + dz]); });
      for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const j = (i + 1) % N, m = (k + 1) % 4; t.push([R[i][k], R[j][k], R[j][m]], [R[i][k], R[j][m], R[i][m]]); } }
    return droit(t); };

  // ---- herbes folles au pied de la clôture ----
  const touffes = (v0, v1) => { const t = [];
    for (let v = v0 + alea(60, 220); v < v1 - 40; v += alea(190, 430)) {
      const Q = surTrace(v), c = alea(-45, 55), nb = Math.round(alea(5, 9));
      for (let k = 0; k < nb; k++) { const a = alea(-45, 45), d = c + alea(-30, 30), da = alea(-45, 45), dc = alea(-45, 45), h = alea(60, 175);
        const base = [Q(a - 5, d, 0), Q(a + 5, d, 0), Q(a, d + 5, 0)], s = Q(a + da, d + dc, h);
        t.push(...droit([[base[0], base[2], base[1]], [base[0], base[1], s], [base[1], base[2], s], [base[2], base[0], s]])); }
    }
    return t; };

  const PAS = 80;
  // deux tronçons de part et d'autre du portillon, découpés en travées d'environ 1,80 m entre poteaux
  for (const [a, b] of [[0, G0], [G1, L]]) {
    const nb = Math.ceil((b - a) / 1800), t = (b - a) / nb;
    for (let k = 0; k < nb; k++) {
      const v0 = a + k * t, v1 = v0 + t, lots = [[], [], []];
      const nl = Math.floor((t - 105) / PAS), marge = (t - (nl - 1) * PAS) / 2, places = [];
      for (let i = 0; i < nl; i++) { const v = v0 + marge + i * PAS + (i && i < nl - 1 ? alea(-7, 7) : 0); places.push(v); lots[teinte()].push(...latte(surTrace(v))); }
      lots.forEach((l, i) => pose("Ganivelle - lattes", "clôture", l, TEINTES[i]));
      pose("Ganivelle - fils torsadés", "herbacée", fils(v0, v1, places), "acier galvanisé");
      pose("Ganivelle - herbes au pied", "herbacée", touffes(v0, v1), k % 2 ? "herbe folle" : "herbe folle claire");
    }
    for (let k = 0; k <= nb; k++) { const v = a + k * t; if (Math.abs(v - G0) < 1 || Math.abs(v - G1) < 1) continue;
      const p = en(v).p, P = poteau(p, 50, alea(1290, 1330));
      pose("Ganivelle - poteau", "clôture", P.fut, "châtaignier écorce");
      pose("Ganivelle - tête de poteau", "clôture", P.tete, "châtaignier coupe");
      pose("Ganivelle - ligatures", "herbacée", ligatures(p, 52), "acier galvanisé");
    }
  }

  // ---- portillon (fermé) : deux forts poteaux, vantail assemblé (montants, traverses, écharpe), lattes au sommet cintré,
  // clous, pentures en fer noir côté sud, loquet à anneau côté nord ; ferrures côté jardin
  const A = en(G0).p, B = en(G1).p, l = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], G = repere(A, u);
  for (const p of [A, B]) {
    const P = poteau(p, 70, 1405);
    pose("Ganivelle, portillon - poteau", "poteau", P.fut, "châtaignier écorce");
    pose("Ganivelle, portillon - tête de poteau", "poteau", P.tete, "châtaignier coupe");
    pose("Ganivelle, portillon - ligatures", "herbacée", ligatures(p, 72), "acier galvanisé");
  }
  const FACES = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]];
  const hexa = p => droit(FACES.map(f => f.map(i => p[i])));
  // pièce prismatique du vantail : contour dans le plan (a, z), épaisseur de c0 à c1
  const piece = (q, c0, c1) => hexa([...q.map(([a, z]) => G(a, c0, z)), ...q.map(([a, z]) => G(a, c1, z))]);
  const boite = (a0, a1, c0, c1, z0, z1) => piece([[a0, z0], [a1, z0], [a1, z1], [a0, z1]], c0, c1);
  const D = 84, F = l - 84;                                             // bords du vantail, entre les deux poteaux
  const bas = [175, 265], dessus = [915, 1005];
  pose("Ganivelle, portillon - montants", "portillon", [...boite(D, D + 58, -46, -12, 70, 1090), ...boite(F - 58, F, -46, -12, 70, 1090)], "châtaignier");
  pose("Ganivelle, portillon - traverses", "portillon", [...boite(D + 58, F - 58, -44, -14, ...bas), ...boite(D + 58, F - 58, -44, -14, ...dessus)], "châtaignier de travers");
  // écharpe montant du gond bas vers l'angle haut opposé
  pose("Ganivelle, portillon - écharpe", "portillon", piece([[D + 58, bas[1]], [D + 150, bas[1]], [F - 58, dessus[0]], [F - 150, dessus[0]]], -40, -16), "châtaignier de travers");
  const lots = [[], [], []], clous = [], nl = Math.floor((F - D - 20) / PAS) + 1, pas = (F - D - 36) / (nl - 1);
  for (let i = 0; i < nl; i++) {
    const a = D + 18 + i * pas, sommet = 1110 + 150 * Math.sin(Math.PI * i / (nl - 1)), Q = (da, c, z) => G(a + da, c, z);
    lots[i % 5 === 2 ? 1 : 0].push(...latte(Q, { h: sommet, z0: 62 }));
    for (const z of [(bas[0] + bas[1]) / 2, (dessus[0] + dessus[1]) / 2]) clous.push(...boite(a - 5, a + 5, 8, 17, z - 5 + alea(-5, 5), z + 5 + alea(-5, 5)));
  }
  lots.forEach((t, i) => pose("Ganivelle, portillon - lattes", "portillon", t, TEINTES[i]));
  pose("Ganivelle, portillon - clous forgés", "portillon", clous, "fer forgé");
  // pentures effilées sur les traverses, gonds scellés dans le poteau
  const fer = [];
  for (const z of [(bas[0] + bas[1]) / 2, (dessus[0] + dessus[1]) / 2]) {
    fer.push(...piece([[D - 6, z - 22], [D + 330, z - 9], [D + 330, z + 9], [D - 6, z + 22]], 16, 22), ...piece([[D + 330, z - 18], [D + 366, z], [D + 366, z + 0.5], [D + 330, z + 18]], 16, 22),
      ...boite(D - 22, D - 4, 8, 28, z - 34, z + 34), ...boite(55, D - 20, 10, 24, z - 12, z + 12));
  }
  pose("Ganivelle, portillon - pentures", "portillon", fer, "fer forgé");
  // loquet : platine, anneau de tirage, barre et mentonnet sur le poteau
  const zl = 955, ac = F - 150, loquet = [...boite(ac - 30, ac + 30, 16, 21, zl - 45, zl + 45), ...boite(ac - 15, l - 52, 21, 29, zl + 6, zl + 24), ...boite(l - 78, l - 54, 29, 40, zl - 8, zl + 34), ...boite(ac - 5, ac + 5, 21, 38, zl - 14, zl - 4)];
  { const N = 18, R = [...Array(N)].map((_, i) => { const t = 2 * Math.PI * i / N, c = Math.cos(t), s = Math.sin(t);
      return [[34, 33], [42, 33], [42, 41], [34, 41]].map(([r, y]) => G(ac + r * c, y, zl - 50 + r * s)); }), t = [];
    for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const j = (i + 1) % N, m = (k + 1) % 4; t.push([R[i][k], R[j][k], R[j][m]], [R[i][k], R[j][m], R[i][m]]); }
    loquet.push(...droit(t)); }
  pose("Ganivelle, portillon - loquet à anneau", "portillon", loquet, "fer forgé");
  // pas japonais de part et d'autre du seuil, en pierre
  const pierres = [];
  for (const [a, c, ra, rc] of [[l / 2 + 10, 0, 280, 165], [l / 2 - 55, 470, 215, 170], [l / 2 + 40, -450, 205, 155]]) {
    const N = 15, k = [...Array(N)].map(() => alea(0.87, 1.1));
    const bord = (e, z) => k.map((q, i) => { const t = 2 * Math.PI * i / N; return G(a + ra * q * e * Math.cos(t), c + rc * q * e * Math.sin(t), z); });
    pierres.push(...tube([bord(1, 0), bord(1, 20), bord(0.9, 32)]));
  }
  pose("Ganivelle, portillon - pas japonais", "herbacée", pierres, "pierre de seuil");
  return { longueur: L, trace, distance, portillon: [A, B] };
};
