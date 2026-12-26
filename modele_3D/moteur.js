// Moteur d'affichage de la page (recopié dans gabarit.html par generer.js). WebGL sans bibliothèque.
// Lumière : calculée à l'avance par lumiere.js et lue dans deux images (jour, nuit). Ici s'ajoutent le grain et le relief
// des matières, les reflets (une image de l'environnement par pièce, un reflet plan pour les sols) et le ciel.
const $ = id => document.getElementById(id), c = $("c"), gl = c.getContext("webgl", { antialias: true, stencil: true, alpha: false, powerPreference: "high-performance" });
if (!gl) $("aide").textContent = "Ce navigateur ne permet pas l'affichage 3D (WebGL).";
const xDer = gl.getExtension("OES_standard_derivatives"), xLod = gl.getExtension("EXT_shader_texture_lod"), xAni = gl.getExtension("EXT_texture_filter_anisotropic");
const CX = 14.45, CY = 7.75, dans = GEO.dans;
let nuit = false;

// ---- programmes ----
const programme = (vs, fs) => {
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace("[0]", "")] = gl.getUniformLocation(p, a); } return { p, u };
};
const ENTETE = (xDer ? "#extension GL_OES_standard_derivatives:enable\n" : "") + (xLod ? "#extension GL_EXT_shader_texture_lod:enable\n" : "") + "precision highp float;\n";
const COMMUN = `
uniform float nuit,sortie;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 ton(vec3 c){float p=max(c.r,max(c.g,c.b));if(p<.74)return c;float d=.26,n=1.-d*d/(p+d-.74);c*=n/p;return mix(c,vec3(n),1.-1./(.16*(p-n)+1.));}
float tramage(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;}
vec3 rendre(vec3 c){if(sortie>.5)return sqrt(clamp(c/4.,0.,1.));c=pow(ton(max(c,0.)),vec3(.4545));return mix(c,c*c*(3.-2.*c),.22)+tramage()/255.;}
`;
// genres de matière (voir matieres.js) : [répétitions du grain par mètre, relief en mm, contraste du grain, voile textile], voie du grain
const GENRE = [
  [3, .02, .02, 0, 0], [1.6, .10, .018, 0, 0], [.9, .09, .26, 0, 1], [5, .55, .16, .5, 2], [7, .30, .09, .05, 3], [1.5, .01, .05, 0, 1], [1.4, .05, .20, 0, 0], [3.6, .22, .05, 0, 3],
  [1, 0, 0, 0, 0], [3, 1.2, .35, .1, 0], [.8, 3, .30, 0, 3], [1, 0, 0, 0, 0], [1, 0, 0, 0, 0], [7, 1, .30, .4, 0], [.9, 3, .22, 0, 3], [1, 0, 0, 0, 0]];
