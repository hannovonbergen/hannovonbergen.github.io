// Orthographic side view, looking down slightly so the back of the pile
// remains visible. Coordinates delivered to the GPU are in screen pixels.
function pileRenderer(gl) {
  const program=gl.createProgram()
  function compile(type,source) {
    const shader=gl.createShader(type)
    gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  compile(gl.VERTEX_SHADER,`
    layout(location=0) in vec3 position;
    layout(location=1) in vec3 tint;
    layout(location=2) in vec3 detail;
    uniform vec4 screen;
    out vec3 color;
    out vec2 uv;
    flat out float kind;
    void main() {
      vec3 p=position;
      gl_Position=vec4(screen.w+2.*p.x/screen.x, -.58+2.*(.949*p.y-.315*p.z)/screen.y,
        -(.949*p.z+.315*p.y)/(4.*screen.x),1.);
      gl_PointSize=detail.z*screen.z;
      color=tint;
      uv=detail.xy;
      kind=detail.z;
    }`)
  compile(gl.FRAGMENT_SHADER,`
    in vec3 color;
    in vec2 uv;
    flat in float kind;
    out vec4 result;
    float noise(vec2 p) {
      vec3 q=fract(vec3(p.xyx)*.1031);
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    void main(){
      if (kind>0.) {
        vec2 p=gl_PointCoord*2.-1.;
        float r=dot(p,p);
        if (r>1.) discard;
        vec3 n=vec3(p,sqrt(1.-r));
        float d=max(0.,dot(n,normalize(vec3(-.5,-.7,.88))));
        result=vec4(color*(.53+.62*d)+.32*pow(d,17.),1.);
      } else if (kind< -1.5) {
        float a=max(0.,1.-length(uv*2.-1.));
        result=vec4(0.,.065,.044,.48*a*a);
      } else if (kind< -.5) {
        vec2 g=floor(uv*160.);
        float sand=noise(g);
        float glint=step(.973,sand);
        result=vec4(color*(.79+.41*sand)+.2*glint,1.);
      } else {
        vec2 edge=min(uv,1.-uv);
        float bevel=1.-smoothstep(.0,.052,min(edge.x,edge.y));
        result=vec4(color+bevel*(uv.x+uv.y<1. ? .19 : -.16),1.);
      }
    }`)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  const screen=gl.getUniformLocation(program,'screen')
  const vao=gl.createVertexArray(), buffer=gl.createBuffer()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  for(let i=0;i<3;i++) {
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,12*i)
  }
  gl.bindVertexArray(null)
  const data=new Float32Array(9*40000)
  let length=0
  function vertex(x,y,z,c,u,v,kind) {
    data[length++]=x;data[length++]=y;data[length++]=z
    data[length++]=c[0];data[length++]=c[1];data[length++]=c[2]
    data[length++]=u;data[length++]=v;data[length++]=kind
  }
  const corners=[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]
  function shadow(x,z,r) {
    for(const [u,v] of corners) vertex(x+(u-.5)*r*2,0,z+(v-.5)*r*2,palette[0],u,v,-2)
  }
  function cube(body,s,tone) {
    const {position:p,quaternion:q}=body
    const basis=[q.vmult(new BlockPhysics.Vec3(1,0,0)),q.vmult(new BlockPhysics.Vec3(0,1,0)),q.vmult(new BlockPhysics.Vec3(0,0,1))]
    for(let i=0;i<3;i++) {
      const n=basis[i], a=basis[(i+1)%3], b=basis[(i+2)%3]
      const sign=n.y*.315+n.z*.949>=0?1:-1
      const light=.76+.4*sign*(n.y*.85-n.x*.46+n.z*.25)
      const c=tone.map(v=>v*light)
      for(const [u,v] of corners) {
        const x=u-.5,y=v-.5
        vertex((p.x+n.x*sign*.5+a.x*x+b.x*y)*s,(p.y+n.y*sign*.5+a.y*x+b.y*y)*s,
          (p.z+n.z*sign*.5+a.z*x+b.z*y)*s,c,u,v,0)
      }
    }
  }

  // A rounded cone with shallow radial furrows. Only its radius is scaled
  // with volume; the surface never has to store the individual grains.
  const rings=25, segments=80
  const mesh=[]
  for(let i=0;i<=rings;i++) for(let j=0;j<=segments;j++) {
    const r=i/rings, a=2*Math.PI*j/segments
    const ridge=.026*Math.sin(7*a+.5)+.013*Math.sin(17*a+2*r)+.01*Math.sin(31*a)
    const x=r*Math.cos(a)*(1+ridge), z=r*Math.sin(a)*(1+ridge)
    const y=.74*(1-r**1.25)
    const light=.93-.26*Math.cos(a)*r**.25+.06*Math.sin(17*a)*r+.05*Math.sin(7*a)+.11*(1-r)
    mesh.push({x,y,z,c:[light,.66*light,.225*light]})
  }
  function mound(radius) {
    for(let i=0;i<rings;i++) for(let j=0;j<segments;j++) {
      const k=i*(segments+1)+j
      for(const index of [k,k+1,k+segments+1,k+1,k+segments+2,k+segments+1]) {
        const {x,y,z,c}=mesh[index]
        vertex(x*radius,y*radius,z*radius,c,x,z,-1)
      }
    }
  }
  function particle(x,y,z,diameter,c) {
    vertex(x,y,z,c,0,0,Math.max(1.3,diameter))
  }
  function draw(w,h,objects,scale,radius,blend,center,stream) {
    const dpr=Math.min(2,devicePixelRatio)
    if(gl.canvas.width!==Math.round(w*dpr)) gl.canvas.width=Math.round(w*dpr)
    if(gl.canvas.height!==Math.round(h*dpr)) gl.canvas.height=Math.round(h*dpr)
    gl.viewport(0,0,gl.canvas.width,gl.canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.useProgram(program)
    gl.bindVertexArray(vao)
    gl.uniform4f(screen,w,h,dpr,2*center/w-1)
    length=0
    const {bodies,grains}=objects
    if(radius) shadow(0,0,radius*1.6)
    for(const b of bodies) shadow(b.position.x*scale,b.position.z*scale,scale*1.5)
    for(const p of grains) if(p.y<1) shadow(p.x*scale,p.z*scale,scale*1.3)
    const shadowEnd=length/9
    bodies.forEach((b,i)=>cube(b,scale,palette[i%5]))
    if (radius) mound(radius)
    const solidEnd=length/9
    const tones=palette.map(tone=>tone.map((v,i)=>mix(v,palette[2][i],blend)))
    for(const p of grains) particle(p.x*scale,p.y*scale,p.z*scale,scale*(1-blend),tones[p.color])
    if (radius) stream(particle)
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
    gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,length),gl.DYNAMIC_DRAW)
    gl.disable(gl.DEPTH_TEST)
    gl.enable(gl.BLEND)
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
    gl.drawArrays(gl.TRIANGLES,0,shadowEnd)
    gl.disable(gl.BLEND)
    gl.enable(gl.DEPTH_TEST)
    gl.drawArrays(gl.TRIANGLES,shadowEnd,solidEnd-shadowEnd)
    gl.drawArrays(gl.POINTS,solidEnd,length/9-solidEnd)
    gl.bindVertexArray(null)
  }
  function dispose() {
    gl.deleteVertexArray(vao)
    gl.deleteBuffer(buffer)
    gl.deleteProgram(program)
  }
  return {draw,dispose}
}
