// Appareillage électrique et équipements du carnet de suivi, absents jusqu'ici du modèle.
// Positions relevées sur le plan électrique d'exécution (1/50, 10/07/2026, approuvé le 16/07/2026), recalé sur les murs
// du plan A3 (écart de calage inférieur à 15 mm). Les hauteurs ne figurent pas sur le plan : valeurs usuelles supposées.
// Les alimentations de la cuisine sont celles du plan du cuisiniste (cuisine.js) et ne sont pas répétées ici.
// Non modélisés faute de plafond : points lumineux, spots et détecteur de fumée.
module.exports = function electricite(ajoute, K) {
  const H_PRISE = 300, H_INTER = 1100, H_THERMO = 1450, H_SDE = 1150;
  let n = 0;
  const T = 10 / K;                                                              // épaisseur du carrelage mural (salle d'eau)
  const xi = y => 424.3 + 0.32587 * (645.2 - y);                                 // nu intérieur de la façade est
  const EXT = [0.9508, 0.3099];                                                  // normale sortante de la façade est
  // face : point P du nu du mur (point PDF) et normale n vers la pièce ; a : décalage le long du mur, d : saillie (mm)
  const face = (P, nv) => ({ P, n: nv, u: [-nv[1], nv[0]] });
  const q = (f, a, d) => [f.P[0] + (f.u[0] * a + f.n[0] * d) / K, f.P[1] + (f.u[1] * a + f.n[1] * d) / K];
  const vol = (balise, type, nom, f, a0, a1, d0, d1, z0, z1, mat) =>
    ajoute("EL" + String(++n).padStart(3, "0"), nom, balise, type, [q(f, a0, d0), q(f, a1, d0), q(f, a1, d1), q(f, a0, d1)], z0, z1, mat);
  const el = (nom, f, a0, a1, d0, d1, z0, z1, mat) => vol("Électricité", "appareillage", nom, f, a0, a1, d0, d1, z0, z1, mat);
  const eq = (nom, f, a0, a1, d0, d1, z0, z1, mat) => vol("Équipements", "équipement", nom, f, a0, a1, d0, d1, z0, z1, mat);

  // ---- Appareillage encastré (plaque 82 x 82 mm, type Hager Essensya blanc) ----
  const plaque = (nom, f, a, z) => {
    el(nom + " - plaque", f, a - 41, a + 41, 0, 9, z - 41, z + 41, "appareillage");
    el(nom + " - enjoliveur", f, a - 29, a + 29, 9, 11, z - 29, z + 29, "appareillage blanc");
  };
  const prise = (piece, f, a = 0, z = H_PRISE) => { const nom = "Prise 16A - " + piece; plaque(nom, f, a, z); for (const s of [-10, 10]) el(nom + " - alvéole", f, a + s - 3.5, a + s + 3.5, 11, 12, z - 3.5, z + 3.5, "noir"); };
  const inter = (piece, f, a = 0, z = H_INTER) => { const nom = "Interrupteur - " + piece; plaque(nom, f, a, z); el(nom + " - bascule", f, a - 24, a + 24, 11, 14, z - 24, z + 24, "appareillage blanc"); };
  const poussoir = (piece, f, a = 0, z = H_INTER) => { const nom = "Bouton poussoir - " + piece; plaque(nom, f, a, z); el(nom + " - bouton", f, a - 9, a + 9, 11, 15, z - 9, z + 9, "inox"); };
  const rj45 = (piece, f, a = 0, z = H_PRISE) => { const nom = "Prise RJ45 - " + piece; plaque(nom, f, a, z); el(nom + " - connecteur", f, a - 8, a + 8, 11, 12, z - 7, z + 7, "noir"); };
  const thermostat = (piece, f, a = 0) => { const nom = "Thermostat d'ambiance - " + piece; el(nom, f, a - 45, a + 45, 0, 22, H_THERMO - 45, H_THERMO + 45, "appareillage blanc"); el(nom + " - écran", f, a - 28, a + 28, 22, 23, H_THERMO - 2, H_THERMO + 30, "tv écran"); };
  const rang = (liste, f, z) => liste.forEach((poser, i) => poser(f, (i - (liste.length - 1) / 2) * 90, z));
  const P = piece => (f, a, z) => prise(piece, f, a, z), I = piece => (f, a, z) => inter(piece, f, a, z),
    B = piece => (f, a, z) => poussoir(piece, f, a, z), R = piece => (f, a, z) => rj45(piece, f, a, z);

  // ---- Espace de vie ----
  const ouest = y => face([346, y], [1, 0]);                                     // mur de la cage d'escalier
  prise("espace de vie", ouest(339.7)); rang(Array(4).fill(I("espace de vie")), ouest(339.7), H_INTER);
  thermostat("espace de vie", ouest(326.6));
  prise("espace de vie", ouest(264.3));
  const tele = face([402.6, 442.82], [0.3103, -0.9507]);                          // cloison télé, côté séjour
  rang([P("coin télé"), P("coin télé"), R("coin télé"), R("coin télé")], tele, H_PRISE);
  const est = y => face([xi(y), y], [-EXT[0], -EXT[1]]);                          // façade est, côté intérieur
  prise("espace de vie, façade", est(392.1)); prise("espace de vie, près de la gaine", est(246.9));
  prise("espace de vie, mur sud", face([569, 145.3], [0, 1]));
  rang(Array(4).fill(I("salle à manger")), face([545.05, 232.3], [-0.9511, -0.3095]), H_INTER);   // sur la gaine technique
  {// prise de sol : cotée sur le plan à 2,52 m de la cloison télé et 2,00 m du mur de la cage d'escalier
    const f = face([421.6, 348.6], [0, 1]);
    el("Prise de sol - cadre", f, -75, 75, -75, 75, 4, 7, "inox"); el("Prise de sol - couvercle", f, -58, 58, -58, 58, 7, 8, "pied métal");
  }

  // ---- Chambre 1 ----
  const ch1 = y => face([321.3, y], [1, 0]);
  rang([P("chambre 1"), P("chambre 1")], ch1(605.2), H_PRISE); inter("chambre 1", ch1(605.2));
  rang(Array(3).fill(P("chambre 1")), ch1(537.6), H_PRISE); inter("chambre 1", ch1(537.6)); thermostat("chambre 1", ch1(537.6));
  rang([P("chambre 1"), P("chambre 1")], face([421.5, 452.94], [-0.3093, 0.951]), H_PRISE);       // cloison télé, côté chambre
  rang([P("chambre 1"), R("chambre 1")], face([xi(604.2), 604.2], [-EXT[0], -EXT[1]]), H_PRISE);

  // ---- Chambre 2 ----
  const ch2o = face([195.2, 575.1], [1, 0]);
  prise("chambre 2", ch2o); inter("chambre 2", ch2o);
  thermostat("chambre 2", face([263.8, 537.6], [0, 1]));
  const ch2s = face([274, 537.6], [0, 1]);
  rang([I("chambre 2"), I("chambre 2")], ch2s, H_INTER); prise("chambre 2", ch2s);
  rang([P("chambre 2"), P("chambre 2"), P("chambre 2"), P("chambre 2"), R("chambre 2"), R("chambre 2")], face([314.5, 622.9], [-1, 0]), H_PRISE);
  {const f = face([314.5, 589.7], [-1, 0]);
    el("Applique chambre 2 - platine", f, -70, 70, 0, 20, 1640, 1820, "appareillage"); el("Applique chambre 2 - diffuseur", f, -55, 55, 20, 75, 1660, 1800, "led");}

  // ---- Entrée et circulation ----
  const porte = face([222.9, 317.4], [-1, 0]);
  poussoir("entrée", porte); prise("entrée", porte);
  poussoir("circulation", face([324.8, 348.6], [0, 1]));
  const couloirE = face([314.5, 488.3], [-1, 0]);
  poussoir("circulation", couloirE); prise("circulation", couloirE);
  rang([I("salle d'eau, côté couloir"), I("salle d'eau, côté couloir"), B("circulation")], face([273, 495.9], [1, 0]), H_INTER);
  poussoir("sonnette, côté hall", face([226.1, 287.5], [-1, 0]));
  {const f = face([231.1, 348.6], [0, 1]), N = "Visiophone BTicino Classe 100";
    el(N + " - boîtier", f, -75, 75, 0, 26, 1300, 1500, "appareillage blanc"); el(N + " - écran", f, -52, 52, 26, 28, 1390, 1475, "tv écran");
    for (const a of [-35, 0, 35]) el(N + " - touche", f, a - 9, a + 9, 26, 29, 1330, 1348, "inox");}
  {const f = face([252.55, 404.5], [0, -1]), N = "Tableau électrique (GTL 600 x 200)";   // sur toute la hauteur du mur
    eq(N + " - coffret", f, -300, 300, 0, 188, 0, 2000, "appareillage");
    for (const [z0, z1] of [[20, 1147], [1153, 1980]]) { eq(N + " - porte", f, -292, 292, 188, 198, z0, z1, "appareillage blanc"); eq(N + " - poignée", f, 215, 235, 198, 206, (z0 + z1) / 2 - 50, (z0 + z1) / 2 + 50, "inox"); }}

  // ---- Collecteur eau chaude, eau froide et plancher chauffant (niche côté chambre 1) ----
  {const f = face([334.65, 419.2], [0, 1]), N = "Coffret collecteur chauffage et eau";
    eq(N, f, -345, 345, 0, 90, 150, 900, "appareillage"); eq(N + " - porte", f, -325, 325, 90, 96, 170, 880, "appareillage blanc"); eq(N + " - serrure", f, 270, 295, 96, 100, 510, 540, "inox");}

  // ---- Salle d'eau ----
  const sdeP = x => face([x, 449.4 + T], [0, 1]);
  for (const x of [199.2, 205.6]) prise("salle d'eau", sdeP(x), 0, H_SDE);
  {// miroir LED au-dessus du meuble vasque : largeur du meuble (1,20 m), hauteur supposée 0,70 m
    const f = face([195.2 + T, 472.35], [1, 0]), N = "Miroir LED Domao";
    eq(N + " - éclairage", f, -600, 600, 0, 24, 1150, 1850, "led"); eq(N + " - glace", f, -565, 565, 24, 28, 1185, 1815, "glace miroir");}
  {// sèche-serviettes électrique Atlantic 2012, 750 W, blanc : sur la gaine technique, face à la pièce
    const f = face([212.4 + T, 433.3], [1, 0]), N = "Sèche-serviettes Atlantic 750 W";
    for (const a of [-275, 240]) { eq(N + " - montant", f, a, a + 35, 45, 75, 620, 1800, "radiateur"); for (const z of [700, 1700]) eq(N + " - fixation", f, a + 8, a + 27, 0, 45, z, z + 30, "inox"); }
    for (const [base, nb] of [[660, 5], [1060, 5], [1460, 5]]) for (let i = 0; i < nb; i++) eq(N + " - barreau", f, -240, 240, 60, 82, base + i * 68, base + i * 68 + 24, "radiateur");
    eq(N + " - boîtier de commande", f, 205, 290, 40, 80, 540, 620, "appareillage");}

  {// colonne de douche thermostatique Hansgrohe Exclusive Line Top 280, chromée : sur le petit mur du fond de la douche
   // (emplacement indiqué par le propriétaire), centrée dans la largeur ; formes et hauteurs simplifiées, supposées
    const f = face([195.2 + T, (495.75 + 530 - T) / 2], [1, 0]), N = "Colonne de douche Hansgrohe";
    const disque = (nom, a, d, r, z0, z1, mat) => ajoute("EL" + String(++n).padStart(3, "0"), nom, "Équipements", "équipement",
      [...Array(24)].map((_, i) => q(f, a + r * Math.cos(2 * Math.PI * i / 24), d + r * Math.sin(2 * Math.PI * i / 24))), z0, z1, mat);
    eq(N + " - mitigeur thermostatique", f, -180, 180, 30, 95, 980, 1030, "inox");
    for (const a of [-215, 180]) eq(N + " - poignée", f, a, a + 35, 25, 100, 975, 1035, "inox");
    for (const a of [-90, 65]) eq(N + " - raccord mural", f, a, a + 25, 0, 30, 992, 1018, "inox");
    eq(N + " - tube", f, -12, 12, 50, 74, 1030, 2000, "inox");
    eq(N + " - fixation haute", f, -10, 10, 0, 50, 1850, 1870, "inox");
    eq(N + " - bras", f, -12, 12, 74, 410, 1976, 2000, "inox");
    eq(N + " - rotule", f, -18, 18, 382, 418, 1950, 1976, "inox");
    disque(N + " - douche de tête 280 mm", 0, 400, 140, 1936, 1950, "inox");
    eq(N + " - curseur", f, -22, 22, 42, 105, 1420, 1470, "inox");
    eq(N + " - douchette, manche", f, -14, 14, 100, 128, 1400, 1580, "inox");
    disque(N + " - douchette, tête", 0, 125, 55, 1580, 1615, "inox");
    eq(N + " - flexible", f, 96, 108, 55, 67, 720, 980, "inox");
    eq(N + " - flexible", f, 6, 108, 55, 67, 708, 720, "inox");
    eq(N + " - flexible", f, 6, 18, 55, 67, 720, 940, "inox");
    eq(N + " - flexible", f, 6, 18, 67, 114, 928, 940, "inox");
    eq(N + " - flexible", f, 6, 18, 102, 114, 940, 1400, "inox");
  }
  {// étagère d'angle Schlüter-Shelf en inox, 195 x 195 mm : angle du fond, entre le mur de la colonne et le mur noir (supposé)
    const x = 195.2 + T, y = 530 - T, c = 195 / K;
    ajoute("EL" + String(++n).padStart(3, "0"), "Étagère de douche Schlüter-Shelf", "Équipements", "équipement", [[x, y], [x, y - c], [x + c, y]], 1250, 1258, "inox");
  }

  const ip55 = (nom, f, z = 400) => { el(nom + " - boîtier", f, -43, 43, 0, 45, z - 50, z + 50, "boîtier extérieur"); el(nom + " - volet", f, -34, 34, 45, 54, z - 38, z + 34, "inox"); };

  // ---- Garage G7 ----
  // Mur de gauche en entrant par la porte de garage (mur nord, emplacement indiqué par le propriétaire pour la borne) ;
  // lumière et prises placées près de la borne. Distances à la porte et hauteurs supposées. Pas de plafond : lumière en applique.
  {const mur = x => face([x, 614.8], [0, -1]);
    const b = mur(30), N = "Borne de recharge Hager Witty 3 kW";
    el(N + " - coffret", b, -125, 125, 0, 125, 1000, 1360, "appareillage blanc");
    el(N + " - façade", b, -105, 105, 125, 135, 1030, 1250, "alu anthracite");
    el(N + " - voyant", b, -45, 45, 125, 130, 1290, 1308, "led");
    el(N + " - socle de prise", b, -40, 40, 135, 148, 1075, 1155, "boîtier extérieur");
    for (const x of [48, 52]) ip55("Prise IP55 - garage", mur(x), 1100);
    const l = mur(41), L = "Luminaire du garage (hublot)";
    for (const [z, w] of [[1690, 75], [1725, 112], [1760, 125], [1795, 125], [1830, 112], [1865, 75]]) {
      el(L + " - corps", l, -w, w, 0, 35, z, z + 35, "boîtier extérieur"); el(L + " - diffuseur", l, -w * 0.72, w * 0.72, 35, 65, z + 4, z + 31, "led"); }
  }

  // ---- Extérieur : façade est (côté terrasse) et façade nord ----
  const dehors = ([x, y]) => {                                                   // projection d'un repère du plan sur le nu extérieur
    const u = [-0.3099, 0.9508], F = [xi(400) + 13.5, 400], t = (x - F[0]) * u[0] + (y - F[1]) * u[1];
    return face([F[0] + u[0] * t, F[1] + u[1] * t], EXT);
  };
  // les appliques de terrasse du plan électrique ne sont pas représentées (choix du propriétaire)
  ip55("Prise extérieure IP55 - terrasse", dehors([522.4, 396.8]));
  ip55("Prise extérieure IP55 - terrasse, près de la gaine", dehors([573.5, 239.6]));
  ip55("Prise extérieure IP55 - façade nord", face([257.6, 658.1], [0, 1]));
  ip55("Attente électrique extérieure - angle nord-est", dehors([439, 643.9]), 300);
  {const f = face([516.6, 649.7], [0, 1]);
    el("Attente électrique extérieure - terrasse (boîtier au sol)", f, -55, 55, -55, 55, 4, 110, "boîtier extérieur");}
};