const scene = programme(`
attribute vec3 p;attribute vec4 n,k,j,t;attribute vec2 q,e;
uniform mat4 m;uniform float nuit;uniform vec4 G[16],V[16];
varying vec3 w,nv;varying vec4 col,el,gp,gm;varying vec2 uv,ue;
void main(){w=p;nv=n.xyz;col=k;uv=q;ue=e;el=vec4(mix(j.rgb,t.rgb,nuit),t.a);int g=int(j.a*255.+.5);gp=vec4(G[g].yzw,j.a*255.);gm=V[g];if(g!=14&&g!=15)uv=q*G[g].x;gl_Position=m*vec4(p,1.);}`, ENTETE + COMMUN + `
varying vec3 w,nv;varying vec4 col,el,gp,gm;varying vec2 uv,ue;
uniform sampler2D s,lj,ln,grain,refl;uniform samplerCube env;
uniform float brume,reflet,tx,feu,emis,vitre,plan,mir,lm,expo;uniform vec3 te,oeil,vers,b0,b1,bc;uniform vec4 pc;uniform vec2 ecran;
float H(vec2 u){return tx>.5?dot(texture2D(s,u).rgb,vec3(.33)):dot(texture2D(grain,u),gm);}
vec3 milieu(vec3 r,float ru){vec3 i=1./(r+vec3(1e-5)),a=(b0-w)*i,b=(b1-w)*i,x=max(a,b);float d=min(x.x,min(x.y,x.z));vec3 v=w+r*max(d,0.)-bc;
 ${xLod ? "vec3 c=textureCubeLodEXT(env,v,ru*6.5).rgb;" : "vec3 c=textureCube(env,v,ru*5.).rgb;"}return c*c*4.;}
void main(){
 if(dot(vec4(w,1.),pc)<0.)discard;
 float g=floor(gp.w+.5),ru=col.a,al=1.;vec3 V=normalize(oeil-w),N=normalize(nv),a;
 float dv=dot(N,V);if(vitre>.5&&dv<0.){N=-N;dv=-dv;}if(dv<.02)N=normalize(N+V*(.02-dv));
 if(plan>.5){vec3 b=tx>.5?texture2D(s,uv).rgb*te:col.rgb;float lu=.66+.34*abs(dot(nv,vec3(.352,-.553,.755)));vec3 e=el.a>.5?el.rgb:texture2D(lj,ue).rgb;e=e*e*2.2;
  float o=lm<.5||ru<.07?1.:clamp(.62+.46*dot(e,vec3(.25,.6,.15)),.6,1.04);gl_FragColor=vec4(vitre>.5?vec3(.62,.78,.86):b*mix(1.,lu*1.1,tx>.5?.3:1.)*o,vitre>.5?.4:1.);return;}
 if(feu>.5){vec4 f=texture2D(s,uv);al=f.a;${xDer ? "al=clamp((f.a-.42)/max(fwidth(f.a),.02)+.5,0.,1.);" : ""}if(al<.08||(sortie>.5||mir>.5)&&f.a<.42)discard;a=lin(col.rgb)*f.rgb*1.45;}
 else a=lin(tx>.5?texture2D(s,uv).rgb*te:col.rgb);
 if(g>8.5&&g<9.5)a*=.74;if(g>13.5&&g<14.5){float q=dot(a,vec3(.3,.6,.1));a=mix(a,q*vec3(.80,1.19,.44),.55);}
 if(emis>.5){vec3 c=mix(vec3(1.02,.98,.90),vec3(1.5,1.16,.72),nuit);gl_FragColor=vec4(rendre(sortie>.5?c*2.2:c),1.);return;}
 vec3 e=el.a>.5?el.rgb:mix(texture2D(lj,ue).rgb,texture2D(ln,ue).rgb,nuit);e*=e*2.2;
 if(lm<.5)e=vec3(mix(.62,.3,nuit)*(.72+.28*N.z*N.z));
 vec3 N0=N;float rel=gp.x*.001;
 ${xDer ? `if(feu<.5&&vitre<.5&&mir<.5&&(rel>0.||tx>.5)){float r=tx>.5?(g>14.5?.0011:.006):rel;vec2 ux=dFdx(uv),uy=dFdy(uv);r*=1.-smoothstep(2.,12.,max(length(ux),length(uy))*512.);float h=H(uv),hx=H(uv+ux)-h,hy=H(uv+uy)-h;
  if(tx<.5)a*=1.+(h-.5)*2.*gp.y;vec3 px=dFdx(w),py=dFdy(w),r1=cross(py,N),r2=cross(N,px);float d=dot(px,r1);vec3 gr=sign(d)*(hx*r1+hy*r2);N=normalize(abs(d)*N-r*gr);}` : ""}
 if(g>10.5&&g<11.5){vec2 u=w.xy;N=normalize(vec3((texture2D(grain,u*.11).rg-.5)*.16+(texture2D(grain,u*.31+.37).rg-.5)*.12+(texture2D(grain,u*.83+.71).rg-.5)*.07,1.));a=mix(vec3(.030,.052,.040),vec3(.075,.095,.060),texture2D(grain,u*.05).r);}
 float nv1=clamp(dot(N,V),0.,1.),L=dot(e,vec3(.25,.6,.15)),f5=pow(1.-nv1,5.);
 vec3 c=a*e*(1.+1.1*dot(N-N0,vers));
 c+=a*e*gp.z*pow(1.-nv1,3.)*.8;
 float metal=g>4.5&&g<5.5?1.:0.;vec3 f0=mix(vec3(.04),lin(col.rgb)*1.1,metal);if(g>10.5&&g<11.5)f0=vec3(.02);
 vec3 F=f0+(max(vec3(1.-ru),f0)-f0)*f5;
 if(feu>.5){c*=.82+.36*col.a;F*=.25;}
 if(sortie<.5&&mir<1.5&&ru<.97){vec3 R=reflect(-V,N),r;R.z=mix(R.z,abs(R.z),step(.9,N0.z));
  if(reflet>.5&&N0.z>.9&&w.z<.03&&w.z>-.1){vec2 u=gl_FragCoord.xy*ecran+(N.xy-N0.xy)*.35;float d=clamp(length(oeil-w)*.10,0.,1.);r=vec3(0.);
   for(int i=0;i<6;i++){float q=float(i)*2.4+tramage()*3.;r+=texture2D(refl,u+vec2(cos(q),sin(q)*1.6)*(.0035+.011*ru)*sqrt(float(i)+.5),1.2+2.2*ru).rgb;}r/=6.;r*=r*4.;}
  else r=milieu(R,ru);
  float so=clamp(L*mix(2.6,3.4,nuit),0.,1.);c=c*(1.-metal*.85)+r*F*so;}
 else c*=1.-metal*.4;
 if(vitre>.5){vec3 r=sortie>.5?vec3(0.):milieu(reflect(-V,N0),.02);float fr=.055+.945*f5;gl_FragColor=vec4(rendre(min(r,vec3(1.6)))*fr,fr+.02);return;}
 if(brume>.5){float d=length(oeil-w);c=mix(c,mix(vec3(.36,.46,.44),vec3(.010,.014,.022),nuit),1.-exp(-max(0.,d-25.)/95.));}
 gl_FragColor=vec4(rendre(c*expo),al);
}`);
const ciel = programme(`attribute vec2 p;uniform mat4 i;varying vec3 d;void main(){vec4 a=i*vec4(p,1.,1.),b=i*vec4(p,-1.,1.);d=a.xyz/a.w-b.xyz/b.w;gl_Position=vec4(p,1.,1.);}`, ENTETE + COMMUN + `
varying vec3 d;uniform sampler2D grain;uniform float fond;uniform vec2 ecran;uniform vec3 sol;
float bru(vec2 u){return texture2D(grain,u).r;}
void main(){
 if(fond>.5){vec2 u=gl_FragCoord.xy*ecran;float r=length((u-vec2(.5,.56))*vec2(1.1,1.));vec3 c=mix(mix(vec3(.975,.98,.985),vec3(.80,.83,.86),smoothstep(.1,.95,r)),mix(vec3(.075,.095,.14),vec3(.018,.026,.05),smoothstep(.1,.95,r)),nuit);gl_FragColor=vec4(c+tramage()/255.,1.);return;}
 vec3 v=normalize(d);float z=max(v.z,0.),h=pow(1.-z,4.),s=max(dot(v,sol),0.);
 vec3 j=mix(vec3(.16,.36,.80),vec3(.66,.82,.98),h)+vec3(1.,.85,.6)*(.30*pow(s,10.)+.9*pow(s,220.));
 vec2 u=v.xy/(z+.12);float n=bru(u*.045)*.55+bru(u*.11+.3)*.28+bru(u*.31+.6)*.17,nu=smoothstep(.50,.74,n)*smoothstep(.02,.16,z);j=mix(j,vec3(1.02,1.01,1.)-.16*smoothstep(.62,.9,n),nu*.82);
 vec3 N=mix(vec3(.010,.016,.038),vec3(.030,.040,.070),h);vec3 a=abs(v);vec2 q=a.z>.5?v.xy/a.z:vec2(atan(v.y,v.x),v.z);vec2 ce=floor(q*95.),re=fract(q*95.)-.5;float al=fract(sin(dot(ce,vec2(12.98,78.23)))*43758.5);
 N+=vec3(.9,.95,1.)*step(.985,al)*smoothstep(.22,0.,length(re))*(al-.985)*60.*smoothstep(.05,.35,z)*.5;float lu=dot(v,normalize(vec3(.54,.29,.79)));N+=vec3(.9,.93,1.)*smoothstep(.99965,.99985,lu)*1.2+vec3(.10,.13,.2)*pow(max(lu,0.),180.)*.6;N=mix(N,N*.35,nu*.6);
 // au loin : collines bleutées, puis une lisière d'arbres
 float az=atan(v.y,v.x)*.15915,h1=.012+.075*bru(vec2(az*1.+.1,.3))+.012*bru(vec2(az*9.+.2,.6));
 float t=smoothstep(h1,h1-.003,v.z);j=mix(j,mix(vec3(.40,.53,.62),vec3(.33,.43,.46),smoothstep(h1,0.,v.z)),t);N=mix(N,vec3(.010,.015,.024),t);
 float h2=.001+.040*smoothstep(.35,.75,bru(vec2(az*3.+.4,.7)))+.026*bru(vec2(az*16.,.15))+.012*bru(vec2(az*61.,.4)),f=bru(vec2(az*70.,v.z*22.))*.6+bru(vec2(az*190.,v.z*60.))*.4;
 t=smoothstep(h2,h2-.0025,v.z);vec3 ar=mix(vec3(.055,.095,.045),vec3(.20,.27,.12),smoothstep(.3,.75,f)*(.45+.55*clamp(v.z/max(h2,.001),0.,1.)));j=mix(j,mix(ar,vec3(.36,.46,.44),.42),t);N=mix(N,vec3(.005,.008,.010)+.004*f,t);gl_FragColor=vec4(rendre(mix(j,N,nuit)),1.);}`);
const trait = programme(`attribute vec3 p;attribute vec4 k;uniform mat4 m;varying vec4 col;void main(){col=k;gl_Position=m*vec4(p,1.);}`, `precision mediump float;varying vec4 col;void main(){gl_FragColor=vec4(col.rgb,1.);}`);
const halo = programme(`attribute vec4 p;attribute vec3 q;uniform mat4 m;uniform vec3 oeil,dr,ha;varying vec2 u;varying float f;void main(){u=q.xy;vec3 v=normalize(oeil-p.xyz);f=q.z;gl_Position=m*vec4(p.xyz+v*.05+(dr*q.x+ha*q.y)*p.w,1.);}`, `precision mediump float;varying vec2 u;varying float f;uniform float force;void main(){float r=length(u);float a=max(0.,1.-r);gl_FragColor=vec4(vec3(1.,.80,.52)*a*a*a*f*force,1.);}`);

