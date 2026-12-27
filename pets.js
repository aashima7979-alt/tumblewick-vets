/* Pets that watch the cursor.
   Each head is a set of pre-rendered views with depth. The GPU re-projects the
   nearest views to the exact angle needed and blends them, so the head turns
   smoothly while keeping rendered-quality fur. Eyes are drawn live. */
(() => {
const D = Math.PI/180, clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const SPEC = {
  dog:{cam:[9.5,.1,-.12,29],eyes:[[.285,-.575,.15],[-.285,-.575,.15]],er:.15,fwd:[.38,-1,.04],iris:['#a8682f','#4a2410'],ir:.74,pu:.40,ear:{x:.44,z:.78,top:.5,in:.18},maxY:24,maxP:11,relax:[.34,.22]},
  cat:{cam:[9.5,.1,-.05,25],eyes:[[.31,-.52,.08],[-.31,-.52,.08]],er:.205,fwd:[.34,-1,.02],iris:['#dcae3a','#86802a'],ir:.90,pu:.44,slit:1,ear:{x:.47,z:.56,top:.42,in:.18},maxY:30,maxP:13,relax:[.1,.05]},
  rabbit:{cam:[9.5,.1,.3,30],eyes:[[.455,-.33,.17],[-.455,-.33,.17]],er:.17,fwd:[.85,-.75,.05],iris:['#7a4a26','#2f170b'],ir:.72,pu:.46,ear:{x:.23,z:.58,top:.9,in:.1},maxY:21,maxP:12,relax:[.16,.12]},
  parrot:{cam:[9.5,.1,-.12,24],eyes:[[.415,-.375,.17],[-.415,-.375,.17]],er:.125,fwd:[.85,-.75,.03],iris:['#f08a1c','#8a3f08'],ir:.62,pu:.27,ear:null,maxY:20,maxP:12,relax:[0,0]}
};
const VS=`#version 300 es
in vec3 h;in vec2 uv;uniform mat3 R;uniform vec4 cam;uniform vec3 f,u;uniform vec4 ear;uniform vec4 lift;out vec2 v;out vec3 H;
void main(){v=uv;H=h;vec3 p=h;
 if(ear.x>0.){float s=sign(p.x);vec2 c=vec2(s*ear.x,ear.y);float w=smoothstep(0.,.3*ear.z+.06,p.z-ear.y)*smoothstep(ear.w*.0,ear.w,abs(p.x)-0.02)*step(-.6,p.y);
  float a=(s>0.?lift.x:lift.y)*w*s,b=(s>0.?lift.z:lift.w)*w;vec3 q=p-vec3(c.x,.1,c.y);
  q.xz=vec2(q.x*cos(a)+q.z*sin(a),-q.x*sin(a)+q.z*cos(a));q.yz=vec2(q.y*cos(b)+q.z*sin(b),-q.y*sin(b)+q.z*cos(b));p=mix(p,q+vec3(c.x,.1,c.y),step(.001,w));}
 vec3 q=R*p-vec3(0.,-cam.x,cam.y);float z=dot(q,f);gl_Position=vec4(q.x*cam.w,dot(q,u)*cam.w,(z-9.5)*.3*z,z);}`;
const FS=`#version 300 es
precision highp float;in vec2 v;in vec3 H;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform sampler2D A,L;uniform vec4 rect,lr;uniform float w;uniform vec2 lid;uniform vec3 e;uniform vec3 tint;
void main(){vec2 t=(v-rect.xy)/(rect.zw-rect.xy);vec4 c=texture(A,t);
 float k=H.x>0.?lid.x:lid.y;if(k>0.001&&lr.z>0.){vec2 q=(v-lr.xy)/(lr.zw-lr.xy);if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.){float y=(H.z-e.z)/e.x;float m=smoothstep(-.09,.09,y-(1.35-2.75*k));c=mix(c,texture(L,q),m);}}
 if(c.a<.04)discard;o0=vec4(c.rgb*tint*w,c.a*min(1.,w*3.));o1=vec4(c.a*w);}`;
// colour: weighted average of the views that can see this point. coverage: the best of them.
const CF=`precision highp float;varying vec2 v;uniform sampler2D A,B;uniform vec2 k;void main(){vec2 t=(v*.5+.5)*k;vec4 c=texture2D(A,t);float s=texture2D(B,t).r;if(c.a<.004||s<.004)discard;gl_FragColor=vec4(min(c.rgb/s,1.)*c.a,c.a);}`;
const QV=`attribute vec2 p;uniform vec4 box;varying vec2 v;void main(){v=p;gl_Position=vec4(box.xy+p*box.zw,0.,1.);}`;
const EF=`precision highp float;varying vec2 v;uniform vec3 g,c1,c2,tint;uniform vec3 sz;uniform vec3 fw;
float h(float x){return fract(sin(x*127.1)*43758.5);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
void main(){vec2 v2=v*1.2;float r=length(v2);if(r>1.16)discard;vec2 q=v2/max(1.,r/.985);vec3 n=vec3(q,sqrt(max(.03,1.-dot(q,q))));if(dot(n,fw)<.57)discard;
 vec3 side=normalize(cross(vec3(0.,1.,0.),g)),up=cross(g,side);float a=acos(clamp(dot(n,g),-1.,1.));vec2 d=vec2(dot(n,side),dot(n,up));float an=atan(d.y,d.x);
 float pa=a;if(sz.z>.5){vec2 e=d/max(length(d),.001);pa=a*mix(1.,1.55,abs(e.x)*(1.-smoothstep(.5,.66,sz.y)));}
 float t=a/sz.x;float fib=.6*n1(an*22.+7.)+.4*n1(an*51.+t*3.);
 vec3 iris=mix(c1,c2,smoothstep(.45,1.,t)*.85+.25*fib-.1);iris=mix(iris,c2*.55,smoothstep(.12,.0,pa-sz.y)*.7);
 iris*=.72+.6*smoothstep(-.7,.5,-dot(n,vec3(-.45,.7,.3))+.35);
 vec3 col=mix(iris,vec3(.02,.014,.014),smoothstep(.025,-.025,pa-sz.y));
 col=mix(col,vec3(.05,.025,.02),smoothstep(.86,1.,t));
 vec3 scl=mix(vec3(.8,.72,.68),vec3(.35,.22,.18),smoothstep(1.,1.9,t));col=mix(col,scl,smoothstep(1.,1.07,t));
 col*=mix(.42,1.,smoothstep(.85,.1,n.y))*mix(.55,1.,smoothstep(1.,.72,r));
 vec3 rf=reflect(vec3(0.,0.,-1.),n);float sky=smoothstep(.1,.95,rf.y)*.16;col+=sky*vec3(.8,.9,1.);
 vec2 k=n.xy-vec2(-.30,.36);float win=smoothstep(.17,.14,abs(k.x+k.y*.12))*smoothstep(.17,.14,abs(k.y));win*=1.-.55*smoothstep(.02,.008,abs(k.x));
 col+=win*.95;col+=smoothstep(.09,.05,length(n.xy-vec2(.34,-.34)))*.35;
 gl_FragColor=vec4(col*tint,1.);}`;
const TF=`precision mediump float;varying vec2 v;uniform sampler2D A;uniform vec3 tint;void main(){vec4 c=texture2D(A,vec2(v.x*.5+.5,.5-v.y*.5));gl_FragColor=vec4(c.rgb*tint,c.a);}`;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const cvs=document.createElement('canvas');
const gl=cvs.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});
if(!gl){window.Pets=null;document.documentElement.classList.add('no-gl');return;}
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o);}
 gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n);}return{p,u,a:n=>gl.getAttribLocation(p,n)};}
