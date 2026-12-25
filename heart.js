'use strict';
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
const music=document.querySelector('audio'), button=document.querySelector('button');

const tau=2*Math.PI;
let seed=5419;
function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function smooth(a,b,x){
 const v=Math.min(1,Math.max(0,(x-a)/(b-a)));
 return v*v*(3-2*v);
}
function curve(nodes,t){
 const n=nodes.length-1, u=Math.min(t*n,n-.00001);
 const i=Math.floor(u), f=u-i;
 return nodes[i].map((b,j)=>{
  const a=nodes[Math.max(0,i-1)][j];
  const c=nodes[i+1][j],d=nodes[Math.min(n,i+2)][j];
  return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)));
 });
}
// Each transverse section stores height, lateral offset, depth and two radii.
function anatomy(){
 // Ventricular mass converging towards the left ventricular apex.
 chamber([[-.58,-.08,0,.05,.05],[-.43,-.06,0,.63,.47],
 [-.16,-.04,0,.91,.68],[.19,.01,0,1,.75],
 [.55,.12,.01,.91,.66],[.9,.29,.05,.71,.51],
 [1.18,.47,.09,.45,.34],[1.37,.62,.1,.22,.19],
 [1.43,.68,.1,.01,.01]],.86,0);
 // Right atrium and left atrial appendage.
 chamber([[-.88,-.58,0,.03,.03],[-.74,-.64,.02,.3,.25],
 [-.43,-.73,.02,.37,.43],[-.1,-.74,.02,.34,.34],
 [.16,-.7,0,.22,.19],[.25,-.65,0,.01,.01]],.68,1);
 chamber([[-.83,.47,-.17,.05,.05],[-.64,.53,-.16,.4,.43],
 [-.4,.59,-.04,.42,.48],[-.18,.6,-.12,.27,.24],
 [-.08,.51,-.1,.02,.02]],.78,1);
 // Superior vena cava, ascending aorta and arch.
 tube([[-.7,-.47,-.08,.21],[-.76,-.94,-.09,.17],[-.8,-1.28,-.1,.16]],.71);
 tube([[-.28,-.26,.03,.25],[-.31,-.91,.01,.23],
 [-.19,-1.23,-.04,.23],[.13,-1.32,-.11,.22],
 [.45,-1.15,-.32,.2],[.51,-.43,-.51,.17]],.97);
 for(const x of [-.19,.055,.29])
  tube([[x,-1.29,-.08,.105],[x*1.18,-1.51,-.08,.088],
  [x*1.55,-1.76+Math.abs(x)*.45,-.04,.081]],1.18);
 // Pulmonary trunk crosses in front of the ascending aorta.
 tube([[-.19,-.12,.42,.26],[.04,-.54,.39,.22],
 [.27,-.84,.24,.19],[.6,-.98,.09,.16],[.96,-1.04,.06,.14]],1.08);
 tube([[.29,-.8,.08,.15],[-.14,-.88,-.36,.15],[-.97,-.87,-.29,.12]],.67);
 for(const side of [-1,1])for(const y of [-.65,-.4])
  tube([[side*.45,y,-.36,.12],[side*1.14,y-.12,-.48,.096]],.66);
}
const coronary=[
 [[.33,-.46,.58],[.22,-.12,.72],[.28,.25,.77],[.31,.56,.69],[.52,.96,.56],[.61,1.27,.35]],
 [[.23,-.1,.72],[.48,.08,.69],[.71,.39,.56],[.76,.68,.44]],
 [[.3,.35,.74],[.48,.47,.66],[.68,.78,.49]],
 [[.26,.16,.75],[.01,.32,.77],[-.26,.69,.56]],
 [[-.34,-.38,.52],[-.59,-.25,.53],[-.79,.03,.46],[-.76,.35,.38],[-.48,.72,.37]],
 [[-.6,-.24,.53],[-.52,.04,.65],[-.51,.32,.62]],
 [[.28,-.36,.54],[.52,-.28,.5],[.87,-.09,.39]],
 [[-.64,-.28,-.54],[-.18,-.22,-.67],[.19,-.13,-.69],[.75,-.11,-.48]],
 [[-.08,-.19,-.69],[.06,.14,-.76],[.24,.61,-.63],[.48,1.14,-.32]]
];
const T=THREE, scene=new T.Scene(), camera=new T.PerspectiveCamera(32,9/16,.05,40);
const gl=new T.WebGLRenderer({alpha:true,antialias:true});
gl.setSize(1080,1920);
const root=new T.Group();scene.add(root);
const atlas=document.createElement('canvas');atlas.width=atlas.height=2048;
const ink=atlas.getContext('2d');
ink.font='500 34px Arial';ink.fillStyle='white';
let wi=1;
for(let i=0;i<48;i++){
 let x=0;
 while(x<2048){
  const word=words[(wi++*37)%words.length];
  ink.fillText(word,x,34+i*42);
  x+=ink.measureText(word).width+14;
 }
}
const tex=new T.CanvasTexture(atlas);tex.flipY=false;tex.wrapS=tex.wrapT=T.RepeatWrapping;
tex.anisotropy=Math.min(8,gl.capabilities.getMaxAnisotropy());
const uniforms={atlas:{value:tex},beat:{value:0},time:{value:0},bass:{value:0}};
const vertexShader=`
uniform float beat;
varying vec2 coord;
varying vec3 N;
varying vec3 pos;
void main(){
 coord=uv;pos=position;
 vec3 p=position;
 float squeeze=beat*smoothstep(-.45,.9,-p.y);
 p.x-=squeeze*.092*(p.x-.13);
 p.z*=1.-.095*squeeze;
 p.y+=squeeze*.067;
 N=normalMatrix*normal;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const fragmentShader=`
