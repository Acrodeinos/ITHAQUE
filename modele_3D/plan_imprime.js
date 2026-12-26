// Données du plan à imprimer (bouton "Imprimer" de la vue Plan) : le logement et sa terrasse, vus de dessus.
// La page compose elle-même un PDF A4 au 1/75 à partir de ces contours. Le jardin et le garage ne tiennent pas
// sur la même feuille à cette échelle.
module.exports = function planImprime(objets, rooms) {
  const PIECES = ["Chambre 2", "Chambre 1", "Entrée + circulation", "Salle d'eau", "Espace de vie", "Terrasse"];
  const pieces = rooms.filter(r => PIECES.includes(r.nom));
  const tous = pieces.flatMap(r => r.contour), X = tous.map(p => p[0]), Y = tous.map(p => p[1]);
  const cadre = [Math.min(...X) - 400, Math.min(...Y) - 300, Math.max(...X) + 130, Math.max(...Y) + 330].map(Math.round);
  const MURS = ["cloison", "façade", "séparatif", "gaine placo", "mur", "écran terrasse", "poteau EP", "façade garage", "refend garage", "poteau garage", "escalier"];
  const HORS = ["vêtement", "peinture", "appareillage", "seuil", "pièce", "dalle", "jardin", "pelouse", "berge", "herbacée", "massif", "bosquet", "haie", "cours d'eau", "marquage", "carrelage mural"];
  const dedans = o => o.base.some(([x, y]) => x > cadre[0] && x < cadre[2] && y > cadre[1] && y < cadre[3]);
  // style : 0 = meuble ou équipement, 1 = mur, 2 = fenêtre ; les meubles sont empilés du plus bas au plus haut
  const formes = objets
    .filter(o => o.balise != "Cuisine réseaux" && !HORS.includes(o.type) && dedans(o))
    // le dressing est dessiné par son emprise (portée par le rail haut), sans le détail de l'aménagement
    .filter(o => o.type == "dressing" ? o.emprise : MURS.includes(o.type) || o.type == "fenêtre" || o.z0 < 1500)
    .map(o => ({ s: MURS.includes(o.type) ? 1 : o.type == "fenêtre" ? 2 : 0, z: o.z1, p: (o.emprise || o.base).flat().map(Math.round) }))
    .sort((a, b) => [0, 2, 1].indexOf(a.s) - [0, 2, 1].indexOf(b.s) || a.z - b.z)
    .map(o => [o.s, o.p]);
  const centre = c => {
    let a = 0, x = 0, y = 0;
    c.forEach((p, i) => { const q = c[(i + 1) % c.length], v = p[0] * q[1] - q[0] * p[1]; a += v; x += (p[0] + q[0]) * v; y += (p[1] + q[1]) * v; });
    return [Math.round(x / (3 * a)), Math.round(y / (3 * a))];
  };
  return {
    cadre,
    formes,
    sols: pieces.map(r => r.contour.flat().map(Math.round)),
    noms: pieces.map(r => [r.nom, r.surface_modele_m2, ...centre(r.contour)]),
  };
};
