// Chambre 2 : canapé-lit ORION de Cuir Center (lien du dossier "chambre 2"), couchage 120, tissu Liberty coloris "Ash".
// Dimensions de la fiche : L 172 x P 102 x H 101 cm. Forme d'après les photos de la fiche (accoudoirs fins arrondis,
// deux assises, deux hauts dossiers avec têtière rabattue, petits pieds sombres) ; cotes de détail supposées.
// Adossé au mur de la salle d'eau, face à la fenêtre, depuis l'angle ouest.
module.exports = function canapeOrion(maille, mm, K) {
  const OUEST = 195.2, SUD = 537.6;                      // nus intérieurs (points PDF)
  const L = 1720, P = 1020, H = 1010;
  const X0 = OUEST + 20 / K, Y0 = SUD + 15 / K;          // 2 cm du mur ouest, 1,5 cm du mur du fond (plaques des prises)
  // u : largeur, d'ouest en est ; v : profondeur, du mur vers la fenêtre ; z : hauteur ; en mm
  const monde = ([u, v, z]) => [...mm([X0 + u / K, Y0 + v / K]).map(Math.round), Math.round(z)];
  let n = 0;
  const solide = (nom, tri, mat) => maille("ORI" + String(++n).padStart(2, "0"), "Canapé-lit Orion - " + nom, "canapé",
    tri.map(t => t.map(monde)), mat, "Mobilier", true);

  // pavé aux arêtes arrondies (rayon r) ; "forme" déforme ensuite chaque point (galbe, inclinaison)
  const coussin = (a, b, r, forme = p => p, plis = []) => {    // plis : hauteurs à détailler
    const c = [0, 1, 2].map(d => (a[d] + b[d]) / 2), h = [0, 1, 2].map(d => (b[d] - a[d]) / 2);
    const R = Math.min(r, ...h);
    const axe = d => { const i = h[d] - R, l = [-h[d], -i - R * 0.7, -i - R * 0.35, -i, -i / 3, i / 3, i, i + R * 0.35, i + R * 0.7, h[d]];
      return l.filter((x, k) => !k || x - l[k - 1] > 0.01); };
    const A = [0, 1, 2].map(axe);
    A[2] = [...A[2], ...plis.map(z => z - c[2])].sort((x, y) => x - y).filter((x, k, l) => !k || x - l[k - 1] > 0.01);
    const point = p => {
      const q = p.map((x, d) => Math.max(-(h[d] - R), Math.min(h[d] - R, x))), e = p.map((x, d) => x - q[d]), m = Math.hypot(...e) || 1;
      return forme(q.map((x, d) => c[d] + x + R * e[d] / m));
    };
    const tri = [];
    for (let d = 0; d < 3; d++) for (const s of [-1, 1]) {
      const i = (d + 1) % 3, j = (d + 2) % 3;
      const p = (x, y) => { const q = [0, 0, 0]; q[d] = s * h[d]; q[i] = x; q[j] = y; return point(q); };
      for (let x = 0; x + 1 < A[i].length; x++) for (let y = 0; y + 1 < A[j].length; y++) {
        const q = [p(A[i][x], A[j][y]), p(A[i][x + 1], A[j][y]), p(A[i][x + 1], A[j][y + 1]), p(A[i][x], A[j][y + 1])];
        if (s < 0) q.reverse();
        tri.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]);
      }
    }
    return tri;
  };

  const TISSU = "Liberty Ash", ASSISE = "Liberty Ash clair", OMBRE = "Liberty Ash ombre";
  const BRAS = 150, PIED = 70;

  // pieds : petits fuseaux noirs
  for (const u of [75, L - 75]) for (const v of [80, P - 80])
    solide("pied", coussin([u - 20, v - 20, 0], [u + 20, v + 20, PIED + 10], 4,
      p => { const k = 0.6 + 0.4 * Math.min(1, p[2] / (PIED + 10)); return [u + (p[0] - u) * k, v + (p[1] - v) * k, p[2]]; }), "noir");

  solide("socle", coussin([BRAS - 20, 100, PIED], [L - BRAS + 20, P - 25, 258], 30), OMBRE);
  solide("structure du dossier", coussin([BRAS - 20, 0, PIED], [L - BRAS + 20, 200, 650], 60), OMBRE);

  // accoudoirs : bandeau arrondi, légèrement plus large en haut
  for (const [u0, sens] of [[0, -1], [L - BRAS, 1]])
    solide("accoudoir", coussin([u0, 0, PIED], [u0 + BRAS, P, 660], 65, p => {
      const dedans = sens < 0 ? p[0] - u0 : u0 + BRAS - p[0];           // distance à la face extérieure
      const retrait = 14 * Math.max(0, 1 - (p[2] - PIED) / 590) * Math.max(0, 1 - dedans / BRAS);
      return [p[0] - sens * retrait, p[1], p[2]];
    }), TISSU);

  const incline = p => [p[0], p[1] - Math.max(0, p[2] - 450) * 0.2, p[2]];
  const mi = L / 2;
  for (const [a, b, ext] of [[BRAS - 5, mi - 3, 0], [mi + 3, L - BRAS + 5, 1]]) {
    const cx = (a + b) / 2;
    // assise galbée
    solide("assise", coussin([a, 250, 245], [b, P - 5, 465], 70, p => {
      const g = Math.max(0, 1 - ((p[0] - cx) / ((b - a) / 2)) ** 2) * Math.max(0, 1 - ((p[1] - 630) / 385) ** 2);
      return [p[0], p[1], p[2] + (p[2] > 400 ? 18 * g : 0)];
    }), ASSISE);
    // dossier d'un seul tenant, marqué du pli horizontal de la têtière ; un peu plus étroit côté accoudoir
    const da = ext ? a : a + 35, db = ext ? b - 35 : b, PLI = 790;
    solide("dossier et têtière", coussin([da, 150, 430], [db, 370, H], 75, p => {
      const g = Math.max(0, 1 - ((p[0] - (da + db) / 2) / ((db - da) / 2)) ** 2) * Math.max(0, 1 - ((p[2] - 610) / 180) ** 2);
      const devant = Math.max(0, Math.min(1, (p[1] - 230) / 90));
      const creux = 34 * Math.exp(-(((p[2] - PLI) / 18) ** 2));
      return incline([p[0], p[1] + devant * (28 * g - creux), p[2]]);
    }, [540, 610, 680, 740, 765, 778, PLI, 802, 815, 840, 890]), ASSISE);
  }
  return { largeur: L, profondeur: P, est: X0 + L / K, face: Y0 + P / K };
};
