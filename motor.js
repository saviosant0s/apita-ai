/* Motor de animação: bonecos articulados desenhados em canvas. Usa os dados de lances.js. */
const D2R = Math.PI/180;
const lerp = (a,b,w) => a+(b-a)*w, cl = (v,a=0,b=1) => Math.max(a,Math.min(b,v)), ss = w => (w=cl(w),w*w*(3-2*w));

/* ângulos em graus, a partir da vertical pra baixo; positivo = pra frente.
   h quadril, k joelho, a ombro, e cotovelo (N perto da câmera, F longe) */
const B = {lean:3,rot:0,lift:0,hN:7,kN:8,hF:-7,kF:6,aN:8,eN:18,aF:-8,eF:18,head:0};
const POSE = {
 stand:{}, low:{lean:16,hN:30,kN:42,hF:-14,kF:34,aN:28,eN:30,aF:14,eF:40},
 shield:{lean:14,hN:36,kN:46,hF:-22,kF:26,aN:-24,eN:38,aF:20,eF:35},
 press:{lean:13,hN:24,kN:34,hF:-24,kF:26,aN:52,eN:62,aF:30,eF:60},
 push:{lean:22,hN:34,kN:30,hF:-34,kF:14,aN:88,eN:4,aF:84,eF:4},
 pull:{lean:-10,hN:26,kN:34,hF:-16,kF:22,aN:74,eN:12,aF:30,eF:50},
 pulled:{lean:-20,hN:42,kN:30,hF:-10,kF:26,aN:70,eN:20,aF:60,eF:20},
 elbow:{lean:10,hN:34,kN:44,hF:-24,kF:26,aN:-112,eN:132,aF:30,eF:40},
 backin:{lean:-10,hN:46,kN:44,hF:6,kF:36,aN:-16,eN:30,aF:20,eF:30},
 shoulder:{lean:24,hN:30,kN:30,hF:-34,kF:20,aN:4,eN:70,aF:0,eF:70},
 tilt:{lean:18,hN:36,kN:36,hF:-26,kF:36,aN:24,eN:60,aF:-20,eF:50},
 cross:{lean:0,hN:9,kN:6,hF:-9,kF:4,aN:34,eN:98,aF:30,eF:100},
 closed:{lean:6,hN:12,kN:18,hF:-10,kF:16,aN:12,eN:86,aF:10,eF:80},
 wide:{lean:0,hN:12,kN:10,hF:-12,kF:8,aN:62,eN:14,aF:-58,eF:10},
 complain:{lean:-4,aN:96,eN:44,aF:88,eF:50},
 brake:{lean:-14,hN:34,kN:18,hF:4,kF:30,aN:58,eN:40,aF:46,eF:40},
 back:{lean:10,hN:-34,kN:58,hF:8,kF:14,aN:34,eN:30,aF:-34,eF:20},
 kick:{lean:-8,hN:46,kN:8,hF:-10,kF:12,aN:-32,eN:20,aF:44,eF:26},
 highkick:{lean:-26,hN:104,kN:6,hF:-10,kF:10,aN:-44,eN:20,aF:50,eF:30},
 stumble:{lean:36,hN:34,kN:52,hF:-42,kF:44,aN:88,eN:24,aF:62,eF:26},
 fallF:{rot:80,lean:4,hN:6,kN:30,hF:-6,kF:16,aN:150,eN:22,aF:128,eF:20,head:-24},
 fallB:{rot:-82,lean:0,hN:28,kN:50,hF:8,kF:24,aN:70,eN:100,aF:60,eF:100,head:14},
 hitback:{lean:-24,hN:28,kN:18,hF:-20,kF:30,aN:62,eN:60,aF:44,eF:60,head:-14},
 sit:{lean:-26,hN:80,kN:34,hF:66,kF:62,aN:-46,eN:4,aF:-38,eF:4},
 slide:{lean:-52,hN:84,kN:4,hF:54,kF:104,aN:-52,eN:4,aF:20,eF:30},
 hop:{lean:14,lift:.42,hN:66,kN:78,hF:-18,kF:78,aN:50,eN:40,aF:-44,eF:40},
 dramatic:{lean:-16,lift:.1,hN:-30,kN:66,hF:-20,kF:70,aN:160,eN:10,aF:148,eF:10,head:-12},
 headfwd:{lean:20,lift:.06,hN:14,kN:20,hF:-26,kF:30,aN:-30,eN:50,aF:44,eF:50},
 flinch:{lean:-26,hN:24,kN:26,hF:-12,kF:28,aN:104,eN:70,aF:92,eF:76,head:-20},
 handup:{lean:4,hN:20,kN:26,hF:-18,kF:22,aN:132,eN:14,aF:26,eF:40},
 block:{lean:22,hN:42,kN:44,hF:-34,kF:20,aN:82,eN:8,aF:78,eF:8},
 gkready:{lean:20,hN:32,kN:46,hF:-14,kF:36,aN:44,eN:26,aF:34,eF:30},
 scoop:{lean:62,hN:58,kN:78,hF:-6,kF:62,aN:58,eN:6,aF:52,eF:6},
 hold:{lean:4,hN:9,kN:8,hF:-9,kF:6,aN:22,eN:84,aF:20,eF:84},
 offer:{lean:10,hN:14,kN:14,hF:-14,kF:8,aN:56,eN:22,aF:-20,eF:30},
 dive:{rot:68,lean:8,hN:18,kN:30,hF:-6,kF:14,aN:164,eN:6,aF:150,eF:8,head:-26},
 reach:{lean:-6,lift:.4,hN:16,kN:30,hF:-14,kF:26,aN:170,eN:6,aF:160,eF:8},
 sinDireto:{aN:90,eN:0}, sinIndireto:{aN:178,eN:0}, sinPenalti:{aN:54,eN:0}, sinSegue:{aN:92,eN:6,aF:84,eF:6}, sinInverte:{aN:104,eN:0},
 twofeet:{lean:-46,lift:.3,hN:80,kN:8,hF:74,kF:10,aN:-50,eN:20,aF:40,eF:30},
 hitfly:{lean:40,lift:.12,hN:-40,kN:40,hF:-20,kF:50,aN:100,eN:20,aF:80,eF:20},
 festa:{aN:168,eN:14,aF:60,eF:50,head:-8}, cartao:{aN:176,eN:0,aF:-8,eF:18},
 apito:{aN:62,eN:112,aF:-6,eF:16}
};
const PK = Object.keys(B), full = {}; for (const k in POSE) full[k] = {...B,...POSE[k]};
const L = {th:.43,sh:.44,to:.52,ua:.29,fa:.28,he:.27};

