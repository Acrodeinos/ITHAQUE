// Calcul de la lumière du modèle, de jour et de nuit, par lancer de rayons : soleil, ciel, lampes et rebonds entre les
// surfaces. Usage : node generer.js, puis node lumiere.js (ajouter "rapide" pour un essai), puis node generer.js.
// "node lumiere.js exposition" : refait seulement l'exposition et les couleurs à partir du dernier calcul.
// À relancer quand un volume, une matière ou un luminaire change. Résultat dans textures/ : lumiere_jour.webp,
// lumiere_nuit.webp (une image où chaque surface a sa place) et lumiere.json (le plan de ces images).
//
// Hypothèses : soleil de matinée venant du jardin (les plans ne portent pas de flèche du nord), ciel clair ; la nuit,
// lampes allumées et clair de lune. Les luminaires ne se montrent que la nuit : de jour, les rayons les traversent. Les pièces sans fenêtre (entrée, salle d'eau) ont leurs lampes allumées même de jour.
const fs = require("fs"), path = require("path"), os = require("os"), zlib = require("zlib"), { Worker, isMainThread, workerData, parentPort } = require("worker_threads");
const GEO = require("./geometrie.js");
const CX = 14.45, CY = 7.75;
const unite = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
const direction = (az, el) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return [Math.sin(a) * Math.cos(e), Math.cos(a) * Math.cos(e), Math.sin(e)]; };
// soleil : azimut 0 = haut du plan, 90 = côté jardin. Couleurs en lumière (linéaires)
const SOLEIL = { d: direction(106, 34), c: [3.1, 2.72, 2.2], r: 0.011 }, LUNE = { d: direction(62, 52), c: [.013, .018, .029], r: 0.02 };
const MODES = 3;                                           // 0 jour, 1 nuit, 2 lampes des pièces sans fenêtre seules

// ---------------------------------------------------------------------------------------------------------------
// Lancer de rayons : arbre de boîtes à deux enfants, triangles recopiés dans l'ordre des feuilles
// noeuds : 12 réels (boîte gauche, boîte droite) + 2 entiers (enfant >= 0, sinon feuille ~(début * 8 + nombre - 1))
let NB, NI, TV, TI, RACINE = 0;
const pile = new Int32Array(128), pileT = new Float64Array(128);
let hT = 0, hI = 0, hU = 0, hV = 0, hS = 0;                // distance, triangle, coordonnées, côté (> 0 : face vue de devant)
function tirer(ox, oy, oz, dx, dy, dz, tmax) {
  const ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12); let sp = 0, n = RACINE, best = tmax, bi = -1, bu = 0, bv = 0, bs = 0;
  for (;;) {
    if (n >= 0) {
      const b = n * 12;
      let a = (NB[b] - ox) * ix, c = (NB[b + 3] - ox) * ix, t0 = a < c ? a : c, t1 = a < c ? c : a;
      a = (NB[b + 1] - oy) * iy; c = (NB[b + 4] - oy) * iy; if (a < c) { if (a > t0) t0 = a; if (c < t1) t1 = c; } else { if (c > t0) t0 = c; if (a < t1) t1 = a; }
      a = (NB[b + 2] - oz) * iz; c = (NB[b + 5] - oz) * iz; if (a < c) { if (a > t0) t0 = a; if (c < t1) t1 = c; } else { if (c > t0) t0 = c; if (a < t1) t1 = a; }
      let u0, u1;
      a = (NB[b + 6] - ox) * ix; c = (NB[b + 9] - ox) * ix; if (a < c) { u0 = a; u1 = c; } else { u0 = c; u1 = a; }
      a = (NB[b + 7] - oy) * iy; c = (NB[b + 10] - oy) * iy; if (a < c) { if (a > u0) u0 = a; if (c < u1) u1 = c; } else { if (c > u0) u0 = c; if (a < u1) u1 = a; }
      a = (NB[b + 8] - oz) * iz; c = (NB[b + 11] - oz) * iz; if (a < c) { if (a > u0) u0 = a; if (c < u1) u1 = c; } else { if (c > u0) u0 = c; if (a < u1) u1 = a; }
      const g = t1 >= t0 && t1 > 0 && t0 < best, d = u1 >= u0 && u1 > 0 && u0 < best;
      if (g && d) { if (t0 <= u0) { pile[sp] = NI[2 * n + 1]; pileT[sp++] = u0; n = NI[2 * n]; } else { pile[sp] = NI[2 * n]; pileT[sp++] = t0; n = NI[2 * n + 1]; } continue; }
      if (g) { n = NI[2 * n]; continue; } if (d) { n = NI[2 * n + 1]; continue; }
    } else {
      const f = ~n, deb = f >> 3, fin = deb + (f & 7) + 1;
      for (let i = deb; i < fin; i++) {
        const k = i * 9, a0 = TV[k + 3], a1 = TV[k + 4], a2 = TV[k + 5], b0 = TV[k + 6], b1 = TV[k + 7], b2 = TV[k + 8];
        const p0 = dy * b2 - dz * b1, p1 = dz * b0 - dx * b2, p2 = dx * b1 - dy * b0, det = a0 * p0 + a1 * p1 + a2 * p2;
        if (det < 1e-14 && det > -1e-14) continue;
        const inv = 1 / det, s0 = ox - TV[k], s1 = oy - TV[k + 1], s2 = oz - TV[k + 2], u = (s0 * p0 + s1 * p1 + s2 * p2) * inv; if (u < 0 || u > 1) continue;
        const q0 = s1 * a2 - s2 * a1, q1 = s2 * a0 - s0 * a2, q2 = s0 * a1 - s1 * a0, v = (dx * q0 + dy * q1 + dz * q2) * inv; if (v < 0 || u + v > 1) continue;
        const t = (b0 * q0 + b1 * q1 + b2 * q2) * inv; if (t > 1e-6 && t < best) { best = t; bi = i; bu = u; bv = v; bs = det; }
      }
    }
    do { if (!sp) { hT = best; hI = bi; hU = bu; hV = bv; hS = bs; return bi >= 0; } n = pile[--sp]; } while (pileT[sp] >= best);
  }
}
function construire(tri, n) {                              // tri : 9 réels par triangle (trois sommets)
  const bb = new Float32Array(n * 6), ce = new Float32Array(n * 3), ordre = new Int32Array(n);
  for (let i = 0; i < n; i++) { ordre[i] = i; for (let k = 0; k < 3; k++) { const a = tri[i * 9 + k], b = tri[i * 9 + 3 + k], c = tri[i * 9 + 6 + k]; bb[i * 6 + k] = Math.min(a, b, c) - 1e-5; bb[i * 6 + 3 + k] = Math.max(a, b, c) + 1e-5; ce[i * 3 + k] = (bb[i * 6 + k] + bb[i * 6 + 3 + k]) / 2; } }
  const nb = [], ni = [], B = 16;
  const boite = (d, f) => { const r = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = d; i < f; i++) { const j = ordre[i] * 6; for (let k = 0; k < 3; k++) { if (bb[j + k] < r[k]) r[k] = bb[j + k]; if (bb[j + 3 + k] > r[3 + k]) r[3 + k] = bb[j + 3 + k]; } } return r; };
  const aire = r => { const x = r[3] - r[0], y = r[4] - r[1], z = r[5] - r[2]; return x * y + y * z + z * x; };
  const couper = (d, f) => {
    const m = f - d; if (m <= 4) return ~(d * 8 + m - 1);
    const c0 = [1e9, 1e9, 1e9], c1 = [-1e9, -1e9, -1e9]; for (let i = d; i < f; i++) for (let k = 0; k < 3; k++) { const v = ce[ordre[i] * 3 + k]; if (v < c0[k]) c0[k] = v; if (v > c1[k]) c1[k] = v; }
    let best = 1e30, bk = -1, bs = 0;
    for (let k = 0; k < 3; k++) {
      const l = c1[k] - c0[k]; if (l < 1e-6) continue;
      const cpt = new Int32Array(B), cb = Array.from({ length: B }, () => [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]);
      for (let i = d; i < f; i++) { const t = ordre[i], s = Math.min(B - 1, (ce[t * 3 + k] - c0[k]) / l * B | 0), r = cb[s]; cpt[s]++; for (let q = 0; q < 3; q++) { if (bb[t * 6 + q] < r[q]) r[q] = bb[t * 6 + q]; if (bb[t * 6 + 3 + q] > r[3 + q]) r[3 + q] = bb[t * 6 + 3 + q]; } }
      const unir = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[3], b[3]), Math.max(a[4], b[4]), Math.max(a[5], b[5])];
      const G = [], D = []; let r = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], c = 0; for (let s = 0; s < B; s++) { r = unir(r, cb[s]); c += cpt[s]; G.push([c, c ? aire(r) : 0]); }
      r = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; c = 0; for (let s = B - 1; s >= 0; s--) { r = unir(r, cb[s]); c += cpt[s]; D[s] = [c, c ? aire(r) : 0]; }
      for (let s = 0; s < B - 1; s++) { if (!G[s][0] || !D[s + 1][0]) continue; const cout = G[s][0] * G[s][1] + D[s + 1][0] * D[s + 1][1]; if (cout < best) { best = cout; bk = k; bs = c0[k] + l * (s + 1) / B; } }
    }
    let m0 = d;
    if (bk >= 0) for (let i = d; i < f; i++) { const t = ordre[i], s = Math.min(B - 1, (ce[t * 3 + bk] - c0[bk]) / (c1[bk] - c0[bk]) * B | 0); if (c0[bk] + (c1[bk] - c0[bk]) * (s + 1) / B <= bs + 1e-7) { ordre[i] = ordre[m0]; ordre[m0++] = t; } }
    if (m0 == d || m0 == f) m0 = d + f >> 1;
    const id = ni.length / 2; ni.push(0, 0); const bg = boite(d, m0), bd = boite(m0, f); nb[id] = [...bg, ...bd];
    const g = couper(d, m0), e = couper(m0, f); ni[2 * id] = g; ni[2 * id + 1] = e; return id;
  };
  const racine = couper(0, n);
  return { nb: Float32Array.from(nb.flat()), ni: Int32Array.from(ni), ordre, racine };
}

