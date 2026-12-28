// Fixed steps make pause, replay and scrubbing independent of display refresh.
// Lengths are centimetres. Gravity is slowed to make the impacts visible.
const cubeLimit=120, heapStart=950, heapOnly=1800
const quantityAt=t=>t<=0 ? 0 : t<=3.8 ? t/.38 : 10**(t<=12 ? 1+(t-3.8)/4.1 : 3+(t-12)/2.45)
const timeAt=n=>n<=10 ? .38*n : 3.8+4.1*Math.min(Math.log10(n)-1,2)+2.45*Math.max(Math.log10(n)-3,0)

function pouring(target) {
  const {Body,Box,Vec3,Plane,World,SAPBroadphase}=BlockPhysics
  const side=new Box(new Vec3(.5,.5,.5))
  const dt=1/90
  let world,bodies,grains,ticks,seed
  function random() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  function reset() {
    seed=113
    ticks=0
    grains=[]
    bodies=[]
    world=new World({gravity:new Vec3(0,-39,0),allowSleep:true})
    world.broadphase=new SAPBroadphase(world)
    world.solver.iterations=10
    world.defaultContactMaterial.friction=.58
    world.defaultContactMaterial.restitution=.19
    const floor=new Body({mass:0,shape:new Plane()})
    floor.quaternion.setFromEuler(-Math.PI/2,0,0)
    world.addBody(floor)
  }
  function release() {
    const i=bodies.length
    const b=new Body({mass:1,shape:side,linearDamping:.45,angularDamping:.55,
      sleepSpeedLimit:.18,sleepTimeLimit:.45})
    // Widen the inlet as the rate increases so new cubes don't overlap
    // and launch their neighbours out of the scene.
    const spacing=1.25+.39*smooth(i/55)
    b.position.set((i%3-1)*spacing+random()*.12,4.4+.9*Math.cbrt(i),
      (Math.floor(i/3)%3-1)*spacing)
    b.velocity.set(random()*1.9-.95,-1.7,random()*1.7-.85)
    b.quaternion.setFromEuler(random(),random()*3,random())
    b.angularVelocity.set(random()*5-2.5,random()*4-2,random()*6-3)
    world.addBody(b)
    bodies.push(b)
  }
  function convert() {
    grains=bodies.map(({position:p,velocity:v},i)=>({
      x:p.x,y:p.y,z:p.z,vx:v.x,vy:v.y,vz:v.z,color:i%5
    }))
    bodies=[]
    world=null
  }

  // Position-based granular contacts, with a spatial hash instead of
  // comparing every grain with every other grain. No angular state.
  const cells=new Int32Array(65536), links=new Int32Array(heapOnly+8)
  const offsets=[]
  for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) for(let k=-1;k<=1;k++) offsets.push(i+j*64+k*4096)
  function stepGrains(count) {
    while (grains.length<count) {
      const i=grains.length
      const angle=i*2.4, r=random()*Math.cbrt(count)*.31
      grains.push({x:Math.cos(angle)*r,y:2.9+Math.cbrt(count)*1.13+random()*2,z:Math.sin(angle)*r,
        vx:random()*2-1,vy:-5,vz:random()*2-1,color:i%5})
    }
    for (const p of grains) {
      p.ox=p.x; p.oy=p.y; p.oz=p.z
      p.contact=false
      p.vy-=48*dt
      p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt
    }
    for(let pass=0;pass<3;pass++) {
      cells.fill(-1)
      for(let i=0;i<grains.length;i++) {
        const p=grains[i]
        const cell=Math.floor(p.x)+64*Math.floor(p.y)+4096*Math.floor(p.z)
        for(const offset of offsets) {
          for(let j=cells[(cell+offset)&65535];j>=0;j=links[j]) {
            const q=grains[j]
            const x=p.x-q.x,y=p.y-q.y,z=p.z-q.z
            const d2=x*x+y*y+z*z
            if (d2>=1 || !d2) continue
            q.contact=p.contact=true
            const correction=.5*(1/Math.sqrt(d2)-1)
            p.x+=x*correction; p.y+=y*correction; p.z+=z*correction
            q.x-=x*correction; q.y-=y*correction; q.z-=z*correction
          }
        }
        links[i]=cells[cell&65535]
        cells[cell&65535]=i
      }
      for(const p of grains) p.y=Math.max(.5,p.y)
    }
    for(const p of grains) {
      // Static friction resists the outward pressure of the grains above.
      if (p.y<=.501) {
        const d=Math.hypot(p.x-p.ox,p.z-p.oz)
        const slip=Math.min(1,.018/(d || 1))
        p.x=mix(p.x,p.ox,slip)
        p.z=mix(p.z,p.oz,slip)
      }
      const friction=p.contact ? .7 : .99
      p.vx=clamp((p.x-p.ox)/dt,-7,7)*friction
      p.vy=clamp((p.y-p.oy)/dt,-19,5)*.995
      p.vz=clamp((p.z-p.oz)/dt,-7,7)*friction
    }
  }
  function at(time) {
    if (time>=timeAt(heapOnly) && target>=heapOnly) return {bodies:[],grains:[]}
    const end=Math.floor(time/dt)
    if (ticks===undefined || end<ticks) reset()
    while (ticks<end) {
      const count=Math.floor(Math.min(target,quantityAt(++ticks*dt),heapOnly))
      if (count<=cubeLimit) {
        while (bodies.length<count) release()
        world.step(dt)
      } else {
        if (world) convert()
        stepGrains(count)
      }
    }
    return {bodies,grains}
  }
  return {at}
}