const keyed = (v,t) => { if(!Array.isArray(v)) return v; let r=v[0][1]; for(const [a,b] of v) if(t>=a) r=b; return r; };
function lin(p,t,i){ if(t<=p[0][0]) return p[0][i]; for(let j=1;j<p.length;j++) if(t<=p[j][0]) return lerp(p[j-1][i],p[j][i],(t-p[j-1][0])/(p[j][0]-p[j-1][0]||1)); return p[p.length-1][i]; }
const smooth = (p,t,i) => { let s=0; for(let d=-2;d<=2;d++) s+=lin(p,t+d*.035,i); return s/5; };

function prep(sc){ if(sc.ok) return; sc.ok=1;
 for(const p of sc.pl){ p.s=p.s||[[0,'stand']]; const n=Math.ceil(sc.T*60)+2; p.ds=[0]; let x=smooth(p.p,0,1),z=smooth(p.p,0,2);
  for(let i=1;i<=n;i++){ const X=smooth(p.p,i/60,1),Z=smooth(p.p,i/60,2); p.ds[i]=p.ds[i-1]+Math.hypot(X-x,(Z-z)*.9)*Math.sign(((X-x)*keyed(p.f,i/60))||1); x=X;z=Z; } } }

function ballPos(sc,t){ const b=sc.ball;
 const ev=k=>{ if(typeof k[1]==='string'){ const p=sc.pl[+k[1][1]]; return {x:smooth(p.p,t,1)+keyed(p.f,t)*k[2], z:smooth(p.p,t,2)+.03, y:k[3]??.11, a:1}; } return {x:k[1],z:k[2],y:k[3]??.11}; };
 if(t<=b[0][0]) return ev(b[0]);
 for(let i=1;i<b.length;i++) if(t<=b[i][0]){ const w=(t-b[i-1][0])/(b[i][0]-b[i-1][0]||1),p=ev(b[i-1]),q=ev(b[i]),h=b[i][4]||0; return {x:lerp(p.x,q.x,w),z:lerp(p.z,q.z,w),y:lerp(p.y,q.y,w)+h*4*w*(1-w)}; }
 return ev(b[b.length-1]); }

