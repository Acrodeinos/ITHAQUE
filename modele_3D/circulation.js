// Calque des circulations (vue Plan) : largeur libre entre murs et meubles, dans le logement et sur la terrasse.
// La surface est découpée en cases de 4 cm. Pour chaque seuil de largeur, on retient les cases qu'un disque de ce
// diamètre peut atteindre ; les recoins d'angle droit comptent avec le passage qui les borde. Les portes intérieures
// sont supposées ouvertes, les fenêtres et portes-fenêtres fermées. Valeurs indicatives, à quelques centimètres près.
module.exports = function circulation(objets, rooms) {
  const PAS = 40, PIECES = ["Chambre 2", "Chambre 1", "Entrée + circulation", "Salle d'eau", "Espace de vie", "Terrasse"];
  const pieces = rooms.filter(r => PIECES.includes(r.nom));
  const tous = pieces.flatMap(r => r.contour);
  const x0 = Math.floor(Math.min(...tous.map(p => p[0])) - 240), y0 = Math.floor(Math.min(...tous.map(p => p[1])) - 240);
  const nx = Math.ceil((Math.max(...tous.map(p => p[0])) + 240 - x0) / PAS), ny = Math.ceil((Math.max(...tous.map(p => p[1])) + 240 - y0) / PAS);
  const N = nx * ny, centre = (i, j) => [x0 + (i + 0.5) * PAS, y0 + (j + 0.5) * PAS];
  const dans = (p, [x, y]) => p.reduce((c, a, k) => { const b = p[(k + 1) % p.length]; return (a[1] > y) != (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0] ? !c : c; }, false);
  const remplir = (cible, poly) => {
    const X = poly.map(p => p[0]), Y = poly.map(p => p[1]), borne = (v, n) => Math.max(0, Math.min(n - 1, v));
    for (let i = borne(Math.floor((Math.min(...X) - x0) / PAS), nx); i <= borne(Math.floor((Math.max(...X) - x0) / PAS), nx); i++)
      for (let j = borne(Math.floor((Math.min(...Y) - y0) / PAS), ny); j <= borne(Math.floor((Math.max(...Y) - y0) / PAS), ny); j++)
        if (dans(poly, centre(i, j))) cible[j * nx + i] = 1;
  };

  // logement et terrasse, élargis de 12 cm pour franchir l'épaisseur des cloisons au droit des portes
  const interieur = new Uint8Array(N), permis = new Uint8Array(N);
  for (const r of pieces) remplir(interieur, r.contour);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (interieur[j * nx + i])
    for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (a * a + b * b <= 10 && i + a >= 0 && i + a < nx && j + b >= 0 && j + b < ny) permis[(j + b) * nx + i + a] = 1;

  // obstacles : tout volume entre 10 cm et 1,20 m du sol
  const HORS = ["porte de garage", "porte", "portillon", "marquage", "seuil", "pièce", "peinture", "appareillage", "herbacée", "massif", "vêtement"];
  const obstacle = new Uint8Array(N);
  for (const o of objets) {
    // le dressing est ouvert entre ses montants : son rail haut porte l'emprise du meuble fermé
    const meubleFerme = !!o.emprise; if (o.po == 2) continue;                // tiroirs tirés : dessinés seulement dressing ouvert
    if (!meubleFerme && (o.balise == "Cuisine réseaux" || !(o.z1 > 100 && o.z0 < 1200) || HORS.includes(o.type))) continue;
    remplir(obstacle, o.emprise || o.base);
    const X = o.base.map(p => p[0]), Y = o.base.map(p => p[1]);
    // les volumes très minces (vitrages, parois) passeraient entre les centres des cases : on suit leur contour
    let aire = 0, tour = 0;
    o.base.forEach((a, k) => { const b = o.base[(k + 1) % o.base.length]; aire += a[0] * b[1] - b[0] * a[1]; tour += Math.hypot(b[0] - a[0], b[1] - a[1]); });
    if (Math.abs(aire) / tour < 60) o.base.forEach((a, k) => {
      const b = o.base[(k + 1) % o.base.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 15);
      for (let t = 0; t <= n; t++) {
        const i = Math.floor((a[0] + (b[0] - a[0]) * t / n - x0) / PAS), j = Math.floor((a[1] + (b[1] - a[1]) * t / n - y0) / PAS);
        if (i >= 0 && i < nx && j >= 0 && j < ny) obstacle[j * nx + i] = 1;
      }
    });
  }

  // distance de chaque case à l'obstacle le plus proche (transformée euclidienne exacte, ligne puis colonne)
  const INF = 1e12, carre = new Float64Array(N).map((_, k) => (obstacle[k] ? 0 : INF));
  const passe = (n, lire, ecrire) => {
    const f = Array.from({ length: n }, (_, q) => lire(q)), v = [0], z = [-INF, INF];
    for (let q = 1; q < n; q++) {
      const croise = p => (f[q] + q * q - f[p] - p * p) / (2 * q - 2 * p);
      let s = croise(v[v.length - 1]);
      while (s <= z[v.length - 1]) { v.pop(); z.pop(); s = croise(v[v.length - 1]); }
      z[v.length] = s; v.push(q); z[v.length] = INF;
    }
    for (let q = 0, k = 0; q < n; q++) { while (z[k + 1] < q) k++; ecrire(q, (q - v[k]) ** 2 + f[v[k]]); }
  };
  for (let i = 0; i < nx; i++) passe(ny, j => carre[j * nx + i], (j, d) => (carre[j * nx + i] = d));
  for (let j = 0; j < ny; j++) passe(nx, i => carre[j * nx + i], (i, d) => (carre[j * nx + i] = d));
  const rayon = new Float64Array(N).map((_, k) => (obstacle[k] ? 0 : Math.sqrt(carre[k]) * PAS - PAS / 2));

  const libre = k => permis[k] && !obstacle[k];
  // classes : 1 = moins de 60 cm, 2 = de 60 à 90 cm, 3 = 90 cm et plus (interstices de moins de 25 cm ignorés)
  const classe = new Uint8Array(N);
  [250, 600, 900].forEach((largeur, n) => {
    const R = largeur / 2, portee = R * 1.42, d = new Float64Array(N).fill(INF), files = [[]];
    for (let k = 0; k < N; k++) if (libre(k) && rayon[k] >= R - PAS / 2) { d[k] = 0; files[0].push(k); }
    for (let f = 0; f < files.length; f++) for (const k of files[f] || []) {
      const i = k % nx, j = (k - i) / nx;
      classe[k] = n + 1;
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
        const u = i + a, v = j + b, q = v * nx + u;
        if (u < 0 || v < 0 || u >= nx || v >= ny || !libre(q)) continue;
        const nd = d[k] + Math.hypot(a, b) * PAS;
        if (nd <= portee && nd < d[q] - 1e-6) { d[q] = nd; const rang = Math.floor(nd / PAS) + 1; (files[rang] || (files[rang] = [])).push(q); }
      }
    }
  });

  // dans chaque pièce, le plus grand cercle libre : l'espace de manœuvre d'un fauteuil roulant demande 1,50 m
  const cercles = pieces.map(r => {
    let meilleur = -1, ou = 0;
    const dedans = new Uint8Array(N); remplir(dedans, r.contour);
    for (let k = 0; k < N; k++) if (dedans[k] && !obstacle[k] && rayon[k] > meilleur) { meilleur = rayon[k]; ou = k; }
    return { n: r.nom, p: centre(ou % nx, Math.floor(ou / nx)).map(Math.round), d: Math.round(2 * meilleur) };
  });

  // étranglements courts (portes, passage entre deux meubles) : le balayage ci-dessus les franchit sans les voir.
  // Ce sont les cols de la carte des distances : à égale distance de deux obstacles qui se font face, avec plus de
  // place de part et d'autre. On repeint alors la ligne qui va d'un obstacle à l'autre.
  const case_ = (i, j) => (i >= 0 && j >= 0 && i < nx && j < ny ? j * nx + i : -1);
  const cols = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i;
    if (!libre(k) || rayon[k] < 105 || rayon[k] >= 450) continue;
    for (const [a, b] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
      const pas = Math.hypot(a, b) * PAS;
      const bout = s => {                                        // distance à l'obstacle en suivant (a, b)
        for (let t = 1; t * pas <= rayon[k] + 2.5 * PAS; t++) { const q = case_(i + s * a * t, j + s * b * t); if (q < 0) return null; if (obstacle[q]) return t; }
        return null;
      };
      const plus = bout(1), moins = bout(-1);
      if (!plus || !moins) continue;
      if ([-1, 1].some(s => { const q = case_(i + s * a, j + s * b); return q < 0 || rayon[q] > rayon[k] + 1; })) continue;
      // en travers : la place s'élargit des deux côtés à moins de 40 cm
      const elargit = s => {
        for (let t = 1; t * pas <= 400; t++) { const q = case_(i - s * b * t, j + s * a * t); if (q < 0 || obstacle[q] || rayon[q] < rayon[k] - 1) return false; if (rayon[q] > rayon[k] + PAS / 2) return true; }
        return false;
      };
      if (!elargit(1) || !elargit(-1)) continue;
      const largeur = (plus + moins - 1) * pas;
      if (largeur >= 250 && largeur < 890) cols.push({ i, j, a, b, plus, moins, c: largeur < 595 ? 1 : 2 });
    }
  }
  for (const { i, j, a, b, plus, moins, c } of cols)
    for (let t = 1 - moins; t < plus; t++) for (let v = -2; v <= 2; v++) {
      const q = case_(i + a * t - Math.round(b * v / Math.hypot(a, b)), j + b * t + Math.round(a * v / Math.hypot(a, b)));
      if (q >= 0 && libre(q) && classe[q] > c) classe[q] = c;
    }

  // contrôle : classe relevée au milieu des portes intérieures
  const releve = ([x, y]) => classe[case_(Math.floor((x - x0) / PAS), Math.floor((y - y0) / PAS))];

  // codage par plages : [classe, longueur, classe, longueur, …]
  const plages = [];
  for (let k = 0; k < N; k++) { const c = libre(k) ? classe[k] : 0; if (plages.length && plages[plages.length - 2] === c) plages[plages.length - 1]++; else plages.push(c, 1); }
  return { x: x0, y: y0, pas: PAS, nx, ny, r: plages, c: cercles, releve };
};
