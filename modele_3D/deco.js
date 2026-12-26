// Décoration demandée par le propriétaire : vase, trois fleurs et bougie sur la commode, coupe de fruits sur l'îlot.
// Formes, teintes et emplacements supposés.
module.exports = function deco(ajoute, maille, mm, K) {
  const pt = (u, v) => [346 + u / K, 145.3 + v / K];                       // repère de cuisine.js (mm)
  const P = (u, v, z) => [...mm(pt(u, v)), z];
  let n = 0;
  const pose = (nom, mat, tri, fin = true) => maille("DEC" + String(++n).padStart(2, "0"), nom, "herbacée", tri, mat, "Mobilier", fin);
  // volume de révolution autour de la verticale passant par (u, v) : profil [rayon, hauteur] parcouru de bas en haut
  // par l'extérieur (puis, pour un creux, redescendant par l'intérieur)
  const tour = (u, v, profil, seg) => {
    const R = profil.map(([r, z]) => [...Array(seg)].map((_, k) => { const t = k / seg * 2 * Math.PI; return P(u + r * Math.cos(t), v + r * Math.sin(t), z); }));
    const tri = [], h = R.length - 1, bas = P(u, v, profil[0][1]), haut = P(u, v, profil[h][1]);
    for (let k = 0; k < seg; k++) {
      const j = (k + 1) % seg;
      for (let i = 0; i < h; i++) tri.push([R[i][k], R[i][j], R[i + 1][j]], [R[i][k], R[i + 1][j], R[i + 1][k]]);
      tri.push([bas, R[0][j], R[0][k]], [haut, R[h][k], R[h][j]]);
    }
    return tri;
  };
  const boule = (u, v, z, r, h = r, seg = 10) => tour(u, v, [-1.35, -0.9, -0.45, 0, 0.45, 0.9, 1.35].map(a => [r * Math.cos(a), z + h * Math.sin(a)]), seg);
  const tube = (pts, r, seg = 4) => {                                      // tige ou banane : sections horizontales ou en travers
    const R = pts.map(([u, v, z, k = 1]) => [...Array(seg)].map((_, j) => { const t = j / seg * 2 * Math.PI; return P(u + r * k * Math.cos(t), v + r * k * Math.sin(t), z); }));
    const tri = [], h = R.length - 1, c = i => [0, 1, 2].map(d => R[i].reduce((s, p) => s + p[d], 0) / seg), b = c(0), e = c(h);
    for (let j = 0; j < seg; j++) {
      const l = (j + 1) % seg;
      for (let i = 0; i < h; i++) tri.push([R[i][j], R[i][l], R[i + 1][l]], [R[i][j], R[i + 1][l], R[i + 1][j]]);
      tri.push([b, R[0][l], R[0][j]], [e, R[h][j], R[h][l]]);
    }
    return tri;
  };
  const lame = (a, b, large, ep) => {                                      // feuille ou pétale : losange épais de a vers b
    const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, t = [-d[1] / l * large, d[0] / l * large];
    const m = [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * 0.58);
    const S = [P(...a), P(m[0] + t[0], m[1] + t[1], m[2]), P(...b), P(m[0] - t[0], m[1] - t[1], m[2])], H = P(m[0], m[1], m[2] + ep), B = P(m[0], m[1], m[2] - ep);
    const tri = [];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; tri.push([S[i], S[j], H], [S[j], S[i], B]); }
    return tri;
  };

  // ---- vase en céramique sur la commode (dessus à 850 mm), vers son extrémité nord ----
  const U = 200, V = 3800, Z = 850;
  pose("Vase", "céramique blanche", tour(U, V, [[48, Z], [78, Z + 35], [88, Z + 90], [74, Z + 150], [40, Z + 200], [32, Z + 235], [42, Z + 260], [34, Z + 262], [24, Z + 236]], 16));
  const tiges = [], feuilles = [], blanc = [], rose = [], coeurs = [];
  for (const [du, dv, z, petales] of [[25, -115, Z + 480, blanc], [75, 25, Z + 570, rose], [-5, 135, Z + 445, blanc]]) {
    const pied = [U, V, Z + 210], tete = [U + du, V + dv, z];
    const milieu = [U + du * 0.3, V + dv * 0.3, Z + 210 + (z - Z - 210) * 0.55];
    tiges.push(...tube([pied, milieu, tete], 6));
    for (let i = 0; i < 8; i++) {                                           // corolle tournée vers la pièce
      const a = i / 8 * 2 * Math.PI, c = [tete[0] + 8, tete[1], tete[2] + 4];
      petales.push(...lame(c, [c[0] + 8 * Math.cos(a), c[1] + 66 * Math.cos(a), c[2] + 66 * Math.sin(a)], 30, 7));
    }
    coeurs.push(...boule(tete[0] + 20, tete[1], tete[2] + 4, 18, 18, 8));
    const s = Math.sign(dv) || 1;
    feuilles.push(...lame(milieu, [milieu[0] + 30, milieu[1] - s * 105, milieu[2] + 45], 27, 5));
  }
  pose("Tiges", "feuillage sombre", tiges); pose("Feuilles", "feuillage", feuilles);
  pose("Fleurs blanches", "fleur blanche", blanc); pose("Fleur rose", "fleur rose", rose); pose("Cœurs des fleurs", "fruit citron", coeurs);

  // ---- coupe de fruits sur l'îlot (plan à 920 mm) ----
  const x = 2300, y = 2105, z = 920;
  pose("Coupe", "grès clair", tour(x, y, [[75, z], [80, z + 12], [140, z + 38], [185, z + 88], [172, z + 88], [130, z + 48], [70, z + 28]], 24));
  const fruit = (mat, tri) => pose("Fruits", mat, tri);
  fruit("fruit orange", [...boule(x - 70, y - 45, z + 82, 45), ...boule(x + 22, y + 72, z + 82, 43), ...boule(x - 8, y + 8, z + 140, 42)]);
  fruit("fruit pomme rouge", [...boule(x + 62, y - 55, z + 82, 43, 40), ...boule(x - 78, y + 48, z + 84, 40, 38)]);
  fruit("fruit pomme verte", [...boule(x + 90, y + 22, z + 86, 41, 39), ...boule(x - 2, y - 88, z + 82, 39, 37)]);
  fruit("fruit citron", boule(x + 58, y - 8, z + 133, 44, 28));
  const banane = d => tube([...Array(7)].map((_, i) => { const t = i / 6 * 2 - 1; return [x - 62 + d + 38 * t * t, y + t * 105, z + 135 + 28 * t * t + d * 0.15, 1 - 0.62 * t * t * t * t]; }), 19, 6);
  fruit("fruit citron", [...banane(0), ...banane(-38)]);
  pose("Queues des fruits", "bois foncé", [...tube([[x - 8, y + 8, z + 180], [x - 6, y + 10, z + 194]], 5), ...tube([[x + 62, y - 55, z + 120], [x + 66, y - 53, z + 140]], 4), ...tube([[x + 90, y + 22, z + 123], [x + 93, y + 24, z + 142]], 4)]);

  // ---- bougie à trois mèches sur la commode, à côté du vase : pot de 12 cm de diamètre et 10 cm de haut ----
  // maillage au demi-millimètre, pour que le bord du pot et les mèches restent nets
  const BU = 225, BV = 3560, CIRE = Z + 77, FIN = .5;
  pose("Bougie - pot", "pot de bougie", tour(BU, BV, [[53, Z], [57, Z + 1.5], [59.5, Z + 5], [60, Z + 9], [60, Z + 97], [59, Z + 99.5], [57.5, Z + 100], [56, Z + 99], [55.5, Z + 96.5], [55.5, Z + 68]], 56), FIN);
  // cire : bord remonté contre le pot, surface à peine creusée au milieu
  pose("Bougie - cire", "cire de bougie", tour(BU, BV, [[55, Z + 69], [55, CIRE + 2.5], [53, CIRE + 1], [48, CIRE], [20, CIRE - .5]], 56), FIN);
  // étiquette collée sur le pot, tournée vers la pièce
  const etiquette = [], arc = [...Array(13)].map((_, k) => (k / 12 - .5) * 62 * Math.PI / 180), E = (a, ray, h) => P(BU + ray * Math.cos(a), BV + ray * Math.sin(a), Z + h);
  for (let k = 0; k < 12; k++) {
    const [a, b] = [arc[k], arc[k + 1]], q = (A, B, C, D) => etiquette.push([A, B, C], [A, C, D]);
    q(E(a, 61, 30), E(b, 61, 30), E(b, 61, 68), E(a, 61, 68)); q(E(b, 59.5, 30), E(a, 59.5, 30), E(a, 59.5, 68), E(b, 59.5, 68));
    q(E(a, 61, 68), E(b, 61, 68), E(b, 59.5, 68), E(a, 59.5, 68)); q(E(a, 59.5, 30), E(b, 59.5, 30), E(b, 61, 30), E(a, 61, 30));
    if (!k) q(E(a, 59.5, 30), E(a, 61, 30), E(a, 61, 68), E(a, 59.5, 68));
    if (k == 11) q(E(b, 61, 30), E(b, 59.5, 30), E(b, 59.5, 68), E(b, 61, 68));
  }
  pose("Bougie - étiquette", "étiquette de bougie", etiquette, FIN);
  // trois mèches de coton en triangle, chacune dans un petit bourrelet de cire ; bout noirci, légèrement courbé
  const bourrelets = [], coton = [], bouts = [];
  for (const deg of [0, 120, 240]) {
    const a = deg * Math.PI / 180, mu = BU + 27 * Math.cos(a), mv = BV + 27 * Math.sin(a), c = Math.cos(a + 1.1), s = Math.sin(a + 1.1);
    bourrelets.push(...tour(mu, mv, [[8, CIRE - 2], [7.5, CIRE], [4.5, CIRE + 1], [2.5, CIRE + 2.5]], 14));
    coton.push(...tube([[mu, mv, CIRE], [mu, mv, CIRE + 4], [mu + .5 * c, mv + .5 * s, CIRE + 9]], 2.1, 8));
    bouts.push(...tube([[mu + .5 * c, mv + .5 * s, CIRE + 8, 1.1], [mu + 1.5 * c, mv + 1.5 * s, CIRE + 13, 1.15], [mu + 4 * c, mv + 4 * s, CIRE + 17.5, .8]], 2.1, 8));
  }
  pose("Bougie - cire des mèches", "cire de bougie", bourrelets, FIN);
  pose("Bougie - mèches", "mèche de coton", coton, FIN);
  pose("Bougie - bout des mèches", "mèche noircie", bouts, FIN);
};