function pose(p,t){ let r={...(full[p.s[0][1]])};
 for(let i=1;i<p.s.length;i++){ const [a,n,d=.18]=p.s[i]; if(t<a) break; const w=ss((t-a)/d),q=full[n]; for(const k of PK) r[k]=lerp(r[k],q[k],w); }
 return r; }

function two(ax,ay,bx,by,l1,l2,pick){ let dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||.001; const m=l1+l2-.004; if(d>m){ bx=ax+dx/d*m; by=ay+dy/d*m; dx=bx-ax; dy=by-ay; d=m; }
 const c=cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),s=Math.sqrt(1-c*c),ux=dx/d,uy=dy/d;
 const o=[[ax+(ux*c-uy*s)*l1,ay+(uy*c+ux*s)*l1],[ax+(ux*c+uy*s)*l1,ay+(uy*c-ux*s)*l1]]; return {m:o[0][pick==='y'?1:0]*(pick==='y'?-1:pick)>o[1][pick==='y'?1:0]*(pick==='y'?-1:pick)?o[0]:o[1],e:[bx,by]}; }

function skel(sc,i,t,noik){ const p=sc.pl[i],f=keyed(p.f,t),x=smooth(p.p,t,1),z=smooth(p.p,t,2); const q=pose(p,t);
 const n=cl(Math.round(t*60),0,p.ds.length-1),d=p.ds[n],v=Math.abs(p.ds[Math.min(n+3,p.ds.length-1)]-p.ds[Math.max(n-3,0)])*10;
 let run=ss(v/2.4)*(1-cl(Math.abs(q.rot)/30))*(1-cl((Math.abs(q.lean)-26)/14))*(1-cl(q.lift*4));
 const last=[...p.s].reverse().find(k=>t>=k[0])?.[1]; if(['back','kick','highkick','slide','sit','hitback','brake','pulled'].includes(last)) run=0; p.r=p.r||{};
 if(run>0){ const ph=d*4.1,am=cl(v/4.5,.45,1),mv={hN:Math.sin(ph)*42*am+6,kN:12+Math.max(0,Math.cos(ph))*74*am,hF:-Math.sin(ph)*42*am+6,kF:12+Math.max(0,-Math.cos(ph))*74*am};
  for(const k in mv) q[k]=lerp(q[k],mv[k],run); q.lean+=8*run*am; if(q.eN<60&&q.aN<60){ q.aN=lerp(q.aN,-Math.sin(ph)*40*am,run*.8); q.eN=lerp(q.eN,66,run*.8); } if(q.eF<60&&q.aF<60){ q.aF=lerp(q.aF,Math.sin(ph)*40*am,run*.8); q.eF=lerp(q.eF,66,run*.8); } }
 const R=q.rot, dn=(a,l)=>[Math.sin((a-R)*D2R)*l*f,-Math.cos((a-R)*D2R)*l], up=(a,l)=>[Math.sin((a+R)*D2R)*l*f,Math.cos((a+R)*D2R)*l], ad=(a,b)=>[a[0]+b[0],a[1]+b[1]];
 const o={f,z,hip:[0,0]}; o.sh=ad(o.hip,up(q.lean,L.to)); o.head=ad(o.sh,up(q.lean*.55+q.head,L.he));
 for(const s of 'NF'){ o['kn'+s]=ad(o.hip,dn(q['h'+s],L.th)); o['ank'+s]=ad(o['kn'+s],dn(q['h'+s]-q['k'+s],L.sh)); o['e'+s]=ad(o.sh,dn(q['a'+s],L.ua)); o['h'+s]=ad(o['e'+s],dn(q['a'+s]+q['e'+s],L.fa)); }
 const lo=Math.min(o.ankN[1]-.07,o.ankF[1]-.07,o.knN[1]-.07,o.knF[1]-.07,o.hip[1]-.13,o.head[1]-.15,o.sh[1]-.13), gy=-lo+q.lift;
 for(const k in o) if(Array.isArray(o[k])) o[k]=[o[k][0]+x,o[k][1]+gy];
 if(!noik&&p.ik) for(const c of p.ik){ const w=ss((t-c.a+.12)/.12)*(1-ss((t-c.b)/.18)); if(w<=0) continue; let T;
   if(c.to[0]==='ball'){ const b=ballPos(sc,t); T=[b.x-(c.l[0]==='a'?f*.06:f*.1),b.y-(b.z-z)*.5+(c.l==='aF'?-.05:0)]; }
   else { const s=skel(sc,c.to[0],t,1),g=mark(s,c.to[1],p,f); T=[g[0],g[1]-(s.z-z)*.5]; if(c.grab) T[0]-=Math.sign(T[0]-o.sh[0])*c.grab; }
   const S=c.l[1]; if(c.l[0]==='a'){ const h=o['h'+S],r=two(...o.sh,lerp(h[0],T[0],w),lerp(h[1],T[1],w),L.ua,L.fa,'y'); o['e'+S]=r.m; o['h'+S]=r.e; }
   else { const h=o['ank'+S],r=two(...o.hip,lerp(h[0],T[0],w),lerp(h[1],T[1],w),L.th,L.sh,f); o['kn'+S]=r.m; o['ank'+S]=r.e; }
   if(c.grab&&w>.6) o.grab={v:c.to[0],h:o['h'+S]}; }
 for(const s of 'NF'){ const a=o['ank'+s],k=o['kn'+s],dx=(a[0]-k[0])/L.sh,dy=(a[1]-k[1])/L.sh; let tx=-dy*f,ty=dx*f; if(a[1]<.16&&Math.abs(dy)>.45){ty*=.25;} const m=Math.hypot(tx,ty)||1; o['f'+s]=[a[0]+tx/m*.17,Math.max(.045,a[1]+ty/m*.17-.02)]; }
 return o; }

