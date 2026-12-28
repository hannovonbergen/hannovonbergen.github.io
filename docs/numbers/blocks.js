// Orthographic camera. X and Y recede along the tabletop, Z goes down.
const colors = ['#52dba3', '#ff765d', '#ffca45', '#54bafa', '#b490ff']
const palette = colors.map(hex => [1,3,5].map(i => parseInt(hex.slice(i,i+2),16)/255))
const mix = (a,b,f) => a+(b-a)*f
const clamp = (x,lo=0,hi=1) => Math.min(hi,Math.max(lo,x))
const smooth = x => clamp(x)**2*(3-2*clamp(x))

// One instanced draw per frame. Positions are relative to the camera in CSS
// pixels, so even the deepest zoom doesn't depend on GPU world precision.
function createRenderer(canvas) {
  const gl = canvas.getContext('webgl2',{alpha:true,antialias:true})
  if (!gl) return null
  const program = gl.createProgram()
  function shader(type,src) {
    const s = gl.createShader(type)
    gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(program,s)
    gl.deleteShader(s)
  }
  shader(gl.VERTEX_SHADER,`
    layout(location=0) in vec4 box;
    layout(location=1) in vec4 paint;
    uniform vec2 screen;
    uniform bool dots;
    out vec2 uv;
    flat out vec4 tone;
    flat out int face;
    flat out float size;
    void main(){
      vec2 corners[6]=vec2[](vec2(0,0),vec2(1,0),vec2(1,1),vec2(0,0),vec2(1,1),vec2(0,1));
      uv=corners[gl_VertexID%6];
      face=gl_VertexID/6;
      tone=paint;
      size=box.w;
      vec3 p;
      if(dots){
        p=vec3((uv-.5)*size,0.);
      }else{
        // Three front-facing quads of a solid cube. The camera never crosses an axis.
        vec3 q=(face==0?vec3(uv,0.):face==1?vec3(uv.x,0.,uv.y):vec3(0.,uv))*size-size*.5;
        p=mat3(vec3(.84,-.27,.47),vec3(-.54,-.42,.73),vec3(0.,.87,.49))*q;
      }
      p+=box.xyz;
      gl_Position=vec4(p.xy*vec2(2.,-2.)/screen,p.z/(32.*max(screen.x,screen.y)),1.);
    }`)
  shader(gl.FRAGMENT_SHADER,`
    in vec2 uv;
    flat in vec4 tone;
    flat in int face;
    flat in float size;
    uniform bool dots;
    out vec4 color;
    void main(){
      if(dots){
        // Resolve a patch of tiny spheres analytically down to its average
        // coverage, instead of aliasing subpixel dots into stripes.
        vec2 st=uv*tone.a;
        vec2 p=(fract(st)-.5)*2.;
        float r=length(p);
        float px=tone.a/size;
        float z=sqrt(max(0.,1.-dot(p,p)));
        vec3 norm=normalize(vec3(p,z));
        float light=max(0.,dot(norm,normalize(vec3(-.48,-.64,.72))));
        float shine=pow(max(0.,dot(norm,normalize(vec3(-.32,-.4,1.)))),40.);
        vec3 rgb=tone.rgb*(.54+.62*light)+vec3(.85*shine+.13*pow(1.-z,3.));
        float edge=1.-smoothstep(.88-px,.88+px,r);
        float shadow=1.-smoothstep(.58,1.04,length(p-vec2(.06,.13)));
        float detail=smoothstep(.55,3.8,size/tone.a);
        color=mix(vec4(tone.rgb*.61,.86),vec4(rgb*edge,edge+(1.-edge)*shadow*.55),detail);
      }else{
        vec2 edge=min(uv,1.-uv);
        float d=min(edge.x,edge.y);
        float bevel=1.-smoothstep(.0,min(.065,2.4/size),d);
        float shade=face==0?1.12:face==1?.91:.66;
        vec3 rgb=tone.rgb*(shade+.065*(1.-uv.y-uv.x));
        rgb+=face==0?.09:.015;
        rgb+=tone.a*bevel*(uv.x+uv.y<1.?.22:-.19);
        color=vec4(rgb,1.);
      }
    }`)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const screen = gl.getUniformLocation(program,'screen')
  const dots = gl.getUniformLocation(program,'dots')
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  for(let i=0;i<2;i++){
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16)
    gl.vertexAttribDivisor(i,1)
  }
  let data = new Float32Array(32768)
  let length = 0
  function add(x,y,z,size,color,detail) {
    if (length === data.length) {
      const larger = new Float32Array(length*2)
      larger.set(data)
      data = larger
    }
    data[length++]=x
    data[length++]=y
    data[length++]=z
    data[length++]=size
    for (let i=0;i<3;i++) data[length++]=color[i]
    data[length++]=detail
  }
  function draw(w,h,flat) {
    const ratio = Math.min(2,devicePixelRatio)
    if (canvas.width !== Math.round(w*ratio) || canvas.height !== Math.round(h*ratio)) {
      canvas.width = Math.round(w*ratio)
      canvas.height = Math.round(h*ratio)
    }
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.uniform2f(screen,w,h)
    gl.uniform1i(dots,flat?1:0)
    if(flat) gl.disable(gl.DEPTH_TEST)
    else gl.enable(gl.DEPTH_TEST)
    gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,length),gl.DYNAMIC_DRAW)
    gl.drawArraysInstanced(gl.TRIANGLES,0,flat?6:18,length/8)
    length=0
  }
  return {add,draw}
}

