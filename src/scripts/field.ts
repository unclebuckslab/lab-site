// @ts-nocheck
// One field of dots that rearranges itself into each project. Plain WebGL2, no library.
// Data: public/field/*.bin, built by scripts/field/build.py.
export const N = 14000;
const SHARED = `#version 300 es
precision highp float;
layout(location=0) in vec3 a; layout(location=1) in vec3 b;
layout(location=2) in vec4 s; // size a, hot a, size b, hot b
uniform float t,dpr,px,pass_,cull_a,cull_b,stem_a,stem_b; uniform mat4 ma,mb,p; uniform vec3 ink,hot_; uniform vec2 off;
out vec4 v;
vec4 place(float id,float g,out float k,out float sz,out float hot,out float show){
  float r=fract(sin(id*12.9898)*43758.5453);
  k=clamp(t*1.7-r*.7,0.,1.); k=k*k*k*(k*(k*6.-15.)+10.);
  vec3 A=a*(32767./3000.),B=b*(32767./3000.); bool oa=A.y<-3.,ob=B.y<-3.; A.y*=g;B.y*=g;
  vec4 wa=ma*vec4(oa?B:A,1.),wb=mb*vec4(ob?A:B,1.);
  // far side of a globe is hidden
  float fa=mix(1.,smoothstep(-.02,.18,(mat3(ma)*A).z),cull_a),fb=mix(1.,smoothstep(-.02,.18,(mat3(mb)*B).z),cull_b);
  vec4 w=mix(wa,wb,k); float arc=sin(k*3.14159); w.y+=arc*(r-.35)*.55; w.x+=arc*(fract(r*7.)-.5)*.4; w.z+=arc*(fract(r*13.)-.5)*.5;
  sz=mix(oa?0.:s.x*fa,ob?0.:s.z*fb,k)*5.1; hot=mix(s.y,s.w,k); show=mix(fa,fb,k);
  vec4 o=p*w; o.xy+=off*o.w; return o;
}`;
const VS = SHARED+`
void main(){ float k,sz,hot,show; vec4 o=place(float(gl_VertexID),1.,k,sz,hot,show); gl_Position=o;
  float near=3.3/o.w; gl_PointSize=max(px*sz*near*near*dpr*(1.+hot*.35),0.); if(sz<.06) gl_Position=vec4(9.,9.,9.,1.);
  if((hot>.5)!=(pass_>.5)) gl_Position=vec4(9.,9.,9.,1.);
  v=vec4(mix(ink,hot_,hot),mix(.5,1.,clamp(near*1.4-.7,0.,1.))*mix(.2,1.,show)); if(hot>.5) v.a=max(v.a,.95); }`;
const LS = SHARED+`
void main(){ float k,sz,hot,show; vec4 o=place(float(gl_InstanceID),gl_VertexID==0?.0001:1.,k,sz,hot,show); gl_Position=o;
  v=vec4(mix(ink,hot_,hot),mix(stem_a,stem_b,k)*(gl_VertexID==0?.25:1.)); if(v.a<.004||sz<.06) gl_Position=vec4(9.,9.,9.,1.); }`;
const FS = `#version 300 es
precision mediump float; in vec4 v; out vec4 o;
void main(){ float d=length(gl_PointCoord-.5)*2.; float w=fwidth(d); float a=(1.-smoothstep(1.-w*1.5,1.,d))*v.a; if(a<.01) discard; o=vec4(v.rgb*a,a); }`;
const LF = `#version 300 es
precision mediump float; in vec4 v; out vec4 o; void main(){ o=vec4(v.rgb*v.a,v.a); }`;
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let i=0;i<4;i++)o[c*4+r]+=a[i*4+r]*b[c*4+i];return o};
const rot=(ax,ay,s,ty,tz)=>{const cx=Math.cos(ax),sx=Math.sin(ax),cy=Math.cos(ay),sy=Math.sin(ay);
  return new Float32Array([cy*s,sx*sy*s,-cx*sy*s,0, 0,cx*s,sx*s,0, sy*s,-sx*cy*s,cx*cy*s,0, 0,ty,-tz,1])};