/* pontos do corpo usados como alvo; "back" e "waist" ficam na face virada pra quem encosta */
function mark(s,k,from,ff){ const mid=(a,b,w)=>[lerp(a[0],b[0],w),lerp(a[1],b[1],w)];
 if(k==='back'){ const m=mid(s.hip,s.sh,.72); return [m[0]-s.f*.15,m[1]]; }
 if(k==='chest'){ const m=mid(s.hip,s.sh,.75); return [m[0]+s.f*.13,m[1]]; }
 if(k==='waist'){ const m=mid(s.hip,s.sh,.25); return [m[0]-(ff||1)*.13,m[1]]; }
 if(k==='ankN') return [s.ankN[0]-(ff||1)*.1,s.ankN[1]+.1];
 if(k==='shinN') return [lerp(s.ankN[0],s.knN[0],.55)+.06*s.f,lerp(s.ankN[1],s.knN[1],.55)];
 return s[k]; }

const KIT={A:{s:'#ffd21a',d:'#d99a00',o:'#5b3c00',c:'#16305f',m:'#ffd21a',num:'#16305f'},D:{s:'#ef3340',d:'#b0152a',o:'#4d0612',c:'#ffffff',m:'#ef3340',num:'#fff'},G:{s:'#f5f7fa',d:'#b9c4d6',o:'#27324a',c:'#20283a',m:'#f5f7fa',num:'#20283a',long:1},R:{s:'#20242e',d:'#0f1219',o:'#000',c:'#20242e',m:'#20242e',num:'#fff'}};
const SKIN=['#8d5a3a','#c98f62','#6b4128','#e0ad82','#a86f49'], HAIR=['#1b1210','#2b1a12','#0f0c0b','#3a2415','#1b1210'];