// ---------------------------------------------------------------------------------------------------------------
const lin = v => v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4);
// ciel vu dans une direction : [jour, nuit]
const ciel = new Float64Array(9);
function voirCiel(x, y, z) {
  if (z > 0) {
    const h = Math.pow(1 - z, 3), s = Math.max(0, x * SOLEIL.d[0] + y * SOLEIL.d[1] + z * SOLEIL.d[2]), halo = .55 * Math.pow(s, 12);
    ciel[0] = .30 + .52 * h + halo; ciel[1] = .46 + .42 * h + halo * .9; ciel[2] = .82 + .18 * h + halo * .72;
    if (z < .1) { const a = 1 - z / .1; ciel[0] += (.10 - ciel[0]) * a * .7; ciel[1] += (.15 - ciel[1]) * a * .7; ciel[2] += (.07 - ciel[2]) * a * .7; }   // arbres au loin
    ciel[3] = .0085 + .010 * h; ciel[4] = .0125 + .011 * h; ciel[5] = .024 + .012 * h;
  } else { ciel[0] = .30; ciel[1] = .36; ciel[2] = .17; ciel[3] = .006; ciel[4] = .009; ciel[5] = .010; }
  ciel[6] = ciel[7] = ciel[8] = 0;
}

if (!isMainThread) {
  const W = workerData; ({ NB, NI, TV, TI } = W); RACINE = W.racine;
  const { P, N, zr, T, dU, dV, tg, tr, alb, spec, Ed, E, Es, etat, cpt, lampes, emet, env, ind, cadre, lu } = W, tmp = new Float64Array(9), garde = new Float64Array(9);
  // suite à faible discrépance en 4 dimensions, décalée pour chaque récepteur
  const A = [.8566748838545029, .733891856627126, .6287067210378087, .5385972572236101], fr = v => v - Math.floor(v);
  const hash = (i, s) => { let h = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b) + Math.imul(s, 0xc2b2ae35); h ^= h >>> 13; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  const dedans = (x, y) => { let r = false; for (let i = 0, j = env.length - 2; i < env.length; j = i, i += 2) if ((env[i + 1] > y) != (env[j + 1] > y) && x < (env[j] - env[i]) * (y - env[i + 1]) / (env[j + 1] - env[i + 1]) + env[i]) r = !r; return r; };
  const ECART = .0009;
  let px = 0, py = 0, pz = 0, nx = 0, ny = 0, nz = 0, tx = 0, ty = 0, tz = 0, bx = 0, by = 0, bz = 0;
  const placer = (r, j0, j1) => {                            // point du récepteur, réparti sur sa petite surface
    const a = 3 * r, u = 3 * T[r]; nx = N[a]; ny = N[a + 1]; nz = N[a + 2]; px = P[a]; py = P[a + 1]; pz = P[a + 2];
    if (u >= 0) { px += dU[u] * j0 + dV[u] * j1; py += dU[u + 1] * j0 + dV[u + 1] * j1; pz += dU[u + 2] * j0 + dV[u + 2] * j1;
      const b = u / 3 * 12, x = px - cadre[b], y = py - cadre[b + 1], z = pz - cadre[b + 2], l = x * cadre[b + 3] + y * cadre[b + 4] + z * cadre[b + 5], h = x * cadre[b + 6] + y * cadre[b + 7] + z * cadre[b + 8], m = cadre[b + 11], dl = Math.max(m, Math.min(cadre[b + 9] - m, l)) - l, dh = Math.max(m, Math.min(cadre[b + 10] - m, h)) - h;   // rester sur la face
      px += cadre[b + 3] * dl + cadre[b + 6] * dh; py += cadre[b + 4] * dl + cadre[b + 7] * dh; pz += cadre[b + 5] * dl + cadre[b + 8] * dh; }
    const e = u >= 0 ? ECART : ECART * 2.5; px += nx * e; py += ny * e; pz += nz * e;
  };
  const repere = () => { const s = nz >= 0 ? 1 : -1, a = -1 / (s + nz), b = nx * ny * a; tx = 1 + s * nx * nx * a; ty = s * b; tz = -s * nx; bx = b; by = s + ny * ny * a; bz = -ny; };
  // de jour : la voie est-elle libre, luminaires mis à part ?
  const libreJour = (x, y, z, l) => {
    let ox = px, oy = py, oz = pz;
    for (let k = 0; k < 80; k++) { if (!tirer(ox, oy, oz, x, y, z, l)) return true; if (!lu[TI[hI]]) return false; const a = hT + 2e-5; ox += x * a; oy += y * a; oz += z * a; l -= a; }
    return false;
  };
  // lumière renvoyée par le point touché vers l'arrière du rayon, ajoutée à tmp
  const renvoi = () => {
    const i = hI, o = TI[i], a = 3 * o, g = tg[4 * i];
    let r; if (g >= 0) { // surface plane : case la plus proche
      const c = g, nxc = ind[4 * c], nyc = ind[4 * c + 1], base = ind[4 * c + 2]; if (base < 0) return;
      const q = i * 6, u = tr[q] + (tr[q + 2] - tr[q]) * hU + (tr[q + 4] - tr[q]) * hV, v = tr[q + 1] + (tr[q + 3] - tr[q + 1]) * hU + (tr[q + 5] - tr[q + 1]) * hV;
      r = base + Math.min(nyc - 1, Math.max(0, Math.round(v * (nyc - 1)))) * nxc + Math.min(nxc - 1, Math.max(0, Math.round(u * (nxc - 1))));
      for (let m = 0; m < 9; m += 3) { const e = 3 * r; tmp[m] += alb[a] * E[m / 3][e]; tmp[m + 1] += alb[a + 1] * E[m / 3][e + 1]; tmp[m + 2] += alb[a + 2] * E[m / 3][e + 2]; }
    } else { // maillage : moyenne des trois sommets
      const r0 = 3 * tg[4 * i + 1], r1 = 3 * tg[4 * i + 2], r2 = 3 * tg[4 * i + 3], w = 1 - hU - hV;
      for (let m = 0; m < 3; m++) { const F = E[m]; for (let k = 0; k < 3; k++) tmp[3 * m + k] += alb[a + k] * (F[r0 + k] * w + F[r1 + k] * hU + F[r2 + k] * hV); }
    }
  };
  parentPort.on("message", ({ phase, S: S0, graine, debut, fin, pas }) => {
    for (;;) {
      const d = Atomics.add(cpt, 0, pas); if (d >= fin) break;
      for (let r = Math.max(d, debut); r < Math.min(d + pas, fin); r++) {
        if (etat[r]) continue;
        const S = phase == "direct" || S0 < 99 ? S0 : Math.ceil(S0 * (zr[r] == 0 ? .3 : zr[r] == 6 ? .45 : 1));   // les pièces, éclairées par leurs seules fenêtres, demandent plus de rayons
        const h0 = hash(r, 1), h1 = hash(r, 2), h2 = hash(r, 3), h3 = hash(r, 4);
        if (phase == "direct") {
          let n = 0; const s = [0, 0, 0, 0, 0, 0, 0, 0, 0];
          for (let i = 1; i <= S; i++) {                     // soleil et lune : disques, ombres douces
            placer(r, fr(h0 + i * A[0]) - .5, fr(h1 + i * A[1]) - .5); n++;
            for (const [m, L] of [[0, SOLEIL], [3, LUNE]]) {
              const a = 2 * Math.PI * fr(h2 + i * A[2]), q = L.r * Math.sqrt(fr(h3 + i * A[3])); let x = L.d[0] + q * Math.cos(a), y = L.d[1] + q * Math.sin(a), z = L.d[2]; const l = 1 / Math.sqrt(x * x + y * y + z * z); x *= l; y *= l; z *= l;
              const c = nx * x + ny * y + nz * z; if (c <= 0) continue;
              if (pz < 2.65) { const t = (2.65 - pz) / z; if (dedans(px + x * t, py + y * t)) continue; }   // étages au-dessus
              if (m ? !tirer(px, py, pz, x, y, z, 200) : libreJour(x, y, z, 200)) { s[m] += c * L.c[0]; s[m + 1] += c * L.c[1]; s[m + 2] += c * L.c[2]; }
            }
          }
          for (let k = 0; k < 6; k++) s[k] /= n;
          const C = [1, .83, .62];
          for (let k = 0; k < lampes.length; k += 11) {      // projecteurs : disque lumineux et faisceau
            const sm = lampes[k + 10]; placer(r, 0, 0); let x = lampes[k] - px, y = lampes[k + 1] - py, z = lampes[k + 2] - pz, d2 = x * x + y * y + z * z, l = Math.sqrt(d2);
            const ouv = lampes[k + 7] * Math.PI / 180, c0 = -(x * lampes[k + 3] + y * lampes[k + 4] + z * lampes[k + 5]) / l, cr = (nx * x + ny * y + nz * z) / l; if (c0 <= 0 || cr < -.15 || lampes[k + 6] * c0 / d2 < .0006) continue;
            const ray = lampes[k + 8], nb = d2 < 9 ? 12 : 6; let som = 0;
            const ex = Math.abs(lampes[k + 5]) < .9 ? [0, 0, 1] : [1, 0, 0], d = [lampes[k + 3], lampes[k + 4], lampes[k + 5]], e1 = unite([d[1] * ex[2] - d[2] * ex[1], d[2] * ex[0] - d[0] * ex[2], d[0] * ex[1] - d[1] * ex[0]]), e2 = [d[1] * e1[2] - d[2] * e1[1], d[2] * e1[0] - d[0] * e1[2], d[0] * e1[1] - d[1] * e1[0]];
            for (let i = 1; i <= nb; i++) {
              placer(r, fr(h2 + i * A[0] + k * .37) - .5, fr(h3 + i * A[1] + k * .61) - .5); const a = 2 * Math.PI * fr(h0 + i * A[2] + k * .17), q = ray * Math.sqrt(fr(h1 + i * A[3] + k * .73)), ca = Math.cos(a) * q, sa = Math.sin(a) * q;
              x = lampes[k] + e1[0] * ca + e2[0] * sa - px; y = lampes[k + 1] + e1[1] * ca + e2[1] * sa - py; z = lampes[k + 2] + e1[2] * ca + e2[2] * sa - pz; d2 = x * x + y * y + z * z; l = Math.sqrt(d2); x /= l; y /= l; z /= l;
              const c = nx * x + ny * y + nz * z, ce = -(x * d[0] + y * d[1] + z * d[2]); if (c <= 0 || ce <= 0) continue;
              let f; if (ouv > 1.5) f = ce; else { const a0 = Math.cos(ouv), a1 = Math.cos(ouv * .3), t = Math.min(1, Math.max(0, (ce - a0) / (a1 - a0))); f = t * t * (3 - 2 * t) * .93 + .07 * ce; }
              if (f * c * lampes[k + 6] / d2 < 1e-4) continue;
              if (!tirer(px, py, pz, x, y, z, l - .004)) som += f * c / Math.max(d2, .01);
            }
            som *= lampes[k + 6] / nb; for (let m = 0; m < 3; m++) { s[3 + m] += som * C[m]; if (sm) s[6 + m] += som * [1, .9, .77][m]; }
          }
          for (let k = 0; k < emet.length; k += 8) {         // surfaces lumineuses (miroir, hublot)
            let som = 0; for (let i = 1; i <= 2; i++) { placer(r, fr(h0 + i * A[0] + k * .31) - .5, fr(h1 + i * A[1] + k * .57) - .5); let x = emet[k] - px, y = emet[k + 1] - py, z = emet[k + 2] - pz; const d2 = x * x + y * y + z * z, l = Math.sqrt(d2); x /= l; y /= l; z /= l; const c = nx * x + ny * y + nz * z, ce = -(x * emet[k + 3] + y * emet[k + 4] + z * emet[k + 5]); if (c <= 0 || ce <= 0 || emet[k + 6] * c * ce / d2 < 1e-4) continue; if (!tirer(px, py, pz, x, y, z, l - .004)) som += c * ce / Math.max(d2, .0025); }
            som *= emet[k + 6] / 2; for (let m = 0; m < 3; m++) { s[3 + m] += som * C[m]; if (emet[k + 7]) s[6 + m] += som * [1, .9, .77][m]; }
          }
          for (let m = 0; m < 3; m++) for (let k = 0; k < 3; k++) Ed[m][3 * r + k] = s[3 * m + k];
        } else {                                             // lumière reçue de tout l'hémisphère
          tmp.fill(0); let n = 0, nj = 0;                     // rayons retenus : la nuit, le jour
          for (let i = 1; i <= S; i++) {
            const q = i + graine; placer(r, fr(h0 + q * A[0]) - .5, fr(h1 + q * A[1]) - .5); repere();
            const u = fr(h2 + q * A[2]), a = 2 * Math.PI * fr(h3 + q * A[3]), c = Math.sqrt(1 - u), s = Math.sqrt(u), ca = Math.cos(a) * s, sa = Math.sin(a) * s;
            let x = tx * ca + bx * sa + nx * c, y = ty * ca + by * sa + ny * c, z = tz * ca + bz * sa + nz * c, ox = px, oy = py, oz = pz, ok = 1, okj = 1, jour = 0;
            for (let b = 0, k9 = 0; ;) {
              const touche = tirer(ox, oy, oz, x, y, z, 400);
              if (touche && lu[TI[hI]] && k9++ < 80) {       // luminaire : il arrête la lumière de la nuit, celle du jour continue
                if (!jour) { if (hS > 0) { garde.set(tmp); renvoi(); for (const k of [0, 1, 2, 6, 7, 8]) tmp[k] = garde[k]; } else if (!b) ok = 0; jour = 1; }
                const a = hT + 2e-5; ox += x * a; oy += y * a; oz += z * a; continue;
              }
              if (jour) garde.set(tmp);
              if (!touche) { voirCiel(x, y, z); for (let k = 0; k < 9; k++) tmp[k] += ciel[k]; }
              else if (hS <= 0) { if (!b) { okj = 0; if (!jour) ok = 0; } }
              else if (spec[TI[hI]] && b < 3) {                   // glace : le rayon repart
                const k = hI * 9, a0 = TV[k + 3], a1 = TV[k + 4], a2 = TV[k + 5], b0 = TV[k + 6], b1 = TV[k + 7], b2 = TV[k + 8]; let mx = a1 * b2 - a2 * b1, my = a2 * b0 - a0 * b2, mz = a0 * b1 - a1 * b0; const l = 1 / Math.sqrt(mx * mx + my * my + mz * mz); mx *= l; my *= l; mz *= l;
                ox += x * hT + mx * ECART; oy += y * hT + my * ECART; oz += z * hT + mz * ECART; const d = 2 * (x * mx + y * my + z * mz); x -= d * mx; y -= d * my; z -= d * mz; b++; continue;
              } else renvoi();
              if (jour) for (let k = 3; k < 6; k++) tmp[k] = garde[k];
              break;
            }
            n += ok; nj += okj;
          }
          if (n < S * .06) { etat[r] = 1; continue; }        // caché dans un autre volume
          for (let m = 0; m < 3; m++) for (let k = 0; k < 3; k++) Es[m][3 * r + k] = tmp[3 * m + k] / (m == 1 ? n : Math.max(1, nj));
        }
      }
    }
    parentPort.postMessage(0);
  });
} else principal().catch(e => { console.error(e); process.exit(1); });

