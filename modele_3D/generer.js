// Génère le modèle 3D du T3-002 (plan A3, 1/75, indice E). Usage : node generer.js
const fs=require("fs"),path=require("path"),GEO=require("./geometrie.js");const OUT=__dirname;
const H=2000, DALLE=200, ALLEGE=1000;
const H_SOUS_PLAFOND=2500, MURS_PLAFOND=["M28"];   // cloison télé du séjour, montée à 2,50 m comme le dressing de la chambre 1 (demande du propriétaire)
const H_CAGE=3000, MURS_CAGE=["M09","M10","M11","M12"];   // montés à 3 m : cage d'escalier, et mur de la cuisine (M09) à la demande du propriétaire
const K=25.4/72*75;                 // mm réels par point PDF à l'échelle 1/75
const OX=-42.5, OY=133.7;           // coin inférieur gauche de l'emprise (pt PDF)
const mm=([x,y])=>[+((x-OX)*K).toFixed(1),+((y-OY)*K).toFixed(1)];
const R=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
const xi=y=>424.3+0.32587*(645.2-y);                 // nu intérieur façade est
const xo=y=>xi(y)+13.5;                              // nu extérieur façade est
const pi=y=>[xi(y),y], pe=y=>[xi(y)+12.2,y+3.98];    // coupe perpendiculaire des baies
const murs=[
 ["M01","façade",R(155.9,645.2,202.7,658.1)],
 ["M02","façade",R(240.5,645.2,323.2,658.1)],
 ["M03","façade",[[398.8,645.2],[424.3,645.2],[433.6,658.1],[398.8,658.1]]],
 ["M04","façade",[pi(549),pe(549),[433.6,658.1],[424.3,645.2]]],
 ["M05","façade",[pi(448.1),pe(448.1),pe(512),pi(512)]],
 ["M06","façade",[pi(336.9),pe(336.9),pe(410.9),pi(410.9)]],
 ["M07","façade",[pi(200.4),pe(200.4),pe(249.6),pi(249.6)]],
 ["M08","façade",[pi(133.7),[xo(133.7),133.7],pe(163.4),pi(163.4)]],
 ["M09","séparatif",[[333,133.7],[xi(133.7),133.7],[xi(145.3),145.3],[333,145.3]]],
 ["M10","séparatif",R(333,145.3,346,337)],
 ["M11","séparatif",R(222.9,337,346,348.6)],
 ["M12","séparatif",R(222.9,302.6,238.3,337)],
 ["M13","séparatif",R(158.9,302.6,175.4,310.2)],
 ["M14","séparatif",R(212.4,302.6,222.9,310.2)],
 ["M15","séparatif",R(158.9,310.2,170.6,393.3)],
 ["M16","séparatif",R(158.9,393.3,195.2,405)],
 ["M17","séparatif",R(183.5,405,195.2,607.1)],
 ["M18","façade",R(155.9,607.1,195.2,618.8)],
 ["M19","façade",R(155.9,618.8,170.6,645.2)],
 ["M20","cloison",R(195.2,530,269.2,537.6)],
 ["M21","cloison",R(269.2,418.1,273,452.2)],
 ["M22","cloison",R(229.6,404.5,273,418.1)],
 ["M23","cloison",R(269.2,489.9,273,537.6)],
 ["M24","cloison",R(273,533.8,278.6,537.6)],
 ["M25","cloison",R(308.7,533.8,314.5,537.6)],
 ["M26","cloison",R(314.5,530.1,321.3,645.2)],
 ["M27","cloison",R(314.5,389.9,321.3,491)],
 ["M28","cloison",[[321.3,415.4],[352.3,415.4],[352.3,426.4],[xi(468.7),468.7],[xi(472.2),472.2],[348.5,429.2],[348.5,419.2],[321.3,419.2]]],
 // gaine de la descente d'eau, dans l'angle de la chambre 1 contre la façade, à gauche du dressing. Côté séjour, sa saillie est
 // supprimée (plan modifié le 15/12/2026) : la cloison y rejoint directement un mur droit
 ["M29","gaine placo",[[467.5,467.9],[461.1,487.6],[xi(491.9),491.9],[xi(472.2),472.2]]],
 ["M30","gaine placo",[[xi(244.5),244.5],[542.4,240.5],[547.7,224.1],[xi(228.2),228.2]]],
 ["M31","gaine placo",[[195.2,393.3],[229.6,393.3],[229.6,418.1],[195.2,418.1]]],   // la gaine en saillie côté salle d'eau est supprimée : mur droit
 // Terrasse : écran maçonné hachuré en rive et descentes d'eaux pluviales (EP)
 ["T01","écran terrasse",[[591.2,442.3],[609.3,386.6],[616.5,389.0],[598.4,444.6]]],
 ["T02","poteau EP",[[xo(209.4),209.4],[587,209.4],[587,218.9],[xo(218.9),218.9]]],
 ["T03","poteau EP",R(600.7,145.3,608.3,152.9)],
 // Garage G7 (logement 02) : relevé sur le plan de masse du 29/05/2026 (1/50, indice J), recalé sur le plan A3 :
 // xA3 = 212,4 + (xm - 1167,1) x 2/3 ; yA3 = 449,4 + (ym - 1201,2) x 2/3. Son mur est = M17.
 ["GA05","poteau garage",R(-42.5,509.9,-27.47,517.5)],
 ["GA06","refend garage",R(-27.47,512.3,79.13,515)],
 ["GA07","poteau garage",R(79.13,509.9,90.47,517.5)],
 ["GA08","refend garage",R(90.47,512.3,183.5,515)],
 ["GA09","façade garage",R(-42.5,614.8,114.3,622.3)],
 ["GA10","façade garage",R(148.4,614.8,155.9,622.3)],
];
// Fenêtres : cadre (profil 60 mm) + vitrage, posés à la profondeur dessinée sur le plan.
// Hauteur réelle cotée 240 cm : les châssis sont arrêtés à la hauteur des murs (2 m).
const nord=(x0,x1)=>({p:[x0,645.2],u:[1,0],n:[0,1],w:x1-x0});
const est=(y0,y1)=>({p:pi(y0),u:[-0.3097,0.9508],n:[0.9508,0.3097],w:(y1-y0)/0.9508});
const fenetres=[
 ["V01","Chambre 2, baie 100/240",nord(202.7,240.5),1],
 ["V02","Chambre 1, baie 200/240",nord(323.2,398.8),2],
 ["V03","Chambre 1, baie 103/240",est(512,549),1],
 ["V04","Espace de vie, baie 103/240 avec allège fixe 100",est(410.9,448.1),1,ALLEGE],
 ["V05","Espace de vie, baie 243/240",est(249.6,336.9),2],
 ["V06","Espace de vie, baie 103/240",est(163.4,200.4),1],
];
// teinte des menuiseries et des portes de garage : anthracite (descriptif technique ; portes de garage en RAL 7016)
const PROFIL=60/K;
const vitrages=[];
for(const[id,nom,f,vantaux,allege]of fenetres){let k=0;
 const boite=(a0,a1,d0,d1,z0,z1,mat)=>{const q=(a,d)=>[f.p[0]+f.u[0]*a+f.n[0]*d,f.p[1]+f.u[1]*a+f.n[1]*d];
  vitrages.push({id:id+String.fromCharCode(97+k++),nom,mat,poly:[q(a0,d0),q(a1,d0),q(a1,d1),q(a0,d1)],z0,z1})};
 const niveaux=allege?[[0,allege],[allege,H]]:[[0,H]];
 for(const[z0,z1]of niveaux)for(let i=0;i<vantaux;i++){const g=f.w*i/vantaux,d=f.w*(i+1)/vantaux;
  boite(g,g+PROFIL,4.4,7.2,z0,z1,"menuiserie");boite(d-PROFIL,d,4.4,7.2,z0,z1,"menuiserie");
  boite(g+PROFIL,d-PROFIL,4.4,7.2,z0,z0+60,"menuiserie");boite(g+PROFIL,d-PROFIL,4.4,7.2,z1-60,z1,"menuiserie");
  boite(g+PROFIL,d-PROFIL,5.4,6.2,z0+60,z1-60,"verre")}}
// Pièces : contours intérieurs relevés dans les tracés vectoriels du PDF
const pieces=[
 ["S1","Chambre 2",9.46,[[170.6,645.2],[170.6,618.8],[195.2,618.8],[195.2,537.6],[314.5,537.6],[314.5,645.2]]],
 ["S2","Chambre 1",18.71,[[321.3,645.2],[321.3,419.2],[348.5,419.2],[348.5,429.2],[467.5,467.9],[461.1,487.6],[xi(491.9),491.9],[424.3,645.2]]],
 ["S3","Entrée + circulation",10.34,[[229.6,393.3],[229.6,404.5],[273,404.5],[273,533.8],[314.5,533.8],[314.5,348.6],[222.9,348.6],[222.9,310.2],[170.6,310.2],[170.6,393.3]]],
 ["S4","Salle d'eau",5.80,[[269.2,530],[269.2,418.1],[195.2,418.1],[195.2,530]]],
 ["S5","Espace de vie",41.75,[[314.5,348.6],[314.5,389.9],[321.3,389.9],[321.3,415.4],[352.3,415.4],[352.3,426.4],[xi(468.7),468.7],[487.4,451.6],[554.9,244.5],[542.4,240.5],[547.7,224.1],[560.2,228.2],[587.2,145.3],[346,145.3],[346,348.6]]],
 ["S6","Terrasse",31.12,[[433.6,658.1],[xo(140.9),140.9],[684.2,156.8],[520.9,658.1]]],
 ["S7","Garage G7",15.18,[[-35.1,517.5],[-27.47,517.5],[-27.47,515],[79.13,515],[79.13,517.5],[90.47,517.5],[90.47,515],[183.5,515],[183.5,607.1],[155.9,607.1],[155.9,614.8],[-35.1,614.8]]],
 ["S8","Garage G6",15.31,[[-35.1,415],[-27.47,415],[-27.47,412.6],[79.13,412.6],[79.13,415],[90.47,415],[90.47,412.6],[161.5,412.6],[161.5,405],[183.5,405],[183.5,512.3],[90.47,512.3],[90.47,509.9],[79.13,509.9],[79.13,512.3],[-27.47,512.3],[-27.47,509.9],[-35.1,509.9]]],
 ["S9","Garage G5",13.51,[[-35.1,310.2],[158.8,310.2],[158.8,409.9],[90.47,409.9],[90.47,407.5],[79.13,407.5],[79.13,409.9],[-27.47,409.9],[-27.47,407.5],[-35.1,407.5]]],
 ["S10","Hall d'immeuble",15.80,[[170.6,29.8],[226.1,29.8],[226.1,172.6],[333,172.6],[333,239.1],[226.1,239.1],[226.1,302.6],[170.6,302.6]]],
 ["S11","Abri vélos",10.08,[[-42.5,230],[155.9,230],[155.9,302.6],[-42.5,302.6]]],
 // locaux communs, coordonnées du plan de masse : xA3 = 212,4 + (x - 1167,1) x 2/3 ; yA3 = 449,4 + (y - 1201,2) x 2/3
 ...[["S12","Station de lavage",7.64,787.5,906.5],["S13","Chaufferie",10.55,918,1082.2]].map(([id,nom,s,x0,x1])=>[id,nom,s,[[x0,578.1],[x1,578.1],[x1,784.5],[x0,784.5]].map(([x,y])=>[212.4+(x-1167.1)*2/3,449.4+(y-1201.2)*2/3])]),
];
const emprise=[[155.9,658.1],[155.9,607.1],[183.5,607.1],[183.5,405],[158.9,405],[158.9,302.6],[238.3,302.6],[238.3,337],[333,337],[333,133.7],[xo(133.7),133.7],[433.6,658.1]];

