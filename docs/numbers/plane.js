// Fixed-point plane coordinates keep neighbouring dots distinct even when
// the whole field spans 10^50 dots. Only camera-relative positions reach GL.
function dotScene(n,renderer) {
  const level = Math.ceil(String(n-1n).length/2)
  const pitch=[1024n],capacity=[1n]
  for(let k=1;k<=level;k++){
    pitch.push(pitch[k-1]*11n)
    capacity.push(capacity[k-1]*100n)
  }
  function bounds(count,k) {
    if (!k) return [pitch[0],pitch[0]]
    const unit=capacity[k-1], step=pitch[k-1]
    const full=count/unit, remainder=count%unit
    const [w,h]=remainder ? bounds(remainder,k-1) : [0n,0n]
    return [full>=10n ? 10n*step : full*step+w,
      full/10n*step+(full%10n ? step : h)]
  }
  const [width,height]=bounds(n,level)
  const center=[width/2n,height/2n]
  let camera=center.slice(), pixel=1, base=1
  const max=Math.log(Math.max(Number(width),Number(height))/1024)/Math.log(11)
  let anchor=null
  // Follow an interior dot, not the empty gutter between four neighbouring
  // squares, when the slider is used without a pointer target.
  function middle(k,count) {
    if (!k) return [512n,512n]
    const full=Number(count/capacity[k-1])
    if (!full) return middle(k-1,count)
    const rows=Math.ceil(full/10)
    const i=Math.floor((rows-1)/2)*10+Math.floor((Math.min(10,full)-1)/2)
    const [x,y]=middle(k-1,capacity[k-1])
    return [x+BigInt(i%10)*pitch[k-1],y+BigInt(Math.floor(i/10))*pitch[k-1]]
  }
  const home=middle(level,n)
  function move(x,y) {
    camera[0]-=BigInt(Math.round(x/pixel))
    camera[1]-=BigInt(Math.round(y/pixel))
    anchor={point:camera.slice(),zoom:0,offset:[0,0]}
  }
  // Choose the closest occupied cell recursively. Tapping the gap between
  // two groups therefore never zooms into an empty part of the plane.
  function nearest(x,y,k,count) {
    if (!k) return [512n,512n]
    const step=pitch[k-1], unit=capacity[k-1]
    const last=Number((count-1n)/unit)
    const row=clamp(Number(y/step),0,Math.floor(last/10))
    const col=clamp(Number(x/step),0,Math.min(9,last-10*row))
    const a=BigInt(col)*step,b=BigInt(row)*step
    const rest=count-BigInt(row*10+col)*unit
    const [u,v]=nearest(x-a,y-b,k-1,rest<unit?rest:unit)
    return [a+u,b+v]
  }
  function pick(x,y,zoom) {
    const point=nearest(camera[0]+BigInt(Math.round(x/pixel)),camera[1]+BigInt(Math.round(y/pixel)),level,n)
    anchor={point,zoom,distance:Math.min(1,max-zoom),offset:point.map((p,i)=>Number(camera[i]-p)*pixel)}
  }
  function frame(w,h,zoom) {
    base=Math.min(.94*w/Number(width),.94*h/Number(height),110/1024)
    if (!anchor && zoom) anchor={point:home,zoom:0,offset:home.map((p,i)=>Number(center[i]-p)*base)}
    const end=Math.min(base*11**max,Math.min(w,h)*.54/1024)
    pixel=max ? base*(end/base)**(zoom/max) : base
    if (!zoom) {
      camera=center.slice()
      anchor=null
    } else if (anchor) {
      const t=1-smooth(Math.abs(zoom-anchor.zoom)/(anchor.distance || 1))
      camera=anchor.point.map((p,i)=>p+BigInt(Math.round(anchor.offset[i]*t/pixel)))
    }
    // A selected perimeter dot must be able to reach the centre. Limit
    // panning by the outermost dots, not by half the viewport width.
    const limits=[width,height]
    for (let i=0;i<2;i++) {
      if (camera[i]<512n) camera[i]=512n
      if (camera[i]>limits[i]-512n) camera[i]=limits[i]-512n
    }
    if (zoom>0 && zoom<.4 && anchor.zoom>zoom) {
      const t=smooth(zoom/Math.min(.4,anchor.zoom))
      camera=camera.map((p,i)=>center[i]+BigInt(Math.round(Number(p-center[i])*t)))
    }
    function visit(x,y,k,count,tone) {
      const size=Number(pitch[k])*pixel
      const left=Number(x-camera[0])*pixel, top=Number(y-camera[1])*pixel
      if (left>w/2 || top>h/2 || left+size< -w/2 || top+size< -h/2) return
      if (count===capacity[k] && (k<=1 || size<14)) {
        const side=k ? size*10/11 : size
        renderer.add(left+side/2,top+side/2,0,side,tone,k ? 10 : 1)
        return
      }
      const unit=capacity[k-1],step=pitch[k-1]
      const last=Number((count-1n)/unit)
      for(let i=0;i<=last;i++) {
        const childTone=k===level && k>1 ? palette[(i+2)%palette.length] : tone
        visit(x+BigInt(i%10)*step,y+BigInt(Math.floor(i/10))*step,k-1,
          i===last?count-BigInt(i)*unit:unit,childTone)
      }
    }
    visit(0n,0n,level,n,palette[2])
  }
  return {frame,pick,move,max}
}