const ombre = programme(`attribute vec2 p;uniform mat4 m;uniform vec4 o,r;uniform float z,tourne;varying vec2 u,e;void main(){u=p;vec2 q=tourne>.5?p.yx:p;e=r.xy+r.zw*q;gl_Position=m*vec4(o.xy+o.zw*p,z,1.);}`, `precision mediump float;varying vec2 u,e;uniform sampler2D lj,ln;uniform float nuit,ref;void main(){vec3 a=texture2D(lj,e).rgb;float f=clamp(dot(a*a,vec3(.25,.6,.15))/ref,0.,1.);vec2 b=min(u,1.-u);float v=smoothstep(0.,.13,min(b.x,b.y));gl_FragColor=vec4(mix(vec3(1.),mix(vec3(.55,.60,.68),vec3(1.),pow(f,.8)),v*mix(1.,.8,nuit)),1.);}`);
// ---- textures ----
const texture = (unite, cible, filtre, bord) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unite); gl.bindTexture(cible, t); for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, filtre], [gl.TEXTURE_MAG_FILTER, filtre == gl.NEAREST ? gl.NEAREST : gl.LINEAR], [gl.TEXTURE_WRAP_S, bord], [gl.TEXTURE_WRAP_T, bord]]) gl.texParameteri(cible, a, v); return t; };
// grain des matières, dessiné ici et répétable : rouge bruit fin, vert fil du bois, bleu tissage, transparence cuir et enduit
const tGrain = (() => {
  const N = 512, d = new Uint8Array(N * N * 4), M = 1 << 16, al = new Float32Array(M); let g = 7; for (let i = 0; i < M; i++) al[i] = (g = g * 16807 % 2147483647) / 2147483647;
  const doux = t => t * t * (3 - 2 * t), v = (x, y, p, s) => { const i = Math.floor(x), j = Math.floor(y), a = doux(x - i), b = doux(y - j), h = (m, n) => al[((m % p + p) % p) * 157 + ((n % p + p) % p) * 331 + s * 977 & M - 1]; return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
  const vb = (x, y, px, py, s) => { const i = Math.floor(x), j = Math.floor(y), a = doux(x - i), b = doux(y - j), h = (m, n) => al[((m % px + px) % px) * 157 + ((n % py + py) % py) * 331 + s * 977 & M - 1]; return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
  const K = 30, pts = []; for (let i = 0; i < K * K; i++) pts.push([(i % K + al[i * 3]) / K, (Math.floor(i / K) + al[i * 3 + 1]) / K]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const a = x / N, b = y / N, o = 4 * (y * N + x);
    let r = 0, f = .5; for (let k = 0, p = 4; k < 6; k++, p *= 2, f *= .55) r += f * (v(a * p, b * p, p, k) - .5); d[o] = 255 * Math.min(1, Math.max(0, .5 + r * 1.15));
    const ond = vb(a * 3, b * 6, 3, 6, 11) * 1.6, veine = .5 + .5 * Math.sin(2 * Math.PI * (b * 9 + ond)), fil = vb(a * 10, b * 128, 10, 128, 12) * .55 + vb(a * 24, b * 256, 24, 256, 13) * .45; d[o + 1] = 255 * Math.min(1, Math.max(0, .5 + (fil - .5) * .75 + (veine - .5) * .32));
    const T = 96, tx = a * T, ty = b * T, dam = (Math.floor(tx) + Math.floor(ty)) & 1, fx = tx % 1 - .5, fy = ty % 1 - .5, q = dam ? 1 - 4 * fx * fx : 1 - 4 * fy * fy; d[o + 2] = 255 * Math.min(1, Math.max(0, .22 + q * .5 + (al[(Math.floor(dam ? tx : ty) * 37 + dam * 5003) & M - 1] - .5) * .25 + r * .25));
    let m1 = 9, m2 = 9; const ci = Math.floor(a * K), cj = Math.floor(b * K); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const P = pts[((cj + j + K) % K) * K + (ci + i + K) % K]; let dx = Math.abs(P[0] - a), dy = Math.abs(P[1] - b); if (dx > .5) dx = 1 - dx; if (dy > .5) dy = 1 - dy; const l = Math.hypot(dx, dy) * K; if (l < m1) { m2 = m1; m1 = l; } else if (l < m2) m2 = l; } d[o + 3] = 255 * Math.min(1, Math.max(0, .18 + Math.min(1, (m2 - m1) * 1.9) * .5 + r * .9 + .12));
  }
  const t = texture(4, gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D); if (xAni) gl.texParameterf(gl.TEXTURE_2D, xAni.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t;
})();
// rameaux : quatre modèles dessinés au trait, en gris (la teinte vient de la matière)
const tFeuilles = (() => {
  const N = 512, k = document.createElement("canvas"); k.width = k.height = N; const g = k.getContext("2d"); let gr = 99; const al = () => (gr = gr * 16807 % 2147483647) / 2147483647;
  const feuille = (x, y, a, l, w, v) => { g.save(); g.translate(x, y); g.rotate(a); const d = g.createLinearGradient(0, -w, 0, w), c1 = Math.round(255 * v), c2 = Math.round(255 * v * .72); d.addColorStop(0, `rgb(${c1},${c1},${c1})`); d.addColorStop(.5, `rgb(${c1},${c1},${c1})`); d.addColorStop(.52, `rgb(${c2},${c2},${c2})`); d.addColorStop(1, `rgb(${c2},${c2},${c2})`); g.fillStyle = d; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .25, -w * 1.25, l * .75, -w, l, 0); g.bezierCurveTo(l * .75, w, l * .25, w * 1.25, 0, 0); g.fill(); g.restore(); };
  const rameau = (ox, oy, nb, l, w, tige) => { g.save(); g.beginPath(); g.rect(ox, oy, 256, 256); g.clip(); g.strokeStyle = "#6a6a6a"; g.lineWidth = tige; g.beginPath(); g.moveTo(ox + 128, oy + 254); g.quadraticCurveTo(ox + 118, oy + 150, ox + 130, oy + 26); g.stroke(); for (let i = 0; i < nb; i++) { const t = i / (nb - 1), y = oy + 236 - 200 * t, s = i % 2 ? 1 : -1, e = 1 - .45 * t; feuille(ox + 126 + s * 2, y, (s > 0 ? 0 : Math.PI) + s * -(.35 + .55 * t + (al() - .5) * .5), l * e * (.85 + .3 * al()), w * e, .72 + .28 * al()); } feuille(ox + 130, oy + 46, -Math.PI / 2, l * .62, w * .6, .95); g.restore(); };
  rameau(0, 0, 13, 92, 27, 4); rameau(256, 0, 11, 112, 30, 5); rameau(0, 256, 19, 66, 18, 3); rameau(256, 256, 30, 82, 7, 3);
  const t = texture(0, gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const im = g.getImageData(0, 0, N, N), px = im.data; for (let i = 0; i < px.length; i += 4) if (px[i + 3] < 8) { px[i] = px[i + 1] = px[i + 2] = 165; }   // pas de liseré sombre autour des feuilles
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); return t;
})();

// ---- reconstruction des volumes à partir de leur contour ----
GEO.reconstruire(D);
const TOUS = D.o, zoneDe = (() => { const Z = D.zo.map(z => ({ ...z, x0: Math.min(...z.p.map(p => p[0])), x1: Math.max(...z.p.map(p => p[0])), y0: Math.min(...z.p.map(p => p[1])), y1: Math.max(...z.p.map(p => p[1])) })); return (x, y) => { for (const z of Z) if (x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1 && dans(z.p, x, y)) return z.z; return 0; }; })();
TOUS.forEach((o, i) => o.i = i);
// volumes de la visite (plafonds, retombées, rive haute) : mis à part, dessinés seulement en visite
const HAUTS = D.o.filter(o => o.ht); D.o = D.o.filter(o => !o.ht);
// dressing (marque po) : pièces mises à part, 1 = visibles fermé (portes, tiroirs rentrés), 2 = visibles ouvert (tiroirs tirés)
const PORTES = D.o.filter(o => o.po == 1), SORTIS = D.o.filter(o => o.po == 2); D.o = D.o.filter(o => !o.po); let dressOuvert = false;

// ---- maillages pour la carte graphique : 44 octets par sommet, triangles rangés par pièce pour les reflets ----
// position (3 réels), normale (3 x 16 bits), couleur et rugosité, grain ou image (2 réels), place dans l'image de
// lumière (2 x 16 bits), lumière propre de jour et genre, lumière propre de nuit et mode
const PAS = 44; let eclat = null;                        // eclat : lumière des sommets, lue dans les images
function mesh(list, opt = {}) {
  const T = [];                                           // [zone, objet, triangle, face]
  for (const o of list) {
    if (o.F && !o.tf) { o.tf = []; o.F.forEach((f, i) => { for (const t of f.T) o.tf[t] = i; }); if (D.lm && D.lm.o[o.i]) { const s = GEO.entiers(D.lm.o[o.i]); o.lf = o.F.map((_, i) => s.slice(4 * i, 4 * i + 4)); } }
    const zo = o.m || o.zone !== undefined ? o.zone ?? zoneDe((Math.min(...extremes(o, 0)) + Math.max(...extremes(o, 0))) / 2, (Math.min(...extremes(o, 1)) + Math.max(...extremes(o, 1))) / 2) : -1;
    for (let i = 0; i < o.t.length / 9; i++) {
      const fi = o.F ? o.tf[i] : -1; if (o.lf && !o.lf[fi][2] && !o.lf[fi][0]) continue;   // face que rien ne montre
      let z = zo; if (z < 0) { const f = o.F[fi], t = o.t, j = 9 * i; z = zoneDe((t[j] + t[j + 3] + t[j + 6]) / 3 + f.N[0] * 40, (t[j + 1] + t[j + 4] + t[j + 7]) / 3 + f.N[1] * 40); }
      T.push([z, o, i, fi]);
    }
  }
  T.sort((a, b) => a[0] - b[0]);
  const n = T.length * 3, b = new ArrayBuffer(n * PAS), f = new Float32Array(b), s = new Int16Array(b), us = new Uint16Array(b), u = new Uint8Array(b), zones = []; let v = 0;
  for (const [z, o, i, fi] of T) {
    if (!zones.length || zones[zones.length - 1].z != z) zones.push({ z, d: v, n: 0 }); zones[zones.length - 1].n += 3;
    const F = o.F && o.F[fi], lf = o.lf && o.lf[fi], g = D.g[o.k] || [0, .6], j = 9 * i, dec = (o.i || 0) * .6180339 % 1;
    if (!F && !o.S) o.S = GEO.sommets(o, D.gr && D.gr.includes(o.k));
    let ax = 0, ay = 1, inv = false; if (!F && !o.u) { if (!o.E3) o.E3 = [0, 1, 2].map(k => { const e = extremes(o, k); return e[1] - e[0]; }); const N = [0, 1, 2].map(k => Math.abs(o.S.n[j + k])), d = N[0] > N[1] && N[0] > N[2] ? 0 : N[1] > N[2] ? 1 : 2, r = [0, 1, 2].filter(k => k != d); [ax, ay] = o.E3[r[0]] >= o.E3[r[1]] ? r : [r[1], r[0]]; } else if (F) inv = F.h > F.w;
    for (let c3 = 0; c3 < 3; c3++, v++) {
      const q = j + 3 * c3, x = o.t[q], y = o.t[q + 1], h = o.t[q + 2], a = v * PAS / 4, N = F ? F.N : [o.S.n[q], o.S.n[q + 1], o.S.n[q + 2]], l = F && GEO.reperer(F, x, y, h), o8 = v * PAS;
      f[a] = x / 1000 - CX; f[a + 1] = y / 1000 - CY; f[a + 2] = h / 1000; for (let k = 0; k < 3; k++) { s[2 * a + 6 + k] = N[k] * 32767; u[o8 + 20 + k] = Math.min(255, o.c[k] * 255); } u[o8 + 23] = g[1] * 255;
      if (o.u) { f[a + 6] = o.u[6 * i + 2 * c3]; f[a + 7] = o.u[6 * i + 2 * c3 + 1]; } else if (F) { f[a + 6] = l[inv ? 1 : 0] / 1000 + dec * 7; f[a + 7] = l[inv ? 0 : 1] / 1000 + dec * 3; } else { f[a + 6] = o.t[j + 3 * c3 + ax] / 1000 + dec * 7; f[a + 7] = o.t[j + 3 * c3 + ay] / 1000; }
      u[o8 + 39] = g[0]; let J = [205, 205, 205], Nu = [120, 120, 120]; u[o8 + 43] = 255;
      if (lf && lf[2]) { // surface plane : case de l'image de lumière
        const vert = lf[2] > 2048, nx = lf[2] & 2047 || 2048, ny = lf[3], m = F.w ? l[0] / F.w * (nx - 1) : 0, p = F.h ? l[1] / F.h * (ny - 1) : 0; us[2 * a + 16] = (lf[0] + .5 + (vert ? p : m)) / D.lm.n * 65535; us[2 * a + 17] = (lf[1] + .5 + (vert ? m : p)) / D.lm.h * 65535; u[o8 + 43] = 0;
      } else if (lf) { J = [164, 165, 167]; Nu = [58, 62, 74]; }                                     // dessus d'un mur coupé
      else if (!F && eclat && typeof D.lm.o[o.i] == "number") { const r = eclat.lire(D.lm.o[o.i] + o.S.r[3 * i + c3]); J = r[0]; Nu = r[1]; }
      for (let k = 0; k < 3; k++) { u[o8 + 36 + k] = J[k]; u[o8 + 40 + k] = Nu[k]; }
    }
  }
  const B = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, B); gl.bufferData(gl.ARRAY_BUFFER, b, gl.STATIC_DRAW); return { b: B, n, zones };
}
const extremes = (o, k) => { o.ex = o.ex || []; if (!o.ex[k]) { let a = 1e9, b = -1e9; for (let i = k; i < o.t.length; i += 3) { if (o.t[i] < a) a = o.t[i]; if (o.t[i] > b) b = o.t[i]; } o.ex[k] = [a, b]; } return o.ex[k]; };
// rameaux des haies et des arbustes (geometrie.js) : deux triangles chacun
function feuillage() {
  const R = GEO.feuillages({ o: TOUS, v: D.v }), n = R.length * 6, b = new ArrayBuffer(n * PAS), f = new Float32Array(b), s = new Int16Array(b), u = new Uint8Array(b); let v = 0;
  R.forEach((r, i) => { const l = eclat && D.lm.f !== undefined ? eclat.lire(D.lm.f + i) : [[170, 170, 170], [90, 90, 90]]; if (l[0][1] < 6 && l[1][1] < 6) return; const C = D.m[r.k], e = .80 + .42 * r.g;
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { const a = v * PAS / 4, o8 = v * PAS; for (let k = 0; k < 3; k++) { f[a + k] = (r.c[k] + r.a[k] * x + r.b[k] * y) / 1000 - [CX, CY, 0][k]; s[2 * a + 6 + k] = r.n[k] * 32767; u[o8 + 20 + k] = Math.min(255, C[k] * e * 255); u[o8 + 36 + k] = l[0][k]; u[o8 + 40 + k] = l[1][k]; }
      u[o8 + 23] = 60 + 190 * (y + 1) / 2; f[a + 6] = (r.f % 2 + .01 + .98 * (x + 1) / 2) / 2; f[a + 7] = ((r.f >> 1) + .01 + .98 * (1 - y) / 2) / 2; u[o8 + 39] = 15; u[o8 + 43] = 255; v++; } });
  const B = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, B); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(b, 0, v * PAS), gl.STATIC_DRAW); return { b: B, n: v, zones: [{ z: 0, d: 0, n: v }] };
}