// ---- géométrie ----
const area=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2;
const ccw=p=>area(p)<0?[...p].reverse():p;
function earcut(p){const idx=p.map((_,i)=>i),T=[];const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 let guard=0;while(idx.length>3&&guard++<1000){let done=false;for(let i=0;i<idx.length;i++){const n=idx.length,a=idx[(i+n-1)%n],b=idx[i],c=idx[(i+1)%n];const v=cr(p[a],p[b],p[c]);
 if(Math.abs(v)<1e-6){idx.splice(i,1);done=true;break}if(v<0)continue;
 if(idx.some(j=>j!=a&&j!=b&&j!=c&&cr(p[a],p[b],p[j])>=-1e-6&&cr(p[b],p[c],p[j])>=-1e-6&&cr(p[c],p[a],p[j])>=-1e-6))continue;
 T.push([a,b,c]);idx.splice(i,1);done=true;break}if(!done)throw new Error("triangulation impossible")}
 if(idx.length==3)T.push(idx.slice());return T}
function prisme(poly,z0,z1){const b=ccw(poly),n=b.length,t=earcut(b),tri=[];
 for(const[a,c,d]of t){tri.push([[...b[a],z1],[...b[c],z1],[...b[d],z1]]);tri.push([[...b[a],z0],[...b[d],z0],[...b[c],z0]])}
 for(let i=0;i<n;i++){const p=b[i],q=b[(i+1)%n];tri.push([[...p,z0],[...q,z0],[...q,z1]]);tri.push([[...p,z0],[...q,z1],[...p,z1]])}return tri}
const objets=[];
const mur=murs.map(([id,type,p])=>({id,type,contour:ccw(p.map(mm)),hauteur:MURS_CAGE.includes(id)?H_CAGE:MURS_PLAFOND.includes(id)?H_SOUS_PLAFOND:H}));
for(const m of mur)objets.push({id:m.id,balise:/^T/.test(m.id)?"Terrasse":/^GA/.test(m.id)?"Garage":"Murs",type:m.type,base:m.contour,z0:0,z1:m.hauteur,mat:/^(T|GA)/.test(m.id)?"séparatif":m.type=="gaine placo"?"cloison":m.type});
for(const v of vitrages)objets.push({id:v.id,nom:v.nom,balise:"Ouvertures",type:"fenêtre",base:ccw(v.poly.map(mm)),z0:v.z0,z1:v.z1,mat:v.mat});
objets.push({id:"DALLE",balise:"Dalles",type:"dalle",base:ccw(emprise.map(mm)),z0:-DALLE,z1:0,mat:"dalle"});
objets.push({id:"DALLE_T",balise:"Terrasse",type:"dalle",base:ccw(pieces.find(p=>p[0]=="S6")[3].map(mm)),z0:-DALLE,z1:0,mat:"dalle"});
objets.push({id:"DALLE_G7",balise:"Garage",type:"dalle",base:ccw([[-42.5,509.9],[183.5,509.9],[183.5,607.1],[155.9,607.1],[155.9,622.3],[-42.5,622.3]].map(mm)),z0:-DALLE,z1:0,mat:"dalle"});
// Porte de garage et porte de service 90/220, arrêtées à la hauteur des murs
objets.push({id:"PG7",nom:"Porte garage G7",balise:"Garage",type:"porte de garage",base:ccw(R(-42.5,517.5,-41.07,614.8).map(mm)),z0:0,z1:H,mat:"portegarage"});
objets.push({id:"PS7",nom:"Porte de service G7",balise:"Garage",type:"porte",base:ccw(R(114.3,620.8,148.4,622.3).map(mm)),z0:0,z1:H,mat:"portegarage"});
// Sanitaires de la salle d'eau (emprises du plan A3 ; hauteurs supposées)
const ajoute=(id,nom,balise,type,poly,z0,z1,mat,extra)=>objets.push({id,nom,balise,type,base:ccw(poly.map(mm)),z0,z1,mat,...extra});
const douche=(id,poly,z1,mat)=>ajoute(id,"Bac de douche","Sanitaires","douche",poly,0,z1,mat);
douche("D01",[[201,497.9],[262.4,497.9],[266.2,501.7],[266.2,524.4],[262.4,528.1],[201,528.1],[197.2,524.4],[197.2,501.7]],50,"receveur");
douche("D02",[[195.3,496],[268.1,496],[266.2,501.7],[262.4,497.9],[201,497.9],[197.2,501.7]],120,"sanitaire");
douche("D03",[[268.1,530],[195.3,530],[197.2,524.4],[201,528.1],[262.4,528.1],[266.2,524.4]],120,"sanitaire");
douche("D04",[[268.1,496],[268.1,530],[266.2,524.4],[266.2,501.7]],120,"sanitaire");
douche("D05",[[195.3,530],[195.3,496],[197.2,501.7],[197.2,524.4]],120,"sanitaire");
ajoute("WC1","WC réservoir","Sanitaires","wc",R(246.8,418.1,260.4,423),0,800,"sanitaire");
ajoute("WC2","WC cuvette","Sanitaires","wc",[[246.8,423],[260.4,423],[260.4,434.7],[260.1,436.2],[259.3,437.4],[258.1,438.2],[256.7,438.5],[250.6,438.5],[249.2,438.2],[247.9,437.4],[247.1,436.2],[246.8,434.7]],0,400,"sanitaire");
// Meuble vasque (emprise du plan A3 : 45 x 121 cm ; hauteurs supposées). Choix du propriétaire : une seule vasque,
// à droite quand on fait face au meuble (côté douche), et un plan plat à gauche pour les produits de beauté.
{let n=0;const v=(nom,x0,y0,x1,y1,z0,z1,mat)=>ajoute("VQ"+String(++n).padStart(2,"0"),nom,"Sanitaires","vasque",R(x0,y0,x1,y1),z0,z1,mat);
 v("Meuble vasque",195.2,449.4,212.3,495.2,350,720,"meuble gris taupe");   // même ton que les canapés du séjour
 const bacs=[[476.5,492]],bx0=197.8,bx1=209.6;
 v("Plan vasque",195.2,449.4,bx0,495.2,720,860,"sanitaire");v("Plan vasque",bx1,449.4,212.3,495.2,720,860,"sanitaire");
 let y=449.4;for(const[a,b]of bacs){v("Plan vasque",bx0,y,bx1,a,720,860,"sanitaire");v("Vasque - fond",bx0,a,bx1,b,720,740,"receveur");y=b;
  const c=(a+b)/2;v("Mitigeur - colonne",195.8,c-0.7,197.2,c+0.7,860,1010,"inox");v("Mitigeur - bec",197.2,c-0.5,201.5,c+0.5,985,1010,"inox")}
 v("Plan vasque",bx0,y,bx1,495.2,720,860,"sanitaire");}
// Paroi vitrée fixe de la douche : 100 cm de large depuis le carrelage du mur ouest, profil compris (le plan A3 en dessine
// 73 ; largeur retenue par le propriétaire d'après la cote "100 cm" du carnet de suivi) ; hauteur 2 m supposée
ajoute("VD1","Vitre de douche","Sanitaires","vitre",R(195.2+10/K,495.3,195.2+1010/K-0.7,495.75),0,2000,"verre");
ajoute("VD2","Vitre de douche - profil","Sanitaires","vitre",R(195.2+1010/K-0.7,495.2,195.2+1010/K,495.85),0,2000,"inox");
// Seuil de la porte de la salle d'eau, dans le même revêtement que les deux pièces qu'il relie
objets.push({id:"SE1",nom:"Seuil salle d'eau",balise:"Pièces",type:"seuil",base:ccw(R(269.2,452.2,273,489.9).map(mm)),z0:4,z1:4,mat:"carrelage Novastone gris clair"});
// Seuils des chambres : jonction carrelage / parquet au milieu de la cloison
for(const[id,nom,r,mat]of[["SE2","Seuil chambre 2",R(278.6,533.8,308.7,535.7),"carrelage Novastone gris clair"],["SE3","Seuil chambre 2",R(278.6,535.7,308.7,537.6),"parquet Solorovere Loft"],
 ["SE4","Seuil chambre 1",R(314.5,491,317.9,530.1),"carrelage Novastone gris clair"],["SE5","Seuil chambre 1",R(317.9,491,321.3,530.1),"parquet Solorovere Loft"]])
 objets.push({id,nom,balise:"Pièces",type:"seuil",base:ccw(r.map(mm)),z0:4,z1:4,mat});
// Mur de douche côté chambre 2 (face sud de M20) : grès 60x120 posé debout, 1 cm d'épaisseur,
// du dessus du bac (12 cm) jusqu'au haut du mur ; petit retour au sol à droite du bac
ajoute("FM1","Carrelage mural douche","Sanitaires","carrelage mural",R(195.2,530-10/K,269.2,530),120,H,"grès mural Uniq Purest Black");
ajoute("FM2","Carrelage mural douche - retour","Sanitaires","carrelage mural",R(268.1,530-10/K,269.2,530),0,120,"grès mural Uniq Purest Black");
// Autres murs de la salle d'eau : même grès Novastone gris clair qu'au sol, au format des dalles de la douche
// (60 x 120 posé à l'horizontale), 1 cm d'épaisseur. Calepinage de carreleur : rangs depuis le sol (joints à 60, 120 et
// 180 cm, comme sur le mur de douche) et chaque pan de mur reparti d'un angle avec une dalle entière :
//   - mur nord (WC), 124 cm : un seul joint, au milieu, pour éviter une languette de 4 cm ;
//   - mur ouest, 212 cm : dalle entière depuis l'angle du meuble vasque, joint au droit de la paroi de douche ;
//   - tous les autres pans font moins de 120 cm : aucun joint vertical.
// Les volumes sont découpés derrière le meuble vasque (35 à 86 cm) et le réservoir des WC, au-dessus du bac côté douche.
{const t=10/K;let n=0;
 // pan : "x" ou "y" = axe le long du mur ; depart : abscisse (pt PDF) du bord de la première dalle entière
 const pan=(axe,depart)=>(x0,y0,x1,y1,z0=0,z1=H)=>{ajoute("FN"+String(++n).padStart(2,"0"),"Carrelage mural salle d'eau","Sanitaires","carrelage mural",R(x0,y0,x1,y1),z0,z1,"carrelage mural Novastone gris clair");
  objets[objets.length-1].cal=axe=="x"?mm([depart,0])[0]:mm([0,depart])[1]};
 const est1=pan("y",418.1+t),est2=pan("y",489.9);
 est1(269.2-t,418.1,269.2,452.2);est2(269.2-t,489.9,269.2,530-t);                       // mur est, de part et d'autre de la porte
 const nord_=pan("x",195.2+t);
 nord_(195.2+t,418.1,246.8,418.1+t);nord_(246.8,418.1,260.4,418.1+t,800,H);nord_(260.4,418.1,269.2-t,418.1+t);   // mur sud (WC), 1,95 m : une dalle entière de 1,20 m depuis l'angle ouest
 const ouest=pan("y",449.4+t);
 ouest(195.2,418.1+t,195.2+t,449.4+t);                                                 // mur ouest, là où était la gaine : place du sèche-serviettes
 ouest(195.2,449.4+t,195.2+t,495.2,0,350);ouest(195.2,449.4+t,195.2+t,495.2,860,H);   // mur ouest derrière le meuble vasque
 ouest(195.2,495.2,195.2+t,496);ouest(195.2,496,195.2+t,530-t,120,H);
 // dans la douche, le retour qui porte la colonne est dans le même grès noir que le mur côté chambre 2
 for(const o of objets.slice(-2)){o.mat="grès mural Uniq Purest Black";o.nom="Carrelage mural douche";o.cal=mm([0,530-t])[1]}}