function body(g,P,s,p,S,nu){ const sk=SKIN[p.n%5],K=nu?{...KIT[p.t],s:sk,d:tone(sk,.86),num:'transparent'}:KIT[p.t],hr=HAIR[p.n%5]; g.lineCap='round'; g.lineJoin='round';
 const ln=(a,b,w,c)=>{ g.strokeStyle=c; g.lineWidth=w*S; g.beginPath(); g.moveTo(...P(a)); g.lineTo(...P(b)); g.stroke(); };
 const pl=(pts,w,c)=>{ g.strokeStyle=c; g.lineWidth=w*S; g.beginPath(); pts.forEach((q,i)=>i?g.lineTo(...P(q)):g.moveTo(...P(q))); g.stroke(); };
 const mix=(a,b,w)=>[lerp(a[0],b[0],w),lerp(a[1],b[1],w)], O=.035;
 const arm=(q,far)=>{ const e=s['e'+q],h=s['h'+q]; pl([s.sh,e,h],.1+O*2,K.o); pl([s.sh,e,h],.1,far?shade(sk):sk); if(K.long) pl([s.sh,e,mix(e,h,.72)],.115,far?K.d:K.s); else ln(s.sh,mix(s.sh,e,.72),.135,far?K.d:K.s); const c=P(h); g.fillStyle=K.long?(far?'#e39a1c':'#ffb52e'):(far?shade(sk):sk); g.beginPath(); g.arc(c[0],c[1],(K.long?.085:.066)*S,0,7); g.fill(); };
 const leg=(q,far)=>{ const k=s['kn'+q],a=s['ank'+q],t=s['f'+q]; pl([s.hip,k,a],.145+O*2,K.o); ln(a,t,.12+O*2,K.o); pl([s.hip,k,a],.145,far?shade(sk):sk); ln(mix(k,a,.34),a,.14,far?K.d:K.m); ln(s.hip,mix(s.hip,k,.7),.215,far?dark(K.c):K.c); ln(a,t,.115,far?'#c9ccd4':'#fff'); ln([a[0],a[1]-.045],[t[0],t[1]-.03],.04,'#ff6a3d'); };
 arm('F',1); leg('F',1);
 ln(s.hip,s.sh,.3+O*2,K.o); leg('N',0);
 ln(mix(s.hip,s.sh,.04),s.sh,.3,K.s); const off=-s.f*.085; g.globalAlpha=.8; ln([s.hip[0]+off,s.hip[1]+.03],[s.sh[0]+off,s.sh[1]],.1,K.d); g.globalAlpha=1;
 const m=P(mix(s.hip,s.sh,.62)); g.save(); g.translate(m[0],m[1]); g.rotate(Math.atan2(s.sh[0]-s.hip[0],s.sh[1]-s.hip[1])); g.fillStyle=K.num; g.font='800 '+.25*S+'px "Saira Condensed",Impact,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; if(p.t!=='R') g.fillText(p.n,s.f*.02*S,0); g.restore();
 ln(s.sh,mix(s.sh,s.head,.6),.12,shade(sk));
 const h=P(s.head),r=.165*S,a=Math.atan2(s.head[0]-s.sh[0],s.head[1]-s.sh[1]); g.save(); g.translate(h[0],h[1]); g.rotate(a); g.scale(s.f,1);
 g.fillStyle=K.o; g.beginPath(); g.arc(0,0,r+O*S*.9,0,7); g.fill(); g.fillStyle=sk; g.beginPath(); g.arc(0,0,r,0,7); g.fill();
 g.fillStyle=hr; g.beginPath(); g.arc(-r*.06,-r*.08,r*1.03,Math.PI*.78,Math.PI*1.86); g.quadraticCurveTo(r*.2,-r*.35,-r*.25,-r*.1); g.closePath(); g.fill();
 g.fillStyle='#17110e'; g.beginPath(); g.ellipse(r*.52,r*.02,r*.1,r*.17,0,0,7); g.fill(); g.fillStyle=sk; g.beginPath(); g.arc(r*1.0,r*.2,r*.14,0,7); g.fill(); g.strokeStyle='#5a2c1c'; g.lineWidth=r*.1; g.beginPath(); g.moveTo(r*.5,r*.52); g.lineTo(r*.8,r*.48); g.stroke(); g.restore();
 arm('N',0);
 if(nu){ const h=P(s.hN),c=KIT[p.t]; g.save(); g.translate(h[0],h[1]); g.rotate(Math.sin(nu*9)*.5); g.fillStyle=c.s; g.strokeStyle=c.o; g.lineWidth=.03*S; g.beginPath(); for(const [x,y] of [[-.06,0],[.1,-.05],[.42,-.16],[.58,-.02],[.5,.1],[.62,.2],[.4,.24],[.1,.1]]) g.lineTo(x*S,y*S); g.closePath(); g.fill(); g.stroke(); g.restore(); }
 if(p.cor){ const h=P(s.hN); g.fillStyle=p.cor; g.strokeStyle='#1a1205'; g.lineWidth=.025*S; g.beginPath(); g.roundRect(h[0]-.13*S,h[1]-.38*S,.26*S,.37*S,.03*S); g.fill(); g.stroke(); } }