const P1=prog(VS,FS),PE=prog(QV,EF),PT=prog(QV,TF),PC=prog(QV,CF);
const FB=(()=>{let n=0,f,ts,d;return w=>{if(w>n){n=Math.max(w,512);if(f){gl.deleteFramebuffer(f);ts.forEach(t=>gl.deleteTexture(t));gl.deleteRenderbuffer(d);}f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);ts=[0,1].map(i=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0);return t;});d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,n,n);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);}return{f,ts,n};};})();
const quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
const N=64,idx=(()=>{const a=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*(N+1)+i;a.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1);}const b=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(a),gl.STATIC_DRAW);return{b,n:a.length};})();
const img=u=>new Promise((r,j)=>{const i=new Image();i.decoding='async';i.onload=()=>r(i);i.onerror=j;i.src=u;});
function tex(i){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t;}
// Rz(yaw)*Rx(pitch), then a roll about the viewing axis. Row-major.
function rot(y,p,r=0){const cy=Math.cos(y),sy=Math.sin(y),cp=Math.cos(p),sp=Math.sin(p),m=[cy,-sy*cp,sy*sp,sy,cy*cp,-cy*sp,0,sp,cp];if(!r)return m;const c=Math.cos(r),s=Math.sin(r);
 return[c*m[0]+s*m[6],c*m[1]+s*m[7],c*m[2]+s*m[8],m[3],m[4],m[5],-s*m[0]+c*m[6],-s*m[1]+c*m[7],-s*m[2]+c*m[8]];}