uniform sampler2D atlas;
uniform float light,time,bass,artery;
varying vec3 N,pos;
varying vec2 coord;
void main(){
 vec3 n=normalize(N);
 float depth=abs(n.z);
 float glow=.5+.5*dot(n,normalize(vec3(-.6,.8,.35)));
 float rim=pow(1.-depth,3.);
 float text=texture2D(atlas,coord).a;
 float wave=pow(max(0.,cos(8.*pos.y+time*6.)),12.);
 vec3 base=vec3(.095,.005,.03)*(.35+glow)+vec3(.27,.045,.11)*rim;
 vec3 pink=mix(vec3(.94,.31,.51),vec3(1.,.83,.92),glow);
 vec3 col=base+pink*text*light*(.65+.55*depth+.32*wave+.18*bass);
 if(artery>.5){
  float shine=pow(max(0.,cos(6.283*(coord.y-time*1.16))),12.);
  col=vec3(.51,.06,.13)+vec3(.43,.23,.27)*depth+vec3(.75,.7,.6)*shine;
 }

 gl_FragColor=vec4(col,1.);
}`;
const targets=[];
function surface(steps,segments,fn,width,height,light,artery=false){
 const positions=[],uv=[],faces=[],offset=random();
 for(let i=0;i<=steps;i++)for(let j=0;j<=segments;j++){
  const u=i/steps,v=j/segments;
  const [x,y,z]=fn(u,tau*v);
  positions.push(x,-y,z);
  if(!artery&&random()<.04)targets.push([x,y,z]);
  uv.push((width<.8?1-v:v)*width+offset,artery?u:(width<.8?-u:u)*height+offset);
  const a=i*(segments+1)+j;
  if(i&&j)faces.push(a-segments-2,a-segments-1,a,a-segments-2,a,a-1);
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geometry.setIndex(faces); geometry.computeVertexNormals();
 const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexShader,fragmentShader,
  uniforms:{...uniforms,light:{value:light},artery:{value:artery?1:0}}});
 root.add(new T.Mesh(geometry,mat));
}
function chamber(rows,light,tag){
 surface(70,100,(u,a)=>{
  const [y,x,z,w,h]=curve(rows,u);
  const px=x-w*Math.cos(a);
  let pz=z+h*Math.sin(a);
  if(tag===0&&pz>0)pz-=.085*Math.exp(-160*(px-.24-.22*y)**2);
  return [px,y,pz];
 },tag===0?1.94:.82,tag===0?.74:.39,light*1.32);
}
function tube(path,light,artery=false){
 const length=path.slice(1).reduce((s,p,i)=>s+Math.hypot(...p.slice(0,3).map((v,j)=>v-path[i][j])),0);
 const vec=t=>new T.Vector3(...curve(path,t));
 let side=new T.Vector3(1,0,0);
 surface(56,artery?9:38,(u,a)=>{
  const p=curve(path,u);
  const tangent=vec(Math.min(1,u+.001)).sub(vec(Math.max(0,u-.001))).normalize();
  if(Math.abs(side.dot(tangent))>.999)side.set(0,1,0);
  side.addScaledVector(tangent,-tangent.dot(side)).normalize();
  const normal=new T.Vector3().crossVectors(tangent,side);
  return vec(u).addScaledVector(side,p[3]*Math.cos(a)).addScaledVector(normal,p[3]*Math.sin(a)).toArray();
 },2.3*path[0][3],length*.36,light,artery);
}
anatomy();
// Locate the Turkish line on the ventricular surface, in the same atlas as every phrase.
const ray=new T.Raycaster(new T.Vector3(-.13,-.215,3),new T.Vector3(0,0,-1));
const hit=ray.intersectObject(root.children[0])[0];
const tx=(hit.uv.x%1)*2048,ty=(hit.uv.y%1)*2048;
const row=Math.round((ty-22)/42);
const tr=words.find(w=>w.toLowerCase()==='seni seviyorum')||'Seni seviyorum';
const left=tx-ink.measureText(tr).width/2;
ink.clearRect(0,row*42-1,2048,44);
ink.fillText(tr,left,34+row*42);
let start=left-14,stop=2*tx-left+14;
for(let i=0;i<30;i++){
 const a=words[(i*17+5)%words.length],b=words[(i*29+3)%words.length];
 start-=ink.measureText(a).width;ink.fillText(a,start,34+row*42);start-=14;
 ink.fillText(b,stop,34+row*42);stop+=ink.measureText(b).width+14;
}
tex.needsUpdate=true;
coronary.forEach((line,i)=>tube(line.map(([x,y,z],j)=>[x,y,z,(i===0?.021:.012)*(1-.72*j/line.length)]),1,true));
const W=1080,H=1920;
const sky=Array.from({length:280},()=>[random()*W,random()*H,random(),random()]);

// EKRCTL LABS · Bir kalp, 115 dil.
function revolution(time){
 const u=Math.max(0,Math.min(1,(time-2.8)/12.6));
 const ramp=.13;
 const travel=u<ramp?u*u/(2*ramp):
   u>1-ramp?1-ramp-(1-u)**2/(2*ramp):u-ramp/2;
 return tau*travel/(1-ramp);
}
// Her satırda biraz daha sen.
function heartBeat(t,bass){
 const phase=t*64/60%1;
 const systole=Math.exp(-((phase-.22)**2)/.012);
 const echo=Math.exp(-((phase-.44)**2)/.006);
 return Math.min(1.12,.64*systole+.22*echo+.43*bass);
}
const source=[curve,chamber,tube,anatomy,revolution,heartBeat,render]
 .map(f=>f.toString()).join('\n\n').split('\n');
const notes=['İyi ki varsın.','Bir kalp, 115 dil.','Seninle güzel.',
 'Her satırda biraz daha sen.','İyi ki yollarımız kesişti.'];
const lines=source.flatMap((line,i)=>i%9===0?
 ['// @ekrctl · '+notes[(i/9)%notes.length],line]:[line]);
function credits(t){
 ctx.save();
 ctx.globalAlpha=1;
 ctx.fillStyle='#050506';ctx.fillRect(0,1170,W,750);
 ctx.textAlign='left';ctx.font='bold 26px Consolas,monospace';
 ctx.fillStyle='#e8e6ec';ctx.fillText('EKRCTL LABS',52,1219);
 ctx.fillStyle='#111014';ctx.fillRect(0,1247,W,2);
 ctx.beginPath();ctx.rect(0,1260,W,660);ctx.clip();
 ctx.font='20px Consolas,monospace';
 for(let i=0;i<78;i++){
  const y=1276+(i-42)*28+35*t;
  if(y<1258||y>1945)continue;
  const line=lines[i];
  ctx.globalAlpha=.92*smooth(1259,1290,y);
  ctx.fillStyle='#696774';ctx.textAlign='right';
  ctx.fillText(String(i+1).padStart(3,'0'),83,y);
  ctx.textAlign='left';
  let x=124;
  const tokens=line.match(/\/\/.*|'[^']*'|[A-Za-z_]+|[0-9.]+|./g)||[];
  for(const word of tokens){
   ctx.fillStyle=word.startsWith('//')?'#eba4c4':word.startsWith("'")?'#d6bf92':
    /^(function|const|let|return|if|for|new|of|else)$/.test(word)?'#fa799f':
    /^(smooth|curve|tube|chamber|anatomy|surface|Math|T|render)$/.test(word)?'#8ac9ec':
    /^\d/.test(word)?'#c8a6e9':'#c3c1c9';
   ctx.fillText(word,x,y);x+=ctx.measureText(word).width;
  }
 }
 ctx.restore();
}
const quote=['115 dilde söyleyebilirim.','Ama kalbim yalnızca','senin adını biliyor.'];
const mask=document.createElement('canvas');mask.width=W;mask.height=H;
const pen=mask.getContext('2d');
function writeQuote(c){
 c.textAlign='center';c.fillStyle='#ffe5e7';
 quote.forEach((s,i)=>{
  c.font=i===2?'italic 83px Georgia':'66px Georgia';
  c.fillText(s,501,471+i*109,835);
 });
}
writeQuote(pen);
const pixels=pen.getImageData(0,0,W,H).data;
const dots=[];
for(let y=355;y<775;y+=4)for(let x=40;x<980;x+=4)
 if(pixels[4*(y*W+x)+3]>100)dots.push([x,y,random(),random(),targets[Math.floor(random()*targets.length)]]);
const mix=(a,b,t)=>a+(b-a)*t;
function label(text,y,size,opacity){
 ctx.globalAlpha=opacity;ctx.textAlign='center';ctx.fillStyle='#ffe2e5';
 ctx.font=size+'px Arial';ctx.fillText(text,505,y);
}
function render(t){
 if(t>22.9)resetView();
 const band=i=>bands[i][Math.min(bands[i].length-1,Math.floor(t*60))]||0;
 const bass=band(0),high=band(1);
 const beat=heartBeat(t,bass);
 const enter=smooth(.7,3.26,t),end=smooth(23.1,25.32,t);
 ctx.globalAlpha=1;ctx.fillStyle='#030104';ctx.fillRect(0,0,W,H);
 const glow=ctx.createRadialGradient(510,573,0,510,573,795);
 glow.addColorStop(0,'rgba(118,10,40,'+(.26+.14*beat)+')');glow.addColorStop(1,'transparent');
 ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
 for(const [x,y,a,b] of sky){
  const k=Math.max(0,Math.sin(a*6+t*(.65+b*1.3)))**12;
  const r=1+b*2+high*2,py=(y+H-t*b*14)%H;
  ctx.globalAlpha=(.14+a*.45+k*.34)*(1-.75*end);
  ctx.fillStyle='#ffb4ca';ctx.fillRect(x,py,r,r);
  if(k>.15&&a>.3){
   ctx.translate(x,py);ctx.scale(k*1.45,k*1.45);ctx.shadowColor="#ffb4ce";ctx.shadowBlur=10;
   ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(2,-2);ctx.lineTo(13,0);ctx.lineTo(2,2);ctx.lineTo(0,16);ctx.lineTo(-2,2);ctx.lineTo(-13,0);ctx.lineTo(-2,-2);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.resetTransform();
  }
 }
 if(t<3.3){
  ctx.font='29px Arial';ctx.textAlign='center';
  for(let i=0;i<100;i++){
   const [x,y,a,b]=sky[i];
   const life=smooth(0,.84,t+.28)*(1-smooth(1.08,2.8+a*.42,t));
   const f=smooth(.3+a,3.16,t);
   ctx.globalAlpha=life*(.18+.73*b);
   ctx.fillStyle='#ffc4dc';
   ctx.fillText(words[(i*29)%words.length],mix(x,510+210*Math.cos(i),f),mix(y*.59,572+260*Math.sin(i*4),f));
  }
 }
 const macro=smooth(14.8,18.25,t)*(1-smooth(20.78,23.32,t));
 const spin=revolution(t);

 root.rotation.y=spin;
 root.rotation.x=.11*Math.sin(spin);
 uniforms.beat.value=beat*(1-.7*macro);uniforms.time.value=t;uniforms.bass.value=bass;
 const distance=11.14-7.83*macro+.044*beat;
 camera.position.set(.09-.194*macro,.14-.35*macro,distance);

 camera.zoom=zoom;
 camera.setViewOffset(W,H,panX,panY+380,W,H);
 camera.updateMatrixWorld();
 // Project a handful of light points from the actual moving surface.
 function dust(front){
  if(t<2||t>16.6)return;
  const strength=smooth(2,3.72,t)*(1-smooth(14.9,16.6,t));
  const v=new T.Vector3();
  root.updateMatrixWorld();
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  for(let i=0;i<180;i++){
   const [x,y,z]=targets[(i*67)%targets.length];
   const age=(i*.618+t*.165)%1;
   v.set(x,-y,z).applyMatrix4(root.matrixWorld);
   const radius=.045+.43*age**2;
   v.x+=Math.sin(t*.61+i*15)*radius;
   v.y+=age*age*.72;
   v.z+=radius*Math.cos(i+t*.7);
   if((v.z>.38)!==front)continue;
   v.project(camera);
   const a=Math.sin(age*Math.PI)*strength;
   const px=(1+v.x)*540,py=(1-v.y)*960;
   ctx.globalAlpha=a*(.37+high*.53);
   ctx.fillStyle='#ffbad9';
   const r=1.2+2.1*beat;
   ctx.beginPath();ctx.arc(px,py,r,0,tau);ctx.fill();
   if(i%9===0){
    const k=r*(2+beat*3);
    ctx.fillRect(px-k,py-.7,k*2,1.4);
    ctx.fillRect(px-.7,py-k,1.4,k*2);
   }
  }
  ctx.restore();
 }
 dust(false);
 if(enter>0&&end<1){
  gl.render(scene,camera);
  ctx.globalAlpha=enter*(1-end);
  ctx.drawImage(gl.domElement,0,0);
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.filter='blur(11px)';
  ctx.globalAlpha=.3*enter*(1-end);ctx.drawImage(gl.domElement,0,0);ctx.restore();
 }
 dust(true);
 if((t>.45&&t<3.56)||(t>23.02&&t<26.7)){
  const final=t>22;
  for(let i=0;i<dots.length;i++){
   const [x,y,a,b,p]=dots[i],q=final?smooth(23.04+a*.81,25.18+b*.83,t):smooth(.48+a*.81,2.65+b*.68,t);
   const scale=3350/(11.14-p[2]);
   const hx=540+(p[0]-.09)*scale,hy=580+(p[1]+.14)*scale;
   const arc=Math.sin(q*Math.PI);
   ctx.globalAlpha=final?(1-smooth(25.27,26.63,t))*(.85*q+arc*.4):arc*.85;
   ctx.fillStyle=i%3?'#ffa2be':'#fff2f2';
   const X=(final?mix(hx,x,q):mix(a*910+70,hx,q))+arc*195*Math.cos(b*17);
   const Y=(final?mix(hy,y,q):mix(1000+b*750-t*34,hy,q))+arc*165*Math.sin(a*17);
   if(i%22===0&&arc>.2){ctx.font='19px Consolas';ctx.fillText(final?words[i%words.length]:['return','love','{ }','const'][i%4],X,Y)}
   else ctx.fillRect(X,Y,3,3);
  }
 }
 if(t>=25){ctx.globalAlpha=smooth(25,25.95,t)*(1-smooth(27.22,27.88,t));writeQuote(ctx)}
 credits(t);
 if(t>27){
  ctx.save();
  ctx.globalAlpha=smooth(27,27.9,t);
  ctx.fillStyle='#040205';ctx.fillRect(0,0,W,H);
  ctx.globalAlpha=smooth(27.56,28.17,t);
  ctx.translate(W/2,H/2);
  ctx.strokeStyle='#ffaccb';ctx.fillStyle='#ffaccb';ctx.lineWidth=7;
  ctx.beginPath();ctx.roundRect(-45,-183,90,90,26);ctx.stroke();
  ctx.beginPath();ctx.arc(0,-138,21,0,tau);ctx.stroke();
  ctx.beginPath();ctx.arc(26,-164,5,0,tau);ctx.fill();
  ctx.font='600 106px Arial';ctx.fillStyle='#ffe7ef';ctx.textAlign='center';
  ctx.textBaseline='middle';ctx.fillText('@ekrctl',0,0);
  ctx.restore();
 }
 ctx.globalAlpha=1;
}
let frame,zoom=1,panX=0,panY=0,drag;
function resetView(){zoom=1;panX=panY=0}
function zoomAt(x,y,f){
 const k=Math.min(7,Math.max(1,zoom*f))/zoom;
 panX=(panX+x-W/2)*k-x+W/2;
 panY=(panY+y-H/2)*k-y+H/2;
 zoom*=k;
 if(zoom<=1.001)resetView();
 if(music.paused)render(music.currentTime||3);
}
canvas.onwheel=e=>{
 e.preventDefault();
 const k=W/canvas.clientWidth;
 zoomAt(e.offsetX*k,e.offsetY*k,Math.exp(-e.deltaY*.0014));
};
let moved=false;
canvas.onpointerdown=e=>{
 moved=false;
 if(zoom>1){drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
};
canvas.onpointermove=e=>{
 if(!drag)return;
 const k=W/canvas.clientWidth;
 panX-=(e.clientX-drag[0])*k;panY-=(e.clientY-drag[1])*k;
 moved=true;drag=[e.clientX,e.clientY];
 if(music.paused)render(music.currentTime||3);
};
canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
function tick(){
 render(music.currentTime);
 if(!music.paused)frame=requestAnimationFrame(tick);
}
music.onplaying=()=>{button.hidden=true;cancelAnimationFrame(frame);tick()};
music.onpause=()=>{cancelAnimationFrame(frame);button.hidden=false;button.textContent='▶　Devam et'};
function toggle(){if(music.paused)music.play().catch(()=>button.textContent='Ses açılamadı · Tekrar dene');else music.pause()}
canvas.onclick=()=>{if(!moved)toggle()};button.onclick=toggle;
document.onkeydown=e=>{
 if(e.code==='Space'){e.preventDefault();toggle()}
 if(e.key==='0'){resetView();render(music.currentTime||3)}
 if(e.code==='KeyR'){resetView();music.currentTime=0;if(music.paused)toggle()}
};
render(3.5);