// ---------------------------------------------------------------------------------------------------------------
async function principal() {
  const RAPIDE = process.argv.includes("rapide"), t00 = Date.now(), chrono = t => console.log("  " + t + " (" + ((Date.now() - t00) / 1000).toFixed(0) + " s)");
  const D = JSON.parse(zlib.inflateRawSync(Buffer.from(fs.readFileSync(path.join(__dirname, "github/index.html"), "utf8").match(/gonfle\("([^"]+)"\)/)[1], "base64")).toString("utf8"));
  const brut = D.o.map(o => JSON.stringify([o.c, o.p, o.q, o.z, o.m && [o.m.g, o.m.v, o.m.i]])); GEO.reconstruire(D);
  const empreinte = s => require("crypto").createHash("md5").update(s).digest("base64").slice(0, 12);
  const { GENRES } = require("./matieres.js"), genre = k => GENRES[D.g[k][0]];
  const zone = (x, y) => { for (const z of D.zo) if (GEO.dans(z.p, x, y)) return z.z; return 0; };

  // ---- triangles ----
  const O = D.o.filter(o => !o.v), sousCiel = new Set(), soup = [], ti = [], ou = [];   // sans les vitrages : la lumière les traverse
  D.o.forEach((o, i) => o.i = i);
  // les communs et garages reçoivent le ciel par le haut (maquette ouverte) : leurs plafonds n'arrêtent pas les rayons ; de
  // même les plafonniers de la terrasse, fixés sous un débord que la maquette ne montre pas, ne font pas d'ombre
  for (const o of O) { const x = o.t.reduce((s, v, i) => i % 3 == 0 ? s + v : s, 0) / (o.t.length / 3), y = o.t.reduce((s, v, i) => i % 3 == 1 ? s + v : s, 0) / (o.t.length / 3), z = Math.min(...o.t.slice(0, 3).map((_, i) => o.t[3 * i + 2])); const N = o.q ? o.F[0].N : [0, 0, 0]; if (o.ht && !(o.q && o.z[1] > 2500) && zone(x + N[0] * 40, y + N[1] * 40) == 6 || o.lu && z > 1900 && !zone(x, y)) sousCiel.add(o); }
  // dressing (marque po) : l'aménagement est éclairé comme ouvert ; les portes et les tiroirs rentrés (1), que la page masque
  // alors, n'arrêtent pas les rayons
  for (const o of O) if (o.po == 1) sousCiel.add(o);
  for (const o of O) if (!sousCiel.has(o)) for (let i = 0; i < o.t.length; i += 9) { for (let k = 0; k < 9; k += 3) soup.push(o.t[i + k] / 1000 - CX, o.t[i + k + 1] / 1000 - CY, o.t[i + k + 2] / 1000); ti.push(o.i); ou.push(i / 9); }
  const nt = ti.length, arbre = construire(soup, nt), partage = (T, n) => new T(new SharedArrayBuffer(n * T.BYTES_PER_ELEMENT));
  NB = partage(Float32Array, arbre.nb.length); NB.set(arbre.nb); NI = partage(Int32Array, arbre.ni.length); NI.set(arbre.ni); TV = partage(Float64Array, nt * 9); TI = partage(Int32Array, nt); RACINE = arbre.racine;
  arbre.ordre.forEach((t, i) => { const k = t * 9; for (let c = 0; c < 3; c++) { TV[i * 9 + c] = soup[k + c]; TV[i * 9 + 3 + c] = soup[k + 3 + c] - soup[k + c]; TV[i * 9 + 6 + c] = soup[k + 6 + c] - soup[k + c]; } TI[i] = ti[t]; });
  chrono(nt + " triangles, " + arbre.ni.length / 2 + " noeuds");

  // ---- surfaces planes : repérer celles que rien ne montre, choisir la finesse des autres ----
  const visible = (x, y, z, n) => {                          // le point est-il à l'air libre ?
    x = x / 1000 - CX + n[0] * .0008; y = y / 1000 - CY + n[1] * .0008; z = z / 1000 + n[2] * .0008; let libre = 0;
    for (let i = 0; i < 6; i++) { const a = i * 2.4, c = .35 + .1 * i, s = Math.sqrt(1 - c * c), e = Math.abs(n[2]) < .9 ? [0, 0, 1] : [1, 0, 0], u = unite([n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]]), v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], d = [0, 1, 2].map(k => n[k] * c + (u[k] * Math.cos(a) + v[k] * Math.sin(a)) * s);
      if (!tirer(x, y, z, ...d, 400) || hS > 0 && hT > .004) libre++; }
    return libre >= 2;
  };
  const FIN = { 1: 22, 2: 22, 3: 22, 4: 18, 5: 22, 6: 60 }, plaques = [], gros = { gazon: 70, "gazon talus": 90, "eau rivière": 260 };
  let caches = 0, coupes = 0;
  for (const o of O) if (o.F) for (const [fi, f] of o.F.entries()) {
    const c = { o, f, fi, n: 0 }; plaques.push(c); f.c = c;
    if (f.N[2] > 0 && f.O[2] >= 1990 && !o.ht && !o.cl) { c.coupe = 1; coupes++; continue; }     // dessus des murs coupés : teinte de coupe
    if (o.ht && f.N[2] == 0 && f.O[2] == 2000 && false) continue;
    const p3 = (u, v) => [0, 1, 2].map(k => f.O[k] + f.U[k] * u + f.V[k] * v), na = Math.min(14, 2 + Math.ceil(f.w / 160)), nb = Math.min(14, 2 + Math.ceil(f.h / 160)), zs = new Set(); let vus = 0;
    for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) { const u = f.w * (i + .5) / na, v = f.h * (j + .5) / nb; if (f.P.length > 4 && !GEO.dans(f.P, u, v)) continue; const p = p3(u, v); if (visible(...p, f.N)) { vus++; zs.add(zone(p[0] + f.N[0] * 40, p[1] + f.N[1] * 40)); } }
    for (const [a, b] of f.P) { const g = [f.w / 2, f.h / 2], u = a + (g[0] - a) * .03, v = b + (g[1] - b) * .03, p = p3(u, v); if (visible(...p, f.N)) { vus++; zs.add(zone(p[0] + f.N[0] * 40, p[1] + f.N[1] * 40)); } }
    if (!vus) { caches++; continue; }
    const g = genre(o.k), ext = D.g[o.k][0] == GENRES.indexOf("gazon") ? 70 : g == "eau" ? 260 : g == "terre" ? 130 : f.w * f.h > 3e6 ? 45 : 26;
    let t = Math.min(...[...zs].map(z => z ? FIN[z] : ext)); if (f.N[2] > 0 && f.w * f.h > 5e5 && [...zs].every(z => z && z < 6)) t = 15; if (o.q && f.O[2] >= 1990) t = Math.max(t, zs.has(0) ? 200 : 40);
    if (o.cl) t = Math.min(t, o.cl);                     // finesse demandée par l'objet (casier du garage)
    c.nx = Math.min(1200, f.w < t * .6 ? 1 : Math.round(f.w / t) + 1); c.ny = Math.min(1200, f.h < t * .6 ? 1 : Math.round(f.h / t) + 1);
  }
  const lim = [0, 1].map(k => { let a = 1e9, b = -1e9; for (let i = k; i < soup.length; i += 3) { a = Math.min(a, soup[i]); b = Math.max(b, soup[i]); } return [a * 1000 + [CX, CY][k] * 1000 - 9000, b * 1000 + [CX, CY][k] * 1000 + 9000]; });
  let zBas = 1e9; for (let i = 2; i < soup.length; i += 3) zBas = Math.min(zBas, soup[i]); zBas = zBas * 1000 - 12;
  const lw = lim[0][1] - lim[0][0], lh = lim[1][1] - lim[1][0], feuille = { o: { k: 0, c: [.8, .8, .8], z: [zBas] }, fi: 0, f: { O: [lim[0][0], lim[1][0], zBas], U: [1, 0, 0], V: [0, 1, 0], N: [0, 0, 1], P: [[0, 0], [lw, 0], [lw, lh], [0, lh]], w: lw, h: lh, T: [] } };
  feuille.nx = Math.round(lw / 160); feuille.ny = Math.round(lh / 160); feuille.f.c = feuille; plaques.push(feuille);
  chrono(plaques.length + " faces : " + caches + " cachées, " + coupes + " dessus de mur");

  // ---- rangement des faces dans l'image ----
  const N = 2048, rangs = []; let y = 0;
  const actives = plaques.filter(c => c.nx); for (const c of actives) c.vert = c.ny > c.nx && c.ny > 24;
  // emplacements de taille paire, marge comprise : la couleur, enregistrée une fois pour quatre points, ne déborde pas
  const pair = v => v + 2 + (v & 1), L = c => pair(c.vert ? c.ny : c.nx), H = c => pair(c.vert ? c.nx : c.ny);
  actives.map((c, i) => [c, i]).sort((a, b) => H(b[0]) - H(a[0]) || (H(a[0]) > 6 ? L(b[0]) - L(a[0]) : 0) || a[1] - b[1]).forEach(([c]) => {
    let r = rangs.find(r => r.h >= H(c) && r.h <= H(c) * 1.35 + 1 && r.x + L(c) <= N); if (!r) { r = { x: 0, y, h: H(c) }; y += r.h; rangs.push(r); }
    c.x = r.x + 1; c.y = r.y + 1; r.x += L(c);
  });
  const y0 = Math.ceil(y / 8) * 8;

  // ---- récepteurs : cases des faces, sommets des maillages, rameaux ----
  let nr = 0; for (const c of actives) { c.base = nr; nr += c.nx * c.ny; } const nCases = nr;
  for (const o of O) if (o.m) { o.S = GEO.sommets(o, D.gr && D.gr.includes(o.k)); o.base = nr; nr += o.S.P.length / 3; } const nSommets = nr - nCases;
  const rameaux = GEO.feuillages(D), baseR = nr; nr += rameaux.length;
  const hautV = Math.ceil((nr - nCases) / (N * 8)) * 8, Ht = y0 + hautV; if (Ht > 4096) throw new Error("image trop haute : " + Ht);
  console.log("  image " + N + " x " + Ht + " |", nCases, "cases,", nSommets, "sommets,", rameaux.length, "rameaux");
  const P = partage(Float32Array, nr * 3), NN = partage(Float32Array, nr * 3), T = partage(Int32Array, nr), etat = partage(Uint8Array, nr), zr = partage(Uint8Array, nr);
  const dU = partage(Float32Array, actives.length * 3), dV = partage(Float32Array, actives.length * 3), ind = partage(Int32Array, plaques.length * 4), cadre = partage(Float32Array, actives.length * 12);
  plaques.forEach((c, i) => { c.id = i; ind.set([c.nx || 1, c.ny || 1, c.nx ? c.base : -1, 0], 4 * i); });
  actives.forEach((c, a) => {
    const { f } = c, poly = f.P.length > 4 || f.P.some(([u, v]) => Math.min(u, f.w - u) > .5 || Math.min(v, f.h - v) > .5), du = c.nx > 1 ? f.w / (c.nx - 1) : f.w, dv = c.ny > 1 ? f.h / (c.ny - 1) : f.h;
    for (let k = 0; k < 3; k++) { dU[3 * a + k] = f.U[k] * du / 1000; dV[3 * a + k] = f.V[k] * dv / 1000; }
    cadre.set([f.O[0] / 1000 - CX, f.O[1] / 1000 - CY, f.O[2] / 1000, ...f.U, ...f.V, f.w / 1000, f.h / 1000, Math.min(c.o.ht ? 12 : 3, f.w / 4, f.h / 4) / 1000], 12 * a);
    const marge = Math.min(du, dv) * 1.3 + 1, proche = (u, v) => { let d = 1e9, r; f.P.forEach((p, i) => { const q = f.P[(i + 1) % f.P.length], ex = q[0] - p[0], ey = q[1] - p[1], t = Math.max(0, Math.min(1, ((u - p[0]) * ex + (v - p[1]) * ey) / (ex * ex + ey * ey || 1))), x = p[0] + ex * t, y = p[1] + ey * t, l = Math.hypot(u - x, v - y); if (l < d) { d = l; r = [x, y]; } }); return [d, r]; };
    for (let j = 0; j < c.ny; j++) for (let i = 0; i < c.nx; i++) {
      const r = c.base + j * c.nx + i; let u = c.nx > 1 ? i * du : f.w / 2, v = c.ny > 1 ? j * dv : f.h / 2;
      const retrait = Math.min(c.o.ht ? 14 : 4, Math.min(f.w, f.h) / 4); if (poly) { const d0 = GEO.dans(f.P, u, v), [d, q] = proche(u, v); if (!d0 && d > marge) etat[r] = 2; else if ((!d0 || d < retrait) && d > .01) { const s = (d0 ? 1 : -1) * retrait / d; [u, v] = [q[0] + (u - q[0]) * s, q[1] + (v - q[1]) * s]; } }
      { const m = c.o.ht ? 14 : 4, a = Math.min(m, f.w / 4), b = Math.min(m, f.h / 4); u = Math.max(a, Math.min(f.w - a, u)); v = Math.max(b, Math.min(f.h - b, v)); }
      const X = f.O[0] + f.U[0] * u + f.V[0] * v, Y = f.O[1] + f.U[1] * u + f.V[1] * v, Z = f.O[2] + f.U[2] * u + f.V[2] * v;
      P[3 * r] = X / 1000 - CX; P[3 * r + 1] = Y / 1000 - CY; P[3 * r + 2] = Z / 1000; NN.set(f.N, 3 * r); T[r] = a;
      const cu = f.w / 2, cv = f.h / 2, ux = u + (cu - u) * Math.min(1, 12 / (Math.abs(cu - u) || 1)), vx = v + (cv - v) * Math.min(1, 12 / (Math.abs(cv - v) || 1));
      zr[r] = zone(f.O[0] + f.U[0] * ux + f.V[0] * vx + f.N[0] * 30, f.O[1] + f.U[1] * ux + f.V[1] * vx + f.N[1] * 30);
      if (zr[r] && zr[r] < 6 && Z > 2490 && !c.o.ht && !c.o.lu) etat[r] = 3;                 // au-dessus du plafond : prolonge la teinte du dessous
    }
  });
  for (const o of O) if (o.m) { const s = o.S; for (let i = 0; i < s.P.length / 3; i++) { const r = o.base + i; P[3 * r] = s.P[3 * i] / 1000 - CX; P[3 * r + 1] = s.P[3 * i + 1] / 1000 - CY; P[3 * r + 2] = s.P[3 * i + 2] / 1000; const zp = zone(s.P[3 * i], s.P[3 * i + 1]); if (zp && zp < 6 && P[3 * r + 2] > 2.48) P[3 * r + 2] = 2.48; NN.set(s.N.slice(3 * i, 3 * i + 3), 3 * r); T[r] = -1; zr[r] = zone(s.P[3 * i] + s.N[3 * i] * 30, s.P[3 * i + 1] + s.N[3 * i + 1] * 30); } }
  rameaux.forEach((f, i) => { const r = baseR + i; P.set([f.c[0] / 1000 - CX + f.n[0] * .03, f.c[1] / 1000 - CY + f.n[1] * .03, f.c[2] / 1000 + f.n[2] * .03], 3 * r); NN.set(f.n, 3 * r); T[r] = -1; });

  // ---- matières et liens triangle → récepteur ----
  const alb = partage(Float32Array, D.o.length * 3), spec = partage(Uint8Array, D.o.length), lu = partage(Uint8Array, D.o.length), tg = partage(Int32Array, nt * 4), tr = partage(Float32Array, nt * 6);
  for (const o of D.o) { for (let k = 0; k < 3; k++) alb[3 * o.i + k] = genre(o.k) == "lumière" ? .8 : Math.min(.86, lin(o.c[k])); spec[o.i] = o.mr ? 1 : 0; lu[o.i] = o.lu ? 1 : 0; if (o.F) for (const f of o.F) for (const t of f.T) (o.tf = o.tf || [])[t] = f; }
  arbre.ordre.forEach((t, i) => { const o = D.o[ti[t]], k = ou[t]; if (o.F) { const f = o.tf[k]; tg[4 * i] = f.c.id; for (let s = 0; s < 3; s++) { const [u, v] = GEO.reperer(f, ...o.t.slice(k * 9 + 3 * s, k * 9 + 3 * s + 3)); tr[6 * i + 2 * s] = f.w ? u / f.w : 0; tr[6 * i + 2 * s + 1] = f.h ? v / f.h : 0; } } else { tg[4 * i] = -1; for (let s = 0; s < 3; s++) tg[4 * i + 1 + s] = o.base + o.S.r[3 * k + s]; } });

  // ---- sources de lumière artificielle ----
  const sansFenetre = (x, y) => { const z = zone(x, y); return z == 3 || z == 4 ? 1 : 0; }, lampes = [], emet = [];
  for (const [x, yy, z, dx, dy, dz, p, ouv, r] of D.sp) lampes.push(x / 1000 - CX, yy / 1000 - CY, z / 1000, dx, dy, dz, p * 1.15, ouv, r / 1000, 0, sansFenetre(x, yy));
  for (const o of D.o) if (o.F && genre(o.k) == "lumière") for (const f of o.F) {
    const aire = f.w * f.h / 1e6; if (aire < .0012) continue; const na = Math.max(1, Math.round(f.w / 90)), nb = Math.max(1, Math.round(f.h / 90));
    for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) { const u = f.w * (i + .5) / na, v = f.h * (j + .5) / nb, p = [0, 1, 2].map(k => f.O[k] + f.U[k] * u + f.V[k] * v), X = p[0] / 1000 - CX, Y = p[1] / 1000 - CY, Z = p[2] / 1000;
      if (tirer(X + f.N[0] * .0006, Y + f.N[1] * .0006, Z + f.N[2] * .0006, ...f.N, .03)) continue; const zo = zone(p[0] + f.N[0] * 40, p[1] + f.N[1] * 40); emet.push(X + f.N[0] * .002, Y + f.N[1] * .002, Z + f.N[2] * .002, ...f.N, aire / (na * nb) * (zo == 6 ? 34 : 9), sansFenetre(p[0] + f.N[0] * 40, p[1] + f.N[1] * 40)); } }
  console.log("  " + lampes.length / 11, "faisceaux,", emet.length / 8, "points de surfaces lumineuses");

  // ---- calcul ----
  const tableau = () => Array.from({ length: MODES }, () => partage(Float32Array, nr * 3)), Ed = tableau(), E = tableau(), Es = tableau(), cpt = partage(Int32Array, 1);
  const nw = Math.max(1, os.cpus().length - 2), ouvriers = Array.from({ length: nw }, () => new Worker(__filename, { workerData: { NB, NI, TV, TI, racine: RACINE, P, N: NN, zr, T, dU, dV, tg, tr, alb, spec, Ed, E, Es, etat, cpt, lampes, emet, env: D.en.flatMap(p => [p[0] / 1000 - CX, p[1] / 1000 - CY]), ind, cadre, lu } }));
  const lancer = (phase, S, graine = 0, debut = 0, fin = nr) => { cpt[0] = debut; return Promise.all(ouvriers.map(w => new Promise((ok, non) => { w.removeAllListeners(); w.once("message", ok); w.once("error", non); w.postMessage({ phase, S, graine, debut, fin, pas: 256 }); }))); };
  // compléter les cases cachées avec leurs voisines, et lisser le bruit du calcul sans effacer les ombres
  const voisins = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
  const completer = F => { for (const c of actives) { const { nx, ny, base } = c; let reste = []; for (let i = 0; i < nx * ny; i++) if (etat[base + i]) reste.push(i); if (!reste.length || reste.length == nx * ny) continue; const ok = new Uint8Array(nx * ny).fill(1); for (const i of reste) ok[i] = 0;
    while (reste.length) { const faits = []; for (const i of reste) { const x = i % nx, yy = i / nx | 0; let n = 0, s = [0, 0, 0, 0, 0, 0, 0, 0, 0]; for (const [a, b] of voisins) { const X = x + a, Y = yy + b; if (X < 0 || Y < 0 || X >= nx || Y >= ny || !ok[Y * nx + X]) continue; n++; const r = 3 * (base + Y * nx + X); for (let m = 0; m < MODES; m++) for (let k = 0; k < 3; k++) s[3 * m + k] += F[m][r + k]; } if (n) faits.push([i, s.map(v => v / n)]); }
      if (!faits.length) break; for (const [i, s] of faits) { ok[i] = 1; const r = 3 * (base + i); for (let m = 0; m < MODES; m++) for (let k = 0; k < 3; k++) F[m][r + k] = s[3 * m + k]; } reste = reste.filter(i => !ok[i]); } } };
  const lum = (F, r) => .25 * F[r] + .6 * F[r + 1] + .15 * F[r + 2];
  const lisser = (F, rayon, seuil) => { for (const c of actives) { const { nx, ny, base } = c; if (nx * ny < 6) continue; for (let m = 0; m < MODES; m++) { const G = F[m], s = G.slice(3 * base, 3 * (base + nx * ny)), l = new Float32Array(nx * ny); for (let i = 0; i < nx * ny; i++) l[i] = Math.log(lum(s, 3 * i) + .004);
    for (let yy = 0; yy < ny; yy++) for (let x = 0; x < nx; x++) { const i = yy * nx + x; if (etat[base + i]) continue; let w = 0, a = 0, b = 0, d = 0; for (let q = -rayon; q <= rayon; q++) for (let p = -rayon; p <= rayon; p++) { const X = x + p, Y = yy + q; if (X < 0 || Y < 0 || X >= nx || Y >= ny) continue; const j = Y * nx + X; if (etat[base + j]) continue; const e = (l[j] - l[i]) / seuil, g = Math.exp(-(p * p + q * q) / (rayon * rayon * .9) - e * e); w += g; a += g * s[3 * j]; b += g * s[3 * j + 1]; d += g * s[3 * j + 2]; } const r = 3 * (base + i); G[r] = a / w; G[r + 1] = b / w; G[r + 2] = d / w; } } } };
  const lisserMaillages = (F, seuil) => { for (const o of O) if (o.m) { const n = o.S.P.length / 3, r = o.S.r; for (let m = 0; m < MODES; m++) { const G = F[m], s = G.slice(3 * o.base, 3 * (o.base + n)), w = new Float32Array(n).fill(1), a = Float32Array.from(s), l = new Float32Array(n); for (let i = 0; i < n; i++) l[i] = Math.log(lum(s, 3 * i) + .004); for (let i = 0; i < n; i++) if (etat[o.base + i]) { w[i] = 1e-4; a[3 * i] *= 1e-4; a[3 * i + 1] *= 1e-4; a[3 * i + 2] *= 1e-4; }
    for (let i = 0; i < r.length; i += 3) for (const [p, q] of [[0, 1], [1, 0], [1, 2], [2, 1], [2, 0], [0, 2]]) { const A = r[i + p], B = r[i + q]; if (A == B || etat[o.base + B]) continue; const e = etat[o.base + A] ? 0 : (l[A] - l[B]) / seuil, g = .35 * Math.exp(-e * e); w[A] += g; for (let k = 0; k < 3; k++) a[3 * A + k] += g * s[3 * B + k]; }
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) G[3 * (o.base + i) + k] = a[3 * i + k] / w[i]; } } };
  const somme = () => { for (let m = 0; m < MODES; m++) for (let i = 0; i < nr * 3; i++) E[m][i] = Ed[m][i] + Es[m][i]; completer(E); };
  const q = RAPIDE ? 8 : 1, memoire = path.join(os.tmpdir(), "plan3d_lumiere.bin"), reprise = process.argv.includes("exposition") && fs.existsSync(memoire) && fs.statSync(memoire).size == MODES * nr * 12 + nr;
  if (reprise) { const b = fs.readFileSync(memoire); for (let m = 0; m < MODES; m++) E[m].set(new Float32Array(b.buffer.slice(b.byteOffset + m * nr * 12, b.byteOffset + (m + 1) * nr * 12))); etat.set(b.subarray(MODES * nr * 12)); chrono("calcul précédent relu"); } else {
  await lancer("direct", RAPIDE ? 8 : 32); completer(Ed); for (let m = 0; m < MODES; m++) E[m].set(Ed[m]); chrono("lumière directe");
  let g = 1000; for (const S of [48, 48, 64, 96, 96]) { await lancer("rebond", Math.max(8, S / q | 0), g); g += 1000; if (S == 96) lisser(Es, 2, .25); somme(); } chrono("rebonds");
  await lancer("rebond", 1600 / q | 0, 7000, 0, nCases); await lancer("rebond", 2600 / q | 0, 7000, nCases, nr);
  lisser(Es, 2, .16); lisser(Es, 1, .12); lisserMaillages(Es, .3); lisserMaillages(Es, .3); somme(); chrono("passe finale | cases cachées " + etat.reduce((t, v) => t + (v == 1), 0));
  fs.writeFileSync(memoire, Buffer.concat([...E.map(t => Buffer.from(new Uint8Array(t.buffer))), Buffer.from(new Uint8Array(etat.buffer))].map(b => Buffer.from(b)))); }
  ouvriers.forEach(w => w.terminate());

  // ---- mise à l'échelle de l'écran : l'intérieur est exposé pour lui-même, comme une photo d'architecture ----
  const med = (m, f) => { const v = []; for (let r = 0; r < nCases; r += 3) if (!etat[r] && f(zr[r], r)) v.push(lum(E[m], 3 * r)); v.sort((a, b) => a - b); return v[v.length >> 1] || 1; };
  const habite = z => z > 0 && z < 6, mJ = med(0, z => z == 5 || z == 2), mN = med(1, habite), mS = med(2, z => z == 3 || z == 4), mG = med(0, z => z == 6);
  for (let r = 0; r < nr; r++) if (habite(zr[r])) for (let k = 0; k < 3; k++) E[0][3 * r + k] += E[2][3 * r + k] * (mJ / mS) * .8;
  const blanc = (m, f, force) => { const s = [0, 0, 0]; for (let r = 0; r < nCases; r += 3) if (!etat[r] && f(zr[r]) && Math.abs(lum(E[m], 3 * r)) < 1e3) for (let k = 0; k < 3; k++) s[k] += E[m][3 * r + k] / (lum(E[m], 3 * r) + .01); const M = (s[0] + s[1] + s[2]) / 3; return s.map(v => Math.pow(M / v, force)); };
  const bJ = blanc(0, z => z == 5 || z == 2 || z == 1, .8), bN = blanc(1, habite, .62), mC = med(0, z => z == 3 || z == 4);
  // chaque pièce garde une part de son ambiance (plus sombre, plus verte...), l'oeil s'accoutume au reste
  const parZone = [0, 1].map(m => [1, 2, 3, 4, 5].reduce((t, z) => { const g = m ? mN : mJ, v = med(m, q => q == z), l = blanc(m, q => q == z, m ? .58 : .92), b = m ? bN : bJ; t[z] = { med: g * Math.pow(v / g, .7), b: l.map((x, k) => x * .85 + b[k] * .15) }; return t; }, {})), bG = blanc(0, z => z == 6, 1);
  console.log("  par pièce :", parZone.map(t => Object.entries(t).map(([z, v]) => z + " " + v.med.toFixed(3)).join(", ")).join(" | "));
  console.log("  médianes : jour", mJ.toFixed(3), "| nuit", mN.toFixed(3), "| pièces sans fenêtre", mS.toFixed(3), "| communs", mG.toFixed(3), "| blancs", bJ.map(v => v.toFixed(2)).join(" "), "/", bN.map(v => v.toFixed(2)).join(" "));
  const EMAX = 2.2, epaule = (e, a, b) => { const l = lum(e, 0); if (l > a) { const k = (a + (b - a) * (1 - Math.exp(-(l - a) / (b - a)))) / l; e[0] *= k; e[1] *= k; e[2] *= k; } return e; };
  const courbe = (e, med0, cible, gamma) => { const l = lum(e, 0) + 1e-6, k = cible * Math.pow(l / med0, gamma) / l; e[0] *= k; e[1] *= k; e[2] *= k; return e; };
  const image = [0, 1].map(() => Buffer.alloc(N * Ht * 3)), ecrire = (r, x, yy) => {
    const z = zr[r], J = [0, 1, 2].map(k => E[0][3 * r + k]), Nu = [0, 1, 2].map(k => E[1][3 * r + k]);
    let j, n;
    if (habite(z)) { j = J.map((v, k) => v * parZone[0][z].b[k]); const l = lum(j, 0); j = j.map(v => l + (v - l) * .42); j = epaule(courbe(j, parZone[0][z].med, .56, .9), .8, 1.28); n = epaule(courbe(Nu.map((v, k) => v * parZone[1][z].b[k]).map((v, _, t) => lum(t, 0) + (v - lum(t, 0)) * .85), parZone[1][z].med * (z == 2 ? 2.3 : 1), .38, .92), .72, 1.25); }
    else if (z == 6) { j = epaule(courbe(J.map((v, k) => v * bG[k]), mG, .58, .85), .9, 1.5); n = epaule(Nu.map((v, k) => v * bN[k] * .50 / mN), .8, 1.5); }
    else { j = epaule(J.map((v, k) => v * .42 * [.92, 1, 1.15][k]), .85, 1.4); n = epaule(Nu.map((v, k) => v * (.30 / mN) * [.92, 1, 1.05][k]), .6, 1.2); n = n.map((v, k) => v + [.010, .014, .026][k]); }
    for (const [i, e] of [[0, j], [1, n]]) for (let k = 0; k < 3; k++) image[i][(yy * N + x) * 3 + k] = Math.max(0, Math.min(255, Math.round(255 * Math.sqrt(Math.max(0, e[k]) / EMAX) + (Math.random() - .5) * .5)));
  };
  for (const c of actives) for (let j = -1; j <= c.ny; j++) for (let i = -1; i <= c.nx; i++) { // une case de marge tout autour
    const r = c.base + Math.max(0, Math.min(c.ny - 1, j)) * c.nx + Math.max(0, Math.min(c.nx - 1, i)), x = c.x + (c.vert ? j : i), yy = c.y + (c.vert ? i : j); ecrire(r, x, yy); }
  const place = i => { const b = i >> 6; return [(b % (N / 8)) * 8 + (i & 7), y0 + Math.floor(b / (N / 8)) * 8 + (i >> 3 & 7)]; };
  for (let r = nCases; r < nr; r++) ecrire(r, ...place(r - nCases));
  const t = D.o.map(o => o.F && !o.v ? o.F.map(f => f.c.coupe ? GEO.code([4095, 0, 0, 0]) : f.c.nx ? GEO.code([f.c.x, f.c.y, f.c.vert ? f.c.nx + 2048 : f.c.nx, f.c.ny]) : GEO.code([0, 0, 0, 0])).join("") : o.S ? o.base - nCases : null);

  // ---- enregistrement (PNG maison, puis WebP par le navigateur Edge) ----
  const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; }), crc = b => { let c = 0xffffffff; for (const v of b) c = crcT[(c ^ v) & 255] ^ c >>> 8; return (c ^ 0xffffffff) >>> 0; };
  const bloc = (n, d) => { const b = Buffer.concat([Buffer.from(n), d]), l = Buffer.alloc(4), k = Buffer.alloc(4); l.writeUInt32BE(d.length); k.writeUInt32BE(crc(b)); return Buffer.concat([l, b, k]); };
  const png = d => { const h = Buffer.alloc(13); h.writeUInt32BE(N, 0); h.writeUInt32BE(Ht, 4); h[8] = 8; h[9] = 2; const l = Buffer.alloc(Ht * (N * 3 + 1)); for (let i = 0; i < Ht; i++) d.copy(l, i * (N * 3 + 1) + 1, i * N * 3, (i + 1) * N * 3); return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloc("IHDR", h), bloc("IDAT", zlib.deflateSync(l, { level: 6 })), bloc("IEND", Buffer.alloc(0))]); };
  const noms = ["lumiere_jour", "lumiere_nuit"], sortie = path.join(__dirname, "textures");
  const webp = await enWebp(image.map(png), 0.94); webp.forEach((b, i) => { fs.writeFileSync(path.join(sortie, noms[i] + ".webp"), b); console.log("  " + noms[i] + ".webp :", (b.length / 1024).toFixed(0), "Ko"); });
  const sceau = require("crypto").createHash("md5").update(webp[0]).update(webp[1]).digest("hex").slice(0, 8);
  fs.writeFileSync(path.join(sortie, "lumiere.json"), JSON.stringify({ n: N, h: Ht, s: y0, f: baseR - nCases, i: sceau, b: { x: feuille.x, y: feuille.y, nx: feuille.vert ? feuille.nx + 2048 : feuille.nx, ny: feuille.ny, o: [Math.round(lim[0][0]), Math.round(lim[1][0]), Math.round(zBas)], w: Math.round(lw), h: Math.round(lh) }, o: brut.map(empreinte), t }));
  chrono("terminé : relancer node generer.js"); process.exit(0);
}

