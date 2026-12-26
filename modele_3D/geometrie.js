// Géométrie commune à la page (recopiée dans gabarit.html par generer.js) et au calcul d'éclairage (lumiere.js) :
// les deux doivent découper les volumes exactement de la même façon pour que chaque surface retrouve sa lumière.
// D : données de la page. Cotes en mm. Rien ici ne dépend du navigateur.
const GEO = (() => {
  // triangulation d'un contour simple, sens direct
  function decoupe(p) {
    const idx = p.map((_, i) => i), T = [], cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); let garde = 0;
    while (idx.length > 3 && garde++ < 1000) {
      let fait = false;
      for (let i = 0; i < idx.length; i++) {
        const n = idx.length, a = idx[(i + n - 1) % n], b = idx[i], c = idx[(i + 1) % n], v = cr(p[a], p[b], p[c]);
        if (Math.abs(v) < 1e-6) { idx.splice(i, 1); fait = true; break; }
        if (v < 0) continue;
        if (idx.some(j => j != a && j != b && j != c && cr(p[a], p[b], p[j]) >= -1e-6 && cr(p[b], p[c], p[j]) >= -1e-6 && cr(p[c], p[a], p[j]) >= -1e-6)) continue;
        T.push([a, b, c]); idx.splice(i, 1); fait = true; break;
      }
      if (!fait) break;
    }
    if (idx.length == 3) T.push(idx.slice());
    return T;
  }
  const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const entiers = s => Array.from({ length: s.length / 2 }, (_, i) => ALPHA.indexOf(s[2 * i]) * 64 + ALPHA.indexOf(s[2 * i + 1]));
  const code = l => l.map(n => { if (!(n >= 0 && n <= 4095)) throw new Error("entier hors limites : " + n); return ALPHA[n >> 6] + ALPHA[n & 63]; }).join("");
  const dans = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > y) != (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };

  // ---- volumes ----
  // o.t : sommets des triangles (mm) ; o.u : coordonnées de texture ; o.F : faces planes (contour extrudé seulement)
  // Une face : O origine, U et V axes unitaires, w et h dimensions, N normale, P contour dans (U, V), T triangles (indices dans o.t / 9)
  function face(O, U, V, N, P, T) {
    const X = P.map(p => p[0]), Y = P.map(p => p[1]);
    return { O, U, V, N, P, w: Math.max(...X), h: Math.max(...Y), T };
  }
  // face horizontale : axes calés sur le plus long côté du contour, pour épouser les volumes de biais
  function dessus(b, z, sens, T) {
    let L = 0, u = [1, 0];
    b.forEach((p, i) => { const q = b[(i + 1) % b.length], d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...d); if (l > L + .5) { L = l; u = d.map(x => x / l); } });
    const v = [-u[1], u[0]], a = b.map(p => p[0] * u[0] + p[1] * u[1]), c = b.map(p => p[0] * v[0] + p[1] * v[1]), a0 = Math.min(...a), c0 = Math.min(...c);
    return face([a0 * u[0] + c0 * v[0], a0 * u[1] + c0 * v[1], z], [u[0], u[1], 0], [v[0], v[1], 0], [0, 0, sens], b.map((_, i) => [a[i] - a0, c[i] - c0]), T);
  }
  function cote(p, q, z0, z1, T) {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], h = z1 - z0;
    return face([p[0], p[1], z0], [u[0], u[1], 0], [0, 0, 1], [u[1], -u[0], 0], [[0, 0], [l, 0], [l, h], [0, h]], T);
  }
  const uvBoite = (t, T) => {
    const u = [];
    for (let i = 0; i < t.length; i += 9) {
      const q = [0, 3, 6].map(j => t.slice(i + j, i + j + 3)), a = q[1].map((x, k) => x - q[0][k]), b = q[2].map((x, k) => x - q[0][k]);
      const N = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]].map(Math.abs), [h, v] = N[2] >= N[0] && N[2] >= N[1] ? [0, 1] : N[1] >= N[0] ? [0, 2] : [1, 2];
      for (const p of q) u.push(p[h] / T.w, -p[v] / T.h);
    }
    return u;
  };
  // bois des meubles : image à l'échelle, projetée selon la face dans l'axe du meuble (X.r) ; fil vertical, ou dans la longueur (X.s).
  // Chaque face plane prend l'image à un autre endroit, comme des panneaux débités l'un après l'autre ; d la cale sur une cote (chants)
  function bois(f, X, d, libre) {
    const [a, b] = X.r, R = f.map(p => [p[0] * a + p[1] * b, p[1] * a - p[0] * b, p[2]]), u = R[1].map((v, k) => v - R[0][k]), w = R[2].map((v, k) => v - R[0][k]);
    const N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]].map(Math.abs), k = N[2] >= N[0] && N[2] >= N[1] ? 2 : N[1] >= N[0] ? 1 : 0;
    const [h, v] = k == 2 ? [0, 1] : k == 1 ? [0, 2] : [1, 2], c = libre || d !== undefined ? 0 : Math.round(R[0][k]) * .0613 % 1;
    return R.flatMap(p => { const [x, y] = X.s ? [p[v], p[h]] : [p[h], p[v]]; return [(x - (d || 0)) / X.w + c, -y / X.h + c * .37]; });
  }
  function reconstruire(D) {
    for (const o of D.o) {
      o.k = o.c; o.c = D.m[o.c];
      const X = o.x === undefined ? null : D.x[o.x];
      if (o.m) {                                                   // maillage : sommets partagés
        const v = entiers(o.m.v), s = o.m.s || 10; o.t = []; let haut = 0;
        for (let k = 3; k < v.length; k++) v[k] = v[k] + v[k - 3] & 4095;                              // notés par différences
        for (const e of entiers(o.m.i)) { const k = haut - e; if (!e) haut++; o.t.push(o.m.g[0] + s * v[3 * k], o.m.g[1] + s * v[3 * k + 1], s * v[3 * k + 2]); }
        if (o.b) o.b = o.p; o.l = !!o.m.s; if (X) o.u = X.r ? Array.from({ length: o.t.length / 9 }, (_, i) => bois([0, 3, 6].map(j => o.t.slice(9 * i + j, 9 * i + j + 3)), X, o.d, 1)).flat() : uvBoite(o.t, X);
        continue;
      }
      const tri = []; o.F = [];
      if (o.q) {                                                   // bande verticale à une seule face
        const [x0, y0, x1, y1] = o.q, [z0, z1] = o.z, p = [x0, y0], q = [x1, y1];
        tri.push([[...p, z0], [...q, z0], [...q, z1]], [[...p, z0], [...q, z1], [...p, z1]]); o.F.push(cote(p, q, z0, z1, [0, 1]));
      } else {
        const b = []; for (let i = 0; i < o.p.length; i += 2) b.push([o.p[i], o.p[i + 1]]);
        const t = decoupe(b), z1 = o.z[o.z.length - 1], z0 = o.z[0], plat = o.z.length < 2, n = t.length, suite = (d, l) => Array.from({ length: l }, (_, i) => d + i);
        if (!o.bas) for (const [a, c, d] of t) tri.push([[...b[a], z1], [...b[c], z1], [...b[d], z1]]);
        if (!plat || o.bas) for (const [a, c, d] of t) tri.push([[...b[a], z0], [...b[d], z0], [...b[c], z0]]);
        if (!o.bas) o.F.push(dessus(b, z1, 1, suite(0, n)));
        if (!plat || o.bas) o.F.push(dessus(b, z0, -1, suite(o.bas ? 0 : n, n)));
        if (!plat) b.forEach((p, i) => {
          const s = b[(i + 1) % b.length];
          o.F.push(cote(p, s, z0, z1, [tri.length, tri.length + 1]));
          tri.push([[...p, z0], [...s, z0], [...s, z1]], [[...p, z0], [...s, z1], [...p, z1]]);
        });
      }
      o.t = tri.flat(2).map(Math.round); if (o.b) o.b = o.p;
      if (X) o.u = tri.flatMap(f => {
        if (X.r) return bois(f, X, o.d);
        const e = k => Math.max(f[0][k], f[1][k], f[2][k]) - Math.min(f[0][k], f[1][k], f[2][k]), en_y = X.mur && e(1) > e(0);
        return f.flatMap(p => X.mur ? [(en_y ? p[1] - (o.d ?? X.y) : p[0] - (o.d ?? X.x)) / X.w, -(p[2] - X.z) / X.h] : [(p[0] - X.o[0]) / X.w, (p[1] - X.o[1]) / X.h]);
      });
    }
  }
  // position d'un point dans les axes d'une face (mm)
  const reperer = (f, x, y, z) => { const a = x - f.O[0], b = y - f.O[1], c = z - f.O[2]; return [a * f.U[0] + b * f.U[1] + c * f.U[2], a * f.V[0] + b * f.V[1] + c * f.V[2]]; };

  // ---- sommets des maillages : même point et même orientation = un seul récepteur de lumière ----
  // renvoie n : normale adoucie de chaque coin, r : rang du récepteur de chaque coin, P et N : récepteurs
  function sommets(o, rude) {                     // rude : objets très fins, un récepteur par cube de 12 cm
    const t = o.t, S = new Map(), F = [], cle = i => t[i] + "," + t[i + 1] + "," + t[i + 2];
    for (let i = 0; i < t.length; i += 9) {
      const u0 = t[i + 3] - t[i], u1 = t[i + 4] - t[i + 1], u2 = t[i + 5] - t[i + 2], w0 = t[i + 6] - t[i], w1 = t[i + 7] - t[i + 1], w2 = t[i + 8] - t[i + 2];
      const n = [u1 * w2 - u2 * w1, u2 * w0 - u0 * w2, u0 * w1 - u1 * w0], l = Math.hypot(n[0], n[1], n[2]) || 1, f = { n, u: [n[0] / l, n[1] / l, n[2] / l] }; F.push(f);
      for (let s = 0; s < 9; s += 3) { const k = cle(i + s), L = S.get(k); L ? L.push(f) : S.set(k, [f]); }
    }
    const n = [], r = [], P = [], N = [], M = new Map();
    for (let i = 0; i < t.length; i += 3) {
      const f = F[i / 9 | 0], k = cle(i); let a = 0, b = 0, c = 0;
      for (const g of S.get(k)) if (g.u[0] * f.u[0] + g.u[1] * f.u[1] + g.u[2] * f.u[2] > .45) { a += g.n[0]; b += g.n[1]; c += g.n[2]; }
      const l = Math.hypot(a, b, c) || 1; a /= l; b /= l; c /= l; n.push(a, b, c);
      const q = rude ? [t[i], t[i + 1], t[i + 2]].map(v => Math.round(v / 120)).join() + "|" + Math.round(a) + "," + Math.round(b) + "," + Math.round(c) : k + "|" + Math.round(a * 5) + "," + Math.round(b * 5) + "," + Math.round(c * 5); let j = M.get(q);
      if (j === undefined) { j = P.length / 3; M.set(q, j); P.push(t[i], t[i + 1], t[i + 2]); N.push(a, b, c); }
      r.push(j);
    }
    return { n, r, P, N };
  }

  // ---- feuillage : petits rameaux plantés sur les volumes de verdure (haies, arbustes, couvre-sols) ----
  // D.v[matière] = [rameaux au m², taille en mm, modèle de feuille, débord]. Tirage reproductible.
  // renvoie des rameaux { c: centre, n: normale du volume, a: demi-largeur, b: demi-hauteur (vecteurs), k: matière, f: modèle, g: teinte }
  function feuillages(D) {
    let graine = 20261215; const alea = () => (graine = graine * 16807 % 2147483647) / 2147483647, R = [];
    for (const o of D.o) {
      const v = D.v && D.v[o.k]; if (!v || !o.m) continue;
      const [dens, taille, modele, debord] = v, t = o.t; let reste = alea();
      const s = sommets(o);
      for (let i = 0; i < t.length; i += 9) {
        const u = [t[i + 3] - t[i], t[i + 4] - t[i + 1], t[i + 5] - t[i + 2]], w = [t[i + 6] - t[i], t[i + 7] - t[i + 1], t[i + 8] - t[i + 2]];
        const aire = Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2e6;
        for (reste += aire * dens; reste >= 1; reste--) {
          let x = alea(), y = alea(); if (x + y > 1) { x = 1 - x; y = 1 - y; }
          const n = [0, 1, 2].map(k => s.n[i + k] * (1 - x - y) + s.n[i + 3 + k] * x + s.n[i + 6 + k] * y), l = Math.hypot(...n) || 1; for (let k = 0; k < 3; k++) n[k] /= l;
          if (n[2] < -.35) { alea(); alea(); alea(); alea(); continue; }
          const p = [0, 1, 2].map(k => t[i + k] + u[k] * x + w[k] * y), e = taille * (.72 + .56 * alea());
          // le rameau pousse vers l'extérieur et vers le haut, tourné au hasard autour de sa tige
          const h = [n[0] + (alea() - .5) * 1.1, n[1] + (alea() - .5) * 1.1, n[2] + .45 + (alea() - .5) * .5], lh = Math.hypot(...h); for (let k = 0; k < 3; k++) h[k] /= lh;
          const az = alea() * 2 * Math.PI, g = [Math.cos(az), Math.sin(az), .3 * Math.sin(az * 3)];
          const a = [h[1] * g[2] - h[2] * g[1], h[2] * g[0] - h[0] * g[2], h[0] * g[1] - h[1] * g[0]], la = Math.hypot(...a) || 1;
          R.push({ c: p.map((q, k) => Math.round(q + h[k] * e * debord)), n, a: a.map(q => q / la * e * .5), b: h.map(q => q * e * .5), k: o.k, f: modele, g: alea() });
        }
      }
    }
    return R;
  }
  return { decoupe, entiers, code, dans, bois, reconstruire, reperer, sommets, feuillages };
})();
if (typeof module != "undefined") module.exports = GEO;
