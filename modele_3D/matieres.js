// Aspect des matières pour la page et pour le calcul d'éclairage : genre (grain, relief), rugosité (0 miroir, 1 mat).
// Les couleurs restent dans MAT (generer.js). Genres, dans l'ordre attendu par gabarit.html :
const GENRES = ["lisse", "peinture", "bois", "tissu", "cuir", "métal", "pierre", "enduit", "laque noire", "feuillage", "terre", "eau", "lumière", "pelage", "gazon", "sol"];
const R = (genre, rugosite, ...noms) => noms.map(n => [n, [GENRES.indexOf(genre), rugosite]]);
const ASPECT = Object.fromEntries([
  ...R("tissu", .95, "coussin sauge", "drap blanc", "couette grise", "bouclette grise", "serviette grise", "serviette claire", "lit tissu", "matelas", "oreiller", "plaid", "velours noir", "velours noir coussin", "Liberty Ash", "Liberty Ash clair", "Liberty Ash ombre", "étiquette olive", "pellicule graphite", "tissu marine", "tissu bleu ciel", "tissu camel", "tissu chiné", "tissu anthracite", "tissu kaki", "tissu bordeaux", "tissu écru", "tissu denim"),
  ...R("cuir", .55, "cuir taupe", "cuir taupe clair", "cuir brun", "cuir noir"),
  ...R("bois", .5, "bois chêne lit", "chêne chaise", "chêne Treveris", "chêne Treveris clair", "chêne ombre", "hêtre chant", "bois"),
  ...R("bois", .8, "bois cabane", "bois foncé", "toit cabane"),
  ...R("métal", .28, "inox", "alu clair"),
  ...R("métal", .5, "acier galvanisé"),
  ...R("lisse", .45, "pied métal", "menuiserie", "porte immeuble", "portegarage", "clôture", "alu anthracite", "luminaire blanc", "luminaire noir", "radiateur", "boîtier extérieur", "pot de bougie", "gris anthracite", "acier noir", "fer forgé", "noir", "robot noir", "robot gris", "robot gris foncé", "robot orange", "chaud", "eau", "palme"),
  ...R("lisse", .32, "appareillage", "appareillage blanc", "dressing blanc", "vélo cadre", "taupe", "taupe clair", "meuble gris taupe", "rouge Weber"),
  ...R("lisse", .85, "pneu", "étiquette de bougie", "mèche de coton", "mèche noircie"),
  ...R("lisse", .55, "gaïa", "coffre laque", "cire de bougie"),
  ...R("lisse", .12, "sanitaire", "receveur", "céramique blanche"),
  ...R("lisse", .3, "fruit citron", "fruit orange", "fruit pomme rouge", "fruit pomme verte", "truffe", "bec jaune", "bec orange"),
  ...R("laque noire", .06, "electro", "noir brillant", "tv écran", "émail noir", "verre", "verre table", "glace miroir", "verre gris"),
  ...R("laque noire", .3, "tv cadre"),
  ...R("pierre", .35, "ardoise", "céramique acier", "grès clair", "tablette grise"),
  ...R("pierre", .85, "pierre", "pierre de seuil", "marquage"),
  ...R("enduit", .95, "façade", "séparatif", "cloison", "dalle", "escalier", "solgarage", "sol hall", "sol abri vélos"),
  ...R("peinture", .8, "peinture galet", "peinture gris doha", "peinture alu naturel", "plafond blanc", "peinture porcelaine", "peinture chambre 1"),
  ...R("feuillage", .75, "feuillage", "feuillage sombre", "feuillage clair", "feuillage pourpre", "feuillage argenté", "haie feuillage", "herbe folle", "herbe folle claire", "graminée", "fleur rose", "fleur blanche", "fleur lavande"),
  ...R("terre", 1, "terre", "paillage", "chaussée", "pavés", "place pmr", "pelouse", "berge", "paille", "ombre cabane", "ombre fente"),
  ...R("eau", .04, "eau rivière"),
  ...R("lumière", 1, "ampoule", "led"),
  ...R("gazon", 1, "gazon", "gazon talus"),
  ...R("sol", .38, "carrelage Novastone gris clair", "carrelage mural Novastone gris clair"),
  ...R("sol", .3, "grès mural Uniq Purest Black"),
  ...R("sol", .42, "parquet Solorovere Loft", "hêtre massif"),
  // genre « sol » : le seul qui garde l'échelle réelle de l'image
  ...R("sol", .55, "coffre façade", "OSB", "OSB à plat", "OSB fond"),
  ...R("sol", .5, "noyer dressing", "noyer dressing à plat", "noyer dressing façade"),
  ...R("sol", .75, "chant OSB", "chant OSB couché"),
  ...R("sol", .9, "châtaignier", "châtaignier grisé", "châtaignier écorce", "châtaignier coupe", "châtaignier de travers")]);
const aspect = nom => ASPECT[nom] || (/plume|poil/.test(nom) ? [GENRES.indexOf("pelage"), .85] : [0, .6]);
// rameaux plantés sur les volumes de verdure : [rameaux au m², taille en mm, modèle de feuille, débord hors du volume]
// modèles : 0 charmille (haie), 1 persistant, 2 petite feuille, 3 lavande, 4 fleur en boule, 5 épi
const RAMEAUX = { "haie feuillage": [96, 172, 0, .22], "feuillage sombre": [230, 125, 1, .25], "feuillage": [230, 115, 1, .25], "feuillage clair": [250, 105, 2, .25], "feuillage pourpre": [230, 115, 1, .25], "feuillage argenté": [260, 95, 3, .3] };
// matières des objets très fins ou très petits : lumière calculée par petits groupes de sommets, pour alléger
const FINES = ["acier galvanisé", "ampoule", "luminaire blanc", "luminaire noir", "fleur lavande", "herbe folle", "herbe folle claire"];
module.exports = { GENRES, aspect, RAMEAUX, FINES };