// Peinture des murs intérieurs : "Gris Doha" (nuancier gris 2, 235, 240, 236) partout, sauf les murs accentués ci-dessous.
// Chaque face de mur ou de gaine donnant sur une pièce (hors salle d'eau, carrelée), un passage de porte ou une
// embrasure de fenêtre reçoit un film de 1 mm sur toute la hauteur du mur (3 m pour ceux de la cage d'escalier) ;
// les faces extérieures, dont celles côté cage d'escalier, gardent leur matière.
{const zones=[...pieces.filter(p=>["S1","S2","S3","S5"].includes(p[0])).map(p=>p[3]),
  R(269.2,452.2,273,489.9),R(278.6,533.8,308.7,537.6),R(314.5,491,321.3,530.1),R(175.4,306.4,212.4,310.2),
  ...fenetres.map(([,,f])=>[[0,0],[f.w,0],[f.w,4.4],[0,4.4]].map(([a,d])=>[f.p[0]+f.u[0]*a+f.n[0]*d,f.p[1]+f.u[1]*a+f.n[1]*d]))].map(z=>z.map(mm));
 const dedans=(p,x,y)=>p.reduce((c,a,i)=>{const b=p[(i+1)%p.length];return((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])?!c:c},false);
 let n=0;for(const o of objets.filter(o=>o.balise=="Murs"))o.base.forEach((a,i)=>{const b=o.base[(i+1)%o.base.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<2)return;
  const u=[(b[0]-a[0])/l,(b[1]-a[1])/l],v=[u[1],-u[0]];                          // v : normale sortante
  const pt=(s,d)=>[a[0]+u[0]*s+v[0]*d,a[1]+u[1]*s+v[1]*d],vu=s=>zones.some(z=>dedans(z,...pt(s,15)));
  const limite=(s0,s1)=>{const e=vu(s0);for(let k=0;k<20;k++){const m=(s0+s1)/2;if(vu(m)==e)s0=m;else s1=m}return(s0+s1)/2};
  const N=Math.ceil(l/5),S=[...Array(N+1)].map((_,k)=>Math.min(l-.5,Math.max(.5,l*k/N)));let debut=vu(S[0])?0:null;
  for(let k=1;k<=N;k++){const e=vu(S[k]);if(e&&debut===null)debut=limite(S[k-1],S[k]);else if(!e&&debut!==null){pose(debut,limite(S[k-1],S[k]));debut=null}}
  if(debut!==null)pose(debut,l);
  // chambre 1 : tous les murs dans la teinte de l'échantillon choisi par le propriétaire (elle remplace le Galet du mur au pied
  // du lit) ; coloris "Galet" (nuancier gris 3, 162, 161, 166) : dans la chambre 2, mur qui la sépare de la chambre 1 (M26, face ouest)
  function pose(s0,s1){if(s1-s0<5)return;const dans=z=>dedans(z,...pt((s0+s1)/2,15)),pied=v[0]*-0.9508+v[1]*-0.3099>.999&&dans(zones[1])||o.id=="M26"&&v[0]<-.999&&dans(zones[0]);
    const sejour=!pied&&dans(zones[3]),m=pt((s0+s1)/2,0),baies=sejour&&Math.abs((m[0]-16661)*8104+(m[1]-307)*2641)/Math.hypot(8104,2641)<650&&Math.abs(v[0]*-0.3099+v[1]*0.9508)<.999;
    const teinte=dans(zones[1])?["chambre 1 (échantillon)","peinture chambre 1"]:pied?["Galet","peinture galet"]:baies?["Aluminium Naturel","peinture alu naturel"]:["Gris Doha","peinture gris doha"];objets.push({id:"PE"+String(++n).padStart(3,"0"),nom:"Peinture "+teinte[0]+" - "+o.id,balise:"Peinture",type:"peinture",base:ccw([pt(s0,0),pt(s1,0),pt(s1,1),pt(s0,1)]),z0:0,z1:o.z1,mat:teinte[1],mur:o.id,longueur:s1-s0})}});}
// Lit 140 x 190 de la chambre 1, emprise relevée sur le plan A3, tête contre la cloison côté circulation (voir lit.js)
// Jardin privatif du logement 02 (zones vertes du plan A3), supposé plat au niveau 0
const jardin=[
 ["J01","Jardin privatif","jardin",[[156.2,658.1],[156.3,772.3],[817,771.9],[804.5,669.5],[821.4,625.1],[867.2,535.6],[903.5,484.8],[954.5,389.6],[982.7,306.6],[987.4,274.1],[984.2,208.7],[685.2,150.8],[685.2,153.7],[653.5,251.1],[609.3,386.6],[616.5,389],[598.4,444.5],[591.2,442.2],[520.9,658.1]],"pelouse"],
 ["J02","Jardin, talus vers la berge","jardin",[[804.5,669.5],[817,771.9],[882.9,771.9],[912.6,723.8],[935.2,663.7],[1015.4,449.7],[1042.5,299.2],[1063.7,224.1],[984.2,208.7],[987.4,274.1],[982.7,306.6],[954.5,389.6],[903.5,484.8],[867.2,535.6],[821.4,625.1]],"berge"],
];
for(const[id,nom,type,p,mat]of jardin){
 if(mat=="berge"){ajoute(id,nom,"Jardin",type,p,-50,0,mat);ajoute(id+"T","Terre du talus","Jardin","berge",p,-450,-50,"terre")}
 else ajoute(id,nom,"Jardin",type,p,-DALLE,0,mat);
 ajoute(id+"G","Gazon","Jardin","pelouse",p,4,4,mat=="berge"?"gazon talus":"gazon")}
// Cours d'eau en limite de propriété : rive côté jardin = bord du talus relevé sur le plan A3
const NIVEAU_EAU=-250;                              // mm sous le niveau du jardin
const LARGEUR_EAU=5500;                              // mm ; largeur indiquée par le propriétaire
{const rive=[[882.9,771.9],[912.6,723.8],[935.2,663.7],[1015.4,449.7],[1042.5,299.2],[1063.7,224.1]],w=LARGEUR_EAU/K;
 const n=rive.slice(1).map((b,i)=>{const dx=b[0]-rive[i][0],dy=b[1]-rive[i][1],l=Math.hypot(dx,dy);return[-dy/l,dx/l]});
 const decale=d=>rive.map((p,i)=>{const a=n[Math.max(0,i-1)],b=n[Math.min(n.length-1,i)],k=d/(1+a[0]*b[0]+a[1]*b[1]);return[p[0]+(a[0]+b[0])*k,p[1]+(a[1]+b[1])*k]});
 const autre=decale(w),loin=decale(w+800/K),berge=[...autre,...[...loin].reverse()];
 ajoute("EAU2","Berge opposée - terre","Cours d'eau","berge",berge,-450,-50,"terre");
 ajoute("EAU3","Berge opposée","Cours d'eau","berge",berge,-50,0,"berge");
 ajoute("EAU4","Berge opposée - gazon","Cours d'eau","pelouse",berge,4,4,"gazon talus");
 ajoute("EAU1","Cours d'eau","Cours d'eau","cours d'eau",[...rive,...[...autre].reverse()],NIVEAU_EAU,NIVEAU_EAU,"eau rivière");}
// chaque volume fermé d'un maillage est tourné vers l'extérieur (volume signé positif) : ombres et reflets justes, et plus
// de faces à l'envers dans SketchUp
const tournerDehors=tri=>{const P=tri.map((_,i)=>i),f=x=>{while(P[x]!=x)x=P[x]=P[P[x]];return x},E=new Map(),c=p=>p.map(v=>Math.round(v*100)).join();
 tri.forEach((t,n)=>{const k=t.map(c);for(let i=0;i<3;i++){const e=[k[i],k[(i+1)%3]].sort().join("|");if(E.has(e))P[f(n)]=f(E.get(e));else E.set(e,n)}});
 const V=new Map(),[ox,oy,oz]=tri[0][0];tri.forEach((t,n)=>{const[[a,b,c],[d,e,g],[h,i,j]]=t.map(p=>[p[0]-ox,p[1]-oy,p[2]-oz]),r=f(n);V.set(r,(V.get(r)||0)+a*(e*j-g*i)-b*(d*j-g*h)+c*(d*i-e*h))});
 return tri.map((t,n)=>V.get(f(n))<0?[t[0],t[2],t[1]]:t)};