// ---- traits du plan (vue Plan seulement), calculés à la première ouverture de cette vue ----
// une arête n'est dessinée que si ses deux faces voisines font un angle franc (plus de 32°) : les arrondis restent lisses
function diag(o, a, b) { if (!o.E) { o.E = new Map(); for (let i = 0; i < o.t.length; i += 9) { const q = [0, 3, 6].map(j => o.t.slice(i + j, i + j + 3)); const u = q[1].map((x, k) => x - q[0][k]), w = q[2].map((x, k) => x - q[0][k]); const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; for (let s = 0; s < 3; s++) { const k = [q[s].join(), q[(s + 1) % 3].join()].sort().join("|"); (o.E.get(k) || o.E.set(k, []).get(k)).push(n.map(x => x / l)); } } }
  const f = p => [Math.round((p[0] + CX) * 1000), Math.round((p[1] + CY) * 1000), Math.round(p[2] * 1000)].join(); const L = o.E.get([f(a), f(b)].sort().join("|")); return L && L.length == 2 && L[0][0] * L[1][0] + L[0][1] * L[1][1] + L[0][2] * L[1][2] > .848; }
// Les volumes voisins d'une même famille (bâti, sols, menuiseries) forment un tout : on ne garde que les portions
// d'arête qui marquent un vrai angle ou un bord, pas le raccord entre deux pièces dans le prolongement l'une de l'autre.
const CASE = 1000, grille = new Map();
const autour = (x, y) => grille.get(Math.floor(x / CASE) + "," + Math.floor(y / CASE)) || [];
function raccords(o, a, b) { const mm = p => [(p[0] + CX) * 1000, (p[1] + CY) * 1000, p[2] * 1000], A = mm(a), B = mm(b), d = [0, 1, 2].map(k => B[k] - A[k]), L = Math.hypot(...d), u = d.map(x => x / L), f = o.s.f;
  if (f == 2 && Math.abs(u[2]) > .01) return [[a, b]];
  const T = new Set([0, L]); for (let t = 120; t < L; t += 120) T.add(t);
  for (let t = 0; t <= L; t += 500) for (const s of autour(A[0] + u[0] * Math.min(t, L), A[1] + u[1] * Math.min(t, L))) if (s.f == f) for (const p of s.b) for (const z of [s.z0, s.z1]) { const w = [p[0] - A[0], p[1] - A[1], z - A[2]], v = w[0] * u[0] + w[1] * u[1] + w[2] * u[2]; if (v > 1 && v < L - 1 && Math.hypot(w[0] - u[0] * v, w[1] - u[1] * v, w[2] - u[2] * v) < 8) T.add(v); }
  const l = Math.hypot(u[0], u[1]), e = l > 1e-3 ? [-u[1] / l, u[0] / l, 0] : [1, 0, 0], g = [u[1] * e[2] - u[2] * e[1], u[2] * e[0] - u[0] * e[2], u[0] * e[1] - u[1] * e[0]];
  const raccord = t => { const P = [0, 1, 2].map(k => A[k] + u[k] * t);
    if (f == 2) { return [-4, 4].every(r => { const x = P[0] + e[0] * r, y = P[1] + e[1] * r; return autour(x, y).some(s => s.f == 2 && s.c == o.s.c && Math.abs(s.z1 - P[2]) < 1.5 && dans(s.b, x, y)); }); }
    const S = []; for (let i = 0; i < 24; i++) { const w = (i + .37) * Math.PI / 12, q = [0, 1, 2].map(k => P[k] + 4 * (Math.cos(w) * e[k] + Math.sin(w) * g[k])); S.push(autour(q[0], q[1]).some(s => s.f == f && q[2] > s.z0 && q[2] < s.z1 && dans(s.b, q[0], q[1]))); }
    const n = S.filter(x => x).length, bascules = S.filter((x, i) => x != S[(i + 1) % 24]).length; return n == 24 || bascules == 2 && n >= 10 && n <= 14; };
  const t = [...T].sort((x, y) => x - y), R = []; let debut = null;
  for (let i = 1; i < t.length; i++) { const garde = t[i] - t[i - 1] > .5 && !raccord((t[i] + t[i - 1]) / 2); if (garde && debut === null) debut = t[i - 1]; if (!garde && t[i] - t[i - 1] > .5 && debut !== null) { R.push([debut, t[i - 1]]); debut = null; } }
  if (debut !== null) R.push([debut, L]);
  const pt = t => [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * t / L); return R.map(([x, y]) => [pt(x), pt(y)]); }
