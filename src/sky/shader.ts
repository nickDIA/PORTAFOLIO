/* ============================================================
   Cielo + océano + letras, en un solo fragment shader.
   Las letras son una extrusión real trazada con rayos: por eso el
   paralaje las muestra en 3D y el agua las refleja sin trabajo
   extra, al trazar el rayo rebotado contra ellas.
   ============================================================ */

import { CAP_H, CELL_W, PAD, TEX_H, TEX_W } from "./glyphs";

export const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

export const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uT, uHz, uF, uStars, uAur, uCloud, uLight, uAspect;
uniform vec2 uCam;
uniform vec3 uZen, uMid, uHor, uSunC, uFace, uSun, uMoon;
uniform vec3 uL0, uL1, uL2; // x, base y, tamaño
uniform sampler2D uTx;

const float Z = 14., DEPTH = 1.6;
/* Medidas de la textura de letras: ver glyphs.ts */
const float TEXW = ${TEX_W}., TEXH = ${TEX_H}., CELLW = ${CELL_W}., PAD = ${PAD}., HCAP = ${CAP_H}.;

float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
float fbm(vec2 p){
  float v=0., a=.5;
  for(int i=0;i<4;i++){ v+=a*noise(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; }
  return v;
}

vec3 sky(vec3 d, float detail){
  float y=max(d.y,0.);
  vec3 c=mix(uHor,uMid,smoothstep(0.,.2,y));
  c=mix(c,uZen,smoothstep(.1,.52,y));
  float sd=max(dot(d,uSun),0.);
  float up=smoothstep(-.12,.02,uSun.y);
  c+=uSunC*up*(pow(sd,8.)*.16+pow(sd,90.)*.34);

  if(uCloud>.02){
    vec2 q=d.xz/(y+.1);
    float n=fbm(q*vec2(.34,.62)+vec2(uT*.014,uT*.004));
    float body=smoothstep(.42,.76,n)*uCloud*smoothstep(.015,.14,y);
    vec3 under=mix(uMid*.62,uHor*.75,.3);
    vec3 lit=mix(uHor,uSunC,.45)*1.04;
    float edge=smoothstep(.82,.5,n);
    c=mix(c,mix(under,lit,edge*(.45+.55*pow(sd,2.))),body*.78);
  }

  if(uStars>.02 && detail>.5){
    vec2 g=d.xy/d.z*95.; vec2 id=floor(g); float h=hash(id);
    if(h>.965){
      vec2 o=fract(g)-.5-(vec2(hash(id+3.1),hash(id+7.7))-.5)*.6;
      float tw=.65+.35*sin(uT*1.4+h*900.);
      c+=vec3(.85,.93,1.)*uStars*tw*smoothstep(.13,.0,length(o))*smoothstep(.02,.2,y)*(h-.955)*22.;
    }
  }

  if(uAur>.02){
    float acc=0., hi=0.;
    float w=fbm(d.xz/(y+.2)*.7+uT*.02);
    for(int i=0;i<9;i++){
      float k=float(i)/9.;
      vec2 a=d.xz/(y+.1)*(.55+k*.32);
      float r=abs(noise(a*vec2(1.25,.55)+vec2(uT*.03+w*1.5,uT*.012))-.5);
      float s=exp(-r*24.)*(1.-k);
      acc+=s; hi+=s*k;
    }
    float m=smoothstep(.03,.2,y)*smoothstep(1.,.3,y);
    c+=uAur*m*(vec3(.07,.8,.62)*acc*.3+vec3(.34,.24,1.)*hi*.75);
  }

  c+=uSunC*up*uLight*smoothstep(.99895,.9993,sd)*1.1;
  float md=max(dot(d,uMoon),0.);
  float mu=smoothstep(-.05,.08,uMoon.y)*uStars;
  c+=vec3(.82,.92,1.)*mu*(uLight*smoothstep(.99972,.9998,md)*.95+pow(md,220.)*.16);
  return c;
}

/* La textura guarda distancia al borde, no tinta: así el contorno se
   suaviza a un píxel exacto en cualquier tamaño. Devuelve unidades de
   mundo; negativo = dentro de la letra. */
float glyph(vec3 p, vec3 L, float cell){
  vec2 q=vec2((p.x-L.x)/L.z*HCAP+.5*CELLW,(p.y-L.y)/L.z*HCAP+PAD);
  if(q.x<1.||q.x>CELLW-1.||q.y<1.||q.y>TEXH-1.) return PAD/HCAP*L.z;
  float a=texture2D(uTx,vec2((cell*CELLW+q.x)/TEXW,q.y/TEXH)).a;
  return (.5-a)*2.*PAD/HCAP*L.z;
}
float letters(vec3 p){
  return min(glyph(p,uL0,0.),min(glyph(p,uL1,1.),glyph(p,uL2,2.)));
}
float cover(float d, float px){ return clamp(.5-d/px,0.,1.); }

vec3 face(vec3 p, float px){
  float v=clamp(p.y/6.,0.,1.);
  float rim=1.-cover(letters(p+vec3(uSun.x*.5,.07,0.)),px);
  return uFace*(.62+.5*v)+uHor*.1*(1.-v)+uSunC*rim*.5;
}

/* xyz = color, w = cobertura. El costado se recorre avanzando la
   distancia libre en cada paso, así no quedan escalones entre capas. */
vec4 mark(vec3 ro, vec3 rd, float soft){
  float top=max(uL0.y+uL0.z,max(uL1.y+uL1.z,uL2.y+uL2.z))+.1;
  if(rd.z<=.001||top<=.1) return vec4(0.);
  vec3 dir=rd/rd.z;
  vec3 p0=ro+dir*(Z-ro.z);
  float far=p0.y+dir.y*DEPTH;
  if(p0.y<0.||min(p0.y,far)>top) return vec4(0.);
  float px=soft*Z/(uF*uRes.y);
  float lat=max(length(dir.xy),.001);
  float d=letters(p0), near=d, k=0., hit=0.;
  float front=cover(d,px);
  for(int i=0;i<18;i++){
    if(near<-.5*px||k>=DEPTH) break;
    k=min(k+(max(d,0.)+px*.6)/lat,DEPTH);
    vec3 p=p0+dir*k;
    if(p.y<0.) break;
    d=letters(p);
    if(d<near){ near=d; hit=k; }
  }
  float all=max(front,cover(near,px));
  if(all<=0.) return vec4(0.);
  vec3 side=mix(uFace*.42,uSunC*.62+uHor*.12,.34+.3*hit/DEPTH);
  return vec4(mix(side,face(p0,px),front/all),all);
}

float wave(vec2 p){
  float t=uT*.55;
  return noise(p*.55+vec2(t*.5,t*.22))*.9+noise(p*1.35-vec2(t*.4,-t*.5))*.42+noise(p*3.4+vec2(-t*.6,t*.8))*.15;
}

vec3 sea(vec3 ro, vec3 rd){
  float t=-ro.y/min(rd.y,-.0008);
  vec3 p=ro+rd*t;
  float e=.03+t*.006;
  float w=wave(p.xz);
  float amp=.36/(1.+t*.045);
  vec3 n=normalize(vec3((w-wave(p.xz+vec2(e,0.)))/e*amp,1.,(w-wave(p.xz+vec2(0.,e)))/e*amp));
  vec3 r=reflect(rd,n); r.y=abs(r.y)+.004; r=normalize(r);
  float fr=.1+.9*pow(1.-clamp(dot(-rd,n),0.,1.),4.);
  vec3 deep=uZen*.42+uMid*.09;
  vec3 c=mix(deep,sky(r,0.)*.92,fr);
  if(p.z<Z){
    vec4 m=mark(vec3(p.x,.0,p.z),r,2.);
    c=mix(c,m.xyz*.72+deep*.2,m.w*clamp(fr*1.5,0.,.9));
  }
  float up=smoothstep(-.12,.02,uSun.y);
  c+=uSunC*up*pow(max(dot(r,uSun),0.),420.)*1.5;
  c+=vec3(.75,.9,1.)*uStars*pow(max(dot(r,uMoon),0.),500.)*.7*smoothstep(-.05,.08,uMoon.y);
  return mix(c,uHor*.86,smoothstep(50.,420.,t)*.55);
}

void main(){
  vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  vec3 ro=vec3(uCam.x,1.+uCam.y,0.);
  vec3 rd=normalize(vec3(uv.x-uCam.x*uF/Z,uv.y-uHz-uCam.y*uF/Z*.5,uF));
  vec3 c=rd.y>=0.?sky(rd,1.):sea(ro,rd);
  vec4 m=mark(ro,rd,1.);
  c=mix(c,m.xyz,m.w);
  c*=1.-.32*dot(uv,uv);
  float g=dot(c,vec3(.3,.59,.11));
  /* Al leer: se recortan los destellos antes de atenuar, o quedarían
     manchas claras detrás del texto. */
  c=mix(mix(min(c,1.),vec3(min(g,1.)),.12)*.2,c,uLight);
  c+=(hash(gl_FragCoord.xy+fract(uT))-.5)*.014;
  gl_FragColor=vec4(c,1.);
}`;