// volumes libres (plantations) : triangles fournis en mm, contour au sol = enveloppe convexe, pour la visite à pied
const maille=(id,nom,type,tri,mat,balise="Jardin",fin,extra)=>{tri=tournerDehors(tri);const P=tri.flat().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
 const demi=l=>{const h=[];for(const p of l){while(h.length>1&&cr(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p)}h.pop();return h};
 const Z=P.map(p=>p[2]);objets.push({id,nom,balise,type,...(fin?{fin}:{}),maillage:true,tri,base:[...demi(P),...demi([...P].reverse())].map(p=>[p[0],p[1]]),z0:Math.min(...Z),z1:Math.max(...Z),mat,...extra})};
require("./bosquets.js")(ajoute,maille,mm,K);
require("./cabane.js")(ajoute,maille,mm,K);
require("./haie.js")(maille,mm);
require("./exterieur.js")(ajoute,R,K);
require("./barbecue.js")(ajoute,maille,mm,K);
require("./brisevue.js")(ajoute,maille,mm,K);
require("./commode.js")(ajoute,maille,mm,K);
const CASIER=require("./casier.js")(ajoute,maille,mm,K);
require("./velo.js")(maille,mm,K,CASIER);
require("./pateres.js")(maille,mm,K);
require("./hotte.js")(maille,mm,K);
require("./animaux.js")(maille,mm);
const GANIVELLE=require("./ganivelle.js")(maille,mm,K);
require("./deco.js")(ajoute,maille,mm,K);
require("./salon.js")(ajoute,K,maille,mm);
require("./lit.js")(maille,mm,K);
require("./meubletv.js")(ajoute,K);
require("./entree.js")(ajoute,K);
const DRESSING=require("./dressing.js")(ajoute,K,maille,mm);
require("./panier.js")(maille,mm,K);
require("./electricite.js")(ajoute,K);
const LUMIERES=require("./luminaires.js")(maille);
require("./tondeuse.js")(maille,mm);
const BUREAU=require("./bureau.js")(ajoute,K);
require("./ordinateur.js")(ajoute,maille,mm,K,BUREAU);
require("./aeron.js")(maille,mm,K,BUREAU);
const ORION=require("./canape_orion.js")(maille,mm,K);
// Cuisine Schmidt (cuisine.js) : angle de référence A = angle sud-ouest du séjour (pt PDF 346 ; 145,3)
for(const k of require("./cuisine.js")()){const x=u=>346+u/K,y=v=>145.3+v/K;
 ajoute(k.id,k.nom,k.balise,"cuisine",R(x(k.u0),y(k.v0),x(k.u1),y(k.v1)),k.z0,k.z1,k.mat)}
const rooms=pieces.map(([id,nom,lue,p])=>{const c=ccw(p.map(mm));return{id,nom,contour:c,surface_lue_m2:lue,surface_modele_m2:+(area(c)/1e6).toFixed(2)}});
for(const r of rooms)objets.push({id:r.id,nom:r.nom,balise:{S6:"Terrasse",S7:"Garage",S8:"Garage",S9:"Garage",S10:"Entrée immeuble",S11:"Extérieur",S12:"Locaux communs",S13:"Locaux communs"}[r.id]||"Pièces",type:"pièce",base:r.contour,z0:4,z1:4,mat:{S8:"solgarage",S9:"solgarage",S10:"sol hall",S11:"sol abri vélos",S12:"sol hall",S13:"sol hall"}[r.id]||(r.id=="S6"?"carrelage Novastone gris clair":r.id=="S7"?"solgarage":["S3","S4","S5"].includes(r.id)?"carrelage Novastone gris clair":"parquet Solorovere Loft")});
for(const o of objets)if(!o.maillage)o.tri=o.z0==o.z1?earcut(o.base).map(t=>t.map(i=>[...o.base[i],o.z1])):prisme(o.base,o.z0,o.z1);
const MAT={"coussin sauge":[0.50,0.58,0.54],"drap blanc":[0.97,0.97,0.95],"couette grise":[0.74,0.72,0.69],"bois chêne lit":[0.62,0.47,0.31],"robot noir":[0.11,0.11,0.12],"robot gris foncé":[0.25,0.26,0.28],"robot gris":[0.55,0.57,0.59],"robot orange":[0.93,0.45,0.1],"luminaire noir":[0.15,0.16,0.17],"plafond blanc":[0.985,0.985,0.975],"peinture galet":[0.635,0.631,0.651],"peinture gris doha":[0.922,0.941,0.925],"peinture alu naturel":[0.663,0.663,0.663],"luminaire blanc":[0.93,0.93,0.92],"luminaire gris":[0.62,0.61,0.59],"luminaire métal":[0.56,0.57,0.59],"ampoule":[1,0.95,0.82],"chêne chaise":[0.74,0.56,0.36],"bouclette grise":[0.60,0.60,0.60],"châtaignier":[0.66,0.52,0.36],"châtaignier grisé":[0.60,0.57,0.51],"châtaignier écorce":[0.40,0.34,0.28],"châtaignier coupe":[0.74,0.62,0.45],"châtaignier de travers":[0.62,0.49,0.34],"acier galvanisé":[0.66,0.68,0.69],"fer forgé":[0.13,0.13,0.14],"pierre de seuil":[0.68,0.66,0.61],"herbe folle":[0.30,0.46,0.18],"herbe folle claire":[0.48,0.60,0.27],"façade":[0.80,0.74,0.64],"séparatif":[0.64,0.635,0.62],"cloison":[0.93,0.92,0.86],"verre":[0.58,0.78,0.88],"menuiserie":[0.22,0.245,0.26],"dalle":[0.55,0.52,0.48],"carrelage Novastone gris clair":[0.79,0.79,0.78],"parquet Solorovere Loft":[0.88,0.79,0.66],"gazon":[0.44,0.57,0.25],"gazon talus":[0.35,0.47,0.20],"eau rivière":[0.31,0.51,0.52],"terre":[0.42,0.31,0.21],"chaussée":[0.67,0.55,0.43],"pavés":[0.74,0.73,0.70],"sol hall":[0.68,0.68,0.66],"sol abri vélos":[0.77,0.76,0.73],"escalier":[0.76,0.74,0.70],"place pmr":[0.65,0.75,0.52],"marquage":[0.97,0.97,0.97],"clôture":[0.27,0.29,0.32],"Liberty Ash":[0.610,0.625,0.648],"Liberty Ash clair":[0.642,0.657,0.680],"Liberty Ash ombre":[0.575,0.590,0.612],"canapé":[0.46,0.52,0.56],"coussin":[0.62,0.68,0.71],"cuir taupe":[0.47,0.455,0.435],"cuir taupe clair":[0.505,0.49,0.47],"pied métal":[0.12,0.11,0.11],"céramique acier":[0.37,0.34,0.31],"peinture porcelaine":[0.925,0.945,0.929],"peinture brouillard":[0.804,0.875,0.929],"carrelage mural Novastone gris clair":[0.79,0.79,0.78],"verre table":[0.72,0.82,0.81],"appareillage":[0.80,0.82,0.84],"feuillage":[0.29,0.48,0.21],"feuillage clair":[0.47,0.64,0.28],"feuillage sombre":[0.19,0.35,0.20],"feuillage argenté":[0.55,0.65,0.52],"feuillage pourpre":[0.45,0.22,0.24],"fleur blanche":[0.97,0.96,0.89],"fleur rose":[0.90,0.56,0.68],"fleur lavande":[0.57,0.43,0.78],"graminée":[0.78,0.71,0.42],"paillage":[0.37,0.26,0.18],"pierre":[0.70,0.68,0.63],"haie feuillage":[0.28,0.43,0.19],"chêne Treveris":[0.80,0.62,0.42],"chêne Treveris clair":[0.84,0.67,0.47],"chêne ombre":[0.43,0.31,0.20],"serviette grise":[0.52,0.56,0.58],"plume grise":[0.66,0.65,0.62],"plume marron":[0.40,0.18,0.11],"plume noire":[0.07,0.07,0.08],"plume blanche":[0.95,0.95,0.93],"plume taupe":[0.47,0.43,0.38],"plume bleue":[0.20,0.24,0.62],"plume verte":[0.05,0.36,0.22],"plume fauve":[0.58,0.43,0.26],"plume fauve claire":[0.75,0.61,0.42],"plume brune":[0.32,0.22,0.13],"bec jaune":[0.93,0.77,0.13],"bec orange":[0.82,0.47,0.13],"palme":[0.93,0.46,0.09],"poil blanc":[0.96,0.94,0.90],"poil caramel":[0.74,0.47,0.22],"truffe":[0.06,0.05,0.05],"noir brillant":[0.07,0.075,0.085],"acier noir":[0.13,0.135,0.145],"ombre fente":[0.2,0.21,0.23],"serviette claire":[0.93,0.89,0.82],"céramique blanche":[0.96,0.94,0.90],"pot de bougie":[0.20,0.205,0.21],"cire de bougie":[0.95,0.91,0.82],"étiquette de bougie":[0.93,0.90,0.84],"mèche de coton":[0.90,0.86,0.76],"mèche noircie":[0.10,0.09,0.08],"grès clair":[0.85,0.81,0.73],"fruit orange":[0.95,0.55,0.09],"fruit pomme rouge":[0.74,0.13,0.12],"fruit pomme verte":[0.55,0.72,0.20],"fruit citron":[0.97,0.82,0.16],"émail noir":[0.075,0.075,0.085],"tablette grise":[0.70,0.71,0.72],"rouge Weber":[0.76,0.10,0.10],"meuble gris taupe":[0.47,0.455,0.435],"hêtre massif":[0.86,0.69,0.49],"hêtre chant":[0.82,0.65,0.45],"bois cabane":[0.74,0.55,0.33],"bois foncé":[0.40,0.27,0.16],"toit cabane":[0.55,0.22,0.17],"paille":[0.85,0.74,0.40],"ombre cabane":[0.16,0.12,0.09],"appareillage blanc":[0.97,0.975,0.97],"miroir":[0.76,0.86,0.91],"led":[1,0.95,0.80],"radiateur":[0.96,0.97,0.98],"boîtier extérieur":[0.52,0.55,0.58],"bois table":[0.68,0.52,0.36],"tv cadre":[0.06,0.06,0.07],"tv écran":[0.11,0.13,0.18],"alu anthracite":[0.19,0.20,0.21],"porte immeuble":[0.26,0.28,0.31],"lit tissu":[0.56,0.53,0.49],"matelas":[0.95,0.94,0.91],"oreiller":[0.99,0.98,0.96],"couette":[0.82,0.78,0.72],"plaid":[0.38,0.38,0.40],"grès mural Uniq Purest Black":[0.35,0.38,0.39],"solgarage":[0.70,0.68,0.65],"portegarage":[0.22,0.245,0.26],"sanitaire":[0.98,0.98,0.99],"receveur":[0.80,0.87,0.92],"pelouse":[0.60,0.76,0.42],"berge":[0.45,0.60,0.33],"haie":[0.22,0.42,0.20],"meuble":[0.93,0.93,0.91],"plan":[0.36,0.27,0.20],"inox":[0.66,0.69,0.72],"electro":[0.09,0.09,0.10],"taupe":[0.68,0.65,0.60],"taupe clair":[0.80,0.78,0.75],"gris anthracite":[0.36,0.37,0.39],"velours noir":[0.13,0.13,0.14],"velours noir coussin":[0.17,0.17,0.18],"étiquette olive":[0.36,0.42,0.24],"glace miroir":[0.76,0.86,0.91],"dressing blanc":[0.925,0.945,0.929],"alu clair":[0.72,0.74,0.76],"ardoise":[0.23,0.24,0.26],"noir":[0.12,0.12,0.13],"bois":[0.66,0.48,0.30],"eau":[0.10,0.35,0.85],"chaud":[0.95,0.45,0.10],"OSB":[0.81,0.66,0.45],"OSB à plat":[0.81,0.66,0.45],"chant OSB":[0.75,0.59,0.38],"OSB fond":[0.75,0.59,0.39],"vélo cadre":[0.09,0.20,0.27],"pneu":[0.05,0.05,0.055],"pellicule graphite":[0.15,0.155,0.16],"gaïa":[0.69,0.65,0.61],"noyer dressing":[0.72,0.61,0.50],"noyer dressing à plat":[0.72,0.61,0.50],"verre gris":[0.42,0.43,0.44],"peinture chambre 1":[0.94,0.90,0.865],"noyer dressing façade":[0.69,0.58,0.47],"tissu marine":[0.14,0.18,0.28],"tissu bleu ciel":[0.66,0.76,0.87],"tissu camel":[0.68,0.55,0.41],"tissu chiné":[0.58,0.59,0.60],"tissu anthracite":[0.23,0.24,0.26],"tissu kaki":[0.44,0.45,0.34],"tissu bordeaux":[0.40,0.14,0.17],"tissu écru":[0.90,0.86,0.79],"tissu denim":[0.28,0.37,0.51],"cuir brun":[0.36,0.22,0.13],"cuir noir":[0.10,0.10,0.105],"coffre laque":[0.84,0.81,0.80],"coffre façade":[0.84,0.81,0.80],"chant OSB couché":[0.75,0.59,0.38]};
// Textures fabriquées d'après les photos du dossier carrelage (taille réelle du motif en mm, origine du calepinage)
const TEX={"carrelage Novastone gris clair":{f:"textures/novastone_gris_clair_60x60.jpg",w:2400,h:2400,o:mm([346,145.3]),produit:"60x60 Novastone White (gris clair), code W03915"},
 "parquet Solorovere Loft":{f:"textures/parquet_solorovere_loft_20x120.jpg",w:3200,h:3600,o:mm([170.6,645.2]),produit:"20x120 Solorovere Loft rectifié « Compiègne »"},
 "grès mural Uniq Purest Black":{f:"textures/uniq_purest_black_60x120.jpg",w:2400,h:1200,mur:true,x:mm([269.2,0])[0],y:mm([0,530])[1],z:0,produit:"60x120 Uniq Intensity Purest Black rectifié, code W06223"},
 "carrelage mural Novastone gris clair":{f:"textures/novastone_gris_clair_60x120.jpg",w:2400,h:1200,mur:true,x:mm([269.2,0])[0]-10,y:mm([0,530])[1]-10,z:0,produit:"Novastone White (gris clair) au format 60x120, posé à l'horizontale"},
 // haie : texture dessinée par Haie.cs, projetée selon la face la plus proche (volume irrégulier)
 "haie feuillage":{f:"textures/haie.jpg",w:1300,h:1300,mur:true,boite:true,x:0,y:0,z:0},
 // ganivelle et portillon : châtaignier dessiné par Chataignier.cs, projeté selon la face
 "châtaignier":{f:"textures/chataignier.jpg",w:320,h:1200,mur:true,boite:true,x:0,y:0,z:0},
 "châtaignier grisé":{f:"textures/chataignier.jpg",w:290,h:1000,mur:true,boite:true,x:0,y:0,z:0,teinte:[0.86,0.90,0.94]},
 "châtaignier coupe":{f:"textures/chataignier.jpg",w:180,h:700,mur:true,boite:true,x:0,y:0,z:0,teinte:[1.12,1.10,1.04]},
 "châtaignier de travers":{f:"textures/chataignier_travers.jpg",w:1200,h:320,mur:true,boite:true,x:0,y:0,z:0,teinte:[0.94,0.93,0.92]},
 "châtaignier écorce":{f:"textures/chataignier_ecorce.jpg",w:260,h:520,mur:true,boite:true,x:0,y:0,z:0},
 // plateau du bureau : texture dessinée par Bois.cs (800 x 2000 mm, lames dans la longueur)
 "hêtre massif":{f:"textures/hetre.jpg",w:800,h:2000,o:mm(BUREAU.origine)},
 // bois des meubles dessinés : r = axe du meuble dans le plan, s = fil dans la longueur (voir "bois" dans geometrie.js)
 // casier du garage : OSB 3 dessiné par Osb.cs (900 x 1800 mm de panneau) et chant de 22 mm
 "OSB":{f:"textures/osb.jpg",w:900,h:1800,mur:true,x:0,y:0,z:0,r:[0,1]},
 "OSB à plat":{f:"textures/osb.jpg",w:900,h:1800,mur:true,x:0,y:0,z:0,r:[0,1],s:1},
 "OSB fond":{f:"textures/osb.jpg",w:900,h:1800,mur:true,x:0,y:0,z:0,r:[0,1],teinte:[0.93,0.90,0.86]},
 "chant OSB":{f:"textures/chant_osb.jpg",w:22,h:176,mur:true,x:0,y:0,z:0,r:[0,1]},
 "chant OSB couché":{f:"textures/chant_osb.jpg",w:22,h:176,mur:true,x:0,y:0,z:0,r:[0,1],s:1},
 // textures dessinées par Textures.cs (gazon et eau), sans référence produit
 "gazon":{f:"textures/gazon.jpg",w:4000,h:4000,o:mm([156,658])},
 "gazon talus":{f:"textures/gazon.jpg",w:4000,h:4000,o:mm([300,500]),teinte:[0.80,0.82,0.76]},
 "eau rivière":{f:"textures/eau.jpg",w:4500,h:4500,o:mm([880,770])},
 // dressing de la chambre 1 : décor bois imitation noyer dessiné par Noyer.cs (600 x 1200 mm), fil vertical sur les montants,
 // fil dans la longueur sur les étagères et les façades de tiroirs (même image, tournée par la page)
 "noyer dressing":{f:"textures/noyer_dressing.jpg",w:600,h:1200,mur:true,x:0,y:0,z:0,r:DRESSING.axe},
 "noyer dressing à plat":{f:"textures/noyer_dressing.jpg",w:600,h:1200,mur:true,x:0,y:0,z:0,r:DRESSING.axe,s:1},
 "noyer dressing façade":{f:"textures/noyer_dressing.jpg",w:600,h:1200,mur:true,x:0,y:0,z:0,r:DRESSING.axe,s:1,teinte:[0.96,0.95,0.94]},
 // façade du coffre-fort, dessinée par Coffre.cs : une seule image pour 440 mm (418,4 mm mesurés le long de l'axe x du plan)
 "coffre façade":{f:"textures/coffre_facade.jpg",w:418.4,h:670,mur:true,x:0,y:0,z:676}};
const FICH=[...new Set(Object.values(TEX).map(t=>t.f))];
const TK=Object.keys(TEX);
const etendue=(f,k)=>Math.max(...f.map(p=>p[k]))-Math.min(...f.map(p=>p[k]));
const uv=(o,p,f)=>{const t=TEX[o.mat];if(t.r)return GEO.bois(f,t,o.cal,o.maillage).slice(2*f.indexOf(p),2*f.indexOf(p)+2).map(v=>+v.toFixed(5));if(t.boite){const[a,b,c]=f,u=[0,1,2].map(k=>b[k]-a[k]),v=[0,1,2].map(k=>c[k]-a[k]),N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]].map(Math.abs);const[i,j]=N[2]>=N[0]&&N[2]>=N[1]?[0,1]:N[1]>=N[0]?[0,2]:[1,2];return[+(p[i]/t.w).toFixed(5),+(-p[j]/t.h).toFixed(5)]}if(t.mur)return[+((etendue(f,1)>etendue(f,0)?p[1]-(o.cal??t.y):p[0]-(o.cal??t.x))/t.w).toFixed(5),+(-(p[2]-t.z)/t.h).toFixed(5)];return[+((p[0]-t.o[0])/t.w).toFixed(5),+((p[1]-t.o[1])/t.h).toFixed(5)]};
// empreinte d'un volume : même forme, même place, même matière
const empreinte=o=>require("crypto").createHash("md5").update(JSON.stringify([o.c,o.p,o.q,o.z,o.m&&[o.m.g,o.m.v,o.m.i]])).digest("base64").slice(0,12);
const key=s=>s.normalize("NFD").replace(/[^A-Za-z0-9]/g,"");
const W=(f,d)=>fs.writeFileSync(path.join(OUT,f),d);
const NOM="T3-002_murs_2m";

