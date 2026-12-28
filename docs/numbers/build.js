// Heights and diameters in centimetres. The illustrations are examples,
// with the same vertical scale as a stack of 1 cm blocks beside them.
function referenceObjects() {
  const globe=(light,dark,detail='')=>`
    <defs><radialGradient id="globe" cx=".3" cy=".25" r=".8">
      <stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/>
    </radialGradient></defs>
    <circle cx="50" cy="50" r="50" fill="url(#globe)"/>${detail}`
  const mountain=`<path fill="#8bbecb" d="M0 100 48 0l52 100Z"/><path fill="#48778e" d="M48 0 42 73 29 100H100Z"/><path fill="#fffdf3" d="M48 0 22 54 38 44 43 57 54 39 75 52Z"/>`
  const stars=Array.from({length:130},(_,i)=>{
    const a=2.4*i,r=Math.sqrt(i)*4.2
    return '<circle fill="#ffefc3" r="'+(.5+i%4*.25)+'" cx="'+(50+r*Math.cos(a))+'" cy="'+(50+r*Math.sin(a))+'"/>'
  }).join('')
  return [
    [.1,t('Poppy seed','Mohnkorn'),'<circle cx="50" cy="50" r="50" fill="#303345"/><ellipse cx="32" cy="24" rx="14" ry="9" fill="#888a99"/>'],
    [.5,t('Lentil','Linse'),globe('#ffc755','#c35826')],
    [1,t('Ladybug','Marienkäfer'),`
      <ellipse cx="50" cy="24" rx="26" ry="24" fill="#262635"/>
      <ellipse cx="50" cy="56" rx="42" ry="44" fill="#f45335"/>
      <path d="M50 14V99" stroke="#542827" stroke-width="4"/>
      <g fill="#282531"><circle cx="30" cy="37" r="9"/><circle cx="70" cy="37" r="9"/><circle cx="28" cy="66" r="10"/><circle cx="72" cy="66" r="10"/></g>
      <ellipse cx="32" cy="28" rx="14" ry="7" fill="#fff6" transform="rotate(-32 32 28)"/>`],
    [4,t('Strawberry','Erdbeere'),`
      <path fill="#f54a50" d="M50 17C-28-3 17 96 50 100 83 96 128-3 50 17"/>
      <path fill="#93d64d" d="M50 13 23 0 35 17 17 27 42 24 48 39 60 22 83 29 65 15 77 2Z"/>
      <path stroke="#ffe481" stroke-width="5" d="M26 40v3m9 12v3m17-12v3m19-11v3M60 62v3M44 76v3"/>`],
    [8,t('Apple','Apfel'),`
      <path d="M50 30Q46 10 54 1" stroke="#743918" stroke-width="6"/>
      <path fill="#94d952" d="M50 21Q59-7 88 4Q81 25 50 21"/>
      <path fill="#ef4a39" d="M50 28C-25-3 7 115 50 97 93 115 125-3 50 28"/>
      <ellipse cx="29" cy="44" rx="9" ry="13" fill="#ffb987"/>`],
    [18,t('Pencil','Bleistift'),`
      <rect x="43" width="14" height="85" rx="3" fill="#ff947a"/>
      <path fill="#ffca39" d="M43 12h14v72H43Z"/><path fill="#d88423" d="M53 12h4v72h-4Z"/>
      <path fill="#d2e3e1" d="M43 7h14v8H43Z"/><path fill="#ffd7a3" d="M43 84h14l-7 16Z"/><path fill="#313345" d="M47 93h6l-3 7Z"/>`,.14],
    [45,t('Beach ball','Wasserball'),globe('#fffdd6','#ffab38',`
      <path fill="#ef5d49" d="M7 25Q33 40 56 33 60 9 44 .4A50 50 0 0 0 7 25M56 33Q82 42 99 40A50 50 0 0 1 77 92Q77 57 56 33"/><path fill="#33add7" d="M56 33Q40 82 54 99A50 50 0 0 1 9 79Q27 46 56 33"/><circle fill="#fffde3" cx="56" cy="33" r="10"/>`)],
    [120,t('Scooter','Roller'),`
      <g fill="#242f43" stroke="#a3c4c7" stroke-width="3"><circle cx="15" cy="88" r="10"/><circle cx="86" cy="88" r="10"/></g>
      <path stroke="#ffba38" stroke-width="7" d="M15 88H68L83 67"/><path stroke="#d3e6ee" stroke-width="6" d="M86 88 71 5"/><path stroke="#f96d48" stroke-width="9" d="M56 5H86M80 57 85 81"/>`],
    [250,t('Door','Tür'),`
      <path fill="#fed899" d="M29 0H71V100H29Z"/><path fill="#a45733" d="M33 4H67V100H33Z"/>
      <path fill="#8bd4ed" d="M38 10H62V38H38Z"/><path stroke="#fff1d2" d="M50 10V38M38 24H62"/>
      <circle cx="61" cy="54" r="3" fill="#ffcf48"/>`,.42],
    [600,t('House','Haus'),`
      <path fill="#ffedc5" d="M10 100V40L50 9 90 40V100Z"/><path fill="#d84e38" d="M0 40 50 0 100 40V50L50 15 0 50Z"/>
      <path fill="#a55332" d="M41 100V67H59V100Z"/><path fill="#559abd" d="M17 56H34V77H17ZM66 56H83V77H66ZM41 31H59V48H41Z"/><circle cx="54" cy="84" r="2" fill="#ffcf58"/>`],
    [1200,t('Sailboat','Segelboot'),`
      <path stroke="#c48240" stroke-width="3" d="M50 0V91"/><path fill="#fff5ce" d="M46 7 10 78H46Z"/>
      <path fill="#ff9271" d="M54 26 85 78H54Z"/><path fill="#5fb8f3" d="M5 84H95L79 100H20Z"/>`,.9],
    [2500,t('Fir tree','Tanne'),`
      <path stroke="#bd7645" stroke-width="9" d="M50 71V100"/><path fill="#328a50" d="M50 21 15 89H85Z"/><path fill="#60b951" d="M50 9 22 66H78Z"/><path fill="#a1d961" d="M50 0 30 43H70Z"/>`,.7],
    [12000,t('Skyscraper','Hochhaus'),`
      <path fill="#70bbd1" d="M31 100V20H39V10H45V0H55V10H61V20H69V100Z"/><path fill="#376488" d="M54 100V20H69V100Z"/>
      <path stroke="#fff1b2" stroke-width="3" stroke-dasharray="4 4" d="M37 24V98M44 24V98M51 24V98M60 24V98"/>`,.38],
    [1e5,t('Mountain','Berg'),mountain],
    [8e5,t('High peak','Hochgebirge'),mountain],
    [3.48e8,t('Moon','Mond'),globe('#fffbdf','#968f99',`<g fill="#77748666"><circle cx="27" cy="42" r="11"/><circle cx="67" cy="24" r="14"/><circle cx="58" cy="78" r="9"/></g>`)],
    [1.276e9,t('Earth','Erde'),globe('#55cafa','#184295',`
      <path fill="#8ad365" d="M8 24 22 22 30 32 43 36 39 48 25 52 21 65 14 49 2 41ZM31 55 48 57 55 68 36 90 33 73 26 65ZM55 15 69 5 88 20 85 31 66 27 74 37 61 48 45 39ZM64 45 86 48 90 60 73 82 69 64 54 56Z"/>`)],
    [1.4e10,t('Jupiter','Jupiter'),globe('#ffe8b5','#b06647',`<path stroke="#f6dbac99" stroke-width="9" d="M9 29H91M4 50H96M12 75H88"/><ellipse fill="#b35938" cx="69" cy="65" rx="12" ry="6"/>`)],
    [1.4e11,t('Sun','Sonne'),globe('#fff886','#ff8121')],
    [9.461e22,t('Milky Way','Milchstraße'),globe('#fff7da','#31386e',stars)]
  ]
}

