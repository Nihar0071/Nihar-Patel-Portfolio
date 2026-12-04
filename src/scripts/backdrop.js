// Quiet background: a data hall, with one ML concept per page drawn over it.
const c = document.getElementById('backdrop');
const x = c.getContext('2d');
const cap = document.getElementById('caption');
const pages = [...document.querySelectorAll('[data-scene]')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let W, H, col = {};

function colours() {
  const s = getComputedStyle(document.documentElement);
  for (const n of ['bg', 'ink', 'mut', 'hot', 'cool']) col[n] = s.getPropertyValue('--' + n).trim();
}
function size() {
  const d = Math.min(devicePixelRatio, 2);
  W = innerWidth; H = innerHeight;
  c.width = W * d; c.height = H * d;
  x.setTransform(d, 0, 0, d, 0, 0);
}
const line=(a,b,d,e,color,alpha=1,w=1)=>{x.globalAlpha=alpha;x.strokeStyle=color;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(d,e);x.stroke()};
const rect=(a,b,w,h,color,alpha=1,fill=true)=>{x.globalAlpha=alpha;x[fill?'fillStyle':'strokeStyle']=color;x.lineWidth=1;x[fill?'fillRect':'strokeRect'](a,b,w,h)};
const dot=(a,b,r,color,alpha=1)=>{x.globalAlpha=alpha;x.fillStyle=color;x.beginPath();x.arc(a,b,r,0,7);x.fill()};
const text=(s,a,b,color,alpha=1)=>{x.globalAlpha=alpha;x.fillStyle=color;x.font="12px 'Geist Mono Variable',monospace";x.textAlign='center';x.fillText(s,a,b)};

// backdrop: a data hall seen isometrically, with traffic between racks
function hall(t,sy){
 const iso=(i,j,z=0)=>[W*.55+(i-j)*74,H*.08+(i+j)*37-z-(sy*.08)%74];
 for(let i=-4;i<18;i++)for(let j=-4;j<18;j++){
  const [px,py]=iso(i,j);if(px<-80||px>W+80||py<-80||py>H+140||(i%3===0))continue;
  const h=54,w=26,d=13,face=(pts)=>{x.beginPath();pts.forEach((p,n)=>x[n?'lineTo':'moveTo'](...p));x.closePath();x.globalAlpha=document.documentElement.dataset.theme==='paper'?.24:.13;x.strokeStyle=col.ink;x.lineWidth=1;x.stroke()};
  face([[px,py-h-d],[px+w,py-h],[px,py-h+d],[px-w,py-h]]);face([[px-w,py-h],[px,py-h+d],[px,py+d],[px-w,py]]);face([[px,py-h+d],[px+w,py-h],[px+w,py],[px,py+d]]);
  for(let u=0;u<4;u++){const on=Math.sin(t*2+i*7+j*3+u*5)>.6;dot(px-w+7+u*1.5,py-h+10+u*10,1.6,on?col.cool:col.mut,on?.8:.25)}
 }
 for(let k=0;k<26;k++){const lane=(k*5)%17-2,u=(t*(.8+k%4*.25)+k*3.7)%22-4;const [px,py]=k%2?iso(u,lane-.5):iso(lane-.5,u);dot(px,py,2.4,k%5?col.cool:col.hot,.6)}
}
// foreground concepts, drawn inside a box of size s centred on (cx,cy)
const scenes={
 attention:['Self-attention: each token weighs the others',(t,cx,cy,s)=>{
  const w=['why','is','the','model','so','slow','?'],n=w.length,y=cy+s*.3,at=i=>cx-s*.48+i*s*.16,q=Math.floor(t*.9)%n;
  w.forEach((word,i)=>{for(let j=0;j<n;j++){if(i===j)continue;const a=((i*13+j*7)%10)/10,hot=i===q;x.globalAlpha=hot?.25+a*.75:.07;x.strokeStyle=hot?col.hot:col.ink;x.lineWidth=hot?1+a*4:1;x.beginPath();x.moveTo(at(i),y-18);x.quadraticCurveTo((at(i)+at(j))/2,y-18-Math.abs(i-j)*s*.12,at(j),y-18);x.stroke()}
   rect(at(i)-s*.065,y-14,s*.13,30,i===q?col.hot:col.mut,i===q?1:.35,i===q);text(word,at(i),y+5,i===q?col.bg:col.ink)})}],
 sched:['Scheduling: first-come against shortest-first',(t,cx,cy,s)=>{
  const jobs=[9,2,5,1,7,3],unit=s*.9/27,p=(t*3)%34;
  [['FCFS',jobs],['SHORTEST FIRST',[...jobs].sort((a,b)=>a-b)]].forEach(([name,q],r)=>{let at=0;const y=cy-70+r*110;text(name,cx,y-14,col.ink);
   q.forEach(j=>{const left=cx-s*.45+at*unit,done=Math.max(0,Math.min(j,p-at));rect(left,y,j*unit-4,44,col.mut,.5,false);rect(left,y,Math.max(0,done*unit-4),44,j>6?col.hot:col.cool,.85);at+=j})})}],
 kv:['Paged KV cache: blocks fill, run out, get preempted',(t,cx,cy,s)=>{
  const cols=12,rows=9,g=s*.9/cols,p=(t%9)/9,used=Math.min(cols*rows,Math.floor(p*150)),full=used>=cols*rows;
  for(let i=0;i<cols*rows;i++){const seq=(i*7)%5,evict=full&&seq===1&&Math.sin(t*9)>0;rect(cx-s*.45+(i%cols)*g,cy-rows*g/2+Math.floor(i/cols)*g,g-4,g-4,evict?col.hot:i<used?(seq%2?col.cool:col.ink):col.mut,i<used?(evict?1:.65):.25,i<used&&!evict||evict)}
  text(full?'FULL: preempt, recompute':'filling',cx,cy+rows*g/2+24,full?col.hot:col.ink)}],
 tensor:['Allocate every step, or cache once',(t,cx,cy,s)=>{
  [['allocate each time',1],['cached',0]].forEach(([name,slow],r)=>{const y=cy-60+r*110,l=cx-s*.45,w=s*.9;text(name,cx,y-22,col.ink);line(l,y,l+w,y,col.mut,.5);
   for(let i=0;i<10;i++){rect(l+i*w/10+4,y-10,w/10-8,20,col.mut,.4,false);if(slow)rect(l+i*w/10+4,y-10,(w/10-8)*.6,20,col.hot,.75)}
   dot(l+((t*(slow?.09:.22))%1)*w,y,9,slow?col.hot:col.cool)})}],
 quant:['int8: one coarse scale rounds small values to zero',(t,cx,cy,s)=>{
  const mix=(Math.sin(t*.9)+1)/2,l=cx-s*.45,w=s*.9;
  for(let k=0;k<=8;k++)line(l,cy-s*.35+k*s*.0875,l+w,cy-s*.35+k*s*.0875,col.mut,.35);
  for(let i=0;i<60;i++){const big=i%3===0,v=big?.35+((i*37)%60)/100:((i*17)%10)/190,sn=Math.round(v*8)/8,y=cy+s*.35-(v+(sn-v)*mix)*s*.7;dot(l+i*w/60,y,big?4:5,big?col.cool:col.hot,.9)}
  text('boxes',cx-60,cy-s*.4,col.cool);text('scores → 0',cx+60,cy-s*.4,col.hot)}],
 build:['A dependency graph with one wrong edge',(t,cx,cy,s)=>{
  const fixed=Math.floor(t/3)%2,root=[cx,cy-s*.32],mid=[cx,cy-s*.04];line(...root,...mid,fixed?col.cool:col.hot,1,3);
  for(let i=0;i<5;i++){const p=[cx+(i-2)*s*.2,cy+s*.28];line(...mid,...p,fixed?col.cool:col.mut,fixed?.9:.35,2);dot(...p,13,fixed?col.cool:col.mut,fixed?1:.5)}
  dot(...root,17,col.ink);dot(...mid,17,fixed?col.cool:col.hot);text(fixed?'path found':'no such package',cx+s*.22,cy-s*.04,fixed?col.cool:col.hot)}],
 graph:['Multi-hop retrieval over a knowledge graph',(t,cx,cy,s)=>{
  const hop=Math.floor(t*1.4)%5,pts=Array.from({length:22},(_,i)=>{const r=i?(i<7?.18:.4):0,a=i*(i<7?1.047:.419);return[cx+Math.cos(a)*r*s,cy+Math.sin(a)*r*s,i?(i<7?1:2):0]});
  pts.forEach((p,i)=>{if(!i)return;const par=i<7?0:1+((Math.round((i*.419)/1.047)-1)%6+6)%6,on=hop>=p[2];line(pts[par][0],pts[par][1],p[0],p[1],on?col.cool:col.mut,on?.9:.25,on?2:1)});
  pts.forEach(([a,b,d],i)=>dot(a,b,i?7:13,!i?col.hot:hop>=d?col.cool:col.mut,hop>=d?1:.4))}],
 cluster:['Requests routed across a model fleet',(t,cx,cy,s)=>{
  const src=[cx-s*.45,cy];dot(...src,14,col.hot);
  for(let i=0;i<7;i++){const y=cy+(i-3)*s*.12,to=[cx+s*.32,y];line(...src,...to,col.mut,.35);rect(to[0],y-14,s*.14,28,col.ink,.6,false);rect(to[0]+3,y-11,(s*.14-6)*(.5+.45*Math.sin(t+i*2)),22,col.cool,.6);
   for(let k=0;k<2;k++){const u=(t*.45+i*.31+k*.5)%1;dot(src[0]+(to[0]-src[0])*u,src[1]+(y-src[1])*u,4,col.hot)}}}],
 descent:['Gradient descent on a loss surface',(t,cx,cy,s)=>{
  for(let k=1;k<10;k++){x.globalAlpha=.55-k*.045;x.strokeStyle=col.ink;x.lineWidth=1;x.beginPath();x.ellipse(cx,cy,k*s*.052,k*s*.032,-.5,0,7);x.stroke()}
  const p=(t*.18)%1;let px=-.42,py=-.28,prev=null;
  for(let i=0;i<30&&i<=p*34;i++){const at=[cx+px*s,cy+py*s];if(prev)line(...prev,...at,col.hot,1,2);dot(...at,3.5,col.hot);prev=at;px*=.86;py=py*.86+Math.sin(i*1.8)*.03*Math.pow(.86,i)}}],
 play:['A rally',(t,cx,cy,s)=>{
  const l=cx-s*.45,w=s*.9,top=cy-s*.28,h=s*.56;
  x.globalAlpha=.6;x.strokeStyle=col.ink;x.lineWidth=1.5;x.strokeRect(l,top,w,h);x.strokeRect(l,top+h*.14,w,h*.72);line(l+w*.23,top+h*.14,l+w*.23,top+h*.86,col.ink,.6);line(l+w*.77,top+h*.14,l+w*.77,top+h*.86,col.ink,.6);line(l+w*.23,cy,l+w*.77,cy,col.ink,.6);line(cx,top-12,cx,top+h+12,col.ink,1,3);
  const at=u=>{const k=Math.abs((u%2+2)%2-1);return[l+w*(.04+.92*k),cy+Math.sin(u*2.3)*h*.34]};
  const u=t*.8;for(let i=14;i>0;i--)dot(...at(u-i*.018),7*(1-i/16),col.hot,.35);dot(...at(u),9,col.hot);
  [[l-6,0],[l+w+6,1]].forEach(([px,side])=>rect(px-4,cy+Math.sin((Math.round((u-side)/2)*2+side)*2.3)*h*.34-28,8,56,col.cool,1))}],
 wave:['After Hokusai: a wave, drawn line by line',(t,cx,cy,s)=>{
  const X=v=>cx+(v-.5)*s*.95,Y=v=>cy+(v-.5)*s*.8;
  // far mountain
  line(X(.52),Y(.72),X(.66),Y(.55),col.ink,.8,1.5);line(X(.66),Y(.55),X(.8),Y(.72),col.ink,.8,1.5);line(X(.62),Y(.6),X(.7),Y(.6),col.ink,.8,1.5);
  // the great wave: nested crests
  for(let k=0;k<9;k++){const o=k*.032,b=Math.sin(t*1.1+k*.35)*.012;x.globalAlpha=1-k*.075;x.strokeStyle=k%3?col.cool:col.ink;x.lineWidth=k?1.6:3;x.beginPath();x.moveTo(X(0),Y(.74+o));x.bezierCurveTo(X(.04+o),Y(.34+o+b),X(.22+o),Y(.1+o+b),X(.46),Y(.12+o+b));x.bezierCurveTo(X(.6-o),Y(.14+o+b),X(.66-o),Y(.28+o),X(.55-o*.8),Y(.34+o*.4+b));x.stroke()}
  // foam claws
  for(let i=0;i<16;i++){const a=-2.2+i*.2,px=X(.44+Math.cos(a)*.19),py=Y(.27+Math.sin(a)*.17+Math.sin(t*2+i)*.008);x.globalAlpha=.9;x.strokeStyle=col.ink;x.lineWidth=1.5;x.beginPath();x.arc(px,py,7+(i%3)*3,a-.4,a+2.2);x.stroke();dot(px+Math.cos(a)*(20+((t*14+i*9)%22)),py+Math.sin(a)*20,2,col.ink,.7)}
  // swell
  for(let k=0;k<7;k++){x.globalAlpha=.85-k*.08;x.strokeStyle=k%2?col.ink:col.cool;x.lineWidth=1.6;x.beginPath();for(let i=0;i<=60;i++){const u=i/60,y=Y(.74+k*.035+Math.sin(u*9+t*1.4+k*.6)*.028);x[i?'lineTo':'moveTo'](X(u),y)}x.stroke()}
  dot(X(.86),Y(.22),s*.045,col.hot)}],
 music:['A waveform, always on',(t,cx,cy,s)=>{
  for(let i=0;i<44;i++){const h=(Math.abs(Math.sin(t*3+i*.7)*Math.sin(t*1.3+i*.23))+.06)*s*.34;rect(cx-s*.45+i*s*.0205,cy-h/2,s*.013,h,i%11<5?col.hot:col.cool,.9)}}],
};

let cur, fade = 0, running = false;
function draw(ms) {
  const still = motion.matches;
  const t = still ? 5 : ms / 1000;
  let page = pages[0];
  for (const p of pages) if (p.getBoundingClientRect().top < H * 0.5) page = p;
  if (page.dataset.scene !== cur) {
    cur = page.dataset.scene; fade = 0;
    if (cap) cap.textContent = scenes[cur][0];
  }
  fade = Math.min(1, fade + (still ? 1 : 0.04));
  x.globalAlpha = 1; x.fillStyle = col.bg; x.fillRect(0, 0, W, H);
  hall(t, scrollY);
  const cx = W * 0.5, cy = H * 0.5, sz = Math.min(W * 0.92, H * 1.05);
  x.save(); x.translate(0, (1 - fade) * 30);
  scenes[cur][1](still ? 5 : t * 0.55, cx, cy, sz);
  x.restore();
  // a calm pool behind the words
  const v = x.createRadialGradient(cx, cy, 0, cx, cy, Math.min(W, H) * 0.62);
  v.addColorStop(0, col.bg + 'e0'); v.addColorStop(0.55, col.bg + 'a8'); v.addColorStop(1, col.bg + '00');
  x.globalAlpha = 1; x.fillStyle = v; x.fillRect(0, 0, W, H);
}
function loop(ms) {
  draw(ms);
  if (motion.matches) running = false;
  else requestAnimationFrame(loop);
}
function start() { if (!running) { running = true; requestAnimationFrame(loop); } }
const redraw = () => (motion.matches ? start() : undefined);

addEventListener('resize', () => { size(); redraw(); });
addEventListener('scroll', redraw, { passive: true });
addEventListener('themechange', () => { colours(); draw(performance.now()); });
motion.addEventListener('change', start);
size(); colours(); draw(0); start();