// JSON intermédiaire (mm)
W(NOM+".json",JSON.stringify({source:{fichier:"2026-07-02 - PLAN A3.pdf",echelle:"1:75",complement:{fichier:"2026-05-29 - PLAN DE MASSE.pdf",echelle:"1:50",objets:"Garages G5 à G7, entrée de l'immeuble, escalier, allées, place PMR"},cuisine:{fichier:"2026-05-22 - PLAN TECHNIQUE CUISINE.pdf",elements:require("./cuisine.js")()},mm_par_point_pdf:+K.toFixed(4)},niveaux:[{id:"RDC",altitude:0,hauteur:H,dalle:DALLE}],murs:mur,fenetres:fenetres.map(([id,nom,f,vantaux,allege])=>({id,nom,largeur:Math.round(f.w*K),hauteur_modele:H,hauteur_plan:2400,vantaux,allege_fixe:allege||0})),pieces:rooms.map(r=>({...r,revetement:objets.find(o=>o.id==r.id).mat})),revetements:TEX,cours_eau:{largeur:LARGEUR_EAU,niveau_eau:NIVEAU_EAU,contour:objets.find(o=>o.id=="EAU1").base}},null,1));

// fichiers d'échange : dressing fermé (les tiroirs tirés, marque po 2, n'existent que dans la page)
const livres=objets.filter(o=>o.po!=2);
// pour des fichiers légers, chaque point n'est écrit qu'une fois (au dixième de mm) et les triangles s'y réfèrent par leur rang
const ranger=(l,cle=p=>p.join())=>{const M=new Map(),L=[];return{i:l.map(p=>{const k=cle(p);let n=M.get(k);if(n===undefined){M.set(k,n=L.length);L.push(p)}return n}),L}};
const points=o=>ranger(o.tri.flat().map(p=>p.map(c=>+c.toFixed(1)))),images_=o=>ranger(o.tri.flatMap(f=>f.map(p=>uv(o,p,f).map(c=>+c.toFixed(4)))));
// COLLADA (mètres, Z en haut)
{const mats=Object.keys(MAT);let g="",n="";
for(const o of livres){const{i:I,L}=points(o),id=key(o.id),m=key(o.mat),t=TEX[o.mat],X=t?images_(o):null,nv=L.length;
const src=t?`<source id="t_${id}"><float_array id="u_${id}" count="${X.L.length*2}">${X.L.map(p=>p.join(" ")).join(" ")}</float_array><technique_common><accessor source="#u_${id}" count="${X.L.length}" stride="2"><param name="S" type="float"/><param name="T" type="float"/></accessor></technique_common></source>`:"";
g+=`<geometry id="g_${id}" name="${o.id}"><mesh><source id="p_${id}"><float_array id="a_${id}" count="${nv*3}">${L.map(p=>p.map(c=>+(c/1000).toFixed(4)).join(" ")).join(" ")}</float_array><technique_common><accessor source="#a_${id}" count="${nv}" stride="3"><param name="X" type="float"/><param name="Y" type="float"/><param name="Z" type="float"/></accessor></technique_common></source>${src}<vertices id="v_${id}"><input semantic="POSITION" source="#p_${id}"/></vertices><triangles material="${m}" count="${o.tri.length}"><input semantic="VERTEX" source="#v_${id}" offset="0"/>${t?`<input semantic="TEXCOORD" source="#t_${id}" offset="1" set="0"/>`:""}<p>${I.map((k,j)=>t?k+" "+X.i[j]:k).join(" ")}</p></triangles></mesh></geometry>\n`;
n+=`<node id="n_${id}" name="${o.id}${o.nom?" "+o.nom:""}"><instance_geometry url="#g_${id}"><bind_material><technique_common><instance_material symbol="${m}" target="#mat_${m}">${t?'<bind_vertex_input semantic="UV0" input_semantic="TEXCOORD" input_set="0"/>':""}</instance_material></technique_common></bind_material></instance_geometry></node>\n`}
W(NOM+".dae",`<?xml version="1.0" encoding="utf-8"?>
<COLLADA xmlns="http://www.collada.org/2005/11/COLLADASchema" version="1.4.1">
<asset><created>2026-12-05T00:00:00Z</created><modified>2026-12-05T00:00:00Z</modified><unit name="meter" meter="1"/><up_axis>Z_UP</up_axis></asset>
<library_images>${TK.map(k=>`<image id="img_${key(k)}"><init_from>${TEX[k].f}</init_from></image>`).join("")}</library_images>
<library_effects>${mats.map(k=>TEX[k]?`<effect id="fx_${key(k)}"><profile_COMMON><newparam sid="sf_${key(k)}"><surface type="2D"><init_from>img_${key(k)}</init_from></surface></newparam><newparam sid="sp_${key(k)}"><sampler2D><source>sf_${key(k)}</source></sampler2D></newparam><technique sid="c"><lambert><diffuse><texture texture="sp_${key(k)}" texcoord="UV0"/></diffuse></lambert></technique></profile_COMMON></effect>`:`<effect id="fx_${key(k)}"><profile_COMMON><technique sid="c"><lambert><diffuse><color>${MAT[k].join(" ")} 1</color></diffuse>${k.startsWith("verre")?'<transparent opaque="A_ONE"><color>1 1 1 1</color></transparent><transparency><float>0.5</float></transparency>':""}</lambert></technique></profile_COMMON></effect>`).join("")}</library_effects>
<library_materials>${mats.map(k=>`<material id="mat_${key(k)}" name="${k}"><instance_effect url="#fx_${key(k)}"/></material>`).join("")}</library_materials>
<library_geometries>\n${g}</library_geometries>
<library_visual_scenes><visual_scene id="s">\n${n}</visual_scene></library_visual_scenes>
<scene><instance_visual_scene url="#s"/></scene></COLLADA>\n`)}

// DXF R12 (millimètres), par calque : 3DFACE pour les volumes simples, maillage à faces (POLYLINE 64) pour les formes
{let d=["0","SECTION","2","HEADER","9","$ACADVER","1","AC1009","9","$INSUNITS","70","4","0","ENDSEC","0","SECTION","2","ENTITIES"];
for(const o of livres){const c=key(o.balise),{i:I,L}=points(o);
 if(!o.maillage){for(let k=0;k<I.length;k+=3){d.push("0","3DFACE","8",c);[I[k],I[k+1],I[k+2],I[k+2]].forEach((j,i)=>d.push(10+i,L[j][0],20+i,L[j][1],30+i,L[j][2]))}continue}
 d.push("0","POLYLINE","8",c,66,1,10,0,20,0,30,0,70,64,71,L.length,72,I.length/3);
 for(const p of L)d.push("0","VERTEX","8",c,10,p[0],20,p[1],30,p[2],70,192);
 for(let k=0;k<I.length;k+=3)d.push("0","VERTEX","8",c,10,0,20,0,30,0,70,128,71,I[k]+1,72,I[k+1]+1,73,I[k+2]+1);
 d.push("0","SEQEND","8",c)}
d.push("0","ENDSEC","0","EOF");W(NOM+".dxf",d.join("\r\n")+"\r\n")}

