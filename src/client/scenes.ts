/**
 * The objects behind the slides. Each one is a small 3D model written as a distance function.
 * map(p) returns (distance, 1 if this part is always red). They turn slowly and lean towards the pointer.
 * stage.ts draws them with nothing but horizontal lines.
 */
const kit = `
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r;}
float ring(vec3 p,float R,float r){return length(vec2(length(p.xy)-R,p.z))-r;}
float disc(vec3 p,float R,float h,float r){vec2 d=vec2(length(p.xy)-R,abs(p.z)-h)+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
float blob(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/length(p/(r*r));}
vec2 add(vec2 a,vec2 b){return a.x<b.x?a:b;}
float key(vec3 p){
  float d=max(disc(p-vec3(0.,.72,0.),.43,.10,.05),-disc(p-vec3(0.,.80,0.),.19,.3,.02));
  d=min(d,cap(p,vec3(0.,.3,0.),vec3(0.,-1.05,0.),.095));
  d=min(d,ring(p.xzy-vec3(0.,0.,.22),.09,.055));
  d=min(d,box(p-vec3(.20,-.92,0.),vec3(.17,.075,.05),.02));
  d=min(d,box(p-vec3(.16,-.70,0.),vec3(.13,.06,.05),.02));
  return min(d,box(p-vec3(.21,-.52,0.),vec3(.18,.05,.05),.02));
}
`;

