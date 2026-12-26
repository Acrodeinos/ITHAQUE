// Dressing de la chambre 1, d'après le devis de l'agenceur et ses vues de présentation (meuble fermé, meuble ouvert).
// Contre la cloison qui sépare la chambre du séjour, calé à droite contre le mur de la porte par un fileur : 3,70 m hors tout,
// du sol au plafond (2,50 m), sans fond. Deux joues de 72 cm, trois montants de 60 cm, quatre colonnes
// (90,5 / 88,2 / 88,2 / 90,5 cm), étagères de 19 mm et 60 cm de profondeur.
// À gauche, jusqu'à la façade, un panneau fixe d'environ 50 cm, à fleur du meuble, habille la gaine de la descente d'eau (volume
// M29 de generer.js) : il reste en place, portes ouvertes ou fermées. C'est sans doute le panneau « 2 faces » de 55 x 260 cm
// du devis, dont la place n'est pas cotée.
// Quatre portes coulissantes de 92,9 cm sur rails doubles de 3,631 m, profils alu : les deux du milieu en miroir (rail avant),
// les deux des extrémités dans le coloris des portes (rail arrière).
// Couleurs choisies par le propriétaire (échantillons) : extérieur (joues côté chambre et devant les portes, fileur, portes
// pleines, habillage, plafond) en « Gaïa », taupe mat ; intérieur (montants, étagères, tiroirs) en décor bois imitation noyer.
// De droite à gauche :
//  - colonne devant le décrochement : à gauche d'une séparation, trois étagères de 45 cm et, dans la niche au sol, le coffre-fort
//    du propriétaire (voir coffre.js) ; à droite, une petite penderie sur toute la profondeur. Le collecteur du chauffage au sol
//    est derrière le meuble, dans le décrochement : une simple plaque de bois au fond le masque ; au-dessus, une grande étagère
//    de 85,8 cm de profondeur, découpée dans le décrochement ;
//  - deux colonnes penderie : étagère haute, tringle, tiroir et bloc à tiroir aux côtés de verre gris, porte-pantalons ;
//  - colonne penderie : étagère haute, étagère et tringle, étagère basse.
// Hauteurs des étagères et détails (profils, renforts, supports, rails) : interprétés d'après les vues.
// À la demande du propriétaire, le plancher du dressing reprend le même décor noyer que l'intérieur, et un plafond Gaïa ferme le
// dessus : dressing fermé, on ne voit pas les vêtements par le haut.
// Marque po, pour le bouton « Ouvrir le dressing » de la page : 1 = visible seulement dressing fermé (portes, plafond, tiroirs
// rentrés), 2 = visible seulement dressing ouvert (deux tiroirs tirés et leur contenu). Vêtements et chaussures : voir vetements.js.
const { cercle, gaine, anneaux } = require("./formes.js");
module.exports = function dressing(ajoute, K, maille, mm) {
  const P1 = [348.5, 429.2], FIN = [480.7, 472.2];                       // nu de la cloison, côté chambre (pt PDF)
  const l = Math.hypot(FIN[0] - P1[0], FIN[1] - P1[1]), u = [(FIN[0] - P1[0]) / l, (FIN[1] - P1[1]) / l], n = [-u[1], u[0]];
  // a : le long de la cloison (mm, vers la façade) ; d : distance à la cloison (mm, vers la chambre)
  const q = (a, d) => [P1[0] + (u[0] * a + n[0] * d) / K, P1[1] + (u[1] * a + n[1] * d) / K];
  const mur = d => (321.3 - P1[0] - n[0] * d / K) / u[0] * K;             // mur de la porte (oblique par rapport au dressing)
  const surY = (a, Y) => ((Y - P1[1]) * K - u[1] * a) / n[1];             // d du point d'abscisse a sur la ligne y = Y du plan
  const H = 2500, E = 19, FILEUR = 31, JOUE = 720, MONT = 600, RAIL = 3631, PEAU = 6;
  const A0 = mur(JOUE), aD = A0 + FILEUR, R0 = aD + E, aG = R0 + RAIL;   // fileur, joue droite, intérieur, joue gauche
  const col = []; { let a = R0; for (const w of [905, 882, 882, 905]) { col.push([a, a + w]); a += w + E; } }
  let k = 0;
  const id = () => "DRS" + String(++k).padStart(3, "0");
  const bloc = (nom, poly, z0, z1, mat, extra) => ajoute(id(), "Dressing - " + nom, "Mobilier", "dressing", poly, z0, z1, mat, extra);
  const rect = (nom, a0, a1, d0, d1, z0, z1, mat, extra) => bloc(nom, [q(a0, d0), q(a1, d0), q(a1, d1), q(a0, d1)], z0, z1, mat, extra);
  const GAIA = "gaïa", BOIS = "noyer dressing", PLAT = "noyer dressing à plat", FACADE = "noyer dressing façade", ALU = "alu clair", NOIR = "acier noir";
  const JOINT = { uni: 6 }, CL = { cl: 22 };                              // pièces Gaïa d'un même panneau : pas de joint dessiné ; cl : cases de lumière (mm)
  const PLAF = H - E;                                                     // dessous du plafond, sur lequel s'arrêtent les montants
  // barres fines rassemblées en une seule maille : liste de boîtes [a0, a1, d0, d1, z0, z1], ou de triangles déjà placés
  const boite = ([a0, a1, d0, d1, z0, z1]) => anneaux([z0, z1].map(z => [[a0, d0], [a1, d0], [a1, d1], [a0, d1]].map(([a, d]) => [a, d, z])));
  const barres = (nom, liste, mat, X = {}) => maille(id(), "Dressing - " + nom, "dressing", liste.flatMap(b => b.length == 6 && typeof b[0] == "number" ? boite(b) : b).map(f => f.map(([a, d, z]) => [...mm(q(a, d)), z])), mat, "Mobilier", 1, X);

  // ---- caisson : fileur, joues (Gaïa dehors, noyer dedans), montants ----
  bloc("fileur contre le mur", [q(mur(MONT), MONT), q(aD, MONT), q(aD, JOUE), q(A0, JOUE)], 0, H, GAIA, JOINT);
  const joue = (nom, a0, a1, dedans) => {                                // dedans : côté de l'intérieur du meuble (+1 ou -1)
    const [g0, g1] = dedans > 0 ? [a0, a1 - PEAU] : [a0 + PEAU, a1], [p0, p1] = dedans > 0 ? [a1 - PEAU, a1] : [a0, a0 + PEAU];
    rect(nom, g0, g1, 0, JOUE, 0, H, GAIA, JOINT);
    rect(nom + ", devant des portes", p0, p1, MONT, JOUE, 0, H, GAIA, JOINT);
    rect(nom + ", face intérieure", p0, p1, 0, MONT, 0, H, BOIS);
  };
  joue("joue droite", aD, R0, 1);
  joue("joue gauche", aG, aG + E, -1);
  for (let i = 0; i < 3; i++) { rect("montant " + (i + 1), col[i][1], col[i + 1][0], 0, MONT, 0, PLAF, BOIS); rect("montant " + (i + 1) + ", tête", col[i][1], col[i + 1][0], 0, MONT, PLAF, H, BOIS, { po: 2 }); }
  // habillage fixe de la gaine, à gauche : panneau à fleur du meuble et dessus, jusqu'à la façade
  const aF = l * K - 1;
  rect("habillage de la gaine, panneau", aG + E, aF, JOUE - E, JOUE, 0, H, GAIA, JOINT);
  rect("habillage de la gaine, dessus", aG + E, aF, 0, JOUE - E, PLAF, H, GAIA, JOINT);

  // ---- aménagement ----
  const taquets = [];                                                     // supports d'étagère, quatre par étagère
  const etagere = (nom, a0, a1, z) => {
    rect(nom, a0, a1, 0, MONT, z - E, z, PLAT, CL);
    for (const [a, s] of [[a0, 1], [a1, -1]]) for (const d of [55, MONT - 55]) taquets.push(...gaine([[a, d, z - E - 4], [a + s * 11, d, z - E - 4]], cercle(4, 6), { haut: [0, 0, 1] }));
  };
  const renfort = (a0, a1, z) => rect("renfort alu d'étagère", a0, a1, MONT - 18, MONT, z - E - 25, z - E, ALU);
  // tringle ovale et ses deux coupelles
  const DC = MONT / 2;
  const tringle = (a0, a1, zc) => barres("tringle de penderie", [gaine([0, .25, .5, .75, 1].map(t => [a0 + 3 + (a1 - a0 - 6) * t, DC, zc]), cercle(8, 14, 15), { haut: [0, 1, 0] }),
    ...[[a0, 1], [a1, -1]].flatMap(([a, s]) => [gaine([[a, DC, zc], [a + s * 5, DC, zc]], cercle(17, 14, 24), { haut: [0, 1, 0] }), gaine([[a + s * 4, DC, zc], [a + s * 20, DC, zc]], cercle(11, 14, 18), { haut: [0, 1, 0] })])], NOIR);
  // tiroir : façade noyer, côtés de verre gris tenus entre un profil bas et une lisse, fond et dos noyer
  // sortie : course du tiroir tiré quand le dressing est ouvert (0 : il reste rentré dans les deux états)
  const tires = [];
  const tiroir = (nom, a0, a1, z0, z1, sortie = 0) => {
    const c0 = a0 + 14, c1 = a1 - 14;
    const caisse = (s, po) => {
      const F0 = 566 + s, F1 = 584 + s, B = 60 + s, X = po ? { po } : {}, V0 = z0 + 48, V1 = z1 - 26;
      rect(nom + ", façade", a0 + 3, a1 - 3, F0, F1, z0, z1, FACADE, X);
      for (const x of [c0, c1 - 10]) rect(nom + ", côté", x + 1, x + 9, B, F0, V0, V1, "verre gris", X);
      barres(nom + ", profils des côtés", [c0, c1 - 10].flatMap(x => [[x, x + 10, B, F0, z0 + 12, V0], [x, x + 10, B, F0, V1, V1 + 9]]), "alu anthracite", X);
      rect(nom + ", fond", c0 + 10, c1 - 10, B, F0, z0 + 12, z0 + 24, PLAT, X);
      rect(nom + ", dos", c0 + 10, c1 - 10, B, B + 16, z0 + 24, z1 - 24, PLAT, X);
    };
    if (!sortie) return caisse(0);
    caisse(0, 1); caisse(sortie, 2);
    // coulisses sorties, de part et d'autre du tiroir
    barres(nom + ", coulisses", [[c0 - 9, c0 - 1], [c1 + 1, c1 + 9]].map(([x0, x1]) => [x0, x1, 300, 540 + sortie, z0 + 14, z0 + 32]), "inox", { po: 2 });
    tires.push({ a0: c0 + 10, a1: c1 - 10, d0: 76 + sortie, d1: 566 + sortie, z: z0 + 24, h: z1 - 18 - z0 - 24 });
  };
  // porte-pantalons coulissant : cadre et barreaux ronds d'avant en arrière
  const pantalons = (a0, a1, z) => {
    const c0 = a0 + 14, c1 = a1 - 14, B = 60, F = 560, N = 8, pas = (c1 - c0 - 40) / (N + 1);
    barres("porte-pantalons", [[c0, c0 + 20, B, F, z - 25, z], [c1 - 20, c1, B, F, z - 25, z], [c0 + 20, c1 - 20, F - 20, F, z - 25, z], [c0 + 20, c1 - 20, B, B + 20, z - 25, z]], "alu anthracite");
    barres("porte-pantalons, barreaux", [...Array(N)].map((_, i) => { const a = c0 + 20 + pas * (i + 1); return gaine([[a, B + 20, z - 13], [a, F - 20, z - 13]], cercle(5, 8), { haut: [0, 0, 1] }); }), "inox");
  };

  // plancher : même décor noyer que l'intérieur, à fleur du rail bas, jusque dans le décrochement
  {
    const EPS = 6, DF = 605, s0 = -40, s1 = s0 + E, F = -50;
    const flanc = [348.5, P1[1] - 50 / K / n[1]];                          // point du flanc (x = 348.5) situé à d = -50
    const sol = poly => bloc("plancher", poly, 0, EPS, PLAT);
    sol([q(s0, DF), q(s0, F), flanc, [348.5, 419.2], [321.3, 419.2], q(mur(0), 0), q(R0, 0), q(R0, DF)]);
    sol([q(col[0][1], DF), q(col[0][1], 0), P1, flanc, q(s1, F), q(s1, DF)]);
    for (const [c0, c1] of col.slice(1)) sol([q(c0, 0), q(c1, 0), q(c1, DF), q(c0, DF)]);
  }
  // colonne de droite, devant le décrochement : séparation, étagères de 45 cm, petite penderie, grande étagère haute
  {
    const [c0, c1] = col[0], s0 = -40, s1 = s0 + E, ZH = 1924;
    rect("séparation", s0, s1, 0, MONT, 0, ZH - E, BOIS);
    // l'étagère mobile du bas est remontée de 500 à 715 mm : le coffre-fort (670 mm) occupe la niche au sol, sur le plancher
    for (const z of [715, 950, 1400]) etagere("étagère de 45 cm", s1, c1, z);
    require("./coffre.js")({ rect, maille, id, mm, q }, s1, c1, 6);
    // grande étagère : 85,8 cm de profondeur, découpée selon le flanc et le fond du décrochement
    bloc("grande étagère haute", [q(c1, MONT), q(c0, MONT), q(c0, surY(c0, 419.2)), [348.5, 419.2], P1, q(c1, 0)], ZH - E, ZH, PLAT, CL);
    renfort(c0, s0, ZH); renfort(s1, c1, ZH);
    // plaque de bois au fond, à fleur de la cloison : elle masque le collecteur, logé derrière dans le décrochement
    rect("plaque de fond devant le collecteur", c0, 0, -E, 0, 6, ZH - E, BOIS);
    tringle(c0, s0, 1835);
  }
  // deux colonnes penderie du milieu
  for (const [i, [c0, c1]] of [col[1], col[2]].entries()) {
    etagere("étagère haute", c0, c1, 2050); renfort(c0, c1, 2050); tringle(c0, c1, 1960);
    etagere("étagère sur tiroirs", c0, c1, 1050);
    // dressing ouvert : petit tiroir du haut tiré à droite, grand tiroir tiré à gauche
    tiroir("tiroir", c0, c1, 900, 1026, i ? 0 : 330);
    tiroir("bloc à tiroir", c0, c1, 635, 895, i ? 360 : 0);
    pantalons(c0, c1, 600);
  }
  // colonne de gauche, côté façade
  {
    const [c0, c1] = col[3];
    etagere("étagère haute", c0, c1, 2169); renfort(c0, c1, 2169);
    etagere("étagère de penderie", c0, c1, 1800); renfort(c0, c1, 1800); tringle(c0, c1, 1710);
    etagere("étagère basse", c0, c1, 349);
  }

  barres("taquets d'étagère", [taquets], "inox");

  // ---- rails doubles, toujours visibles : platine et nervures ; l'emprise du meuble fermé, habillage compris, sert au plan
  // imprimé et aux largeurs de passage ----
  const emprise = [q(mur(JOUE), JOUE), q(aF, JOUE), q(aF, 0), q(mur(0), 0)].map(mm);
  rect("rail haut", R0, aG, 608, 711, H - 12, H, ALU, { emprise });
  for (const [d0, d1, z] of [[605, 608, H], [657, 661, H - 12], [711, 715, H]]) rect("rail haut, nervure", R0, aG, d0, d1, H - 54, z, ALU);
  rect("rail bas", R0, aG, 605, 715, 0, 3, ALU);
  for (const [d0, d1] of [[605, 608], [625, 629], [675, 679], [712, 715]]) rect("rail bas, nervure", R0, aG, d0, d1, 3, 9, ALU);

  // ---- plafond (marque po) : d'un seul tenant sur les montants, jusque dans le décrochement ----
  bloc("plafond", [q(aG, 0), q(aG, 605), q(R0, 605), q(R0, surY(R0, 419.2)), [348.5, 419.2], P1], PLAF, H, GAIA, { po: 1, uni: 6 });
  bloc("plafond, contre le mur", [[321.3, 419.2], q(R0, surY(R0, 419.2)), q(R0, 0), q(aD, 0), q(aD, MONT), q(mur(MONT), MONT)], PLAF, H, GAIA, { po: 1, uni: 6 });

  // ---- quatre portes coulissantes (marque po) : montants en profil poignée, traverses, panneau ou miroir pris dans la rainure ----
  const V = 929, PR = 24, Z0 = 12, Z1 = H - 16, POR = { po: 1 }, profils = [];
  const PROFIL = [[0, 0], [24, 0], [24, 9], [17, 11], [17, 19], [24, 21], [24, 30], [0, 30]];
  const porte = (nom, a0, a1, d, miroir) => {
    for (const [a, s] of [[a0, 1], [a1, -1]]) profils.push(anneaux([Z0, 60, 300, 800, 1300, 1800, 2200, 2420, Z1].map(z => PROFIL.map(([x, y]) => [a + s * x, d + y, z]))));
    const traverse = (z0, z1) => rect(nom + ", traverse", a0 + PR, a1 - PR, d + 3, d + 27, z0, z1, ALU, { po: 1, uni: 5 });
    traverse(Z0, Z0 + 46); traverse(Z1 - 70, Z1);
    const dans = (x, mat, X) => rect(nom + x, a0 + PR - 5, a1 - PR + 5, d + 12, d + 18, Z0 + 46, Z1 - 70, mat, X);
    miroir ? dans(", glace", "glace miroir", { ...POR, reflet: n }) : dans(", panneau", GAIA, POR);
  };
  const c = R0 + RAIL / 2;
  porte("porte de droite", R0, R0 + V, 612, false);
  porte("porte miroir de droite", c - V, c, 667, true);
  porte("porte miroir de gauche", c, c + V, 667, true);
  porte("porte de gauche", aG - V, aG, 612, false);
  barres("portes, profils poignées", profils, ALU, POR);
  require("./vetements.js")(maille, mm, { q, col, tires });
  return { axe: u, longueur: aG + E - A0, habillage: aF - (aG + E), vantail: V, rail: RAIL };
};