// Script Ruby pour SketchUp Pro / Studio
{const data=livres.map(({tri,...o})=>{if(!o.maillage)return o;const{i,L}=ranger(tri.flat().map(p=>p.map(Math.round)));return{...o,pts:L.flat(),tri:i}});
W(NOM+".rb",`# encoding: UTF-8
# T3-002 : murs de ${H} mm, plan 1/75. SketchUp > Fenêtre > Console Ruby > load 'chemin/${NOM}.rb'
require 'json'
data = JSON.parse(<<~'DATA')
${JSON.stringify(data)}
DATA
colors = JSON.parse('${JSON.stringify(Object.fromEntries(Object.entries(MAT).map(([k,v])=>[k,v.map(c=>Math.round(c*255))])))}')
textures = JSON.parse('${JSON.stringify(TEX).replace(/'/g,"")}')
model = Sketchup.active_model
model.start_operation('Plan vers 3D - T3-002', true)
mats = colors.map { |n, c| m = model.materials.add('p2s ' + n); m.color = Sketchup::Color.new(*c); m.alpha = 0.5 if n.start_with?('verre'); [n, m] }.to_h
textures.each do |n, t|
  chemin = File.join(__dir__, t['f'])
  next unless File.exist?(chemin)
  mats[n].texture = chemin
  mats[n].texture.size = [t['w'].mm, t['h'].mm]
end
data.each do |o|
  g = model.active_entities.add_group
  g.name = [o['id'], o['nom']].compact.join(' ')
  g.layer = model.layers.add(o['balise'])
  if o['pts']
    points = o['pts'].each_slice(3).map { |x, y, z| Geom::Point3d.new(x.mm, y.mm, z.mm) }
    o['tri'].each_slice(3) do |t|
      pts = t.uniq.map { |i| points[i] }
      g.entities.add_face(pts) if pts.length == 3
    end
    g.material = mats[o['mat']]
    next
  end
  face = g.entities.add_face(o['base'].map { |x, y| Geom::Point3d.new(x.mm, y.mm, o['z0'].mm) })
  face.reverse! if face.normal.z < 0
  h = o['z1'] - o['z0']
  face.pushpull(h.mm) if h > 0
  g.material = mats[o['mat']]
  t = textures[o['mat']]
  if t && h == 0 && mats[o['mat']].texture
    x, y = t['o']
    z = o['z0'].mm
    pts = [Geom::Point3d.new(x.mm, y.mm, z), Geom::Point3d.new(0, 0, 0),
           Geom::Point3d.new((x + t['w']).mm, y.mm, z), Geom::Point3d.new(1, 0, 0),
           Geom::Point3d.new(x.mm, (y + t['h']).mm, z), Geom::Point3d.new(0, 1, 0)]
    face.position_material(mats[o['mat']], pts, true)
  elsif t && t['mur'] && mats[o['mat']].texture
    g.entities.grep(Sketchup::Face).each do |f|
      f.material = mats[o['mat']]
      next unless f.normal.z.abs < 0.1
      p = f.vertices.first.position
      axe_x = f.normal.y.abs > f.normal.x.abs
      depart = (o['cal'] || (axe_x ? t['x'] : t['y'])).mm
      q = ->(s, z) { axe_x ? Geom::Point3d.new(s, p.y, z) : Geom::Point3d.new(p.x, s, z) }
      pts = [q.(depart, t['z'].mm), Geom::Point3d.new(0, 0, 0),
             q.(depart + t['w'].mm, t['z'].mm), Geom::Point3d.new(1, 0, 0),
             q.(depart, (t['z'] + t['h']).mm), Geom::Point3d.new(0, 1, 0)]
      f.position_material(mats[o['mat']], pts, true)
    end
  end
  g.set_attribute('plan2skp', 'id', o['id'])
  g.set_attribute('plan2skp', 'source', '2026-07-02 - PLAN A3.pdf, 1/75')
end
model.commit_operation
view = model.active_view
c = model.bounds.center
view.camera = Sketchup::Camera.new([c.x, c.y, c.z + 20.m], c, [0, 1, 0], false)
view.zoom_extents
model.pages.add('Plan')
view.camera = Sketchup::Camera.new([c.x + 11.m, c.y - 14.m, c.z + 13.m], c, [0, 0, 1], true)
view.zoom_extents
model.pages.add('3D')
`)}

// GLB (mètres, Y en haut) ; sans normales : la norme glTF demande alors aux lecteurs un rendu à facettes, le même qu'avant
{const bufs=[],views=[],acc=[],meshes=[],nodes=[];let offset=0;const mk=Object.keys(MAT);
const ranger_=(b,o,a)=>{views.push({buffer:0,byteOffset:offset,byteLength:b.length,target:o});acc.push({bufferView:views.length-1,...a});const vide=(4-b.length%4)%4;bufs.push(b,Buffer.alloc(vide));offset+=b.length+vide;return acc.length-1},octets=a=>Buffer.from(a.buffer);
livres.forEach((o,i)=>{const tx=TEX[o.mat],pt=o.tri.flatMap(f=>f.map(p=>[p[0]/1000,p[2]/1000,-p[1]/1000,...(tx?uv(o,p,f):[])].map(Math.fround))),{i:I,L}=ranger(pt),n=L.length;
const lim=q=>[0,1,2].map(k=>L.reduce((m,p)=>q(m,p[k]),L[0][k])),at={POSITION:ranger_(octets(new Float32Array(L.flatMap(p=>p.slice(0,3)))),34962,{componentType:5126,count:n,type:"VEC3",min:lim(Math.min),max:lim(Math.max)})};
if(tx)at.TEXCOORD_0=ranger_(octets(new Float32Array(L.flatMap(p=>p.slice(3)))),34962,{componentType:5126,count:n,type:"VEC2"});
const indices=ranger_(octets(n<65535?new Uint16Array(I):new Uint32Array(I)),34963,{componentType:n<65535?5123:5125,count:I.length,type:"SCALAR"});
meshes.push({primitives:[{attributes:at,indices,material:mk.indexOf(o.mat)}]});nodes.push({name:o.id+(o.nom?" "+o.nom:""),mesh:i,extras:{balise:o.balise}})});
const images=FICH.map(f=>{let b=fs.readFileSync(path.join(OUT,f));const n=b.length;b=Buffer.concat([b,Buffer.alloc((4-n%4)%4)]);views.push({buffer:0,byteOffset:offset,byteLength:n});bufs.push(b);offset+=b.length;return{bufferView:views.length-1,mimeType:"image/jpeg"}});
const j={asset:{version:"2.0"},images,samplers:[{wrapS:10497,wrapT:10497,magFilter:9729,minFilter:9987}],textures:FICH.map((_,i)=>({sampler:0,source:i})),scene:0,scenes:[{nodes:nodes.map((_,i)=>i)}],nodes,meshes,materials:mk.map(k=>({name:k,pbrMetallicRoughness:{...(TEX[k]?{baseColorTexture:{index:FICH.indexOf(TEX[k].f)}}:{}),baseColorFactor:TEX[k]?[...(TEX[k].teinte||[1,1,1]).map(c=>+Math.pow(c,2.2).toFixed(4)),1]:[...MAT[k].map(c=>+Math.pow(c,2.2).toFixed(4)),k.startsWith("verre")?0.5:1],metallicFactor:k=="glace miroir"?1:0,roughnessFactor:k=="glace miroir"?0.05:0.9},...(k.startsWith("verre")?{alphaMode:"BLEND"}:{})})),accessors:acc,bufferViews:views,buffers:[{byteLength:offset}]};
let js=Buffer.from(JSON.stringify(j));js=Buffer.concat([js,Buffer.alloc((4-js.length%4)%4,32)]);const bin=Buffer.concat(bufs);const h=Buffer.alloc(20);h.writeUInt32LE(0x46546C67,0);h.writeUInt32LE(2,4);h.writeUInt32LE(28+js.length+bin.length,8);h.writeUInt32LE(js.length,12);h.writeUInt32LE(0x4E4F534A,16);const h2=Buffer.alloc(8);h2.writeUInt32LE(bin.length,0);h2.writeUInt32LE(0x004E4942,4);W(NOM+".glb",Buffer.concat([h,js,h2,bin]))}