const mul=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]],mulT=(m,v)=>[m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]];
const nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cache={};
function model(name){return cache[name]||(cache[name]=(async()=>{
  const b='pets/'+name+'/',S=SPEC[name],[meta,di,bi]=await Promise.all([fetch(b+'meta.json').then(r=>r.json()),img(b+'depth.png'),img(b+'body.webp')]);
  const[cd,cz,tz,fv]=S.cam,f=nrm([0,cd,tz-cz]),u=[0,-f[2],f[1]],s=1.5/Math.tan(fv*D/2);
  const m={S,meta,f,u,s,cam:[cd,cz,0,s],body:tex(bi),bodyImg:bi,views:{},ready:0};
  const c=document.createElement('canvas');c.width=di.width;c.height=di.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(di,0,0);const px=x.getImageData(0,0,c.width,c.height).data,G=96,W=c.width;
  const samp=(ox,oy,a,b)=>{a=clamp(a*G-.5,0,G-1.001);b=clamp(b*G-.5,0,G-1.001);const i=a|0,j=b|0,fx=a-i,fy=b-j,g=(p,q)=>px[((oy+q)*W+ox+p)*4];return(g(i,j)*(1-fx)+g(i+1,j)*fx)*(1-fy)+(g(i,j+1)*(1-fx)+g(i+1,j+1)*fx)*fy;};
  const [x0,y0,x1,y1]=meta.rect,[lo,hi]=meta.depth;
  const mk=(j,i,o=0)=>{const R=rot(meta.yaws[i]*D,meta.pitches[j]*D),v=new Float32Array((N+1)*(N+1)*5);let k=0;
    for(let b=0;b<=N;b++)for(let a=0;a<=N;a++){const U=x0+(x1-x0)*a/N,V=y0+(y1-y0)*b/N,z=lo+(hi-lo)*samp(i*G,(j+o)*G,U,V)/255,X=(U*2-1)*z/s,Y=(1-2*V)*z/s;
      const w=[X,-cd+f[1]*z+u[1]*Y,cz+f[2]*z+u[2]*Y],h=mulT(R,w);v[k++]=h[0];v[k++]=h[1];v[k++]=h[2];v[k++]=U;v[k++]=V;}
    const B=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,B);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);return B;};
  const two=c.height>G*3;
  const loadV=async(j,i)=>{const id=j+'_'+i,ims=await Promise.all([...meta.states.map(q=>img(b+q+'_'+id+'.webp')),meta.lid[id]?img(b+'lid_'+id+'.webp'):null]);
    m.views[id]={buf:mk(j,i),bufB:two?mk(j,i,3):null,A:tex(ims[0]),B:meta.states[1]?tex(ims[1]):null,L:meta.lid[id]?tex(ims[ims.length-1]):null,lr:meta.lid[id]||[0,0,0,0]};m.ready++;m.dirty=true;};
  await loadV(1,2);
  const rest=[[1,1],[1,3],[0,2],[2,2],[1,0],[1,4],[0,1],[0,3],[2,1],[2,3],[0,0],[0,4],[2,0],[2,4]];
  (async()=>{for(let k=0;k<rest.length;k+=2)await Promise.all(rest.slice(k,k+2).map(q=>loadV(...q)));m.all=true;})();
  return m;})());}
