// Entrée de l'immeuble, cage d'escalier, allées, garages voisins, place PMR, portillon et canapé.
// Géométrie relevée sur le plan de masse (1/50) et recalée sur le plan A3 (points PDF) :
//   xA3 = 212,4 + (xm - 1167,1) x 2/3 ; yA3 = 449,4 + (ym - 1201,2) x 2/3
module.exports = function exterieur(ajoute, R, K) {
  const MX = x => 212.4 + (x - 1167.1) * 2 / 3, MY = y => 449.4 + (y - 1201.2) * 2 / 3;
  const compteur = {};
  const pose = (prefixe, nom, balise, type, poly, z0, z1, mat) => {
    compteur[prefixe] = (compteur[prefixe] || 0) + 1;
    ajoute(prefixe + "_" + compteur[prefixe], nom, balise, type, poly, z0, z1, mat);
  };
  const sol = (nom, balise, poly, mat) => pose("SOL", nom, balise, "dalle", poly, -200, 0, mat);

  // ---- Extérieur : chaussée, allée principale, allée d'accès à l'entrée, parvis ----
  const EXT = "Extérieur";
  sol("Chaussée", EXT, R(-165.7, 179.2, -88, 747.1), "chaussée");
  sol("Allée principale pavée", EXT, R(-88, 179.2, -67.4, 747.1), "pavés");
  sol("Chaussée devant les garages", EXT, R(-67.4, 210.7, -42.5, 747.1), "chaussée");
  sol("Allée d'accès à l'entrée", EXT, R(-67.4, 193, 155.9, 210.7), "pavés");
  sol("Parvis sud", EXT, R(-67.4, 179.2, 155.9, 193), "chaussée");
  sol("Parvis nord", EXT, R(-42.5, 210.7, 155.9, 230), "chaussée");
  sol("Dalle abri vélos", EXT, R(-42.5, 230, 155.9, 302.6), "dalle");

  const IMM = "Entrée immeuble";
  const mur = (nom, poly, mat = "façade", balise = IMM) => pose("EN", nom, balise, "mur", poly, 0, 2000, mat);
  const porteFermee = (nom, poly, mat = "porte immeuble", balise = IMM) => pose("PF", nom, balise, "porte fermée", poly, 0, 2000, mat);

  // ---- Chaufferie et station de lavage, à droite de l'accès principal (plan de masse, coordonnées du plan) ----
  // Intérieurs : station de lavage 2,10 x 3,64 m (7,64 m2), chaufferie 2,90 x 3,64 m (10,55 m2).
  // Le mur est de la chaufferie est le mur ouest du hall. Équipements non détaillés au plan : seul le siphon est figuré.
  const LOC = "Locaux communs";
  const masse = (x0, y0, x1, y1) => R(MX(x0), MY(y0), MX(x1), MY(y1));
  sol("Dalle chaufferie et station de lavage", LOC, masse(776.4, 555.8, 1082.4, 795.9), "dalle");
  for (const [x0, x1] of [[776.4, 796.2], [875.5, 1008.8], [1064.5, 1082.4]]) mur("Mur sur le parvis", masse(x0, 784.5, x1, 795.9), "façade", LOC);
  mur("Mur ouest de la station de lavage", masse(776.4, 578.1, 787.5, 784.5), "façade", LOC);
  mur("Refend station de lavage / chaufferie", masse(906.5, 578.1, 918, 784.5), "séparatif", LOC);
  mur("Mur sud chaufferie et station de lavage", masse(776.4, 566.6, 1082.4, 578.1), "séparatif", LOC);
  mur("Doublage sud de la chaufferie", masse(918, 555.8, 1082.4, 566.6), "cloison", LOC);
  mur("Station de lavage - coffre", masse(893.8, 759, 896.4, 784.5), "cloison", LOC);
  mur("Station de lavage - coffre", masse(896.4, 759, 906.5, 761.6), "cloison", LOC);
  // portes représentées ouvertes vers l'intérieur, comme au plan (hauteur arrêtée à 2 m)
  const vantail = (nom, poly) => pose("PL", nom, LOC, "porte", poly, 0, 2000, "porte immeuble");
  vantail("Porte station de lavage - grand vantail", masse(796.2, 736.5, 798.8, 784.5));
  vantail("Porte station de lavage - petit vantail", masse(872.9, 766.8, 875.5, 784.5));
  vantail("Porte chaufferie", masse(1061.9, 731.5, 1064.5, 784.5));
  pose("SI", "Station de lavage - siphon de sol", LOC, "siphon", [...Array(16)].map((_, i) => [MX(847 + 6.2 * Math.cos(i * Math.PI / 8)), MY(681.5 + 6.2 * Math.sin(i * Math.PI / 8))]), 0, 8, "inox");

  // ---- Hall d'immeuble ----
  sol("Dalle hall et escalier", IMM, [[155.9, 22], [301.5, 22], [301.5, 137.8], [333, 137.8], [333, 337], [238.3, 337], [238.3, 302.6], [155.9, 302.6]], "dalle");
  mur("Mur ouest du hall", R(155.9, 29.8, 170.6, 179.2));
  // Porte d'entrée vitrée à deux vantaux (passage 1,58 m)
  const cadre = (nom, type, poly, z0, z1) => pose("ME", nom, IMM, type, poly, z0, z1, "porte immeuble");
  cadre("Porte d'entrée - montant", "porte", R(162, 179.2, 166, 181.2), 0, 2000);
  cadre("Porte d'entrée - montant", "porte", R(162, 237.1, 166, 239.1), 0, 2000);
  cadre("Porte d'entrée - traverse", "porte", R(162, 181.2, 166, 237.1), 1930, 2000);
  cadre("Porte d'entrée - montant central", "porte", R(163, 208.4, 165, 209.9), 0, 1930);
  for (const [a, b] of [[181.2, 208.4], [209.9, 237.1]]) {
    pose("VE", "Porte d'entrée - vitrage", IMM, "porte", R(163.6, a, 164.4, b), 0, 1930, "verre");
    cadre("Porte d'entrée - plinthe", "porte", R(163, a, 163.6, b), 0, 220);
  }
  cadre("Poignée", "porte", R(160.8, 205, 162.2, 206.5), 800, 1300);
  // Châssis vitré fixe à côté de la porte
  for (const y of [239.1, 270, 300.6]) cadre("Châssis - montant", "vitrage fixe", R(162, y, 166, y + 2), 0, 2000);
  for (const [a, b] of [[241.1, 270], [272, 300.6]]) {
    pose("VE", "Châssis vitré fixe", IMM, "vitrage fixe", R(163.6, a, 164.4, b), 60, 1940, "verre");
    cadre("Châssis - traverse", "vitrage fixe", R(162, a, 166, b), 0, 60);
    cadre("Châssis - traverse", "vitrage fixe", R(162, a, 166, b), 1940, 2000);
  }
  // Extrémité sud du hall (porte du logement voisin), local technique et ascenseur
  mur("Mur sud du hall", R(158.9, 22, 176.2, 29.8), "séparatif");
  mur("Mur sud du hall", R(212.4, 22, 226.1, 29.8), "séparatif");
  porteFermee("Porte logement voisin", R(176.2, 25, 212.4, 26.4));
  mur("Local technique", R(226.1, 22, 233.3, 44.4), "séparatif");
  porteFermee("Porte local technique", R(228.9, 44.4, 230.4, 75.9));
  mur("Local technique et ascenseur", R(226.1, 75.9, 233.3, 172.6), "séparatif");
  mur("Local technique", R(233.3, 22, 294.1, 29.8), "séparatif");
  mur("Gaine ascenseur et local technique", R(294.1, 22, 301.5, 172.6), "séparatif");
  mur("Gaine ascenseur", R(233.3, 94.1, 294.1, 101.4), "séparatif");
  porteFermee("Porte ascenseur", R(233.3, 165.8, 263.5, 167.6), "inox");
  porteFermee("Porte ascenseur", R(264, 165.8, 294.1, 167.6), "inox");
  mur("Gaine technique", R(301.5, 137.8, 333, 172.6), "cloison");

  // ---- Cage d'escalier : 18 hauteurs de 17,3 cm (plan), volée droite, quart tournants, volée de retour ----
  pose("EN", "Cage d'escalier - mur ouest", IMM, "mur", R(226.1, 239.1, 238.3, 302.6), 0, 3000, "séparatif");   // 3 m comme M10 à M12
  mur("Local ménage", R(283.9, 239.1, 297.7, 242.9), "cloison");
  mur("Local ménage", R(331.7, 239.1, 333, 242.9), "cloison");
  porteFermee("Porte local ménage", R(297.7, 240.3, 331.7, 241.5));
  mur("Noyau d'escalier", R(283.9, 242.9, 287.5, 291.9), "cloison");
  const droite = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const marches = [
    droite(1206, 885.8, 1273.9, 901.9), droite(1206, 901.9, 1273.9, 918), droite(1206, 918, 1273.9, 934.1), droite(1206, 934.1, 1273.9, 950.2),
    [[1206, 950.2], [1274, 950.2], [1206, 984.9]],
    [[1206, 984.9], [1274, 950.2], [1206, 1029.5]],
    [[1206, 1029.5], [1274, 950.2], [1244, 1032.4], [1206, 1032.4]],
    [[1244, 1032.4], [1274, 950.2], [1274.3, 964.9], [1274.3, 1032.4]],
    [[1274.3, 964.9], [1278, 964.9], [1305.8, 1032.4], [1274.3, 1032.4]],
    [[1278, 964.9], [1279.7, 961], [1347.8, 1032.4], [1305.8, 1032.4]],
    [[1279.7, 961], [1348, 992], [1348, 1032.4], [1347.8, 1032.4]],
    [[1279.7, 961], [1348, 961], [1348, 992]],
    droite(1279.7, 945, 1348, 961), droite(1279.7, 929, 1348, 945), droite(1279.7, 913, 1348, 929), droite(1279.7, 897, 1348, 913), droite(1279.7, 885.8, 1348, 897)];
  marches.forEach((p, i) => {
    const haut = 173 * (i + 1);
    // les premières marches sont pleines ; au-dessus du local ménage ce sont des paillasses de 22 cm
    pose("MA", "Marche " + (i + 1), IMM, "escalier", p.map(([x, y]) => [MX(x), MY(y)]), i < 8 ? 0 : haut - 220, haut, "escalier");
  });

  // ---- Garages voisins G5 et G6 (murs et portes arrêtés à 2 m) ----
  const GAR = "Garage";
  const refend = (poly, nom = "Refend garage") => pose("GV", nom, GAR, "mur", poly, 0, 2000, "séparatif");
  refend(R(-42.5, 302.6, 158.9, 310.2), "Mur sud garage G5");
  refend(R(-42.5, 407.5, -27.47, 415), "Poteau garage");
  refend(R(-27.47, 409.9, 79.13, 412.6));
  refend(R(79.13, 407.5, 90.47, 415), "Poteau garage");
  refend([[90.47, 409.9], [158.9, 409.9], [158.9, 405], [161.5, 405], [161.5, 412.6], [90.47, 412.6]]);
  pose("PG", "Porte garage G5", GAR, "porte de garage", R(-42.5, 310.2, -41.07, 407.5), 0, 2000, "portegarage");
  pose("PG", "Porte garage G6", GAR, "porte de garage", R(-42.5, 415, -41.07, 509.9), 0, 2000, "portegarage");
  sol("Dalle garage G5", GAR, [[-42.5, 302.6], [158.9, 302.6], [158.9, 407.5], [-42.5, 407.5]], "dalle");
  sol("Dalle garage G6", GAR, [[-42.5, 407.5], [158.9, 407.5], [158.9, 405], [183.5, 405], [183.5, 509.9], [-42.5, 509.9]], "dalle");

  // ---- Place de stationnement PMR du logement 2 : 5,25 x 3,30 m ----
  const PMR = "Stationnement PMR";
  sol("Place PMR", PMR, R(-42.5, 622.3, 155.9, 747.1), "place pmr");
  const peint = (nom, poly, z1, mat) => pose("PM", nom, PMR, "marquage", poly, 0, z1, mat);
  peint("Marquage", R(-42.5, 743.3, 155.9, 747.1), 5, "marquage");
  peint("Marquage", R(-42.5, 622.3, -38.7, 743.3), 5, "marquage");

  // ---- Clôture, haie et portillon (1,00 m) entre la place PMR et le jardin : position proposée ----
  const J = "Jardin";
  const clot = (nom, type, poly, z0, z1) => pose("CL", nom, J, type, poly, z0, z1, "clôture");
  clot("Poteau portillon", "poteau", R(155.9, 663, 158.9, 666), 0, 1260);
  clot("Poteau portillon", "poteau", R(155.9, 703.8, 158.9, 706.8), 0, 1260);
  clot("Clôture", "clôture", R(155.9, 658.1, 157.4, 663), 0, 1200);
  clot("Clôture", "clôture", R(155.9, 706.8, 157.4, 772.2), 0, 1200);
  clot("Portillon - traverse", "portillon", R(156.5, 666, 157.9, 703.8), 120, 175);
  clot("Portillon - traverse", "portillon", R(156.5, 666, 157.9, 703.8), 1130, 1185);
  for (let i = 0; i < 10; i++) { const y = 666.3 + i * 4.07; clot("Portillon - barreau", "portillon", R(156.8, y, 157.6, y + 0.8), 175, 1130); }
  clot("Portillon - poignée", "portillon", R(155.4, 698.5, 156.5, 702), 960, 1000);
  // les deux tronçons de haie de part et d'autre du portillon sont dessinés par haie.js
  pose("PA", "Passage pavé du portillon", J, "marquage", R(158.9, 666, 180.5, 703.8), 0, 6, "pavés");

  // ---- Canapé 2,00 x 0,92 m, chambre 2, adossé au mur ouest depuis l'angle de la salle d'eau (hauteurs supposées) ----
  // x : le long de la longueur (du sud au nord) ; y : profondeur, du dossier (contre le mur) vers l'assise
  const M = "Mobilier", x0 = 538, x1 = x0 + 2000 / K, y0 = 195.2 + 15 / K, y1 = y0 + 920 / K, bras = 180 / K, mi = (x0 + x1) / 2;
  const sofa = (nom, a, b, c, d, z0, z1, mat) => pose("CAN", "Canapé - " + nom, M, "canapé", R(b, a, d, c), z0, z1, mat);
  for (const x of [x0 + 1, x1 - 3]) for (const y of [y0 + 1, y1 - 3]) sofa("pied", x, y, x + 2, y + 2, 0, 80, "bois");
  sofa("assise", x0, y0, x1, y1, 80, 300, "canapé");
  sofa("dossier", x0, y0, x1, y0 + 220 / K, 300, 850, "canapé");
  for (const [a, b] of [[x0, x0 + bras], [x1 - bras, x1]]) sofa("accoudoir", a, y0 + 220 / K, b, y1, 300, 620, "canapé");
  for (const [a, b] of [[x0 + bras, mi - 0.15], [mi + 0.15, x1 - bras]]) {
    sofa("coussin d'assise", a, y0 + 340 / K, b, y1 - 0.4, 300, 450, "coussin");
    sofa("coussin de dossier", a, y0 + 220 / K, b, y0 + 340 / K, 300, 780, "coussin");
  }

  // ---- Table de jardin Fatboy "Toní Tablo" anthracite : 220 x 99 x 76 cm (page du dossier "terrasse") ----
  // Parallèle à la façade, centrée dans la largeur de la terrasse, à cheval entre le séjour et la chambre 1,
  // décalée vers le séjour pour garder 65 cm jusqu'à la porte-fenêtre de la chambre 1.
  {
    const xo = y => 437.8 + 0.32587 * (645.2 - y);                         // nu extérieur de la façade est
    const u = [-0.3099, 0.9508], n = [0.9508, 0.3099];                     // le long de la façade, vers le jardin
    const F = [xo(453.1), 453.1], c = [F[0] + n[0] * 1100 / K, F[1] + n[1] * 1100 / K];
    const q = (a, b) => [c[0] + (u[0] * a + n[0] * b) / K, c[1] + (u[1] * a + n[1] * b) / K];
    const T = (nom, poly, z0, z1, mat) => pose("TT", "Table de jardin - " + nom, "Terrasse", "table", poly, z0, z1, mat);
    const rect = (a0, a1, b0, b1) => [q(a0, b0), q(a1, b0), q(a1, b1), q(a0, b1)];
    const rond = (ca, cb, r, k = 10) => [...Array(k)].map((_, i) => q(ca + r * Math.cos(2 * Math.PI * i / k), cb + r * Math.sin(2 * Math.PI * i / k)));
    const L = 1100, l = 495, r = 170;
    const plateau = [[L - r, l - r, 0], [-L + r, l - r, 90], [-L + r, -l + r, 180], [L - r, -l + r, 270]]
      .flatMap(([ca, cb, d]) => [0, 22.5, 45, 67.5, 90].map(e => q(ca + r * Math.cos((d + e) * Math.PI / 180), cb + r * Math.sin((d + e) * Math.PI / 180))));
    T("plateau", plateau, 730, 760, "alu anthracite");
    for (const b of [-385, 345]) T("traverse longue", rect(-950, 950, b, b + 40), 700, 730, "alu anthracite");
    for (const a of [-950, 910]) T("traverse d'extrémité", rect(a, a + 40, -345, 345), 700, 730, "alu anthracite");
    for (const a of [-915, 915]) for (const b of [-350, 350]) T("pied", rond(a, b, 33), 0, 700, "alu anthracite");
    T("bague porte-parasol", rond(0, 0, 45, 14), 760, 763, "inox");
    T("trou porte-parasol", rond(0, 0, 27, 14), 763, 764, "noir");

    // ---- Assises Fatboy "Toní" (pages du dossier "terrasse"), anthracite comme la table ----
    //   2 x Toní Armchair 59,5 x 54,5 x 80,5 cm aux deux petits côtés ; 6 x Toní Chair 51,5 x 54,5 x 80,5 cm sur les longs côtés
    const COUL = "alu anthracite", D2 = 272;                      // demi-profondeur
    let num = 0;
    const assise = (modele, ca, cb, av, bras) => {                  // centre (a, b) et direction "avant" (vers la table)
      const id = ++num, lat = [-av[1], av[0]];
      let m = 0;
      const p = (x, y) => q(ca + lat[0] * x + av[0] * y, cb + lat[1] * x + av[1] * y);
      const piece = (nom, poly, z0, z1) => pose("AS" + id, modele + " " + id + " - " + nom, "Terrasse", "chaise", poly, z0, z1, COUL);
      const tube = (x, y, ray, z0, z1, nom) => piece(nom, [...Array(12)].map((_, i) => p(x + ray * Math.cos(i * Math.PI / 6), y + ray * Math.sin(i * Math.PI / 6))), z0, z1);
      const barre = (x0, y0, x1, y1, e, z0, z1, nom) => { const l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l * e / 2, ny = (x1 - x0) / l * e / 2; piece(nom, [p(x0 + nx, y0 + ny), p(x1 + nx, y1 + ny), p(x1 - nx, y1 - ny), p(x0 - nx, y0 - ny)], z0, z1); };
      // assise ronde : jonc tubulaire et disque perforé
      const CY = 20, an = (r, i) => p(r * Math.cos(i * Math.PI / 12), CY + r * Math.sin(i * Math.PI / 12));
      for (const d of [6, 18]) {                                       // deux demi-anneaux, raccordés à l'avant et à l'arrière
        const demi = r => [...Array(13)].map((_, i) => an(r, d + i));
        piece("jonc d'assise", [...demi(224), ...demi(196).reverse()], 432, 468);
      }
      piece("assise perforée", [...Array(24)].map((_, i) => an(196, i)), 446, 460);
      for (const x of [-165, 165]) {
        tube(x, 178, 19, 0, 432, "pied avant");
        tube(x * 1.18, -232, 19, 0, 805, "pied arrière et montant");
        barre(x * 0.93, -128, x * 1.18, -218, 26, 436, 462, "raccord");
      }
      // dossier cintré : traverses et panneau perforé entre les deux montants
      const cintre = (e, z0, z1, nom) => {                             // arc d'un seul tenant, d'épaisseur e
        const bord = c => [...Array(15)].map((_, i) => { const x = -176 + i * 352 / 14, y = -267 + 35 * (x / 176) ** 2,
          t = 70 * x / 176 ** 2, l = Math.hypot(1, t); return p(x - c * t / l, y + c / l); });
        piece(nom, [...bord(-e / 2), ...bord(e / 2).reverse()], z0, z1);
      };
      cintre(26, 776, 805, "traverse haute"); cintre(12, 628, 776, "dossier perforé"); cintre(26, 605, 628, "traverse basse");
      if (bras) for (const c of [-1, 1]) {
        barre(c * 215, -232, c * 278, -165, 34, 642, 672, "accoudoir");
        barre(c * 278, -165, c * 278, 135, 34, 642, 672, "accoudoir");
      }
    };
    // longs côtés : trois chaises, avant glissé de 25 cm sous le plateau
    // La chaise du milieu côté façade (intérieur) est présentée reculée de 20 cm et pivotée de 18°
    const RECUL = 200, PIVOT = 18 * Math.PI / 180;
    for (const side of [-1, 1]) for (const a of [-620, 0, 620]) {
      const tiree = side < 0 && a === 0, b = side * (l - 250 + D2 + (tiree ? RECUL : 0));
      assise("Chaise", a, b, tiree ? [Math.sin(PIVOT), Math.cos(PIVOT)] : [0, -side], false);
    }
    // petits côtés : un fauteuil à accoudoirs, avant glissé de 20 cm sous le plateau
    for (const side of [-1, 1]) assise("Fauteuil", side * (L - 200 + D2), 0, [-side, 0], true);
  }
};