export async function field(canvas,{forms,ink='#0B0C0E',accent='#FFFFFF',narrow,reduced,onframe,start}){
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:true,premultipliedAlpha:true}); if(!gl) return null;
  const stride=N*8,bufs=forms.map(()=>null);
  const load=i=>bufs[i]??=forms[i].make?Promise.resolve(forms[i].make(N)):fetch(forms[i].src).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()});
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  const prog=(a,b)=>{const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,a));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,b));gl.linkProgram(pr);return {pr,U:Object.fromEntries(['t','dpr','px','pass_','ma','mb','p','ink','hot_','off','cull_a','cull_b','stem_a','stem_b'].map(n=>[n,gl.getUniformLocation(pr,n)]))}};
  const dots=prog(VS,FS),lines=prog(LS,LF);
  const pos=[],size=[],hot=[],pb=[]; const sb=gl.createBuffer(),va=[gl.createVertexArray(),gl.createVertexArray()];
  const ready=async i=>{if(pos[i])return;const b=await load(i);pos[i]=new Int16Array(b,0,N*3);size[i]=new Uint8Array(b,N*6,N);hot[i]=new Uint8Array(b,N*7,N);pb[i]=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,pb[i]);gl.bufferData(gl.ARRAY_BUFFER,pos[i],gl.STATIC_DRAW)};
  let from=0,to=0,t=1,ang=0,mx=0,my=0,tx=0,ty=0,vis=true,paused=false,drag=0,vel=0,seq=0; await ready(0);
  const bind=()=>{const q=new Uint8Array(N*4);for(let i=0;i<N;i++){q[i*4]=size[from][i];q[i*4+1]=hot[from][i];q[i*4+2]=size[to][i];q[i*4+3]=hot[to][i]}
    gl.bindBuffer(gl.ARRAY_BUFFER,sb);gl.bufferData(gl.ARRAY_BUFFER,q,gl.DYNAMIC_DRAW);
    va.forEach((a,n)=>{gl.bindVertexArray(a);for(const [l,i] of [[0,from],[1,to]]){gl.bindBuffer(gl.ARRAY_BUFFER,pb[i]);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.SHORT,true,0,0);gl.vertexAttribDivisor(l,n)}
      gl.bindBuffer(gl.ARRAY_BUFFER,sb);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,0,0);gl.vertexAttribDivisor(2,n)})};
  bind();gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const mq=matchMedia(`(max-width: ${narrow??52}rem)`),small=()=>mq.matches;
  const M=f=>rot(f.tilt+my*.1,(f.spin?ang*f.spin:Math.sin(ang*.6)*(f.sway??.12))+(f.yaw||0)+mx*.25+drag,small()?(f.small||f.scale*.6):f.scale*Math.min(1,W/H/1.4),small()?(f.sy??f.y??0):(f.y||0),3.2);
  let P,W=0,H=0,D=1,off=[0,0];
  const fit=()=>{D=Math.min(devicePixelRatio||1,2);const r=canvas.getBoundingClientRect();W=r.width;H=r.height;canvas.width=W*D;canvas.height=H*D;gl.viewport(0,0,canvas.width,canvas.height);
    const f=2.4,as=W/H;P=new Float32Array([f/as,0,0,0,0,f,0,0,0,0,-1.02,-1,0,0,-.2,0])};
  const col=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
  const offs=()=>{const g=f=>small()?(f.soff||[0,0]):(f.off||[0,0]);const a=g(forms[from]),b=g(forms[to]),e=t*t*(3-2*t);return [a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e]};
  const draw=()=>{gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);off=offs();const A=M(forms[from]),B=M(forms[to]);
    for(const [n,g] of [[1,lines],[0,dots]]){if(n&&!forms[from].stem&&!forms[to].stem)continue;gl.useProgram(g.pr);const u=g.U;gl.uniform1f(u.t,t);gl.uniform1f(u.dpr,D);gl.uniform1f(u.px,(forms[to].px||1)*(small()?(W>700?1:.62):Math.max(.8,Math.min(1.5,W/1440)))*1.7);gl.uniformMatrix4fv(u.p,false,P);gl.uniformMatrix4fv(u.ma,false,A);gl.uniformMatrix4fv(u.mb,false,B);gl.uniform2f(u.off,...off);gl.uniform3fv(u.ink,col(ink));gl.uniform3fv(u.hot_,col(accent));gl.uniform1f(u.cull_a,forms[from].globe?1:0);gl.uniform1f(u.cull_b,forms[to].globe?1:0);gl.uniform1f(u.stem_a,forms[from].stem||0);gl.uniform1f(u.stem_b,forms[to].stem||0);
      gl.bindVertexArray(va[n]);if(n)gl.drawArraysInstanced(gl.LINES,0,2,N);else for(const k of [0,1]){gl.uniform1f(u.pass_,k);gl.drawArrays(gl.POINTS,0,N)}}
    if(onframe&&api)onframe(api)};
  let api;let last=0;const loop=n=>{const dt=Math.min(.05,(n-last)/1000);last=n;if(vis&&!document.hidden&&(!paused||t<1)){if(!paused)ang+=dt*.25;drag+=vel*dt;vel*=.94;mx+=(tx-mx)*.06;my+=(ty-my)*.06;if(t<1)t=Math.min(1,t+dt/2);draw()}requestAnimationFrame(loop)};
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();canvas.dispatchEvent(new CustomEvent('field-lost'))});
  fit();new ResizeObserver(()=>{fit();draw()}).observe(canvas);new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(canvas);
  api={async go(i){const s=++seq;await ready(i);if(s!==seq||i===to)return;from=to;to=i;t=reduced?1:0;drag=0;vel=0;bind();if(reduced)draw()},warm(){forms.forEach((_,i)=>load(i))},
    at(x,y){if(t<1)return null;const m=mul(P,M(forms[to])),A=pos[to];let b=-1,bd=16*16,q0=[0,0];for(let i=0;i<N;i++){const Y=A[i*3+1]/3000;if(Y<-3)continue;const X=A[i*3]/3000,Z=A[i*3+2]/3000,w=m[3]*X+m[7]*Y+m[11]*Z+m[15],sx=((m[0]*X+m[4]*Y+m[8]*Z+m[12])/w+off[0]+1)/2*W,sy=(1-((m[1]*X+m[5]*Y+m[9]*Z+m[13])/w+off[1]))/2*H,q=(sx-x)**2+(sy-y)**2;if(q<bd){bd=q;b=i;q0=[sx,sy]}}return b<0?null:{i:b,x:q0[0],y:q0[1]}},
    spot(i){const m=mul(P,M(forms[to])),A=pos[to],X=A[i*3]/3000,Y=A[i*3+1]/3000,Z=A[i*3+2]/3000,w=m[3]*X+m[7]*Y+m[11]*Z+m[15];return [((m[0]*X+m[4]*Y+m[8]*Z+m[12])/w+off[0]+1)/2*W,(1-((m[1]*X+m[5]*Y+m[9]*Z+m[13])/w+off[1]))/2*H]},
    move(x,y){tx=x;ty=y},spin(v){vel=v},draw,pause(v){paused=v},project(x,y,z){const m=mul(P,M(forms[to])),w=m[3]*x+m[7]*y+m[11]*z+m[15];return [((m[0]*x+m[4]*y+m[8]*z+m[12])/w+off[0]+1)/2*W,(1-((m[1]*x+m[5]*y+m[9]*z+m[13])/w+off[1]))/2*H]},get form(){return to},get settled(){return t>=1}};
  draw();if(!reduced)requestAnimationFrame(loop);return api}