let traitsPlan = null;
function traits() {
  if (traitsPlan) return traitsPlan;
  for (const o of [...D.o, ...PORTES, ...SORTIS].filter(o => o.f)) { const b = []; for (let i = 0; i < o.p.length; i += 2) b.push([o.p[i], o.p[i + 1]]); const X = b.map(p => p[0]), Y = b.map(p => p[1]), s = { b, f: o.f, c: o.c, z0: o.z[0], z1: o.z[o.z.length - 1] }; o.s = s;
    for (let i = Math.floor((Math.min(...X) - 60) / CASE); i <= (Math.max(...X) + 60) / CASE; i++) for (let j = Math.floor((Math.min(...Y) - 60) / CASE); j <= (Math.max(...Y) + 60) / CASE; j++) { const k = i + "," + j; (grille.get(k) || grille.set(k, []).get(k)).push(s); } }
  traitsPlan = aretes(D.o); traitsPlan.etats = [aretes(PORTES), aretes(SORTIS)]; return traitsPlan;
}
function aretes(L) {
  const e = []; for (const o of L) { if (o.m || o.lu || o.x !== undefined && D.x[o.x].mur) continue; const c = o.c.map(x => x * .52);
    for (let i = 0; i < o.t.length; i += 9) { const q = [0, 3, 6].map(j => [o.t[i + j] / 1000 - CX, o.t[i + j + 1] / 1000 - CY, o.t[i + j + 2] / 1000]); for (let s = 0; s < 3; s++) { const a = q[s], b = q[(s + 1) % 3], d = b.map((x, k) => x - a[k]); if (Math.hypot(...d) > 1e-4 && Math.hypot(d[0], d[1]) > 1e-4 && !diag(o, a, b)) for (const [g, h] of o.f ? raccords(o, a, b) : [[a, b]]) e.push(...g, ...c, ...h, ...c); } } o.E = null; }
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(e), gl.STATIC_DRAW); return { b, n: e.length / 6 };
}

