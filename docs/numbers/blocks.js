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

// Pick against the same three projected faces as the vertex shader.
// Return the frontmost depth at the pointer, even for differently sized cubes.
function surfaceDepth(piece,x,y) {
  const dx=(x-piece.x)/piece.side, dy=(y-piece.y)/piece.side
  const axes=[[.84,-.27,.47],[-.54,-.42,.73],[0,.87,.49]]
  let depth=Infinity
  for (let i=0;i<3;i++) {
    const [ax,ay,az]=axes[i], [bx,by,bz]=axes[(i+1)%3]
    const [cx,cy,cz]=axes[(i+2)%3]
    const det=ax*by-ay*bx
    const u=((dx+cx/2)*by-(dy+cy/2)*bx)/det
    const v=((dy+cy/2)*ax-(dx+cx/2)*ay)/det
    if (Math.abs(u)<=.5 && Math.abs(v)<=.5) {
      depth=Math.min(depth,piece.z+piece.side*(az*u+bz*v-cz/2))
    }
  }
  return depth
}

const solidity=.82
function assembly(total,root=false) {
  const pieces=[]
  function fill(value,x,y,z,span,level) {
    const unit=1000n**BigInt(level)
    const count=Number(value/unit)
    for (let i=0;i<count;i++) {
      // Negative Z is up. Fill each hundred from back to front, then
      // start the next layer above it with its first row visible.
      const a=x+i%10*span, b=y-Math.floor(i/10)%10*span
      const layer=Math.floor(i/100)
      const c=z-layer*span
      pieces.push({x:.84*a-.54*b,y:-.27*a-.42*b+.87*c,z:.47*a+.73*b+.49*c,
        layer,span,level,tone:palette[level%palette.length]})
    }
    if (value%unit) {
      // Place the next smaller grid on the top face of the first cube
      // in the highest layer. Keep its footprint within that face.
      const step=span*solidity/10
      const top=z-(Math.floor((count-1)/100)+solidity/2)*span
      fill(value%unit,x-4.5*step,y+4.5*step,top-step/2,step,level-1)
    }
  }
  const level=Math.floor((String(root ? total : total-1n).length-1)/3)
  fill(total,0,0,0,1,level)
  const left=Math.min(...pieces.map(p=>p.x-.69*p.span))
  const right=Math.max(...pieces.map(p=>p.x+.69*p.span))
  const top=Math.min(...pieces.map(p=>p.y-.78*p.span))
  const bottom=Math.max(...pieces.map(p=>p.y+.78*p.span))
  const midDepth=(Math.min(...pieces.map(p=>p.z))+Math.max(...pieces.map(p=>p.z)))/2
  for (const p of pieces) {
    p.x-=(left+right)/2
    p.y-=(top+bottom)/2
    p.z-=midDepth
  }
  return {pieces,width:right-left,height:bottom-top,level}
}

function blockScene(n,renderer) {
  const root=assembly(n,true)
  const path=[{node:root,start:0}]
  let targets=[], viewportSize, currentStep
  const scene={frame,pick,max:n===1n ? 0 : root.level+1}

  function choose(step,piece) {
    const entry=path[step]
    entry.focus=piece
    path.length=step+1
    entry.children=piece.level ? assembly(1000n**BigInt(piece.level)) : null
    if (entry.children) path.push({node:entry.children,start:entry.start+1})
    scene.max=n===1n ? 0 : entry.start+piece.level+1
  }

  function frame(w,h,zoom) {
    viewportSize=Math.min(w,h)
    let step=0
    while (true) {
      const entry=path[step]
      if (!entry.focus) {
        const front=entry.node.pieces.reduce((a,b)=>b.level===entry.node.level && b.z<a.z ? b : a)
        choose(step,front)
      }
      if (!path[step+1] || path[step+1].start>zoom) break
      step++
    }
    currentStep=step
    const {node,focus,start}=path[step]
    const f=clamp(zoom-start)
    const fit=a=>.91*Math.min(w/a.width,h/a.height)
    const scale=node.snapshot ? viewportSize : fit(node)
    const next=path[step].children
    const initial=scale*focus.span*solidity
    const final=focus.level ? fit(next)*10 : Math.max(initial,viewportSize*.28)
    const shift=smooth(f)
    const size=initial*(final/initial)**shift
    targets=[]
    function draw(x,y,z,side,p,tone=p.tone,edge=1) {
      if (side<.15 || Math.abs(x)>w/2+side || Math.abs(y)>h/2+side) return
      renderer.add(x,y,z,side,tone,edge)
      targets.push({x,y,z,side,p,tone,edge})
    }
    for (const p of node.pieces) {
      const cx=focus.x*scale*(1-shift), cy=focus.y*scale*(1-shift)
      const cz=focus.z*scale*(1-shift)
      if (f && p===focus && p.level) {
        const split=smooth((f-.1)/.78)
        const tint=p.tone.map((v,i)=>mix(v,next.pieces[0].tone[i],split))
        const unit=size/10
        const lift=.4*Math.sin(Math.PI*f)**2
        for (const child of next.pieces) {
          const dz=(4.5-child.layer)*lift
          draw(cx+child.x*unit,cy+(child.y+.87*dz)*unit,cz+(child.z+.49*dz)*unit,
            unit*mix(1,solidity,split),child,tint,split)
        }
        continue
      }
      const dx=p.x-focus.x, dy=p.y-focus.y
      const ratio=size/initial*scale
      // Keep neighbouring units in view on the last step. Only move them
      // apart when the selected block needs space to unfold.
      const clearance=focus.level && f ?
        (smooth(f/.68)*size*.92+smooth((f-.64)/.36)*Math.hypot(w,h))/(Math.hypot(dx,dy)||1) : 0
      draw(cx+dx*(ratio+clearance),cy+dy*(ratio+clearance),cz+(p.z-focus.z)*ratio,
        p.span*solidity*ratio,p,p.tone,mix(p.edge ?? 1,1,shift))
    }
  }

  function pick(x,y,zoom) {
    let hit,depth=Infinity,nearest=Infinity
    for (const target of targets) {
      const d=surfaceDepth(target,x,y)
      const distance=Math.hypot(x-target.x,y-target.y)
      if (d<depth || (depth===Infinity && distance<nearest)) {
        hit=target
        depth=d
        nearest=distance
      }
    }
    if (!hit) return
    if (zoom===path[currentStep].start) {
      choose(currentStep,hit.p)
    } else {
      // A tap during a split starts from the actual visible geometry. Keep
      // earlier steps so that travelling backwards retraces the same path.
      const pieces=targets.map(t=>({
        x:t.x/viewportSize,y:t.y/viewportSize,z:t.z/viewportSize,
        span:t.side/(solidity*viewportSize),level:t.p.level,tone:t.tone,edge:t.edge
      }))
      path.length=currentStep+1
      path.push({node:{pieces,snapshot:true},start:zoom})
      choose(currentStep+1,pieces[targets.indexOf(hit)])
    }
  }
  return scene
}