// Visionneuse HTML autonome (WebGL, sans bibliothèque) : ordinateur et iPhone
{// obstacles de la visite à pied : tout volume à hauteur de corps, sauf portes et portes-fenêtres (l'allège V04 bloque)
const bloque=o=>o.type=="cours d'eau"||o.balise!="Cuisine réseaux"&&o.z1>300&&o.z0<1500&&!["porte de garage","porte","portillon","marquage","seuil","pièce","peinture","appareillage","herbacée","massif","vêtement"].includes(o.type)&&(o.type!="fenêtre"||o.id.startsWith("V04"));
// données compactes : chaque volume est décrit par son contour et ses hauteurs, la page reconstruit les triangles
const palette=Object.keys(MAT);
// nuit : lu marque les luminaires, hublot du garage compris (montrés la nuit seulement, jamais en plan), e les parties qui émettent de la lumière
const nuit=o=>({...(o.balise=="Luminaires"||/^Luminaire /.test(o.nom||"")?{lu:1}:{}),...(o.mat=="ampoule"||o.mat=="led"?{e:1}:{})});
// maillages : sommets partagés, en cm, relatifs à un point d'origine, pour garder la page légère
const compact=o=>{const pas=typeof o.fin=="number"?o.fin:o.fin?2:10;/* pas de la grille en mm */const X=o.tri.flat(),g=[0,1].map(k=>(pas<1?Math.floor:Math.round)(Math.min(...X.map(p=>p[k])))),I=new Map(),v=[],i=[];for(const p of X){const q=[Math.round((p[0]-g[0])/pas),Math.round((p[1]-g[1])/pas),Math.round(p[2]/pas)],k=q.join();if(!I.has(k)){I.set(k,I.size);v.push(...q)}i.push(I.get(k))}// chaque entier (0 à 4095) tient sur deux caractères
 const A="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",code=l=>l.map(n=>{if(n<0||n>4095)throw new Error("maillage trop étendu : "+n);return A[n>>6]+A[n&63]}).join("");return{g,...(o.fin?{s:pas}:{}),v:code(v.map((n,k)=>{if(n<0||n>4095)throw new Error("maillage trop étendu : "+n);return n-(k>2?v[k-3]:0)&4095})),i:code(i.map((haut=>n=>{const d=haut-n;if(!d)haut++;return d})(0)))}};
// familles dont les arêtes sont fusionnées dans la page : bâti (1), sols (2), menuiseries des fenêtres (3),
// pièces d'un seul tenant assemblées de plusieurs volumes (4)
const famille=o=>o.uni?o.uni:["cloison","façade","séparatif","gaine placo","mur","façade garage","refend garage","poteau garage","poteau EP","écran terrasse","peinture","carrelage mural"].includes(o.type)?1:["dalle","pièce","seuil","jardin","pelouse","berge","marquage"].includes(o.type)?2:o.type=="fenêtre"&&o.mat=="menuiserie"?3:o.nom=="Plan vasque"||/jonc d'assise/.test(o.nom||"")?4:0;
const obj=objets.map(o=>o.maillage?{...nuit(o),c:palette.indexOf(o.mat),m:compact(o),...(o.po?{po:o.po}:{}),...(TEX[o.mat]?{x:TK.indexOf(o.mat)}:{}),...(bloque(o)?{b:1,p:o.base.flat().map(Math.round)}:{})}:({...nuit(o),c:palette.indexOf(o.mat),...(famille(o)?{f:famille(o)}:{}),...(o.mat.startsWith("verre")?{v:1}:{}),...(o.mat=="glace miroir"?{mr:(o.reflet||[1,0]).map(v=>+v.toFixed(5))}:{}),p:o.base.flat().map(v=>o.type=="peinture"?Math.round(v*10)/10:Math.round(v)),z:o.z0==o.z1?[o.z1]:[o.z0,o.z1],...(bloque(o)?{b:1}:{}),...(TEX[o.mat]?{x:TK.indexOf(o.mat)}:{}),...(o.cal!==undefined?{d:o.cal}:{}),...(o.cl?{cl:o.cl}:{}),...(o.po?{po:o.po}:{}),...(o.type=="peinture"||["appareillage blanc","led","radiateur","dressing blanc"].includes(o.mat)?{pt:1}:{})}));
// visite à pied : le carrelage mural continue du haut de la coupe (2 m) jusqu'au plafond, avec le même calepinage,
// y compris au-dessus de la porte de la salle d'eau
{const haut=(o,j)=>({...j,z:[2000,2500],ht:1});
 const rallonges=objets.map((o,i)=>[o,obj[i]]).filter(([o])=>o.type=="carrelage mural"&&o.z1==2000).map(([o,j])=>haut(o,j));
 const t=10/K,linteau=R(269.2-t,452.2,269.2,489.9).map(mm),modele=obj[objets.findIndex(o=>o.id=="FN01")];
 rallonges.push({...modele,p:linteau.flat().map(Math.round),z:[2000,2500],ht:1,d:mm([0,418.1+t])[1]});
 obj.push(...rallonges)}
// contour extérieur du bâtiment représenté (sens direct) : il porte la rive haute en visite et arrête le soleil venu d'en haut
const ENVELOPPE=ccw([[-48.1,19.1],[155.9,19.1],[155.9,22],[301.5,22],[301.5,133.7],[xo(133.7),133.7],[433.6,658.1],[155.9,658.1],[155.9,622.3],[-42.5,622.3],[-42.5,302.6],[155.9,302.6],[155.9,179.2],[-48.1,179.2]].map(mm));
// zones de lumière : 1 à 5 pièces du logement (avec passages et embrasures), 6 communs et garages ; 0 = dehors
const ZONES=[...rooms.slice(0,5).map((r,i)=>[i+1,r.contour]),...[[4,R(269.2,452.2,273,489.9)],[1,R(278.6,533.8,308.7,537.6)],[2,R(314.5,491,321.3,530.1)],[3,R(175.4,302.6,212.4,310.2)]].map(([z,r])=>[z,ccw(r.map(mm))]),
 ...fenetres.map(([,nom,f])=>[/Chambre 2/.test(nom)?1:/Chambre 1/.test(nom)?2:5,ccw([[0,-1],[f.w,-1],[f.w,5.8],[0,5.8]].map(([a,d])=>mm([f.p[0]+f.u[0]*a+f.n[0]*d,f.p[1]+f.u[1]*a+f.n[1]*d])))]),
 ...rooms.slice(6).filter(r=>r.id!="S11").map(r=>[6,r.contour]),[6,ccw(R(238.3,242.9,333,337).map(mm))],[6,ccw(R(233.3,29.8,294.1,172.6).map(mm))]].map(([z,c])=>({z,p:c.map(p=>p.map(Math.round))}));
const etiquettes=rooms.map(r=>{const t=earcut(r.contour);let A=0,x=0,y=0;for(const tr of t){const p=tr.map(i=>r.contour[i]),a=Math.abs(area(p));A+=a;x+=a*(p[0][0]+p[1][0]+p[2][0])/3;y+=a*(p[0][1]+p[1][1]+p[2][1])/3}return{n:r.nom,s:r.surface_modele_m2,p:[x/A,y/A],c:r.contour}})
 .concat([["Escalier",[262,322]],["Allée d'entrée : parvis de 3,27 m",[45,202]],["Allée principale",[-78,470]],["Porte d'entrée 1,58 m",[158,215]],["Hall : largeur 1,47 m",[198,105]],["Place PMR 5,25 x 3,30 m",[80,690]],["Portillon 1,00 m",[160,685]]].map(([n,p])=>({n,p:mm(p)}))).concat([{n:"Jardin privatif",s:objets.filter(o=>o.type=="jardin").reduce((t,o)=>t+Math.abs(area(o.base)),0)/1e6,p:mm([650,705])},{n:"Cours d'eau",p:mm([1056,636])}]);
// points de départ de la visite à pied : position (point PDF) et cap en degrés (0 = haut du plan, 90 = droite)
const visites=[["Entrée",[194,372],88],["Miroir de l'entrée, vu du séjour",[343,369],270],["Espace de vie",[388,258],38],["Cuisine",[520,190],268],["Chambre 1",[345,478],22],["Dressing de la chambre 1",[408,547],193],["Chambre 2",[292,552],315],["Salle d'eau",[258,448],322],["Terrasse",[580,392],332],["Jardin",[800,420],272],["Portillon du bord de l'eau",[778,622],78],["Garage G7",[150,566],272],["Coin télé",[428,352],338],["Salle à manger",[448,197],42],["Allée d'entrée",[-62,202],90],["Hall d'immeuble",[196,140],14],["Place PMR",[35,688],90],["Station de lavage",[-8,158],163],["Chaufferie",[124,156],197]].map(([n,p,h])=>({n,p:mm(p),h}));
const CIRC=require("./circulation.js")(objets,rooms);
console.log("Plus grand cercle libre :",CIRC.c.map(c=>c.n+" "+(c.d/1000).toFixed(2)+" m").join(" | "));
console.log("Portes (2 = 60 à 90 cm) : chambre 2",CIRC.releve(mm([293.7,535.7])),"| chambre 1",CIRC.releve(mm([317.9,510.6])),"");delete CIRC.releve;
const PLAN=require("./plan_imprime.js")(objets,rooms);
// Visite à pied : au-dessus de la coupe de la maquette (2 m), les volumes sont fermés. "bas" : face horizontale tournée
// vers le sol ; "q" : bande verticale à une face ; "ht" : dessiné en visite seulement.
//   - plafond blanc à 2,50 m dans le logement, le garage, le hall et les locaux communs ;
//   - retombées des murs de 2 m au plafond, à la teinte du mur : elles forment aussi les linteaux des ouvertures ;
//   - à l'extérieur, la façade continue jusqu'à 2,80 m (rive du plancher haut) : on ne voit plus l'intérieur par-dessus les murs.
{const M=m=>palette.indexOf(m),plat=(c,z,mat)=>obj.push({c:M(mat),p:c.flat().map(Math.round),z:[z],bas:1,ht:1}),bande=(a,b,z0,z1,mat)=>obj.push({c:M(mat),q:[...a,...b].map(Math.round),z:[z0,z1],ht:1});
 const dedansZ=[R(269.2,452.2,273,489.9),R(278.6,533.8,308.7,537.6),R(314.5,491,321.3,530.1),R(175.4,306.4,212.4,310.2)].map(z=>ccw(z.map(mm)));
 const COMMUNS={S7:"séparatif",S10:"façade",S12:"façade",S13:"séparatif"};
 for(const c of[...rooms.slice(0,5).map(r=>r.contour),...dedansZ])plat(c,2500,"plafond blanc");
 for(const r of rooms.filter(r=>COMMUNS[r.id]))plat(r.contour,2500,"plafond blanc");
 const peint=objets.filter(o=>o.type=="peinture").map(o=>({m:o.mat,l:o.longueur,h:o.z1,x:o.base.reduce((s,p)=>s+p[0],0)/4,y:o.base.reduce((s,p)=>s+p[1],0)/4}));
 for(const r of rooms.filter((r,i)=>i<5||COMMUNS[r.id]))r.contour.forEach((a,i)=>{const b=r.contour[(i+1)%r.contour.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<2)return;
  if(r.id=="S10"&&Math.abs(a[1]-mm([0,239.1])[1])<5&&Math.abs(b[1]-a[1])<5)return;         // le hall reste ouvert sur l'escalier
  const u=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-u[1],u[0]],poids={};let haut=0;                   // n : vers l'intérieur de la pièce
  for(const p of peint){const s=(p.x-a[0])*u[0]+(p.y-a[1])*u[1],d=(p.x-a[0])*n[0]+(p.y-a[1])*n[1];if(s>0&&s<l&&Math.abs(d)<15){poids[p.m]=(poids[p.m]||0)+p.l;if(p.h>=2500)haut+=p.l}}
  if(haut>l*.9)return;                                                                        // mur déjà monté jusqu'au plafond
  const mat=Object.keys(poids).sort((x,y)=>poids[y]-poids[x])[0]||COMMUNS[r.id]||(r.id=="S4"?"peinture porcelaine":"peinture gris doha");
  bande(...[b,a].map(p=>[p[0]+n[0]*3,p[1]+n[1]*3]),1996,2500,mat)});
 ENVELOPPE.forEach((a,i)=>{const b=ENVELOPPE[(i+1)%ENVELOPPE.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);bande(a,b,2000,2800,"façade")});
}
console.log("Plan imprimé au 1/75 :",((PLAN.cadre[2]-PLAN.cadre[0])/75).toFixed(0),"x",((PLAN.cadre[3]-PLAN.cadre[1])/75).toFixed(0),"mm sur A4,",PLAN.formes.length,"formes");
const gabarit=fs.readFileSync(path.join(OUT,"gabarit.html"),"utf8"),{aspect,RAMEAUX,FINES}=require("./matieres.js");
// lumière calculée par lumiere.js : chaque volume retrouve la sienne par son empreinte ; un volume nouveau ou déplacé
// reste affiché avec la lumière moyenne de sa pièce tant que lumiere.js n'a pas été relancé
const eclairage=obj=>{const f=path.join(OUT,"textures","lumiere.json");if(!fs.existsSync(f)){console.log("Éclairage : à calculer (node lumiere.js)");return{}}
 const L=JSON.parse(fs.readFileSync(f,"utf8")),connus=new Map(L.o.map((e,i)=>[e,i])),rang=obj.map(o=>connus.get(empreinte(o))??-1),neufs=rang.filter(r=>r<0).length;
 console.log("Éclairage :",neufs?neufs+" volumes à recalculer (node lumiere.js)":"à jour");
 return{lm:{n:L.n,h:L.h,o:rang.map(r=>r<0?null:L.t[r]),f:L.f,s:L.s,i:L.i,b:L.b}}};
// données de la page compressées (deflate) puis décodées au chargement par gonfle(), pour garder la page légère
const serre=d=>'JSON.parse(gonfle("'+require("zlib").deflateRawSync(Buffer.from(JSON.stringify(d),"utf8"),{level:9}).toString("base64")+'"))';
// code commun recopié dans la page, sans ses lignes de commentaire
const code=f=>fs.readFileSync(path.join(OUT,f),"utf8").replace(/^\s*\/\/.*\n/gm,"").replace(/^ +/gm,x=>" ".repeat(x.length>>1));
const LUM=["lumiere_jour.webp","lumiere_nuit.webp"].map(f=>path.join(OUT,"textures",f)).filter(f=>fs.existsSync(f));
const page=(images,titre,nom,jn)=>gabarit.split("__TITRE__").join(titre).replace("/*GEOMETRIE*/",()=>code("geometrie.js").replace(/^if \(typeof module.*$/m,"")).replace("/*MOTEUR*/",()=>code("moteur.js")).replace("/*DATA*/null",()=>serre({img:images,jn,g:palette.map(aspect),gr:FINES.map(k=>palette.indexOf(k)),v:Object.fromEntries(Object.entries(RAMEAUX).map(([k,v])=>[palette.indexOf(k),v])),zo:ZONES,en:ENVELOPPE.map(p=>p.map(Math.round)),sp:LUMIERES.spots,...eclairage(obj),x:TK.map(k=>{const t=TEX[k];return{i:FICH.indexOf(t.f),w:t.w,h:t.h,...(t.mur?{mur:1,x:t.x,y:t.y,z:t.z,...(t.boite?{boite:1}:{}),...(t.r?{r:t.r.map(v=>+v.toFixed(5))}:{}),...(t.s?{s:1}:{})}:{o:t.o}),...(t.teinte?{t:t.teinte}:{})}}),m:palette.map(k=>MAT[k]),o:obj,r:etiquettes.map(e=>({...e,n:nom(e.n)})),w:visites.map(w=>({...w,n:nom(w.n)})),circ:CIRC,plan:PLAN}));

W("visionneuse.html",page(FICH.map(f=>"data:image/jpeg;base64,"+fs.readFileSync(path.join(OUT,f.replace(".jpg","_web.jpg"))).toString("base64")),"Appartement T3-002",n=>n,LUM.map(f=>"data:image/webp;base64,"+fs.readFileSync(f).toString("base64"))));
// version à publier : textures en pleine définition, chargées depuis modele_3D/textures (page légère, images mises
// en cache et non renvoyées à chaque publication) ; ni nom, ni adresse, ni référence de lot
fs.mkdirSync(path.join(OUT,"github"),{recursive:true});
W("github/index.html",page(FICH.map(f=>"modele_3D/"+f),"Visite 3D de l'appartement",n=>n=="Garage G7"?"Garage":/^Garage G[56]/.test(n)?"Garage voisin":n,LUM.map(f=>"modele_3D/textures/"+path.basename(f)+"?v="+require("crypto").createHash("md5").update(fs.readFileSync(f)).digest("hex").slice(0,8))));}