// ---- préparation : les images de lumière d'abord, puis les maillages ----
let M = null; const image = src => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = src; });
const tLum = [2, 3].map(u => { const t = texture(u, gl.TEXTURE_2D, gl.LINEAR, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([160, 160, 160])); return t; });
const sols = D.x.map(src => ({ t: null, k: src.t || [.98, .98, .98] }));
async function preparer() {
  try {
    if (D.lm) {
      const im = await Promise.all(D.jn.map(image)), n = D.lm.n, hv = D.lm.h - D.lm.s, px = im.map((m, i) => { gl.activeTexture(gl.TEXTURE2 + i); gl.bindTexture(gl.TEXTURE_2D, tLum[i]); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, m); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.BROWSER_DEFAULT_WEBGL);
        const k = document.createElement("canvas"); k.width = n; k.height = hv; const g = k.getContext("2d", { willReadFrequently: true }); g.drawImage(m, 0, D.lm.s, n, hv, 0, 0, n, hv); return g.getImageData(0, 0, n, hv).data; });
      if (D.lm.b) { const k = document.createElement("canvas"); k.width = k.height = 1; const g = k.getContext("2d"); g.drawImage(im[0], D.lm.b.x + 2, D.lm.b.y + 2, 1, 1, 0, 0, 1, 1); const p = g.getImageData(0, 0, 1, 1).data; D.lm.b.ref = .25 * (p[0] / 255) ** 2 + .6 * (p[1] / 255) ** 2 + .15 * (p[2] / 255) ** 2; }
      eclat = { lire: i => { const b = i >> 6, x = (b % (n / 8)) * 8 + (i & 7), y = Math.floor(b / (n / 8)) * 8 + (i >> 3 & 7), o = 4 * (y * n + x); return px.map(d => [d[o], d[o + 1], d[o + 2]]); } };
    }
  } catch (e) { console.warn("lumière indisponible", e); D.lm = null; }
  const uni = o => !o.v && !o.mr && o.x === undefined && !o.lu && !o.e;
  const m = { solide: mesh(D.o.filter(uni)), hauts: mesh(HAUTS.filter(o => o.x === undefined)), vitres: mesh(D.o.filter(o => o.v)), lampes: mesh(D.o.filter(o => o.lu && !o.e)), ampoules: mesh(D.o.filter(o => o.lu && o.e)), leds: mesh(D.o.filter(o => o.e && !o.lu)), feuilles: feuillage(), miroirs: [], etats: [PORTES, SORTIS].map(L => ({ solide: mesh(L.filter(uni)), vitres: mesh(L.filter(o => o.v)), x: D.x.map((_, i) => mesh(L.filter(o => o.x === i))) })) };
  // miroirs plans verticaux : mr donne la normale vers la pièce ; ceux d'un même plan partagent un seul reflet
  for (const o of [...D.o, ...PORTES].filter(o => o.mr)) { const [a, b] = o.mr, h = i => a * (o.t[i] / 1000 - CX) + b * (o.t[i + 1] / 1000 - CY); let k = -1e9; for (let i = 0; i < o.t.length; i += 3) k = Math.max(k, h(i));
    const t = []; for (let i = 0; i < o.t.length; i += 9) if ([0, 3, 6].every(j => h(i + j) > k - .003)) t.push(...o.t.slice(i, i + 9));
    let g = m.miroirs.find(g => g.n[0] == a && g.n[1] == b && Math.abs(g.k - k) < .004 && g.po == !!o.po); if (!g) m.miroirs.push(g = { n: [a, b], k, t: [], o: [], c: o.c, kk: o.k, po: !!o.po }); g.t.push(...t); g.o.push(o); }
  for (const g of m.miroirs) { g.face = mesh([{ t: g.t, c: g.c, k: g.kk, m: 1, i: -1 }]); g.tout = mesh(g.o); }
  D.x.forEach((_, i) => { sols[i].m = mesh(D.o.filter(o => o.x === i)); sols[i].h = mesh(HAUTS.filter(o => o.x === i)); });
  // sol lointain de la visite, et grande feuille claire sous la maquette
  const grand = (R, z, cj, cn, coul, k) => { const b = new ArrayBuffer(6 * PAS), f = new Float32Array(b), s = new Int16Array(b), u = new Uint8Array(b); [[-R, -R], [R, -R], [R, R], [-R, -R], [R, R], [-R, R]].forEach(([x, y], v) => { const a = v * PAS / 4, o = v * PAS; f[a] = x; f[a + 1] = y; f[a + 2] = z; s[2 * a + 8] = 32767; f[a + 6] = x; f[a + 7] = y; for (let q = 0; q < 3; q++) { u[o + 20 + q] = coul[q] * 255; u[o + 36 + q] = cj[q]; u[o + 40 + q] = cn[q]; } u[o + 23] = 255; u[o + 39] = k; u[o + 43] = 255; }); const B = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, B); gl.bufferData(gl.ARRAY_BUFFER, b, gl.STATIC_DRAW); return { b: B, n: 6, zones: [{ z: 0, d: 0, n: 6 }] }; };
  const bas = D.o.reduce((m, o) => Math.min(m, extremes(o, 2)[0]), 0) / 1000 - .03; m.terrain = grand(150, bas, [190, 188, 180], [40, 46, 60], [.40, .47, .29], 10);
  // halos des lampes, la nuit : x, y, z, taille, coin, force
  const h = []; for (const [x, y, z, , , dz, p] of D.sp || []) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) h.push(x / 1000 - CX, y / 1000 - CY, z / 1000, z < 1000 ? .16 : .26, a, b, .30 + .25 * Math.min(1.4, p)); m.halos = { b: gl.createBuffer(), n: h.length / 7 }; gl.bindBuffer(gl.ARRAY_BUFFER, m.halos.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(h), gl.STATIC_DRAW);
  M = m; $("charge").remove(); ask();
  D.x.forEach((src, i) => image(D.img[src.i]).then(im => { const g = sols[i], t = texture(0, gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); if (xAni) gl.texParameterf(gl.TEXTURE_2D, xAni.TEXTURE_MAX_ANISOTROPY_EXT, 8); g.t = t; aRefaire(); ask(); }, () => { }));
}