export const scenes: Record<string, string> = {
  key: `
vec2 map(vec3 p){
  p.xy*=rot(-.62);p.xz*=rot(time*.55+tilt.x*.8);
  return vec2(key(p/1.18)*1.18,0.);
}`,

  terminal: `
vec2 map(vec3 p){
  p.xz*=rot(.52+sin(time*.4)*.16+tilt.x*.5);p.yz*=rot(-.20+tilt.y*.3);
  float d=box(p,vec3(1.08,.78,.12),.10);
  d=max(d,-box(p-vec3(0.,-.06,.14),vec3(.97,.62,.06),.04));
  for(int i=0;i<3;i++) d=min(d,length(p-vec3(-.92+float(i)*.13,.665,.12))-.035);
  vec3 q=p-vec3(-.62,.10,.13);
  d=min(d,cap(q,vec3(-.16,.24,0.),vec3(.14,0.,0.),.07));
  d=min(d,cap(q,vec3(-.16,-.24,0.),vec3(.14,0.,0.),.07));
  vec2 r=vec2(d,0.);
  float on=step(fract(time*.8),.62);
  return add(r,vec2(box(p-vec3(.02,-.12,.13),vec3(.24,.055,mix(.0,.07,on)),.02),1.));
}`,

  globe: `
vec2 map(vec3 p){
  p.yz*=rot(.32+tilt.y*.4);
  vec3 g=p;g.xz*=rot(time*.22+tilt.x*.8);
  float R=length(g),la=asin(clamp(g.y/R,-1.,1.)),lo=atan(g.z,g.x);
  float grid=min(abs(sin(la*9.))/9.,abs(sin(lo*8.))/8.*cos(la));
  float land=sin(lo*3.+1.3)*cos(la*4.)+sin(lo*5.-la*3.)*.6;
  float d=(R-.80-.035*smoothstep(.2,.5,land)+.03*smoothstep(.03,.0,grid))*.75;
  vec2 r=vec2(d,0.);
  vec3 a=p;a.xy*=rot(.5);a.yz*=rot(1.25);
  vec3 b=p;b.xy*=rot(-.75);b.yz*=rot(1.42);
  r=add(r,vec2(min(ring(a,1.10,.012),ring(b,1.24,.012)),0.));
  float t=time*.9;
  r=add(r,vec2(min(length(a-1.10*vec3(cos(t),sin(t),0.)),min(length(a-1.10*vec3(cos(t+2.4),sin(t+2.4),0.)),length(b-1.24*vec3(cos(1.-t*.8),sin(1.-t*.8),0.))))-.075,1.));
  return r;
}`,

  bug: `
vec2 map(vec3 p){
  p.xy*=rot(-.42+sin(time*.35)*.06);p.yz*=rot(-.62+tilt.y*.3);p.xz*=rot(.25+tilt.x*.5);
  float s=sign(p.x);vec3 q=vec3(abs(p.x),p.yz);
  float body=blob(p-vec3(0.,-.30,0.),vec3(.52,.72,.34));
  body=max(body,-box(q-vec3(0.,-.38,.36),vec3(.014,.72,.12),.008));
  body-=.018*smoothstep(.55,.9,sin(p.y*13.)*sin(q.x*13.+1.6));
  body=min(body,blob(p-vec3(0.,.47,-.01),vec3(.36,.25,.25)));
  body=min(body,blob(p-vec3(0.,.78,-.03),vec3(.21,.19,.17)));
  vec2 r=vec2(body*.8,0.);
  float l=9.;
  for(int i=0;i<3;i++){
    float f=float(i),w=sin(time*5.+f*2.1+s*1.57)*.05;
    vec3 a=vec3(.30,.36-f*.34,-.06),k=vec3(.74+f*.03,.60-f*.52+w,.12),e=vec3(1.02+.04*f,.44-f*.62+w*2.,-.34);
    l=min(l,min(cap(q,a,k,.048),cap(q,k,e,.034)));
  }
  l=min(l,min(cap(q,vec3(.09,.90,.0),vec3(.27,1.14,.12),.022),cap(q,vec3(.27,1.14,.12),vec3(.50,1.20,.02),.016)));
  r=add(r,vec2(l,0.));
  return add(r,vec2(length(q-vec3(.13,.87,.10))-.052,1.));
}`,

  vault: `
vec2 map(vec3 p){
  p.xz*=rot(-.50+sin(time*.4)*.12+tilt.x*.5);p.yz*=rot(.14+tilt.y*.3);
  float d=disc(p,1.12,.14,.05);
  d=max(d,-(ring(p-vec3(0.,0.,.14),.93,.03)));
  float a=atan(p.y,p.x),n=6.28318/14.;a=mod(a+n*.5,n)-n*.5;
  vec3 b=vec3(length(p.xy)*vec2(cos(a),sin(a)),p.z);
  d=min(d,disc(b-vec3(1.02,0.,.15),.055,.04,.015));
  d=min(d,disc(p-vec3(0.,0.,.18),.70,.06,.03));
  d=max(d,-disc(p-vec3(0.,0.,.26),.60,.05,.02));
  float turn=sin(time*.5)*1.6;vec3 w=p-vec3(0.,0.,.34);w.xy*=rot(turn);
  float c=atan(w.y,w.x),m=6.28318/5.;c=mod(c+m*.5,m)-m*.5;
  vec3 h=vec3(length(w.xy)*vec2(cos(c),sin(c)),w.z);
  d=min(d,cap(h,vec3(0.),vec3(.52,0.,0.),.042));
  d=min(d,length(h-vec3(.55,0.,0.))-.085);
  d=min(d,disc(w,.17,.10,.04));
  return add(vec2(d,0.),vec2(disc(w-vec3(0.,0.,.09),.08,.04,.02),1.));
}`,

  radar: `
vec2 map(vec3 p){
  p.yz*=rot(-.95+tilt.y*.25);p.xy*=rot(tilt.x*.4);
  float r=length(p.xy);
  float wave=sin(r*13.-time*2.6)*.055*smoothstep(0.,.3,r)*smoothstep(1.5,.9,r);
  float d=max(abs(p.z-wave)-.03,r-1.42)*.55;
  float pole=min(cap(p,vec3(0.),vec3(0.,0.,.62),.035),length(p-vec3(0.,0.,.70))-.12);
  return vec2(min(d,pole),0.);
}`,

  note: `
vec2 map(vec3 p){
  p.xz*=rot(-.48+sin(time*.4)*.12+tilt.x*.5);p.yz*=rot(.10+tilt.y*.3);p.y-=.12;
  float d=box(p,vec3(1.10,.72,.08),.05);
  d=max(d,-box(p-vec3(0.,.02,.09),vec3(1.0,.60,.04),.02));
  d=min(d,box(p-vec3(0.,-.92,-.04),vec3(.13,.24,.05),.02));
  d=min(d,disc((p-vec3(0.,-1.16,.0)).xzy,.42,.035,.02));
  for(int i=0;i<8;i++) d=min(d,length(p-vec3(-.70+float(i)*.17,.18,.06))-.052);
  vec3 q=p-vec3(.72,-.46,.13);q.xy*=rot(.12+sin(time*1.3)*.02);q.z-=.10*smoothstep(-.1,-.4,q.y)*(.8+.2*sin(time*1.3));
  float n=box(q,vec3(.33,.33,.012),.008)*.7;
  return add(vec2(d,0.),vec2(n,1.));
}`,

  mat: `
vec2 map(vec3 p){
  p.yz*=rot(-.82+tilt.y*.2);p.xy*=rot(.32+tilt.x*.3+sin(time*.4)*.05);
  vec3 m=p;float lift=smoothstep(.15,1.25,m.x-m.y*.55)*(.50+.06*sin(time*1.1));m.z-=lift;
  float d=box(m,vec3(1.18,.74,.05),.03);
  d-=.016*smoothstep(.2,.8,sin(m.x*22.)*.5+.5)*step(abs(m.y),.62)*step(abs(m.x),1.06);
  d*=.62;
  vec3 k=p-vec3(.86,-.40,-.03);k.xy*=rot(-.80);
  return add(vec2(d,0.),vec2(key(k/.62)*.62,1.));
}`,

  hourglass: `
vec2 map(vec3 p){
  p.xy*=rot(.16+sin(time*.4)*.05);p.yz*=rot(-.16+tilt.y*.3);p.xz*=rot(time*.3+tilt.x);
  float d=min(disc((p-vec3(0.,1.10,0.)).xzy,.70,.07,.04),disc((p+vec3(0.,1.10,0.)).xzy,.70,.07,.04));
  vec3 q=p;float a=atan(q.z,q.x),n=6.28318/3.;a=mod(a+n*.5,n)-n*.5;q.xz=length(q.xz)*vec2(cos(a),sin(a));
  d=min(d,cap(q,vec3(.60,-1.05,0.),vec3(.60,1.05,0.),.045));
  float r=length(p.xz),R=.075+.44*smoothstep(0.,.75,abs(p.y));
  d=min(d,ring((p-vec3(0.,0.,0.)).xzy,.13,.03));
  float top=max(max(r-R+.03,p.y-.52),.02-p.y);
  float heap=max(max(r-R+.03,-1.03-p.y),p.y+.62+r*.55);
  float fall=max(r-.022,abs(p.y+.2)-.5);
  return add(vec2(d,0.),vec2(min(min(top,heap)*.6,fall),1.));
}`,

  chip: `
vec2 map(vec3 p){
  p.yz*=rot(-.80+tilt.y*.25);p.xy*=rot(.62+sin(time*.35)*.10+tilt.x*.4);
  float d=box(p,vec3(.80,.80,.09),.03);
  d=max(d,-box(p-vec3(0.,0.,.10),vec3(.52,.52,.04),.02));
  vec3 q=abs(p.x)>abs(p.y)?p:p.yxz;float c=clamp(floor(q.y/.18+.5),-3.,3.);
  vec3 k=vec3(abs(q.x),q.y-c*.18,p.z);
  d=min(d,min(cap(k,vec3(.78,0.,0.),vec3(1.0,0.,0.),.038),cap(k,vec3(1.0,0.,0.),vec3(1.14,0.,-.20),.038)));
  float beat=.02*sin(time*2.2);
  float g=max(abs(fract(p.x*4.+.5)-.5),abs(fract(p.y*4.+.5)-.5));
  float core=box(p-vec3(0.,0.,.10),vec3(.36,.36,.07+beat),.02)+.012*smoothstep(.40,.46,g);
  return add(vec2(d,0.),vec2(core*.8,1.));
}`,

  lens: `
vec2 map(vec3 p){
  p.xy*=rot(.10);p.xz*=rot(-.42+sin(time*.5)*.18+tilt.x*.5);p.yz*=rot(.12+tilt.y*.3);
  vec3 c=p-vec3(-.20,.28,0.);
  float d=ring(c,.78,.085);
  vec2 g=vec2(.7071,-.7071);
  d=min(d,cap(c,vec3(g*.84,0.),vec3(g*1.08,0.),.07));
  d=min(d,cap(c,vec3(g*1.12,0.),vec3(g*1.74,0.),.125));
  d=min(d,max(blob(c,vec3(.80,.80,.16)),-blob(c,vec3(.74,.74,.10))));
  vec3 s=c-vec3(0.,0.,-.5);float r=1e3;
  for(int i=0;i<5;i++) r=min(r,box(c-vec3(0.,-.36+float(i)*.18,.19),vec3(.44-.10*abs(float(i)-2.),.032,.03),.02));
  return add(vec2(d,0.),vec2(r,1.));
}`,

  helix: `
vec2 map(vec3 p){
  p.xy*=rot(-.38);p.xz*=rot(time*.5+tilt.x);
  float a=p.y*3.3;vec3 q=p;q.xz*=rot(a);
  float d=min(length(q.xz-vec2(.52,0.)),length(q.xz+vec2(.52,0.)))-.105;
  float y=mod(q.y+.12,.24)-.12;
  float id=floor((q.y+.12)/.24);
  float bar=max(length(vec2(y,q.z))-.038,abs(q.x)-.5);
  float cut=abs(p.y)-1.5;
  return add(vec2(max(d*.62,cut),0.),vec2(max(bar*.62,cut),mod(id+20.,5.)<1.?1.:0.));
}`,
};