// Contrôles
console.log("Dressing : longueur hors tout",(DRESSING.longueur/1000).toFixed(3),"m | rails",(DRESSING.rail/1000).toFixed(3),"m | portes coulissantes",(DRESSING.vantail/1000).toFixed(3),"m | habillage de la gaine",(DRESSING.habillage/1000).toFixed(2),"m");
{const rive=GANIVELLE.distance,pt=p=>[p[0]/K+OX,p[1]/K+OY],T=GANIVELLE.trace;
 const ecart=p=>Math.min(...T.slice(1).map((b,i)=>{const a=T[i],dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)}));
 const cote=(filtre)=>{const v=objets.filter(filtre).flatMap(o=>o.tri.flat());return{n:v.length,eau:v.filter(p=>{const q=pt(p);const y=p[1];const i=T.findIndex(a=>a[1]>=y);const a=T[Math.max(1,i)-1],b=T[Math.max(1,i)];const x=a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]||1);return p[0]>x}).length,mini:Math.min(...v.map(ecart))}};
 for(const[nom,f]of[["cabane",o=>o.id.startsWith("CAB")],["canards",o=>/Can(ard|e) colvert/.test(o.nom||"")],["chien",o=>/Jack/.test(o.nom||"")],["barbecue",o=>o.type=="barbecue"]]){const r=cote(f);console.log("Ganivelle |",nom,": côté eau",r.eau+"/"+r.n,"| écart mini",(r.mini/1000).toFixed(2),"m")}
 const touche=objets.filter(o=>["bosquet","herbacée"].includes(o.type)&&!/Ganivelle|Haie|Couvre|Can|Jack/.test(o.nom||"")&&o.tri.flat().some(p=>ecart(p)<30&&p[2]<1200));console.log("Ganivelle : longueur",(GANIVELLE.longueur/1000).toFixed(1),"m | plantes touchées :",[...new Set(touche.map(o=>o.nom))].join(", ")||"aucune")}
{const p=objets.filter(o=>o.type=="peinture");console.log("Peinture : ",p.length,"faces |",(p.reduce((t,o)=>t+o.longueur,0)/1000).toFixed(1),"m de mur | Galet :",p.filter(o=>/Galet/.test(o.nom)).map(o=>o.mur+" "+(o.longueur/1000).toFixed(2)+" m").join(", "));
 console.log("Peinture sur 3 m :",[...new Set(p.filter(o=>o.z1>H).map(o=>o.mur))].join(" "));console.log("Murs peints :",[...new Set(p.map(o=>o.mur))].join(" "));console.log("Carrelage salle d'eau :",objets.filter(o=>o.mat=="carrelage mural Novastone gris clair").reduce((t,o)=>{const X=o.base.map(q=>q[0]),Y=o.base.map(q=>q[1]);return t+Math.max(Math.max(...X)-Math.min(...X),Math.max(...Y)-Math.min(...Y))*(o.z1-o.z0)},0)/1e6,"m2")}
console.log("Triangles du modèle :",objets.reduce((t,o)=>t+o.tri.length,0));
{const as=objets.filter(o=>/^AS\d/.test(o.id)),u=[-0.3099,0.9508],n=[0.9508,0.3099],F=mm([437.8+0.32587*(645.2-453.1),453.1]);
 const proj=(l,v)=>l.flatMap(o=>o.base).map(p=>(p[0]-F[0])*v[0]+(p[1]-F[1])*v[1]),b=proj(as,n),a=proj(as,u);
 const porte=mm([424.3+0.32587*(645.2-512)+12.2,515.98]),pa=(porte[0]-F[0])*u[0]+(porte[1]-F[1])*u[1];
 console.log("Assises terrasse :",new Set(as.map(o=>o.id.split("_")[0])).size,"| dos des chaises à la façade",(Math.min(...b)/1000).toFixed(2),"m | à la rive côté jardin",((2200-Math.max(...b))/1000).toFixed(2),"m | fauteuil jusqu'à la porte-fenêtre chambre 1",((pa-Math.max(...a))/1000).toFixed(2),"m")}
{const t=objets.find(o=>o.nom==="Table de jardin - plateau").base,u=[-0.3099,0.9508],n=[0.9508,0.3099],F=mm([437.8+0.32587*(645.2-453.1),453.1]);
 const a=t.map(p=>(p[0]-F[0])*u[0]+(p[1]-F[1])*u[1]),b=t.map(p=>(p[0]-F[0])*n[0]+(p[1]-F[1])*n[1]),porte=mm([424.3+0.32587*(645.2-512)+12.2,515.98]),pa=(porte[0]-F[0])*u[0]+(porte[1]-F[1])*u[1],largeur=((591.2-(437.8+0.32587*(645.2-442.3)))*0.9508*K);
 const m=v=>(v/1000).toFixed(2);
 console.log("Table terrasse :",m(Math.max(...a)-Math.min(...a)),"x",m(Math.max(...b)-Math.min(...b)),"m | côté façade",m(Math.min(...b)),"| côté jardin",m(largeur-Math.max(...b)),"| jusqu'à la porte-fenêtre chambre 1",m(pa-Math.max(...a)))}
{const poly=pre=>objets.filter(o=>o.id.startsWith(pre)&&o.z1>200),dist=(A,B)=>{let d=1e9;for(const[P,Q]of[[A,B],[B,A]])for(const p of P)Q.forEach((a,i)=>{const b=Q[(i+1)%Q.length],ex=b[0]-a[0],ey=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*ex+(p[1]-a[1])*ey)/(ex*ex+ey*ey||1)));d=Math.min(d,Math.hypot(p[0]-a[0]-t*ex,p[1]-a[1]-t*ey))});return d};
 const mini=(A,B)=>(Math.min(...A.flatMap(a=>B.map(b=>dist(a.base,b.base))))/1000).toFixed(2);
 const tab=poly("TAB1"),ch=[1,2,3,4,5,6].map(i=>poly("CH"+i+"_")),murs_=objets.filter(o=>o.balise=="Murs"||o.balise=="Ouvertures"&&o.z0<700),ilot=objets.filter(o=>/Îlot/.test(o.nom||"")),bas=objets.filter(o=>/Meuble bas|Plan de travail/.test(o.nom||"")),sofas=objets.filter(o=>/^S[AB]/.test(o.id));
 console.log("Table ovale 1,80 x 1,00 m | façade",mini(tab,murs_),"| îlot",mini(tab,ilot),"| meubles bas",mini(tab,bas),"| canapés",mini(tab,sofas));
 console.log("Chaises : façade",mini(ch.flat(),murs_),"| îlot",mini(ch.flat(),ilot),"| canapés",mini(ch.flat(),sofas));}
console.log("Canapé Orion :",ORION.largeur/1000,"x",ORION.profondeur/1000,"m | jusqu’à la porte",((278.6-ORION.est)*K/1000).toFixed(2),"m | devant, jusqu’à la fenêtre",((645.2-ORION.face)*K/1000).toFixed(2),"m");
{// canapés : encombrement réel et dégagements
 const dist=(A,B)=>{let d=1e9;for(const[P,Q]of[[A,B],[B,A]])for(const p of P)Q.forEach((a,i)=>{const b=Q[(i+1)%Q.length],ex=b[0]-a[0],ey=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*ex+(p[1]-a[1])*ey)/(ex*ex+ey*ey)));d=Math.min(d,Math.hypot(p[0]-a[0]-t*ex,p[1]-a[1]-t*ey))});return d};
 const emprise=pre=>{const l=objets.filter(o=>o.id.startsWith(pre)&&/assise|accoudoir|socle|dossier/.test(o.nom));return l};
 const mini=(pre,cibles)=>Math.min(...emprise(pre).flatMap(o=>cibles.map(c=>dist(o.base,c.base))))/1000;
 const murs_=objets.filter(o=>o.balise=="Murs"||o.balise=="Ouvertures"&&o.z0<700),ilot=objets.filter(o=>/Îlot/.test(o.nom||"")),cloison=objets.filter(o=>o.id=="M28"),ouest=objets.filter(o=>["M10","M11"].includes(o.id)),facade=objets.filter(o=>/^M0[4-8]$/.test(o.id));
 console.log("Canapé 2,5 pl. : mur télé",mini("SA",cloison).toFixed(2),"m | mur ouest",mini("SA",ouest).toFixed(2),"m | îlot",mini("SA",ilot).toFixed(2),"m");
 console.log("Canapé 2 pl.   : façade",mini("SB",facade).toFixed(2),"m | autres murs",mini("SB",objets.filter(o=>o.id=="M28")).toFixed(2),"m (cloison)");
 console.log("Entre les deux canapés",mini("SA",emprise("SB")).toFixed(2),"m");
 const inP=(p,[x,y])=>p.reduce((c,a,i)=>{const b=p[(i+1)%p.length];return((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])?!c:c},false);
 let chocs=0;for(const o of [...emprise("SA"),...emprise("SB")]){const X=o.base.map(p=>p[0]),Y=o.base.map(p=>p[1]);for(let x=Math.min(...X)+5;x<Math.max(...X);x+=25)for(let y=Math.min(...Y)+5;y<Math.max(...Y);y+=25)if(inP(o.base,[x,y])&&murs_.some(m=>inP(m.base,[x,y])))chocs++}
 console.log("Points de canapé à l'intérieur d'un mur ou d'une fenêtre :",chocs)
 const tb=objets.filter(o=>/^TB/.test(o.id)),haut=tb.filter(o=>/plateau supérieur/.test(o.nom));
 const d2=cibles=>Math.min(...haut.flatMap(o=>cibles.map(c=>dist(o.base,c.base)))).toFixed(0)/1000;
 console.log("Table basse : canapé 2,5 pl.",d2(emprise("SA")).toFixed(2),"m | canapé 2 pl.",d2(emprise("SB")).toFixed(2),"m | mur télé",d2(cloison).toFixed(2),"m")}
{const l=objets.filter(o=>o.type=="lit").flatMap(o=>o.base),X=l.map(p=>p[0]),Y=l.map(p=>p[1]);console.log("Lit chambre 1 :",((Math.max(...X)-Math.min(...X))/1000).toFixed(2),"x",((Math.max(...Y)-Math.min(...Y))/1000).toFixed(2),"m")}
console.log("Cours d'eau : largeur",LARGEUR_EAU,"mm, surface",(Math.abs(area(objets.find(o=>o.id=="EAU1").base))/1e6).toFixed(1),"m2");
console.log("Mur de douche : largeur",((269.2-195.2)*K/1000).toFixed(3),"m, surface",(((269.2-195.2)*K*(H-120)+1.1*K*120)/1e6).toFixed(2),"m2");
for(const k of TK.filter(k=>!TEX[k].mur))console.log(k,":",objets.filter(o=>o.mat==k).reduce((t,o)=>t+Math.abs(area(o.base)),0).toFixed(0)/1e6,"m2");
{const k=require("./cuisine.js")(),m=k.filter(e=>e.balise=="Cuisine");
const ov=[];for(let i=0;i<m.length;i++)for(let j=i+1;j<m.length;j++){const a=m[i],b=m[j];const d=(p,q)=>Math.min(a[q],b[q])-Math.max(a[p],b[p]);if(d("u0","u1")>.5&&d("v0","v1")>.5&&d("z0","z1")>.5)ov.push(a.id+" "+a.nom+" / "+b.id+" "+b.nom)}
console.log("Cuisine:",m.length,"volumes,",k.length-m.length,"points réseaux | emprise u max",Math.max(...m.map(e=>e.u1)),"v max",Math.max(...m.map(e=>e.v1)),"| interpénétrations:",ov.length);console.log(ov.join("\n"))}
for(const o of objets.filter(o=>o.type=="jardin"))console.log(o.nom,(Math.abs(area(o.base))/1e6).toFixed(1),"m2");
const all=mur.flatMap(m=>m.contour);
console.log("Emprise (m):",(Math.max(...all.map(p=>p[0]))/1000).toFixed(2),"x",(Math.max(...all.map(p=>p[1]))/1000).toFixed(2),"| murs/gaines:",mur.length);
for(const r of rooms)console.log(r.nom.padEnd(22),"plan",r.surface_lue_m2,"modèle",r.surface_modele_m2,"écart %",((r.surface_modele_m2/r.surface_lue_m2-1)*100).toFixed(2));
// chaque solide doit être fermé : chaque arête orientée a son opposée
for(const o of objets.filter(o=>o.z1>o.z0)){const E=new Map();for(const t of o.tri)for(let i=0;i<3;i++){const a=t[i].join(),b=t[(i+1)%3].join();E.set(a+"|"+b,(E.get(a+"|"+b)||0)+1)}for(const[k,n]of E){const[a,b]=k.split("|");if(E.get(b+"|"+a)!==n)throw new Error("solide ouvert "+o.id)}}
console.log("Solides fermés : OK");
// recouvrements entre murs (échantillonnage 20 mm)
const inP=(p,[x,y])=>p.reduce((c,a,i)=>{const b=p[(i+1)%p.length];return((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])?!c:c},false);
const ov={};for(let x=7;x<20000;x+=20)for(let y=7;y<14000;y+=20){const h=mur.filter(m=>inP(m.contour,[x,y]));if(h.length>1){const k=h.map(m=>m.id).join("+");ov[k]=(ov[k]||0)+1}}
console.log("Recouvrements:",JSON.stringify(ov));