function measure(cm) {
  const units=[[9.461e17,t('ly','Lj')],[1e5,'km'],[100,'m'],[1,'cm'],[.1,'mm']]
  const [size,unit]=units.find(([size])=>size<=cm) || units.at(-1)
  const value=cm/size
  if (value>=1e7) {
    const exponent=Math.floor(Math.log10(value))
    const superscript=[...String(exponent)].map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')
    return (value/10**exponent).toLocaleString(locale(),{maximumSignificantDigits:2})+'×10'+superscript+' '+unit
  }
  return value.toLocaleString(locale(),{maximumSignificantDigits:4})+' '+unit
}

function buildScene(target,renderer) {
  const panel=$('#transport'), progress=$('#progress')
  const play=$('#pause'), speed=$('#speed')
  const art=document.createElement('div')
  art.id='comparison'
  const info=document.createElement('div')
  info.id='buildInfo'
  info.innerHTML='<div><span></span><small></small></div><div><span id="total"></span><small></small></div>'
  stage.append(art,info)
  panel.hidden=false
  const comparisons=comparisonScene(art,info.firstChild)
  const limit=Number(target)
  const simulation=pouring(limit)
  const painter=pileRenderer(renderer.gl)
  const cutoff=timeAt(limit)
  const duration=cutoff+1.65
  let time=0, rate=1, running=false, tick, previous
  // Fixed stream samples give the same paths when scrubbing backwards.
  const spray=Array.from({length:520},(_,i)=>({
    phase:i/520,angle:i*2.399963,spread:.4+.6*Math.sin(i*17)**2,
    speed:1.04+.28*Math.sin(i*24),tone:i%7===0?palette[1]:palette[2]
  }))
  function controls() {
    play.textContent=running?'Ⅱ':time===duration?'↶':'▶'
    label(play,running?t('Pause','Pause'):time===duration?t('Replay','Wiederholen'):t('Play','Start'))
    speed.textContent=rate+'×'
    progress.value=time/duration
  }
  function advance(now) {
    if (!running) return
    if (previous!==undefined) time=Math.min(duration,time+Math.min(.1,(now-previous)/1000)*rate)
    previous=now
    progress.value=time/duration
    cameraResize()
    if (time===duration) pause()
    else tick=requestAnimationFrame(advance)
  }
  function pause() {
    running=false
    cancelAnimationFrame(tick)
    controls()
  }
  function toggle() {
    if (running) return pause()
    if (time===duration) time=0
    running=true
    previous=undefined
    controls()
    tick=requestAnimationFrame(advance)
  }
  play.onclick=toggle
  $('#replay').onclick=()=>{ pause(); time=0; toggle() }
  speed.onclick=()=>{ rate=rate===1?2:rate===2?5:1; controls() }
  progress.oninput=()=>{
    time=duration*Number(progress.value)
    pause()
    cameraResize()
  }
  label(progress,t('Building progress','Baufortschritt'))
  label(speed,t('Change speed','Tempo ändern'))
  label($('#replay'),t('Start again','Neu starten'))
  $('#message').textContent=t('Each little block is 1 cm wide','Jeder kleine Würfel ist 1 cm breit')

  function frame(w,h) {
    const done=time===duration
    const amount=Math.min(limit,quantityAt(time))
    const count=time>=cutoff?target:BigInt(Math.floor(amount))
    const blend=limit<heapOnly?0:smooth((amount-heapStart)/(heapOnly-heapStart))
    const objects=simulation.at(time)
    const root=Math.cbrt(Math.max(1,amount))
    // Packing fraction ~0.64. The cone profile integrates to
    // pi * 0.74 * 1.25 / 3.25 times the cube of its radius.
    const deposited=Math.min(limit,quantityAt(time-.46))
    const pileRadius=Math.cbrt(1.75*deposited)
    // Give the pile room to grow between camera pullbacks. Advance the
    // camera smoothly by a factor of two, starting just before the rim.
    const stops=Math.max(0,Math.log2(pileRadius/8))
    const pullback=8*2**(Math.floor(stops)+smooth((stops%1)/.65))
    const halfWidth=mix(1.6+1.47*root,1.08*pullback,blend)
    const height=mix(5.5+1.23*root,1.63*pullback,blend)
    const {scale,center}=comparisons(w,h,root,halfWidth,height,pileRadius*blend)
    const radius=pileRadius*scale*blend

    painter.draw(w,h,objects,scale,radius,blend,center,particle=>{
      // A packet falls along a ballistic arc, then skitters down the
      // surface. Grains already airborne finish after the inlet closes.
      for (const sample of spray) {
        const {phase,angle,spread,speed,tone}=sample
        const age=((time*speed+phase)%1)/speed
        if (time-age>cutoff || time-age<timeAt(heapStart) || phase>blend) continue
        const fall=.46
        const slide=clamp((age-fall)*speed/(1-fall*speed))
        const dist=spread*(.065+.92*slide**1.4)
        const x=dist*Math.cos(angle),z=dist*Math.sin(angle)
        const surface=.74*(1-dist**1.25)
        const lift=age<fall ? Math.max(.5,h*.84/radius-surface)*(1-(age/fall)**2) : .064*Math.abs(Math.sin(16*slide))*(1-slide)
        const diameter=clamp(radius*.049,2.5,7)*spread*(1-slide**5)
        particle(radius*x,radius*(surface+lift)+diameter*.5,radius*z,diameter,tone)
      }
    })
    const total=info.lastChild.firstChild
    const caption=info.lastChild.lastChild
    const value=String(count)
    if (value.length<=(w<490 ? 9 : 13)) {
      total.textContent=format(count)
    } else {
      const lead=value[0]+t('.',',')+value.slice(1,4)
      total.innerHTML='≈ '+lead+' × 10<sup>'+(value.length-1)+'</sup>'
    }
    caption.textContent=done?t('All blocks added','Alle Würfel da'):
      count===1n?t('block','Würfel'):t('blocks','Würfel')
  }
  if (reducedMotion.matches) { time=duration; controls() }
  else toggle()
  return {frame,toggle,dispose() { pause(); painter.dispose() }}
}