// ---- reflets : l'environnement de chaque pièce, dessiné une fois vu de son milieu (et refait de jour comme de nuit) ----
const NZ = 7, sondes = [...Array(NZ)].map((_, z) => {
  const P = z ? D.zo.find(q => q.z == z).p : D.en, X = P.map(p => p[0] / 1000 - CX), Y = P.map(p => p[1] / 1000 - CY), n = z == 0 || z == 5 ? 256 : 128, r = D.r.filter(q => q.c), centre = { 0: [4.6, .3, 1.5], 5: [1.9, -2.2, 1.35], 6: [-8.9, -4.5, 1.5] }[z] || [r[z - 1].p[0] / 1000 - CX, r[z - 1].p[1] / 1000 - CY, 1.35];
  const t = texture(5, gl.TEXTURE_CUBE_MAP, gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE); for (let i = 0; i < 6; i++) gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  return { z, n, t, c: centre, b0: z && z < 6 ? [Math.min(...X), Math.min(...Y), 0] : [-60, -60, -.5], b1: z && z < 6 ? [Math.max(...X), Math.max(...Y), 2.5] : [60, 60, 40], pret: false, faites: -1 };
});
const tVide = (() => { const t = texture(5, gl.TEXTURE_CUBE_MAP, gl.LINEAR, gl.CLAMP_TO_EDGE); for (let i = 0; i < 6; i++) gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([90, 95, 100, 255])); return t; })();
const cadreFixe = gl.createFramebuffer(), profondeur = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, profondeur); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, 256, 256);
const RN = 1024, tReflet = texture(6, gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, RN, RN, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
const cadreReflet = gl.createFramebuffer(), profReflet = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, profReflet); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, RN, RN); gl.bindFramebuffer(gl.FRAMEBUFFER, cadreReflet); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tReflet, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, profReflet); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
let etatSondes = -1; const aRefaire = () => { for (const s of sondes) s.faites = -1; };
const prod = (a, b) => [0, 1, 2, 3].flatMap(j => [0, 1, 2, 3].map(i => a[i] * b[4 * j] + a[4 + i] * b[4 * j + 1] + a[8 + i] * b[4 * j + 2] + a[12 + i] * b[4 * j + 3]));
function faceSonde(s, i) {
  const [f, h] = [[[1, 0, 0], [0, -1, 0]], [[-1, 0, 0], [0, -1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, -1, 0], [0, 0, -1]], [[0, 0, 1], [0, -1, 0]], [[0, 0, -1], [0, -1, 0]]][i], d = [f[1] * h[2] - f[2] * h[1], f[2] * h[0] - f[0] * h[2], f[0] * h[1] - f[1] * h[0]], p = (a) => -(a[0] * s.c[0] + a[1] * s.c[1] + a[2] * s.c[2]), n = .08, F = 260;
  const vue = [d[0], h[0], -f[0], 0, d[1], h[1], -f[1], 0, d[2], h[2], -f[2], 0, p(d), p(h), -p(f), 1], proj = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -(F + n) / (F - n), -1, 0, 0, -2 * F * n / (F - n), 0], m = prod(proj, vue);
  gl.bindFramebuffer(gl.FRAMEBUFFER, cadreFixe); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, s.t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, profondeur);
  // le rendu de profondeur fait 256 x 256 : les petites faces demandent le leur
  gl.bindRenderbuffer(gl.RENDERBUFFER, profondeur); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, s.n, s.n);
  gl.viewport(0, 0, s.n, s.n); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); dessinerCiel(m, 0, 1, s.n, s.n); dessiner(m, s.c, { haut: true, sortie: 1, sonde: true }); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}
// quelques faces par image affichée, pour ne jamais bloquer la visite ; tout = true : tout de suite
function avancerSondes(nuitVoulue, ordre, tout) {
  if (etatSondes !== nuitVoulue) { etatSondes = nuitVoulue; aRefaire(); }
  let reste = tout ? 99 : tactile ? 1 : 3;
  for (const z of ordre) { const s = sondes[z]; while (s.faites < 5 && reste > 0) { faceSonde(s, ++s.faites); reste--; if (s.faites == 5) { gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_CUBE_MAP, s.t); gl.generateMipmap(gl.TEXTURE_CUBE_MAP); s.pret = true; } } }
  return ordre.some(z => sondes[z].faites < 5);
}

