// Luminaires choisis par le propriétaire (fiches luminaire.fr, dossier "luminaires"), posés sous un plafond à 2,50 m
// (cote du plan Schmidt). Le plafond n'est pas dessiné : ils apparaissent suspendus au-dessus des murs coupés à 2 m.
// Encombrements des fiches ; formes, longueurs non publiées, orientation des spots et emplacements précis supposés.
// Coordonnées en mm. Renvoie les sources de lumière de la simulation de nuit : [x, y, z, intensité].
module.exports = function luminaires(maille) {
  const PLAFOND = 2500, BALISE = "Luminaires";
  let n = 0;
  const plus = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
  const unite = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
  const vect = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const pose = (nom, tri, mat) => maille("LU" + String(++n).padStart(3, "0"), nom, "luminaire", tri, mat, BALISE, true);
  // ombre de contact au plafond autour de chaque fixation (visite à pied) : on voit que l'appareil y est posé
  const ombres = [];
  // faisceaux pour le calcul de lumière : [x, y, z, direction x, y, z, puissance relative, demi-ouverture en degrés, rayon de la source]
  const spots = []; let faisceau = [1, 45];
  const eclairer = (p, d, r) => spots.push([...p.map(Math.round), ...unite(d).map(v => Math.round(v * 1000) / 1000), ...faisceau, Math.round(r)]);
  const ombre = coins => { for (let i = 1; i < coins.length - 1; i++) for (const p of [coins[0], coins[i], coins[i + 1]]) ombres.push(Math.round(p[0]), Math.round(p[1])); };
  // cylindre fermé entre deux points
  const cyl = (nom, a, b, r, mat, pans = 20) => {
    const d = unite(plus(b, a, -1)), e = unite(vect(d, Math.abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), f = vect(d, e);
    const cercle = c => [...Array(pans)].map((_, i) => { const t = 2 * Math.PI * i / pans; return plus(plus(c, e, r * Math.cos(t)), f, r * Math.sin(t)); });
    const A = cercle(a), B = cercle(b), tri = [];
    if (a[2] === PLAFOND && a[0] === b[0] && a[1] === b[1]) ombre([...Array(28)].map((_, i) => { const t = 2 * Math.PI * i / 28; return [a[0] + (r + 32) * Math.cos(t), a[1] + (r + 32) * Math.sin(t)]; }));
    for (let i = 0; i < pans; i++) {
      const j = (i + 1) % pans;
      tri.push([A[i], A[j], B[j]], [A[i], B[j], B[i]], [a, A[j], A[i]], [b, B[i], B[j]]);
    }
    pose(nom, tri, mat);
  };
  // pavé fermé : centre en plan, direction u de la longueur, longueur, largeur, altitudes
  const pave = (nom, c, u, long, large, z0, z1, mat) => {
    const v = [-u[1], u[0]], pt = (a, b, z) => [c[0] + u[0] * a + v[0] * b, c[1] + u[1] * a + v[1] * b, z];
    const coins = [[-long / 2, -large / 2], [long / 2, -large / 2], [long / 2, large / 2], [-long / 2, large / 2]];
    const A = coins.map(([a, b]) => pt(a, b, z0)), B = coins.map(([a, b]) => pt(a, b, z1)), tri = [];
    if (z1 === PLAFOND) ombre(coins.map(([a, b]) => pt(a + Math.sign(a) * 30, b + Math.sign(b) * 30, z1)));
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; tri.push([A[i], A[j], B[j]], [A[i], B[j], B[i]]); }
    tri.push([A[0], A[2], A[1]], [A[0], A[3], A[2]], [B[0], B[1], B[2]], [B[0], B[2], B[3]]);
    pose(nom, tri, mat);
  };
  // tête de spot : tige depuis l'attache, corps cylindrique dirigé selon d, ampoule affleurante
  const tete = (nom, attache, d, long, r, tige = 25) => {
    const dir = unite(d), pivot = plus(attache, [0, 0, -tige]);
    cyl(nom + " - rotule", attache, pivot, 9, "luminaire blanc", 12);
    const dos = plus(pivot, dir, -long * 0.3), face = plus(pivot, dir, long * 0.7);
    cyl(nom + " - corps", dos, face, r, "luminaire blanc");
    cyl(nom + " - ampoule", face, plus(face, dir, 3), r * 0.78, "ampoule");
    eclairer(plus(face, dir, 6), dir, r * 0.78);
  };
  const lumieres = [], eclaire = (x, y, z, i) => lumieres.push([Math.round(x), Math.round(y), z, i]);
  const deg = Math.PI / 180;

  // 1. Séjour, devant la télévision : Sean, rail de 130 x 6 cm à 6 spots (H 12,7 cm), parallèle au mur de la télé,
  // spots orientés en tous sens sauf vers elle
  {
    const u = [0.9507, 0.3103], dos = [0.3103, -0.9507], c = [11777 + dos[0] * 950 + u[0] * 300, 8179 + dos[1] * 950 + u[1] * 300];
    pave("Spots Sean - rail", c, u, 1300, 60, PLAFOND - 25, PLAFOND, "luminaire blanc");
    faisceau = [0.6, 38];
    [-75, 35, -20, 60, 5, -50].forEach((angle, i) => {
      const a = -570 + i * 228, t = angle * deg, h = [dos[0] * Math.cos(t) + u[0] * Math.sin(t), dos[1] * Math.cos(t) + u[1] * Math.sin(t)];
      tete("Spots Sean " + (i + 1), [c[0] + u[0] * a, c[1] + u[1] * a, PLAFOND - 25], [h[0] * 0.65, h[1] * 0.65, -0.76], 80, 30);
    });
    for (const a of [-420, 0, 420]) eclaire(c[0] + u[0] * a + dos[0] * 150, c[1] + u[1] * a + dos[1] * 150, 2250, 0.55);
  }

  // 2. Au-dessus de la table à manger : Arcchio à lentilles, 3 spots (le même qu'en chambre 2), dans l'axe de la
  // baie ; il remplace le plafonnier EGLO Barbano-Z prévu d'abord
  {
    const c = [14460, 3409], u = unite([-0.3099, 0.9508]);
    pave("Spots table - socle", c, u, 340, 90, PLAFOND - 25, PLAFOND, "luminaire blanc");
    faisceau = [0.75, 42];
    [-115, 0, 115].forEach((a, i) => tete("Spot table " + (i + 1), [c[0] + u[0] * a, c[1] + u[1] * a, PLAFOND - 25], [u[0] * a / 300, u[1] * a / 300, -1], 65, 50, 18));
    eclaire(c[0], c[1], 2250, 1.4);
  }

  // 3. Cuisine : Arcchio Rotari 1 lampe (ø 12,5 cm, H 12,8 cm) x 4 : les trois points au plafond du plan Schmidt,
  // à 38 cm du mur du plan de travail, et un au-dessus de l'îlot
  faisceau = [1.05, 48];
  [[11249, 687, [0, -0.35]], [12799, 687, [0, -0.35]], [14829 - 280, 687, [0, -0.35]], [12579, 2607, [0, 0]]].forEach(([x, y, v], i) => {
    const nom = "Spot Rotari " + (i + 1);
    cyl(nom + " - socle", [x, y, PLAFOND], [x, y, PLAFOND - 22], 62.5, "luminaire blanc");
    tete(nom, [x, y, PLAFOND - 22], [v[0], v[1], -1], 90, 55, 20);
    eclaire(x, y + (i < 3 ? 120 : 0), 2250, 0.85);
  });

  // 4. Chambre 1 : Arcchio Brinja angulaire, 4 spots GU10, rail parallèle à la façade sur le jardin
  {
    const u = unite([13674 - 12351, 9477 - 13533]), dedans = [u[1], -u[0]];          // normale vers l'intérieur
    const mur = [(13674 + 12351) / 2, (9477 + 13533) / 2], c = [mur[0] + dedans[0] * 950, mur[1] + dedans[1] * 950];
    pave("Spots Brinja - rail", c, u, 800, 45, PLAFOND - 30, PLAFOND, "luminaire blanc");
    faisceau = [0.8, 40];
    [-1, 1, -1, 1].forEach((s, i) => {
      const a = -315 + i * 210;
      tete("Spots Brinja " + (i + 1), [c[0] + u[0] * a, c[1] + u[1] * a, PLAFOND - 30], [dedans[0] * 0.55 * s, dedans[1] * 0.55 * s, -0.83], 85, 35);
    });
    for (const a of [-250, 250]) eclaire(c[0] + u[0] * a, c[1] + u[1] * a, 2250, 0.7);
  }

  // 5. Chambre 2, au plafond : Arcchio à lentilles, 3 spots (H 10,3 cm, l 10 cm)
  {
    const c = [7880, 12150], u = [1, 0];
    pave("Spots à lentilles - socle", c, u, 340, 90, PLAFOND - 25, PLAFOND, "luminaire blanc");
    faisceau = [0.7, 44];
    [-115, 0, 115].forEach((a, i) => tete("Spot à lentille " + (i + 1), [c[0] + a, c[1], PLAFOND - 25], [a / 300, 0, -1], 65, 50, 18));
    eclaire(c[0], c[1], 2250, 1.3);
  }

  // 6. Chambre 2, au mur au-dessus du bureau : LOOM Design Aim 2 lampes (H 15 cm, l 10 cm), centre à 1,65 m
  {
    const x = 9446, y = 12713, z = 1650;
    cyl("Spot Aim - socle", [x, y, z + 25], [x - 24, y, z + 25], 50, "luminaire blanc");
    pave("Spot Aim - bras", [x - 39, y], [0, 1], 150, 24, z + 15, z + 35, "luminaire blanc");
    faisceau = [0.4, 42];
    [-60, 60].forEach((dy, i) => tete("Spot Aim " + (i + 1), [x - 63, y + dy, z + 20], [-0.55, 0, -0.84], 80, 38, 15));
    eclaire(x - 280, y, 1500, 0.65);
  }

  // Entrée et couloir : les 4 « SPOTLED » du plan électrique (27/05/2026), avec, à la demande du propriétaire, le même
  // Rotari que sur l'îlot (le plan prévoit des spots encastrés dans un faux plafond, non dessiné ici)
  faisceau = [0.9, 52];
  [[8897, 10040], [8897, 8145], [8897, 6270], [6330, 5780]].forEach(([x, y], i) => {
    const nom = "Spot Rotari couloir " + (i + 1);
    cyl(nom + " - socle", [x, y, PLAFOND], [x, y, PLAFOND - 22], 62.5, "luminaire blanc");
    tete(nom, [x, y, PLAFOND - 22], [0, 0, -1], 90, 55, 20);
    eclaire(x, y, 2250, 0.75);
  });

  // Salle d'eau et WC : les 3 « SPOTLED » du plan électrique, même Rotari. Dans la réalité, au-dessus de la douche,
  // il faut un appareil adapté aux pièces d'eau (indice de protection) : à voir avec l'électricien.
  faisceau = [0.75, 52];
  [[7650, 10040], [7650, 8845], [7650, 8190]].forEach(([x, y], i) => {
    const nom = "Spot Rotari salle d'eau " + (i + 1);
    cyl(nom + " - socle", [x, y, PLAFOND], [x, y, PLAFOND - 22], 62.5, "luminaire blanc");
    tete(nom, [x, y, PLAFOND - 22], [0, 0, -1], 90, 55, 20);
    eclaire(x, y, 2250, 0.6);
  });

  // Terrasse : les 4 « OMEGALED 18 W » du plan électrique, aux emplacements du plan (environ 1,10 m devant la façade).
  // Le plan les suppose fixés sous un débord qui n'est pas dessiné ici ; forme et diamètre (30 cm) supposés.
  [[14489, 11551], [15184, 9396], [15879, 7253], [16575, 5123]].forEach(([x, y], i) => {
    const nom = "Éclairage terrasse OMEGALED " + (i + 1);
    cyl(nom + " - corps", [x, y, PLAFOND - 1], [x, y, PLAFOND - 62], 150, "luminaire blanc", 32);
    cyl(nom + " - diffuseur", [x, y, PLAFOND - 62], [x, y, PLAFOND - 70], 125, "ampoule", 32);
    eclaire(x, y, 2350, 1.3); faisceau = [1.5, 90]; eclairer([x, y, PLAFOND - 72], [0, 0, -1], 125);
  });

  // Massif fleuri : 8 spots à piquet 12 V au bord de la pelouse, inclinés vers les plantes et la haie ou la clôture
  // (proposition retenue par le propriétaire ; position [x, y] et direction vers le massif)
  [[26158, 9282, 0.814, 0.582], [26331, 7546, 0.964, 0.268], [26621, 5822, 0.97, 0.244], [26874, 4244, 0.97, 0.241],
   [25272, 3727, 0.265, -0.964], [23500, 3476, 0.189, -0.982], [21754, 3146, 0.104, -0.995], [20066, 2526, 0.169, -0.986]].forEach(([x, y, u, v], i) => {
    const nom = "Spot de massif " + (i + 1), d = unite([u, v, 0.75]), pivot = [x, y, 140];
    const dos = plus(pivot, d, -35), face = plus(pivot, d, 65);
    cyl(nom + " - piquet", [x, y, 0], pivot, 9, "luminaire noir", 10);
    cyl(nom + " - corps", dos, face, 38, "luminaire noir");
    cyl(nom + " - ampoule", face, plus(face, d, 3), 31, "ampoule");
    faisceau = [0.45, 46]; eclairer(plus(face, d, 6), d, 31);
    eclaire(x + u * 450, y + v * 450, 420, 0.95);
  });

  // éclairage déjà présent dans la maquette : miroir de la salle d'eau
  eclaire(6560, 8960, 1550, 0.65);
  lumieres.ombres = ombres; lumieres.spots = spots;
  return lumieres;
};