// A level is a 10 × 10 × 10 assembly. Pack incomplete assemblies recursively
// into the next free slot so the small remainder occupies its actual volume.
function blockScene(n,renderer) {
  function assembly(total,root=false) {
    const pieces = []
    function fill(value,x,y,z,span,level) {
      const unit = 1000n ** BigInt(level)
      const count = Number(value/unit)
      for (let i=0;i<=count;i++) {
        const a=x+i%10*span, b=y+Math.floor(i/10)%10*span, c=z+Math.floor(i/100)*span
        if (i===count) {
          if (value%unit) fill(value%unit,a,b,c,span/10,level-1)
          break
        }
        pieces.push({x:.84*a-.54*b,y:-.27*a-.42*b+.87*c,z:.47*a+.73*b+.49*c,
          layer:c,span,unit,level,tone:palette[level%palette.length]})
      }
    }
    const level = Math.max(0, Math.floor((String(root ? total : total-1n).length-1)/3))
    fill(total,0,0,0,1,level)
    const left=Math.min(...pieces.map(p=>p.x-.69*p.span))
    const right=Math.max(...pieces.map(p=>p.x+.69*p.span))
    const top=Math.min(...pieces.map(p=>p.y-.78*p.span))
    const bottom=Math.max(...pieces.map(p=>p.y+.78*p.span))
    for (const p of pieces) {
      p.x-=(left+right)/2
      p.y-=(top+bottom)/2
      p.z-=7.605
    }
    return {pieces,width:right-left,height:bottom-top,level}
  }
  const path = [assembly(n,true)]
  const max = path[0].level + (n>1n ? 1 : 0)
  let targets = []
  function choose(step,index) {
    const node=path[step]
    const piece=node.pieces[index]
    if (!piece || node.focus===index) return
    node.focus=index
    path.length=step+1
    path.push(assembly(piece.unit))
  }
  function frame(w,h,zoom) {
    const step=Math.floor(zoom)
    for (let i=0;i<=step && i<max;i++) if (!path[i+1]) choose(i,0)
    const node=path[step]
    const focus=node.pieces[node.focus]
    const next=path[step+1]
    const f=zoom-step
    const fit=a=>.91*Math.min(w/a.width,h/a.height)
    const scale=fit(node)
    const shift=smooth(f)
    const gap=.18
    const initial=scale*(1-gap)
    const final=focus ? fit(next)*(focus.level ? 10 : 1-gap) : initial
    const size=initial*(final/initial)**shift
    targets=[]
    for (const p of node.pieces) {
      let x=p.x*scale, y=p.y*scale
      if (f && p===focus) {
        const split=smooth((f-.1)/.78)
        const tint=p.tone.map((v,i)=>mix(v,next.pieces[0].tone[i],split))
        const unit=p.level ? size/10 : size
        // Pull the ten layers apart first, then open the joints within
        // each layer. At either endpoint the positions match the next frame.
        const lift=.4*Math.sin(Math.PI*f)**2
        for (const child of next.pieces) {
          const dz=p.level ? (child.layer-4.5)*lift : 0
          const side=p.level ? unit*(1-gap*split) : size
          renderer.add(x*(1-shift)+child.x*unit,y*(1-shift)+(child.y+.87*dz)*unit,
            p.z*scale*(1-shift)+(child.z+.49*dz)*unit,side,tint,p.level?split:1)
        }
        continue
      }
      const side=size*p.span
      if (f) {
        const dx=p.x-focus.x, dy=p.y-focus.y
        const length=Math.hypot(dx,dy) || 1
        const spread=size/(1-gap)
        const clearance=smooth(f/.68)*size*.92 + smooth((f-.64)/.36)*Math.hypot(w,h)
        x=focus.x*scale*(1-shift)+dx*(spread+clearance/length)
        y=focus.y*scale*(1-shift)+dy*(spread+clearance/length)
      }
      if (side<.15) continue
      if (Math.abs(x)>w/2+side || Math.abs(y)>h/2+side) continue
      renderer.add(x,y,p.z*scale,side,p.tone,1)
      if (!f && step<max && p.level===node.level) targets.push({p,x,y,side})
    }
  }
  function pick(x,y,zoom) {
    if (!Number.isInteger(zoom) || !targets.length) return
    // Intersect an orthographic ray with the three visible faces.
    let hit, depth=Infinity
    for (const {p,x:cx,y:cy,side} of targets) {
      const dx=(x-cx)/side, dy=(y-cy)/side
      const u=dx*.84-dy*.27, v=-dx*.54-dy*.42, r=dy*.87
      const near=Math.max((-.5-u)/.47,(-.5-v)/.73,(-.5-r)/.49)
      const far=Math.min((.5-u)/.47,(.5-v)/.73,(.5-r)/.49)
      const distance=p.z+near*p.span
      if (near<=far && distance<depth) { hit=p; depth=distance }
    }
    if (hit && hit.level===path[zoom].level) choose(zoom,path[zoom].pieces.indexOf(hit))
  }
  return {frame,pick,max}
}