/** Turns one object into a picture: red channel = light, green = is it there, blue = always red. */
export const sculpt = (map: string) => `
precision highp float;
uniform vec2 res,tilt;uniform float time;
${kit}${map}
vec3 normal(vec3 p){vec2 e=vec2(.004,-.004);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
void main(){
  vec2 u=(gl_FragCoord.xy/res*2.-1.)*1.5;
  vec3 o=vec3(u*.86,4.),d=normalize(vec3(u*.14,-1.0));d=normalize(vec3(u*.035,-1.));
  float t=0.;vec2 h=vec2(1.,0.);bool hit=false;
  for(int i=0;i<72;i++){h=map(o+d*t);if(h.x<.0022){hit=true;break;}t+=h.x*.92;if(t>6.)break;}
  if(!hit){gl_FragColor=vec4(0.,0.,0.,1.);return;}
  vec3 p=o+d*t,n=normal(p),l=normalize(vec3(-.55+tilt.x*.9,.66+tilt.y*.7,.62));
  float ao=0.;for(int i=1;i<4;i++){float e=.07*float(i);ao+=(e-map(p+n*e).x)/exp2(float(i));}
  ao=clamp(1.-2.6*ao,.12,1.);
  float dif=max(dot(n,l),0.),spec=pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.),32.),rim=pow(1.-max(n.z,0.),3.);
  float v=ao*(.07+.80*dif+.45*spec+.26*rim);
  gl_FragColor=vec4(clamp(v,0.,1.),1.,h.y,1.);
}`;
