// Animaux du jardin, à la demande du propriétaire : un couple de canards colverts près de leur cabane et un
// Jack Russell terrier blanc et caramel. Formes, tailles, teintes et emplacements supposés.
module.exports = function animaux(maille, mm) {
  let n = 0;
  // un animal : repère local en cm (x vers l'avant, y vers sa gauche, z vers le haut), posé au point pt (points PDF),
  // tourné de "cap" degrés (0 = vers l'est du plan, 90 = vers le nord) ; les volumes sont regroupés par teinte
  const animal = (nom, pt, cap, echelle, dessin) => {
    const [bx, by] = mm(pt), c = Math.cos(cap * Math.PI / 180), s = Math.sin(cap * Math.PI / 180), k = 10 * echelle;
    const monde = ([x, y, z]) => [bx + k * (x * c - y * s), by + k * (x * s + y * c), k * z];
    const lots = {};
    // R : sections successives de même nombre de points ; le sens des faces est choisi pour un volume positif
    const tendu = (mat, R) => {
      const tri = [], h = R.length - 1, m = R[0].length, centre = i => [0, 1, 2].map(d => R[i].reduce((t, p) => t + p[d], 0) / m), bas = centre(0), haut = centre(h);
      for (let j = 0; j < m; j++) {
        const l = (j + 1) % m;
        for (let i = 0; i < h; i++) tri.push([R[i][j], R[i][l], R[i + 1][l]], [R[i][j], R[i + 1][l], R[i + 1][j]]);
        tri.push([bas, R[0][l], R[0][j]], [haut, R[h][j], R[h][l]]);
      }
      const o = R[0][0], vol = tri.reduce((t, f) => { const [a, b, d] = f.map(p => p.map((v, i) => v - o[i])); return t + a[0] * (b[1] * d[2] - b[2] * d[1]) - a[1] * (b[0] * d[2] - b[2] * d[0]) + a[2] * (b[0] * d[1] - b[1] * d[0]); }, 0);
      (lots[mat] = lots[mat] || []).push(...(vol < 0 ? tri.map(([a, b, d]) => [a, d, b]) : tri).map(f => f.map(monde)));
    };
    const o = {
      // ellipsoïde, relevé du nez de "pente" degrés
      oeuf: (mat, [cx, cy, cz], [rx, ry, rz], pente = 0, seg = 12) => {
        seg = Math.max(6, Math.round(seg * 0.8));
        const p = pente * Math.PI / 180, cp = Math.cos(p), sp = Math.sin(p);
        tendu(mat, [-1.35, -0.85, -0.3, 0.3, 0.85, 1.35].map(a => [...Array(seg)].map((_, j) => {
          const t = j / seg * 2 * Math.PI, x = rx * Math.cos(a) * Math.cos(t), y = ry * Math.cos(a) * Math.sin(t), z = rz * Math.sin(a);
          return [cx + x * cp - z * sp, cy + y, cz + x * sp + z * cp];
        })));
      },
      // membre effilé passant par des points [x, y, z, rayon] ; "plat" écrase la section dans le sens vertical
      membre: (mat, pts, plat = 1, seg = 8) => (seg = Math.max(6, Math.round(seg * 0.75)), tendu(mat, pts.map((q, i) => {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = [0, 1, 2].map(j => b[j] - a[j]), L = Math.hypot(...d) || 1, f = d.map(v => v / L);
        const ref = Math.abs(f[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], cr = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        let g = cr(ref, f); g = g.map(v => v / Math.hypot(...g)); const h = cr(f, g);
        return [...Array(seg)].map((_, j) => { const t = j / seg * 2 * Math.PI; return [0, 1, 2].map(m => q[m] + q[3] * (g[m] * Math.cos(t) + plat * h[m] * Math.sin(t))); });
      }))),
    };
    dessin(o);
    for (const [mat, tri] of Object.entries(lots)) maille("ANI" + String(++n).padStart(2, "0"), nom, "herbacée", tri, mat, "Jardin", true);
  };

  // ---- canards colverts ----
  const pattes = o => { for (const s of [-1, 1]) { o.membre("palme", [[0, s * 4, 11, 1.3], [1.5, s * 4.2, 5, 1], [2.5, s * 4.2, 1, 0.9]]); o.oeuf("palme", [5, s * 4.2, 0.9], [4.2, 3.1, 0.8]); } };
  animal("Canard colvert mâle", [853, 660], 232, 0.9, o => {
    pattes(o);
    o.oeuf("plume grise", [-1, 0, 17], [21, 10.5, 10], 7, 16);
    o.oeuf("plume marron", [11.5, 0, 18.3], [10.8, 9.9, 9.4], 20, 14);        // poitrail
    o.oeuf("plume noire", [-16, 0, 17.5], [8.5, 8, 6.8], 14);                  // croupion
    o.membre("plume blanche", [[-20, 0, 19, 4.6], [-26, 0, 21, 3.2], [-31, 0, 23.5, 0.6]], 0.45);
    o.membre("plume noire", [[-20, 0, 23, 1.2], [-23.5, 0, 27.5, 1], [-21.8, 0, 29.6, 0.8], [-19.8, 0, 28.4, 0.4]]);   // plumes en crosse
    for (const s of [-1, 1]) {
      o.oeuf("plume taupe", [-4, s * 8.6, 20.5], [15, 2.9, 6], 8, 14);
      o.oeuf("plume bleue", [-9.5, s * 11, 18.8], [6, 0.8, 1.9], 8);
      o.oeuf("truffe", [25.6, s * 4.1, 35.2], [0.8, 0.7, 0.8], 0, 8);
    }
    o.membre("plume verte", [[14.5, 0, 21, 5.4], [18.5, 0, 26, 4.2], [20.5, 0, 31, 3.7], [22, 0, 33.5, 3.4]]);
    o.membre("plume blanche", [[17.6, 0, 24.8, 5], [18.5, 0, 26.1, 4.75]]);    // collier
    o.oeuf("plume verte", [23.5, 0, 34], [6, 4.5, 4.8], -6, 14);
    o.membre("bec jaune", [[27.5, 0, 33.4, 2.7], [31.5, 0, 32, 2.2], [35, 0, 31.3, 1.7]], 0.5, 10);
  });
  animal("Cane colvert", [875, 640], 205, 0.84, o => {
    pattes(o);
    o.oeuf("plume fauve", [-1, 0, 16.5], [20.5, 10.4, 9.8], 6, 16);
    o.oeuf("plume fauve", [11.5, 0, 17.6], [10, 9.4, 8.8], 18, 14);
    o.membre("plume fauve claire", [[-19, 0, 18, 4.8], [-25, 0, 20, 3], [-30, 0, 22.5, 0.6]], 0.45);
    for (const s of [-1, 1]) {
      o.oeuf("plume brune", [-4, s * 8.5, 20], [15, 2.9, 5.9], 8, 14);
      o.oeuf("plume bleue", [-9.5, s * 10.9, 18.3], [5.5, 0.8, 1.7], 8);
      o.oeuf("truffe", [24.8, s * 4, 32.6], [0.8, 0.7, 0.8], 0, 8);
      o.oeuf("plume brune", [23.4, s * 3.9, 32.5], [4.6, 0.7, 0.8], -6);      // trait de l'œil
    }
    // mouchetures du plumage
    for (let i = 0; i < 18; i++) {
      const t = i * 2.399, e = -0.35 + 1.45 * ((i * 0.618) % 1), x = Math.cos(e) * Math.cos(t), y = Math.cos(e) * Math.sin(t);
      o.oeuf(i % 3 ? "plume brune" : "plume fauve claire", [-1 + 20.2 * x, 10.2 * y, 16.5 + 9.6 * Math.sin(e) + 2.4 * x], [1.9, 1.2, 0.8], 10, 6);
    }
    o.membre("plume fauve claire", [[14.5, 0, 20.5, 5], [18.5, 0, 25, 3.9], [20.5, 0, 29.5, 3.4], [21.8, 0, 31.5, 3.2]]);
    o.oeuf("plume fauve claire", [23, 0, 31.7], [5.6, 4.2, 4.4], -6, 14);
    o.oeuf("plume brune", [22.5, 0, 34.2], [5, 3, 2.1], -6);                    // calotte
    o.membre("bec orange", [[26.8, 0, 31, 2.5], [30.5, 0, 29.8, 2.1], [33.8, 0, 29.2, 1.6]], 0.5, 10);
  });

  // ---- Jack Russell terrier, environ 30 cm au garrot : robe blanche, tête et selle caramel, liste blanche ----
  animal("Jack Russell terrier", [712, 505], 214, 1, o => {
    const B = "poil blanc", C = "poil caramel";
    // corps d'un seul tenant, de la croupe au poitrail
    o.membre(B, [[-23.5, 0, 25.5, 2.5], [-21.5, 0, 25.2, 6.6], [-16, 0, 24.8, 9], [-6, 0, 24.8, 8.4], [3, 0, 25.2, 9], [11, 0, 25.8, 10.6], [18, 0, 26.6, 9], [22, 0, 27.5, 4]], 1.04, 20);
    o.oeuf(C, [-4, 1.2, 28.6], [8.5, 9.4, 7], 0, 16);                          // selle
    o.oeuf(C, [-18, 0, 28.4], [6.4, 7.4, 6], 18, 14);                          // naissance de la queue
    o.membre(B, [[-20, 0, 30, 2.8], [-26, 0, 36, 2.1], [-27.5, 0, 42, 1.6], [-26.8, 0, 45.5, 0.8]]);
    for (const s of [-1, 1]) {
      o.membre(B, [[13, s * 5.6, 22, 3.7], [13.6, s * 5.8, 12, 2.4], [14, s * 5.8, 2.6, 2.1]]);
      o.oeuf(B, [15.6, s * 5.8, 2.1], [3.4, 2.7, 2.1]);
      o.membre(B, [[-12, s * 5.8, 24, 5.4], [-15.5, s * 6.4, 17, 4], [-18.5, s * 6.4, 10.5, 2.4], [-15, s * 6.4, 2.6, 2]]);
      o.oeuf(B, [-13.4, s * 6.4, 2.1], [3.4, 2.7, 2.1]);
    }
    o.membre(B, [[15.5, 0, 28, 7], [20, 0, 34, 5.4], [23.5, 0, 39, 5]], 1, 14);   // encolure
    o.oeuf(B, [26.5, 0, 42], [7.6, 6.4, 6.5], 0, 16);
    o.membre(B, [[30, 0, 41, 4.3], [34.5, 0, 39.6, 3], [38, 0, 39.2, 2.3]], 0.85, 12);
    o.oeuf("truffe", [38.8, 0, 40], [1.7, 2, 1.5], 0, 10);
    o.membre("truffe", [[31.5, 0, 37.8, 2.2], [36.8, 0, 37.5, 1.3]], 0.25, 10);     // babines
    for (const s of [-1, 1]) {
      o.oeuf(C, [25.9, s * 3.1, 42.6], [6.8, 4, 5.5], 0, 14);                   // masque
      o.oeuf("truffe", [32.4, s * 4.7, 43.4], [1.1, 0.9, 1.1], 0, 8);
      // oreilles dressées à la base, pointes retombant vers l'avant
      o.membre(C, [[23.5, s * 4.6, 45.5, 3.4], [24.5, s * 6.1, 49.3, 2.7], [27.5, s * 7.2, 48.4, 1.6], [29.4, s * 7.8, 45.6, 0.4]], 0.45, 10);
    }
  });
};