// ---- dessin ----
const inv4 = m => { const a = [0, 1, 2, 3].map(l => [m[l], m[4 + l], m[8 + l], m[12 + l], +(l == 0), +(l == 1), +(l == 2), +(l == 3)]); for (let i = 0; i < 4; i++) { let p = i; for (let l = i + 1; l < 4; l++) if (Math.abs(a[l][i]) > Math.abs(a[p][i])) p = l; [a[i], a[p]] = [a[p], a[i]]; const d = a[i][i]; a[i] = a[i].map(v => v / d); for (let l = 0; l < 4; l++) if (l != i) { const f = a[l][i]; a[l] = a[l].map((v, k) => v - f * a[i][k]); } } return [0, 1, 2, 3].flatMap(k => a.map(l => l[4 + k])); };
const plein = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, plein); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
const carre = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, carre); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]), gl.STATIC_DRAW);
const ATT = [["p", 3, 5126, false, 0], ["n", 4, 5122, true, 12], ["k", 4, 5121, true, 20], ["q", 2, 5126, false, 24], ["e", 2, 5123, true, 32], ["j", 4, 5121, true, 36], ["t", 4, 5121, true, 40]].map(([n, ...r]) => [gl.getAttribLocation(scene.p, n), ...r]).filter(a => a[0] >= 0);
gl.useProgram(scene.p); for (const [n, u] of [["s", 0], ["lj", 2], ["ln", 3], ["grain", 4], ["env", 5], ["refl", 6]]) gl.uniform1i(scene.u[n], u); gl.uniform4fv(scene.u.G, new Float32Array(GENRE.flatMap(g => g.slice(0, 4)))); gl.uniform4fv(scene.u.V, new Float32Array(GENRE.flatMap(g => [0, 1, 2, 3].map(i => +(i == g[4]))))); gl.useProgram(ciel.p); gl.uniform1i(ciel.u.grain, 4);
const desactiver = () => { for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i); };
let nuitF = 0;                                             // 0 jour, 1 nuit, entre les deux pendant le passage de l'un à l'autre
const SOLEIL = [.797, -.2285, .5592];
function dessinerCiel(m, fond, sortie, W, H) {
  gl.useProgram(ciel.p); desactiver(); const a = gl.getAttribLocation(ciel.p, "p"); gl.bindBuffer(gl.ARRAY_BUFFER, plein); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.uniformMatrix4fv(ciel.u.i, false, new Float32Array(inv4(m))); gl.uniform1f(ciel.u.fond, fond); gl.uniform1f(ciel.u.sortie, sortie); gl.uniform1f(ciel.u.nuit, nuitF); gl.uniform2f(ciel.u.ecran, 1 / W, 1 / H); gl.uniform3fv(ciel.u.sol, SOLEIL);
  gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true); gl.enable(gl.DEPTH_TEST);
}
// m : matrice, O : œil, opt : haut (volumes de la visite), sortie (1 : vers une image de reflet), plan, pc (coupe), mir, reflet
function dessiner(m, O, opt = {}) {
  const u = scene.u; gl.useProgram(scene.p); desactiver(); for (const a of ATT) gl.enableVertexAttribArray(a[0]);
  gl.uniformMatrix4fv(u.m, false, new Float32Array(m)); gl.uniform3fv(u.oeil, O); gl.uniform4fv(u.pc, opt.pc || [0, 0, 0, 1]); gl.uniform1f(u.nuit, opt.plan ? 0 : nuitF); gl.uniform1f(u.sortie, opt.sortie || 0); gl.uniform1f(u.plan, opt.plan ? 1 : 0); gl.uniform1f(u.mir, opt.mir || 0); gl.uniform1f(u.reflet, opt.reflet ? 1 : 0); gl.uniform1f(u.lm, D.lm ? 1 : 0); gl.uniform1f(u.expo, 1.12); gl.uniform2f(u.ecran, 1 / gl.drawingBufferWidth, 1 / gl.drawingBufferHeight);
  for (const n of ["tx", "feu", "emis", "vitre"]) gl.uniform1f(u[n], 0); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_CUBE_MAP, tVide); if (opt.sortie) { gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, null); } else { gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, tReflet); }
  let zc = -1; const zone = z => { if (z == zc) return; zc = z; const s = sondes[z]; gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_CUBE_MAP, s.pret && !opt.sortie ? s.t : tVide); gl.uniform3fv(u.b0, s.b0); gl.uniform3fv(u.b1, s.b1); gl.uniform3fv(u.bc, s.c); const d = z ? [.25, -.1, .95] : nuitF > .5 ? [.2, .1, .9] : SOLEIL; gl.uniform3fv(u.vers, d); };
  const go = (g, zf) => { if (!g || !g.n) return; gl.bindBuffer(gl.ARRAY_BUFFER, g.b); for (const [a, n, t, norm, d] of ATT) gl.vertexAttribPointer(a, n, t, norm, PAS, d); for (const z of g.zones) { zone(zf ?? z.z); gl.drawArrays(gl.TRIANGLES, z.d, z.n); } };
  const drap = (n, v) => gl.uniform1f(u[n], v);
  gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); if (opt.plan) { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1); }
  const lampes = !opt.plan && nuitF > .02;                   // les luminaires n'apparaissent que la nuit
  drap("brume", opt.haut ? 1 : 0); if (opt.haut) { go(M.terrain); go(M.hauts); }
  go(M.solide); go(M.etats[+dressOuvert].solide); if (lampes) go(M.lampes);
  drap("emis", opt.plan ? 0 : 1); go(M.leds); if (lampes) go(M.ampoules); drap("emis", 0);
  for (const g of M.miroirs) if (!(g.po && dressOuvert)) go(g.tout);
  gl.activeTexture(gl.TEXTURE0); for (const [i, g] of sols.entries()) { if (g.t) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, g.t); gl.uniform3fv(u.te, g.k); drap("tx", 1); } go(g.m); go(M.etats[+dressOuvert].x[i]); if (opt.haut) go(g.h); drap("tx", 0); }
  if (!opt.plan && !(opt.sortie && !opt.sonde && tactile)) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tFeuilles); drap("feu", 1); if (!opt.sortie && !opt.mir) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); go(M.feuilles); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); drap("feu", 0); }
  if (opt.plan) gl.disable(gl.POLYGON_OFFSET_FILL);
  if (opt.sortie) return;
  gl.enable(gl.BLEND); opt.plan ? gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA) : gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); drap("vitre", 1); { const zv = opt.plan ? 0 : zoneDe((O[0] + CX) * 1000, (O[1] + CY) * 1000); go(M.vitres, zv); go(M.etats[+dressOuvert].vitres, zv); } drap("vitre", 0); gl.depthMask(true); gl.disable(gl.BLEND);
}
// ombre de la maquette sur le fond clair de la vue 3D
function dessinerOmbre(m) {
  const b = D.lm && D.lm.b; if (!b) return; gl.useProgram(ombre.p); desactiver(); const a = gl.getAttribLocation(ombre.p, "p"), u = ombre.u, t = b.nx > 2048, nx = b.nx & 2047; gl.bindBuffer(gl.ARRAY_BUFFER, carre); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.uniformMatrix4fv(u.m, false, new Float32Array(m)); gl.uniform4f(u.o, b.o[0] / 1000 - CX, b.o[1] / 1000 - CY, b.w / 1000, b.h / 1000); gl.uniform1f(u.z, b.o[2] / 1000); gl.uniform1f(u.tourne, t ? 1 : 0); gl.uniform4f(u.r, (b.x + .5) / D.lm.n, (b.y + .5) / D.lm.h, ((t ? b.ny : nx) - 1) / D.lm.n, ((t ? nx : b.ny) - 1) / D.lm.h);
  gl.uniform1i(u.lj, 2); gl.uniform1i(u.ln, 3); gl.uniform1f(u.nuit, nuitF); gl.uniform1f(u.ref, b.ref); gl.enable(gl.BLEND); gl.blendFunc(gl.ZERO, gl.SRC_COLOR); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.depthMask(true); gl.disable(gl.BLEND);
}
function dessinerHalos(m, O) {
  if (nuitF < .02) return; gl.useProgram(halo.p); desactiver(); gl.bindBuffer(gl.ARRAY_BUFFER, M.halos.b); const a = gl.getAttribLocation(halo.p, "p"), b = gl.getAttribLocation(halo.p, "q"); gl.enableVertexAttribArray(a); gl.enableVertexAttribArray(b); gl.vertexAttribPointer(a, 4, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(b, 3, gl.FLOAT, false, 28, 16);
  const d = [m[0], m[4], m[8]], h = [m[1], m[5], m[9]], n = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }; gl.uniformMatrix4fv(halo.u.m, false, new Float32Array(m)); gl.uniform3fv(halo.u.oeil, O); gl.uniform3fv(halo.u.dr, n(d)); gl.uniform3fv(halo.u.ha, n(h)); gl.uniform1f(halo.u.force, nuitF);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, M.halos.n); gl.depthMask(true); gl.disable(gl.BLEND);
}
// surface seule, pour le pochoir des miroirs ; traits de la vue Plan
function masque(g, m) { gl.useProgram(trait.p); desactiver(); gl.bindBuffer(gl.ARRAY_BUFFER, g.b); const a = gl.getAttribLocation(trait.p, "p"), k = gl.getAttribLocation(trait.p, "k"); gl.enableVertexAttribArray(a); gl.enableVertexAttribArray(k); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, PAS, 0); gl.vertexAttribPointer(k, 4, gl.UNSIGNED_BYTE, true, PAS, 20); gl.uniformMatrix4fv(trait.u.m, false, new Float32Array(m)); gl.drawArrays(gl.TRIANGLES, 0, g.n); }
function tracerTraits(g, m) { gl.useProgram(trait.p); desactiver(); gl.bindBuffer(gl.ARRAY_BUFFER, g.b); const a = gl.getAttribLocation(trait.p, "p"), k = gl.getAttribLocation(trait.p, "k"); gl.enableVertexAttribArray(a); gl.enableVertexAttribArray(k); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(k, 3, gl.FLOAT, false, 24, 12); gl.uniformMatrix4fv(trait.u.m, false, new Float32Array(m)); gl.drawArrays(gl.LINES, 0, g.n); }
// tout terminer d'un coup (captures et film) : tous les reflets à jour, sans fondu
function fini() { fondu = 0; if (!M) return false; const n = nuit && mode != "plan" ? 1 : 0; nuitF = n; avancerSondes(n, [5, 0, 3, 2, 4, 1, 6], true); draw(); return true; }