const memo={}; const tone=(c,k)=>memo[c+k]||(memo[c+k]='#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('')); const shade=c=>tone(c,.76), dark=c=>tone(c,.74);

function court(g,W,H,q,C){ const {S,cx,cz,gy}=C,X=x=>W/2+(x-cx)*S,Y=z=>gy+(z-cz)*S*.5;
 const l=g.createLinearGradient(0,0,0,H); l.addColorStop(0,'#1a4fb4'); l.addColorStop(1,'#2a6fe0'); g.fillStyle=l; g.fillRect(0,0,W,H);
 const top=Y(-10);
 g.fillStyle='#1c60d2'; g.globalAlpha=.35; for(let i=Math.floor(cx)-9;i<cx+9;i+=2) g.fillRect(X(i),Math.max(0,top),S,H); g.globalAlpha=1;
 const area=(gx,d)=>{ g.beginPath(); g.moveTo(X(gx),Y(-7.5)); for(let a=0;a<=90;a+=6) g.lineTo(X(gx+d*6*Math.sin(a*D2R)),Y(-1.5-6*Math.cos(a*D2R))); for(let a=90;a>=0;a-=6) g.lineTo(X(gx+d*6*Math.sin(a*D2R)),Y(1.5+6*Math.cos(a*D2R))); };
 if(X(-6)<W+60){ area(0,-1); g.closePath(); g.fillStyle='#0f3a94'; g.fill(); }
 if(X(0)<W){ g.fillStyle='#0b2c6e'; g.fillRect(X(0),0,W-X(0)+2,H); }
 if(top>0){ g.fillStyle='#0b2c6e'; g.fillRect(0,0,W,top); const by=Y(-12.2); if(by>0){ g.fillStyle='#081f50'; g.fillRect(0,0,W,by); const bh=.8*S; for(let i=Math.floor(cx/3)*3-9;i<cx+12;i+=3){ g.fillStyle=(((i/3)%3)+3)%3===0?'#ffd21a':(((i/3)%3)+3)%3===1?'#f5f7fa':'#ff6a3d'; g.fillRect(X(i)+2,by-bh,3*S-4,bh); }
   for(let r=0;r<7;r++) for(let i=-1;i<W/(S*.42)+1;i++){ const u=Math.sin(i*12.9+r*78.2)*43758.5,v=u-Math.floor(u); g.fillStyle=['#2f5fc4','#214a9f','#3a6ed6','#1b3f8c'][Math.floor(v*4)]; g.beginPath(); g.arc(i*S*.42+(r%2)*S*.2,by-bh-S*.22-r*S*.34,S*.14,0,7); g.fill(); } } }
 g.strokeStyle='#fff'; g.lineWidth=Math.max(2,.08*S); g.lineJoin='round';
 if(X(-6)<W+60){ area(0,-1); g.stroke(); g.fillStyle='#fff'; for(const m of [-6,-10]){ g.beginPath(); g.ellipse(X(m),Y(0),.1*S,.055*S,0,0,7); g.fill(); } }
 const seg=(a,b,c,d)=>{ g.beginPath(); g.moveTo(X(a),Y(b)); g.lineTo(X(c),Y(d)); g.stroke(); };
 seg(-40,-10,0,-10); seg(-40,10,0,10); seg(0,-10,0,10); seg(-20,-10,-20,10);
 g.beginPath(); g.ellipse(X(-20),Y(0),3*S,1.5*S,0,0,7); g.stroke();
 g.beginPath(); g.ellipse(X(0),Y(-10),.5*S,.25*S,0,Math.PI/2,Math.PI); g.stroke();
 const lab=(s,x,z)=>{ g.save(); g.translate(X(x),Y(z)); g.scale(1,.55); g.fillStyle='rgba(255,255,255,.5)'; g.font='700 '+.5*S+'px "Saira Condensed",sans-serif'; g.textAlign='left'; g.fillText(s,0,0); g.restore(); };
 lab('ÁREA',-5.6,1.75); lab('MEIO DA QUADRA',-19.8,1.9); }

function goal(g,W,C,front){ const {S,cx,cz,gy}=C,X=x=>W/2+(x-cx)*S,Y=(y,z)=>gy+(z-cz)*S*.5-y*S; if(X(0)>W+40) return;
 const post=(a,b)=>{ g.lineCap='butt'; g.strokeStyle='#fff'; g.lineWidth=.1*S; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.setLineDash([.22*S,.22*S]); g.strokeStyle='#ef3340'; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.setLineDash([]); };
 if(!front){ g.strokeStyle='rgba(255,255,255,.4)'; g.lineWidth=1; g.beginPath(); for(let i=0;i<=8;i++){ const z=-1.5+3*i/8; g.moveTo(X(.9),Y(0,z)); g.lineTo(X(.35),Y(2,z)); g.lineTo(X(0),Y(2,z)); const y=2*i/8; g.moveTo(X(.9-.55*i/8),Y(y,-1.5)); g.lineTo(X(.9-.55*i/8),Y(y,1.5)); g.moveTo(X(0),Y(y,-1.5)); g.lineTo(X(.9-.55*i/8),Y(y,-1.5)); } g.stroke(); post([X(0),Y(0,-1.5)],[X(0),Y(2,-1.5)]); post([X(0),Y(2,-1.5)],[X(0),Y(2,1.5)]); }
 else { g.strokeStyle='rgba(255,255,255,.35)'; g.lineWidth=1; g.beginPath(); for(let i=0;i<=8;i++){ const y=2*i/8; g.moveTo(X(0),Y(y,1.5)); g.lineTo(X(.9-.55*i/8),Y(y,1.5)); } g.stroke(); post([X(0),Y(0,1.5)],[X(0),Y(2,1.5)]); } }

function drawBall(g,x,y,r,a){ g.save(); g.translate(x,y); g.fillStyle='#1a1205'; g.beginPath(); g.arc(0,0,r*1.16,0,7); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(0,0,r,0,7); g.fill(); g.clip(); g.rotate(a); g.fillStyle='#ff6a3d'; for(let i=0;i<3;i++){ g.rotate(2.094); g.beginPath(); g.ellipse(r*.75,0,r*.34,r*.5,0,0,7); g.fill(); } g.restore(); }

/* desenha um instante; opt.ring 0-1 mostra o círculo no lance decisivo */
function frame(g,W,H,sc,t,opt={}){ prep(sc); const c=Array.isArray(sc.cam[0])?[0,1,2,3].slice(1).map(i=>smooth(sc.cam,t,i)):sc.cam; const low=(Array.isArray(sc.cam[0])?0:sc.cam[3])||.74;
 let S=Math.min(W/c[1],H/(sc.ceil?5.2:c[2]<-6?4.1:3.5)); S=Math.min(S,150); const C={S,cx:c[0],cz:c[2]||0,gy:H*low};
 if(opt.zoom&&sc.hit){ const h=hitPt(sc,sc.tk),k=1+.28*opt.zoom; C.cx=lerp(C.cx,h[0],.6*opt.zoom); C.S=S=S*k; C.gy=lerp(C.gy,H*.5+h[1]*S-(h[2]-C.cz)*S*.5,.55*opt.zoom); }
 const X=x=>W/2+(x-C.cx)*S,Y=(y,z)=>C.gy+(z-C.cz)*S*.5-y*S;
 court(g,W,H,0,C); if(sc.ceil){ const y=Y(sc.ceil,0); g.fillStyle='#0a2355'; g.fillRect(0,0,W,y); g.fillStyle='#ff6a3d'; g.fillRect(0,y-.16*S,W,.16*S); g.fillStyle='#fff'; g.font='700 14px "Saira Condensed",sans-serif'; g.textAlign='left'; g.fillText('Teto da quadra',12,Math.max(16,y-.16*S-8)); }
 goal(g,W,C,0);
 const b=ballPos(sc,t), sk=sc.pl.map((p,i)=>skel(sc,i,t));
 const sh=(x,z,rx,a)=>{ g.fillStyle='rgba(4,16,48,'+a+')'; g.beginPath(); g.ellipse(X(x)+.05*S,Y(0,z)+.01*S,rx*S,rx*.4*S,0,0,7); g.fill(); };
 sk.forEach(s=>{ const xs=[s.ankN[0],s.ankF[0],s.hip[0],s.head[0]],lo=Math.min(...xs),hi=Math.max(...xs); sh((lo+hi)/2,s.z,Math.max(.3,(hi-lo)/2+.14),.34); }); sh(b.x,b.z,.13/(1+b.y*.25),.4);
 const it=sk.map((s,i)=>({z:s.z,d(){ body(g,q=>[X(q[0]),Y(q[1],s.z)],s,sc.pl[i],S,sc.pl[i].tira&&t>sc.pl[i].tira?t:0); }})); it.push({z:b.z+.001,d(){ drawBall(g,X(b.x),Y(b.y,b.z),.115*S,(b.x*7)%6.28); }}); it.push({z:1.5,d(){ goal(g,W,C,1); }});
 it.sort((a,b)=>a.z-b.z).forEach(o=>o.d());
 sk.forEach((s,i)=>{ if(!s.grab) return; const v=sk[s.grab.v],K=KIT[sc.pl[s.grab.v].t],w=mark(v,'waist',0,s.f),h=[X(s.grab.h[0]),Y(s.grab.h[1],s.z)],a=[X(w[0]+s.f*.08),Y(w[1]+.13,v.z)],e=[X(w[0]+s.f*.08),Y(w[1]-.1,v.z)]; g.fillStyle=K.s; g.strokeStyle=K.o; g.lineWidth=.03*S; g.lineJoin='round'; g.beginPath(); g.moveTo(...a); g.lineTo(...h); g.lineTo(...e); g.closePath(); g.fill(); g.stroke(); g.fillStyle=SKIN[sc.pl[i].n%5]; g.beginPath(); g.arc(h[0],h[1],.075*S,0,7); g.fill(); g.stroke(); });
 if(sc.fala&&t>=sc.fala[1]){ const s=sk[sc.fala[0]],x=X(s.head[0]),y=Y(s.head[1],s.z)-.3*S; g.font='700 19px "Saira Condensed",sans-serif'; const w=g.measureText(sc.fala[2]).width+22,bx=cl(x-w*.4,Math.min(84,W-w-8),W-w-8),by=Math.max(8,y-44); g.fillStyle='#fff'; g.beginPath(); g.roundRect(bx,by,w,34,9); g.fill(); g.beginPath(); g.moveTo(x-7,by+32); g.lineTo(x+9,by+32); g.lineTo(x+3,by+44); g.fill(); g.fillStyle='#0b2250'; g.textAlign='left'; g.textBaseline='middle'; g.fillText(sc.fala[2],bx+11,by+18); g.textBaseline='alphabetic'; }
 if(sc.clk!=null){ const n=Math.floor(t-sc.clk+.001); if(n>=0){ const r=26,x=W-r-14,y=r+14; g.fillStyle=n>4?'#ef3340':'#fff'; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); g.fillStyle=n>4?'#fff':'#0b2c6e'; g.textAlign='center'; g.textBaseline='middle'; g.font='800 32px "Saira Condensed",sans-serif'; g.fillText(n,x,y+2); g.font='600 13px "Saira Condensed",sans-serif'; g.fillStyle='#fff'; g.fillText('segundos',x,y+r+11); g.textBaseline='alphabetic'; } }
 if(opt.ring&&sc.hit){ const h=hitPt(sc,t),x=X(h[0]),y=Y(h[1],h[2]),r=(.3+.5*(1-ss(opt.ring)))*S; g.strokeStyle='#081f50'; g.lineWidth=8; g.beginPath(); g.arc(x,y,r,0,7); g.stroke(); g.strokeStyle='#fff'; g.lineWidth=4; g.stroke(); const s=sc.hit[sc.hit.length-1]; g.font='700 17px "Saira Condensed",sans-serif'; const w=g.measureText(s).width+18; let bx=cl(x-w/2,8,W-w-8),by=y>H*.58?y+r+12:y-r-40-S*.3; if(by<8) by=y+r+12; if(by>H-34) by=y-r-38; if(sc.fala) by=Math.min(H-34,y+r+12); g.fillStyle='#fff'; g.beginPath(); g.roundRect(bx,by,w,27,5); g.fill(); g.fillStyle='#0b2c6e'; g.textAlign='left'; g.textBaseline='middle'; g.fillText(s,bx+9,by+14.5); g.textBaseline='alphabetic'; } }
function hitPt(sc,t){ if(sc.hit[0]==='xyz') return sc.hit.slice(1,4); if(sc.hit[0]==='ball'){ const b=ballPos(sc,t); return [b.x,b.y,b.z]; } const s=skel(sc,sc.hit[0],t),m=mark(s,sc.hit[1],0,sc.hit[1]==='waist'?s.f:0); return [m[0],m[1],s.z]; }