function weights(m,y,p){const a=(arr,v)=>{v=clamp(v,arr[0],arr[arr.length-1]);let i=0;while(i<arr.length-2&&v>arr[i+1])i++;const t=ss(.3,.7,(v-arr[i])/(arr[i+1]-arr[i]));return[[i,1-t],[i+1,t]];};
  const o=[];let s=0;for(const[j,wj]of a(m.meta.pitches,p/D))for(const[i,wi]of a(m.meta.yaws,y/D)){const v=m.views[j+'_'+i],w=wi*wj;if(v&&w>.004){o.push([v,w]);s+=w;}}
  if(!o.length||s<.35){let best=null,bd=1e9;for(const k in m.views){const[j,i]=k.split('_'),d=Math.abs(m.meta.yaws[i]-y/D)+Math.abs(m.meta.pitches[j]-p/D);if(d<bd){bd=d;best=m.views[k];}}return[[best,1]];}
  return o.map(q=>[q[0],q[1]/s]);}
function bindQ(P){gl.bindBuffer(gl.ARRAY_BUFFER,quad);const a=P.a('p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);}
function size(w,h){if(cvs.width<w)cvs.width=w;if(cvs.height<h)cvs.height=h;gl.viewport(0,0,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,w,h);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);}
function blit(ctx,w,h){ctx.clearRect(0,0,w,h);ctx.drawImage(cvs,0,cvs.height-h,w,h,0,0,w,h);}
function eye(S,cx,cy,rx,ry,g,pu,tint,fw){gl.uniform3fv(PE.u.fw,fw);gl.uniform4f(PE.u.box,cx,cy,rx,ry);gl.uniform3fv(PE.u.g,g);gl.uniform3fv(PE.u.c1,hex(S.iris[0]));gl.uniform3fv(PE.u.c2,hex(S.iris[1]));gl.uniform3f(PE.u.sz,S.ir,pu,S.slit||0);gl.uniform3fv(PE.u.tint,tint);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
// limit a gaze direction to a cone around the way the eye socket faces
function cone(g,f,max){const d=clamp(dot(g,f),-1,1),a=Math.acos(d);if(a<=max)return g;const p=nrm(g.map((v,i)=>v-f[i]*d));return f.map((v,i)=>v*Math.cos(max)+p[i]*Math.sin(max));}
class Pet{
  constructor(canvas,name,opt={}){this.c=canvas;this.x=canvas.getContext('2d');this.name=name;this.S=SPEC[name];this.o=opt;this.yaw=this.pitch=this.roll=0;this.vy=this.vp=this.vr=0;this.t={yaw:0,pitch:0,roll:0};this.gx=0;this.gy=0;this.look=[0,0];this.happy=0;this.tHappy=0;this.lid=[0,0];this.tLid=[0,0];this.ear=[0,0];this.tEar=[0,0];this.pu=1;this.tPu=1;this.blink=0;this.nextBlink=1500+Math.random()*3000;this.bob=0;this.night=0;this.scale=1;this.load=model(name).then(m=>{this.m=m;return this;});}
  resize(){const r=this.c.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,this.o.dpr||1.75),n=Math.round(Math.min(r.width*d,this.o.max||1100));if(this.c.width!==n){this.c.width=this.c.height=n;}}
  // look at a point given in head-widths from the middle of the face (x right, y down)
  aim(x,y){this.look=[x,y];const k=1/(1+Math.hypot(x,y)*.22);this.t.yaw=clamp(x*30*k,-this.S.maxY,this.S.maxY)*D;this.t.pitch=clamp(y*22*k,-this.S.maxP*.7,this.S.maxP)*D;}
  step(dt){const k=this.o.speed||60,c=this.o.damp||13,h=Math.min(dt,.04);for(const[a,v]of[['yaw','vy'],['pitch','vp'],['roll','vr']]){this[v]+=((this.t[a]-this[a])*k-this[v]*c)*h;this[a]+=this[v]*h;}
    const e=(r)=>1-Math.exp(-h*r);this.gx+=(this.look[0]-this.gx)*e(16);this.gy+=(this.look[1]-this.gy)*e(16);this.happy+=(this.tHappy-this.happy)*e(20);this.pu+=(this.tPu-this.pu)*e(5);
    for(const i of[0,1]){this.lid[i]+=(this.tLid[i]-this.lid[i])*e(this.tLid[i]>this.lid[i]?7:11);this.ear[i]+=(this.tEar[i]-this.ear[i])*e(9);}
    this.nextBlink-=dt*1000;if(this.nextBlink<0){this.blink=1;this.nextBlink=2200+Math.random()*4200;}if(this.blink>0)this.blink=Math.max(0,this.blink-dt*5.2);}
  tag(t){this.txt=t;const m=this.m;if(!m||!m.bodyImg)return;const c=document.createElement('canvas'),n=c.width=c.height=m.bodyImg.width,x=c.getContext('2d');x.drawImage(m.bodyImg,0,0);if(t){let z=.062*n;x.textAlign='center';x.textBaseline='middle';x.font=`800 ${z}px Grandstander, sans-serif`;const w=x.measureText(t).width;if(w>.225*n)z*=.225*n/w;x.font=`800 ${z}px Grandstander, sans-serif`;x.fillStyle='rgba(0,30,25,.35)';x.fillText(t,.5*n,.80*n+2);x.fillStyle='#fff3e2';x.fillText(t,.5*n,.80*n);}if(this.bt)gl.deleteTexture(this.bt);this.bt=tex(c);}
  draw(){const m=this.m;if(!m)return;const S=this.S,w=this.c.width,tint=[1-.45*this.night,1-.40*this.night,1-.12*this.night];
    const R=rot(this.yaw,this.pitch,this.roll),b=Math.sin(Math.PI*Math.min(1,this.blink*1)),lid=this.lid.map(v=>clamp(Math.max(v,b),0,1));
    const fb=FB(w);gl.bindFramebuffer(gl.FRAMEBUFFER,fb.f);gl.viewport(0,0,w,w);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,w,w);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(P1.p);gl.enable(gl.BLEND);gl.blendEquationSeparate(gl.FUNC_ADD,gl.MAX);gl.blendFunc(gl.ONE,gl.ONE);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);
    gl.uniformMatrix3fv(P1.u.R,false,[R[0],R[3],R[6],R[1],R[4],R[7],R[2],R[5],R[8]]);gl.uniform4fv(P1.u.cam,m.cam);gl.uniform3fv(P1.u.f,m.f);gl.uniform3fv(P1.u.u,m.u);
    const E=S.ear;if(E){gl.uniform4f(P1.u.ear,E.x,E.z,E.top,E.in);const q=this.ear.map(v=>1-v);gl.uniform4f(P1.u.lift,S.relax[0]*q[0],S.relax[0]*q[1],-S.relax[1]*q[0],-S.relax[1]*q[1]);}else gl.uniform4f(P1.u.ear,0,0,0,0);
    gl.uniform4fv(P1.u.rect,m.meta.rect);gl.uniform2fv(P1.u.lid,lid);gl.uniform3f(P1.u.e,S.er,0,S.eyes[0][2]);gl.uniform3fv(P1.u.tint,tint);gl.uniform1i(P1.u.A,0);gl.uniform1i(P1.u.L,2);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,idx.b);
    for(const[v,wt]of weights(m,this.yaw,this.pitch))for(const B of v.B?[0,1]:[0]){const W=wt*(v.B?(B?this.happy:1-this.happy):1);if(W<.004)continue;gl.clear(gl.DEPTH_BUFFER_BIT);gl.bindBuffer(gl.ARRAY_BUFFER,B?v.bufB:v.buf);const a=P1.a('h'),u=P1.a('uv');gl.enableVertexAttribArray(a);gl.enableVertexAttribArray(u);gl.vertexAttribPointer(a,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(u,2,gl.FLOAT,false,20,12);
      gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,v.L||v.A);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,B?v.B:v.A);
      gl.uniform4fv(P1.u.lr,v.L&&!B?v.lr:[0,0,0,0]);gl.uniform1f(P1.u.w,W);gl.colorMask(false,false,false,false);gl.depthFunc(gl.LESS);gl.drawElements(gl.TRIANGLES,idx.n,gl.UNSIGNED_SHORT,0);gl.colorMask(true,true,true,true);gl.depthFunc(gl.EQUAL);gl.drawElements(gl.TRIANGLES,idx.n,gl.UNSIGNED_SHORT,0);}
    gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.blendEquation(gl.FUNC_ADD);size(w,w);
    gl.useProgram(PC.p);bindQ(PC);gl.uniform4f(PC.u.box,0,0,1,1);gl.uniform2f(PC.u.k,w/fb.n,w/fb.n);gl.uniform1i(PC.u.A,0);gl.uniform1i(PC.u.B,1);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,fb.ts[1]);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,fb.ts[0]);gl.disable(gl.BLEND);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE_MINUS_DST_ALPHA,gl.ONE);
    // eyes, seen through the holes left in the fur
    gl.useProgram(PE.p);bindQ(PE);const toCam=v=>[v[0],m.u[1]*v[1]+m.u[2]*v[2],-(m.f[1]*v[1]+m.f[2]*v[2])];
    S.eyes.forEach((e,i)=>{const p=mul(R,e),q=[p[0],p[1]+m.cam[0],p[2]-m.cam[1]],z=dot(q,m.f),cx=q[0]*m.s/z,cy=dot(q,m.u)*m.s/z,r=S.er*m.s/z,sg=i?-1:1;
      const f=toCam(nrm(mul(R,[S.fwd[0]*sg,S.fwd[1],S.fwd[2]])));let g=nrm([this.gx-cx*.45,-this.gy,1.15]);g=cone(g,f,S===SPEC.dog||S===SPEC.cat?.46:.34);const o=1-.93*ss(.7,.97,lid[i]);eye(S,cx,cy,r*1.2,r*1.2,g,S.pu*this.pu,tint.map(v=>v*o),f);});
    gl.useProgram(PT.p);bindQ(PT);const br=1+.006*Math.sin(this.bob);gl.uniform4f(PT.u.box,0,-1+br,br,br);gl.uniform3fv(PT.u.tint,tint);gl.uniform1i(PT.u.A,0);gl.bindTexture(gl.TEXTURE_2D,this.bt||m.body);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    blit(this.x,w,w);}
}
// live eyes laid over a still picture
class Eyes{constructor(c,info){this.c=c;this.x=c.getContext('2d');this.i=info;this.g=info.eyes.map(()=>[0,0,1]);this.t=[0,0];this.pu=1;}
  step(dt,mx,my){const k=1-Math.exp(-dt*12);this.t[0]+=(mx-this.t[0])*k;this.t[1]+=(my-this.t[1])*k;}
  draw(asp,night){const S=SPEC.dog,w=this.c.width,h=this.c.height;size(w,h);gl.useProgram(PE.p);bindQ(PE);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);const R=this.i.R;
    this.i.eyes.forEach((e,i)=>{const sg=i?-1:1,v=nrm([S.fwd[0]*sg,S.fwd[1],S.fwd[2]]),f=nrm(R.map(r=>dot(r,v)));const g=cone(nrm([(this.t[0]-e[0])*7,-(this.t[1]-e[1])*7/asp,1]),f,.46);eye(S,e[0]*2-1,1-e[1]*2,e[2]*2.4,e[2]*2.4*asp,g,S.pu*this.pu,[1,1,1],f);});gl.enable(gl.BLEND);blit(this.x,w,h);}}
window.Pets={Pet,Eyes,SPEC};
})();
