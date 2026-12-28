// A single GL context survives number changes and switching between views.
const viewport = document.createElement('canvas')
viewport.tabIndex=0
const zoomSlider=document.querySelector('#depth')
let gpu
function prepareRenderer() {
  try {
    gpu=createRenderer(viewport)
  } catch (error) {
    console.error(error)
    gpu=null
  }
}
prepareRenderer()
viewport.addEventListener('webglcontextlost',event=>{
  event.preventDefault()
  cancelAnimationFrame(animation)
  scene?.dispose?.()
  gpu=scene=null
})
viewport.addEventListener('webglcontextrestored',()=>{
  prepareRenderer()
  render()
})
let scene,zoom=0,goal=0,animation
const pointers=new Map()
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')

function cameraResize() {
  if (!scene) return
  const w=viewport.clientWidth,h=viewport.clientHeight
  if (!w || !h) return
  scene.frame(w,h,zoom)
  gpu.draw(w,h,view==='dots')
  if (view==='build') return
  zoomSlider.max=scene.max
  zoomSlider.value=zoom
  document.querySelector('#far').disabled=zoom<=0
  document.querySelector('#all').disabled=zoom<=0
  document.querySelector('#near').disabled=zoom>=scene.max
  viewport.style.cursor=zoom>=scene.max?'zoom-out':'zoom-in'
}

function mountCamera(n) {
  cancelAnimationFrame(animation)
  scene?.dispose?.()
  document.querySelector('#transport').hidden=true
  pointers.clear()
  scene=null
  zoom=goal=0
  document.querySelector('#zoom').hidden=true
  if (view==='beads') return
  if (!n || !gpu) {
    stage.textContent=!n?t('Nothing here yet','Noch nichts da'):
      t('WebGL 2 unavailable. Try Beads.','WebGL 2 fehlt. Probiere Perlen.')
    return
  }
  stage.append(viewport)
  if (view==='build') {
    label(viewport,t('Growing pile of 1 cm blocks','Wachsender Stapel aus 1-cm-Würfeln'))
    viewport.style.cursor='pointer'
    scene=buildScene(n,gpu)
    return
  }
  scene=view==='dots'?dotScene(n,gpu):blockScene(n,gpu)
  label(viewport,t('Tap, scroll or pinch to zoom','Tippen, scrollen oder mit zwei Fingern zoomen'))
  zoomSlider.max=scene.max
  label(zoomSlider,'Zoom')
  label(document.querySelector('#near'),t('Zoom in','Vergrößern'))
  label(document.querySelector('#far'),t('Zoom out','Verkleinern'))
  label(document.querySelector('#all'),t('Show all','Alles zeigen'))
  document.querySelector('#zoom').hidden=!scene.max
  // Start close enough to see the marbles, then pull back without replacing
  // the field. Direct manipulation always takes over from the animation.
  if (view==='dots' && n>=100n && !reducedMotion.matches) {
    zoom=scene.max
    glide(0)
  }
}

function seek(value) {
  cancelAnimationFrame(animation)
  zoom=goal=clamp(value,0,scene.max)
  cameraResize()
}

function glide(value) {
  cancelAnimationFrame(animation)
  goal=clamp(value,0,scene.max)
  if (reducedMotion.matches) return seek(goal)
  const start=performance.now(),from=zoom
  const duration=Math.min(20000,320+920*Math.abs(goal-from))
  function update(now) {
    const f=clamp((now-start)/duration)
    zoom=f===1?goal:mix(from,goal,smooth(f))
    cameraResize()
    if(f<1) animation=requestAnimationFrame(update)
  }
  animation=requestAnimationFrame(update)
}

document.querySelector('#near').onclick=()=>glide(Math.floor(goal)+1)
document.querySelector('#far').onclick=()=>glide(Math.ceil(goal)-1)
document.querySelector('#all').onclick=()=>glide(0)
zoomSlider.oninput=()=>seek(+zoomSlider.value)
viewport.onkeydown=e=>{
  if (view==='build') {
    if (['Enter',' '].includes(e.key)) { e.preventDefault(); scene.toggle() }
    return
  }
  if (['Enter','+','ArrowUp'].includes(e.key)) glide(Math.floor(goal)+1)
  else if (['-','ArrowDown'].includes(e.key)) glide(Math.ceil(goal)-1)
  else if (e.key==='Home') glide(0)
  else return
  e.preventDefault()
}
viewport.onwheel=e=>{
  if (view==='build') return
  e.preventDefault()
  if (!zoom) {
    const rect=viewport.getBoundingClientRect()
    scene.pick(e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2,zoom)
  }
  const delta=e.deltaY*(e.deltaMode===1?16:1)
  seek(zoom-clamp(delta*(e.ctrlKey ? .008 : .0015),-.18,.18))
}
let dragged=false
function separation() {
  const [a,b]=pointers.values()
  return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))
}
viewport.onpointerdown=e=>{
  if (e.button!==0) return
  if (view==='build') { scene.toggle(); return }
  cancelAnimationFrame(animation)
  goal=zoom
  viewport.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,e)
  if (pointers.size===2) {
    const [a,b]=pointers.values()
    const rect=viewport.getBoundingClientRect()
    scene.pick((a.clientX+b.clientX-rect.width)/2-rect.left,
      (a.clientY+b.clientY-rect.height)/2-rect.top,zoom)
  }
  dragged=pointers.size>1
}
viewport.onpointermove=e=>{
  const last=pointers.get(e.pointerId)
  if (!last) return
  const dx=e.clientX-last.clientX,dy=e.clientY-last.clientY
  if (!dragged && Math.hypot(dx,dy)<5) return
  dragged=true
  const before=pointers.size===2?separation():0
  pointers.set(e.pointerId,e)
  if (before) seek(zoom+Math.log(separation()/before)/Math.log(11))
  else if (scene.move) { scene.move(dx,dy); seek(zoom) }
  else seek(zoom-dy/viewport.clientHeight)
}
viewport.onpointercancel=e=>pointers.delete(e.pointerId)
viewport.onpointerup=e=>{
  if (!pointers.delete(e.pointerId) || dragged) return
  if (zoom>=scene.max) return glide(0)
  const rect=viewport.getBoundingClientRect()
  scene.pick(e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2,zoom)
  glide(zoom+1)
}
new ResizeObserver(cameraResize).observe(viewport)