// A shared centimetre scale and ground plane keep the comparisons tied to
// the pile. Retain the same SVG nodes as the camera passes each milestone.
function comparisonScene(container,caption) {
  const refs=referenceObjects()
  const ruler='<path stroke="#ffe096" stroke-width="4" d="M37 2H63M50 2V98M37 98H63"/><path stroke="#ffe096" stroke-width="2" d="M50 25H57M50 75H57"/>'
  // Bridge the gaps between astronomical objects with measured distances.
  for (let power=4;power<=35;power++) {
    for (const factor of [1,3]) {
      const cm=factor*10**power
      if (refs.every(([other])=>Math.max(other/cm,cm/other)>1.9)) {
        refs.push([cm,t('Distance','Strecke'),ruler,.26])
      }
    }
  }
  refs.sort((a,b)=>a[0]-b[0])
  const entries=refs.map(([cm,name,image,width=1],index)=>{
    const node=document.createElement('div')
    node.className='reference'
    node.setAttribute('role','img')
    node.setAttribute('aria-label',name+' · '+measure(cm))
    node.innerHTML='<svg viewBox="0 0 100 100">'+image.replaceAll('globe','globe'+index)+'</svg>'
    return {cm,name,node,width}
  })
  let last=-1, reserved=0, changed=0, previousWidth=0
  function group(i) { return entries.slice(Math.max(0,i-2),i+2) }
  function breadth(items) { return items.reduce((sum,o)=>sum+o.cm*o.width,0) }
  return (w,h,root,halfWidth,height,radius)=>{
    const gap=clamp(w*.016,5,10)
    const i=entries.findLastIndex(o=>o.cm<=root*1.25)
    const items=group(i)
    if (i!==last) {
      changed=performance.now()
      previousWidth=last===i-1 && !reducedMotion.matches ? reserved : breadth(items)
      const incoming=items.filter(o=>!o.node.isConnected)
      container.replaceChildren(...items.map(o=>o.node))
      if (last>=0 && !reducedMotion.matches) {
        for(const o of incoming) o.node.animate([{opacity:0},{opacity:1}],{duration:280})
      }
      caption.replaceChildren(...items.slice(-2).reverse().map(({name,cm})=>{
        const item=document.createElement('div')
        item.innerHTML=name+'<small>'+measure(cm)+'</small>'
        return item
      }))
      last=i
    }
    // Reserve room progressively as the next reference comes into view.
    const next=entries[i+1]
    const fraction=Math.log(root*1.25/entries[i].cm)/Math.log(next.cm/entries[i].cm)
    const ease=smooth((fraction-.63)/.37)
    const future=group(i+1)
    const span=mix(breadth(items),breadth(future),ease)
    const tallest=mix(next.cm,future.at(-1).cm,ease)
    // Keep the framing independent of individual bouncing or rolling bodies.
    // The particle pile packs more tightly than the rigid cubes.
    const settled=smooth((root-Math.cbrt(cubeLimit))/2)
    const room=Math.max(radius*1.05,halfWidth*(1-.28*settled))
    const separation=clamp(w*.023,7,20)
    const scale=Math.min(h*.78/height,h*.76/(.949*tallest),
      (w*.96-3*gap-separation)/(2*room+.949*span))
    const px=.949*scale
    reserved=mix(previousWidth,breadth(items),smooth((performance.now()-changed)/420))
    const center=(w+reserved*px+3*gap+separation)/2
    const reach=Math.max(radius,root*mix(1.38,.94,settled))
    let edge=center-reach*scale-separation
    const positions=[]
    for (const {cm,node,width:aspect} of items) {
      const size=cm*px
      const footprint=size*aspect
      positions.push(edge-footprint/2)
      node.style.cssText='left:'+(edge-footprint/2)+'px;top:'+h*.79+'px;width:'+size+'px;height:'+size+'px;--foot:'+footprint+'px'
      edge-=footprint+gap
    }
    // Centre captions below their objects with room for longer German names.
    const spacing=Math.min(w*.28,124)
    const leftLabel=clamp(positions[3],spacing/2,w-3*spacing)
    const rightLabel=clamp(positions[2],leftLabel+spacing,w-2*spacing)
    caption.firstChild.style.left=leftLabel+'px'
    caption.lastChild.style.left=rightLabel+'px'
    caption.parentNode.lastChild.style.left=clamp(center,rightLabel+spacing*1.17,w-spacing*.8)+'px'
    container.style.setProperty('--floor',h*.79+'px')
    return {scale,center}
  }
}