// conversion par Edge sans fenêtre : l'image est transmise en mémoire, rien n'est envoyé sur Internet
async function enWebp(pngs, qualite) {
  const cp = require("child_process"), profil = fs.mkdtempSync(path.join(os.tmpdir(), "lumiere-")), attendre = ms => new Promise(r => setTimeout(r, ms));
  const edge = cp.spawn("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + profil, "--no-first-run", "--disable-extensions", "--disable-sync", "about:blank"], { stdio: "ignore" });
  try {
    const f = path.join(profil, "DevToolsActivePort"); for (let i = 0; i < 150 && !fs.existsSync(f); i++) await attendre(200); await attendre(300);
    const port = fs.readFileSync(f, "utf8").split("\n")[0], c = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === "page"), ws = new WebSocket(c.webSocketDebuggerUrl);
    await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; }); let id = 0; const att = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { att.get(m.id)(m); att.delete(m.id); } };
    const js = expression => new Promise(r => { att.set(++id, m => r(m.result.result.value)); ws.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression, returnByValue: true, awaitPromise: true } })); }), res = [];
    for (const p of pngs) res.push(Buffer.from((await js(`(async()=>{const i=new Image();i.src="data:image/png;base64,${p.toString("base64")}";await i.decode();const k=document.createElement("canvas");k.width=i.width;k.height=i.height;k.getContext("2d").drawImage(i,0,0);return k.toDataURL("image/webp",${qualite})})()`)).split(",")[1], "base64"));
    return res;
  } finally { edge.kill(); await attendre(500); try { fs.rmSync(profil, { recursive: true, force: true }); } catch { } }
}
