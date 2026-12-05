// Cuisine Schmidt, plan technique du 22/05/2026 (n° 26HV26125). Cotes en millimètres.
// Repère cuisiniste : "angle de référence A" = angle Mur 2 / Mur 3.
//   u = distance au Mur 3, le long du Mur 2 (mur sud du séjour, vers l'est)
//   v = distance au Mur 2, le long du Mur 3 (mur ouest du séjour, vers le nord)
//   z = hauteur depuis le sol fini
module.exports = function cuisine() {
  const L = [];
  const box = (nom, mat, u0, u1, v0, v1, z0, z1, balise = "Cuisine") =>
    L.push({ id: "K" + String(L.length + 1).padStart(3, "0"), nom, mat, balise, u0, u1, v0, v1, z0, z1 });

  // ---- Mur 2 : meubles bas ----
  const bas = [
    // nom, u0, u1, façades [z0,z1], matériau des façades
    ["Meuble bas lave-vaisselle", 725, 1317, [[100, 760], [764, 876]], "taupe"],
    ["Meuble sous évier", 1317, 2213, [[100, 876]], "taupe"],
    ["Meuble bas électroménager", 2213, 2811, [[100, 760], [764, 876]], "taupe"],
    ["Meuble bas sous plaque", 2811, 4002, [[100, 480], [484, 876]], "taupe"],
    ["Meuble bas tiroirs", 4002, 4603, [[100, 440], [444, 590], [594, 740], [744, 876]], "taupe"],
  ];
  box("Fileur", "taupe", 620, 725, 20, 660, 100, 880);
  for (const [nom, u0, u1, facades, mat] of bas) {
    box(nom + " - caisson", "taupe", u0, u1, 20, 640, 100, 880);
    const portes = nom === "Meuble sous évier" ? [[u0, (u0 + u1) / 2], [(u0 + u1) / 2, u1]] : [[u0, u1]];
    for (const [a, b] of portes) for (const [z0, z1] of facades) {
      box(nom + " - façade", mat, a + 2, b - 2, 640, 660, z0, z1);
      box(nom + " - poignée", "inox", a + (b - a) * 0.3, b - (b - a) * 0.3, 660, 675, z1 - 50, z1 - 35);
    }
  }
  box("Joue de finition", "taupe", 4603, 4630, 0, 660, 0, 880);
  // Plan de travail, évidé autour de la cuve
  const ev = { u0: 1489, u1: 2041, v0: 140, v1: 575 };
  box("Plan de travail", "ardoise", 640, ev.u0, 0, 665, 880, 920);
  box("Plan de travail", "ardoise", ev.u1, 4630, 0, 665, 880, 920);
  box("Plan de travail", "ardoise", ev.u0, ev.u1, 0, ev.v0, 880, 920);
  box("Plan de travail", "ardoise", ev.u0, ev.u1, ev.v1, 665, 880, 920);
  box("Évier - fond", "noir", ev.u0, ev.u1, ev.v0, ev.v1, 880, 885);
  box("Évier - bord", "noir", ev.u0, ev.u0 + 20, ev.v0, ev.v1, 885, 925);
  box("Évier - bord", "noir", ev.u1 - 20, ev.u1, ev.v0, ev.v1, 885, 925);
  box("Évier - bord", "noir", ev.u0 + 20, ev.u1 - 20, ev.v0, ev.v0 + 20, 885, 925);
  box("Évier - bord", "noir", ev.u0 + 20, ev.u1 - 20, ev.v1 - 20, ev.v1, 885, 925);
  box("Mitigeur - colonne", "inox", 1745, 1785, 70, 110, 920, 1285);
  box("Mitigeur - bec", "inox", 1750, 1780, 110, 330, 1250, 1285);
  box("Plaque de cuisson", "electro", 3030, 3830, 90, 590, 920, 926);
  // la hotte (Elica Wise 90) est modélisée dans hotte.js

  // ---- Angle : meuble bas et meuble haut fermé posé sur le plan ----
  box("Meuble d'angle", "taupe", 20, 620, 20, 720, 100, 880);
  box("Plan de travail d'angle", "ardoise", 0, 640, 0, 720, 880, 920);
  box("Étagère d'angle - dos", "taupe", 0, 18, 50, 720, 920, 2180);
  box("Étagère d'angle - joue", "taupe", 18, 600, 50, 68, 920, 2180);
  box("Étagère d'angle - joue", "taupe", 18, 600, 702, 720, 920, 2180);
  box("Meuble d'angle haut - fileur", "taupe", 0, 620, 0, 50, 920, 2180);
  for (const [a, b, p] of [[50, 385, 340], [385, 720, 415]]) {
    box("Meuble d'angle haut - porte", "taupe", 600, 620, a + 2, b - 2, 922, 2180);
    box("Meuble d'angle haut - poignée", "inox", 620, 635, p, p + 15, 1050, 1350);
  }
  for (const z of [1110, 1520, 1800, 2000, 2162]) box("Étagère d'angle - tablette", "taupe", 18, 600, 68, 702, z, z + 18);

  // ---- Mur 3 : colonnes (façades tournées vers l'est) ----
  const colonne = (nom, v0, v1, facades) => {
    box(nom + " - caisson", "taupe", 20, 600, v0, v1, 100, 2180);
    // "bord" : grande porte à poignée verticale, placée le long du bord sud ("s") ou nord ("n") ; sinon horizontale en haut
    for (const [z0, z1, mat, bord] of facades) {
      box(nom + " - façade", mat, 600, 620, v0 + 2, v1 - 2, z0, z1);
      if (bord) { const v = bord === "s" ? v0 + 45 : v1 - 60; box(nom + " - poignée", "inox", 620, 635, v, v + 15, 1180, 1580); }
      else box(nom + " - poignée", "inox", 620, 635, v0 + 150, v1 - 150, z1 - 50, z1 - 35);
    }
  };
  colonne("Colonne rangement et cave à vin", 720, 1317, [[100, 820, "electro"], [824, 1110, "taupe"], [1114, 2180, "taupe", "n"]]);
  colonne("Colonne réfrigérateur-congélateur", 1317, 1915, [[100, 820, "taupe"], [824, 2180, "taupe", "s"]]);
  colonne("Colonne four et micro-ondes", 1915, 2512, [[100, 370, "taupe"], [374, 555, "taupe"], [559, 755, "taupe"], [763, 1359, "electro"], [1365, 1744, "electro"], [1750, 2180, "taupe"]]);

  // ---- Îlot (façades tournées vers le Mur 2). Hauteur supposée égale au plan de travail ----
  box("Îlot - joue", "taupe clair", 1629, 1679, 1729, 2485, 0, 880);
  box("Îlot - joue", "taupe clair", 2911, 2960, 1729, 2485, 0, 880);
  box("Îlot - caisson", "taupe clair", 1679, 2911, 1776, 2465, 100, 880);
  box("Îlot - dos", "taupe clair", 1679, 2911, 2465, 2485, 0, 880);
  for (const [z0, z1] of [[100, 480], [484, 876]]) {
    box("Îlot - façade", "taupe clair", 1700, 2890, 1756, 1776, z0, z1);
    box("Îlot - poignée", "inox", 2060, 2530, 1741, 1756, z1 - 50, z1 - 35);
  }
  box("Îlot - plan de travail", "ardoise", 1629, 2960, 1729, 2485, 880, 920);

  // ---- Finitions d'après la visualisation 3D du cuisiniste (IMG_5060.jpg) ----
  box("Plinthe Mur 2", "taupe", 620, 4603, 580, 600, 0, 100);
  box("Plinthe angle", "taupe", 540, 560, 600, 720, 0, 100);
  box("Plinthe colonnes", "taupe", 540, 560, 720, 2512, 0, 100);
  box("Plinthe îlot", "taupe clair", 1679, 2911, 1800, 1820, 0, 100);
  for (const z of [220, 330, 440, 550, 660]) box("Cave à vin - clayette bois", "bois", 620, 624, 800, 1240, z, z + 25);
  box("Micro-ondes - écran", "inox", 620, 624, 2060, 2290, 1500, 1620);

  // ---- Réseaux (repères de la légende Schmidt), pastilles 70 x 70 mm ----
  const R = "Cuisine réseaux";
  // points électriques : même appareillage blanc que dans le reste du logement (voir electricite.js) ;
  // les arrivées d'eau et les évacuations gardent leur couleur de repérage
  const appareil = (rep, mettre, z) => {
    mettre("", "appareillage", 41, 0, 9, z - 41, z + 41);
    mettre(" - enjoliveur", "appareillage blanc", 29, 9, 11, z - 29, z + 29);
    if (/interrupteur/.test(rep)) mettre(" - bascule", "appareillage blanc", 24, 11, 14, z - 24, z + 24);
    else for (const s of [-10, 10]) mettre(" - alvéole", "noir", 3.5, 11, 12, z - 3.5, z + 3.5, s);
  };
  const mur2 = (rep, u, z, mat) => mat ? box("Point " + rep, mat, u - 35, u + 35, 0, 12, z - 35, z + 35, R)
    : appareil(rep, (suite, m, demi, d0, d1, z0, z1, s = 0) => box("Point " + rep + suite, m, u + s - demi, u + s + demi, d0, d1, z0, z1, R), z);
  const mur3 = (rep, v, z, mat) => { const u = v < 720 && z > 920 ? 18 : 0;
    if (mat) return box("Point " + rep, mat, u, u + 12, v - 35, v + 35, z - 35, z + 35, R);
    appareil(rep, (suite, m, demi, d0, d1, z0, z1, s = 0) => box("Point " + rep + suite, m, u + d0, u + d1, v + s - demi, v + s + demi, z0, z1, R), z); };
  for (const u of [4350, 4250, 4150, 2564, 2464, 1050, 950]) mur2("11 prise 16A", u, 1100);
  mur2("5 plaque 32A", 3400, 780); mur2("9 hotte 16A", 3150, 1850);
  mur2("4 prise 16A", 2050, 450); mur2("4a prise 16A", 1450, 450);
  mur2("3 eau chaude", 1750, 650, "chaud"); mur2("2 eau froide", 1650, 650, "eau"); mur2("2a eau froide", 1550, 650, "eau");
  mur2("1b évacuation", 1950, 450, "inox"); mur2("1b évacuation", 1850, 450, "inox");
  for (const v of [300, 400, 500]) mur3("11 prise 16A", v, 1150);
  mur3("15 cave à vin 16A", 1000, 450); mur3("2b eau froide", 2050, 450, "eau");
  mur3("8 prise", 2150, 450); mur3("6 four 20A", 2250, 450); mur3("7 micro-ondes 16A", 2250, 1600);
  mur3("10a interrupteur", 3300, 1400); mur3("10a interrupteur", 3400, 1400);
  box("Point sol îlot 16A", "appareillage", 2709, 2791, 2259, 2341, 4, 13, R);
  box("Point sol îlot 16A - enjoliveur", "appareillage blanc", 2721, 2779, 2271, 2329, 13, 15, R);
  for (const s of [-10, 10]) box("Point sol îlot 16A - alvéole", "noir", 2746.5 + s, 2753.5 + s, 2296.5, 2303.5, 15, 16, R);
  return L;
};
