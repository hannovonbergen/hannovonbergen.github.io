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
    [18,t('Pencil','Bleistift'),`
      <rect x="43" width="14" height="85" rx="3" fill="#ff947a"/>
      <path fill="#ffca39" d="M43 12h14v72H43Z"/><path fill="#d88423" d="M53 12h4v72h-4Z"/>
      <path fill="#d2e3e1" d="M43 7h14v8H43Z"/><path fill="#ffd7a3" d="M43 84h14l-7 16Z"/><path fill="#313345" d="M47 93h6l-3 7Z"/>`],
    [45,t('Beach ball','Wasserball'),globe('#fffdd6','#ffab38',`
      <path fill="#ef5d49" d="M7 25Q33 40 56 33 60 9 44 .4A50 50 0 0 0 7 25M56 33Q82 42 99 40A50 50 0 0 1 77 92Q77 57 56 33"/><path fill="#33add7" d="M56 33Q40 82 54 99A50 50 0 0 1 9 79Q27 46 56 33"/><circle fill="#fffde3" cx="56" cy="33" r="10"/>`)],
    [120,t('Scooter','Roller'),`
      <g fill="#242f43" stroke="#a3c4c7" stroke-width="3"><circle cx="15" cy="88" r="10"/><circle cx="86" cy="88" r="10"/></g>
      <path stroke="#ffba38" stroke-width="7" d="M15 88H68L83 67"/><path stroke="#d3e6ee" stroke-width="6" d="M86 88 71 5"/><path stroke="#f96d48" stroke-width="9" d="M56 5H86M80 57 85 81"/>`],
    [600,t('House','Haus'),`
      <path fill="#ffedc5" d="M10 100V40L50 9 90 40V100Z"/><path fill="#d84e38" d="M0 40 50 0 100 40V50L50 15 0 50Z"/>
      <path fill="#a55332" d="M41 100V67H59V100Z"/><path fill="#559abd" d="M17 56H34V77H17ZM66 56H83V77H66ZM41 31H59V48H41Z"/><circle cx="54" cy="84" r="2" fill="#ffcf58"/>`],
    [2500,t('Fir tree','Tanne'),`
      <path stroke="#bd7645" stroke-width="9" d="M50 71V100"/><path fill="#328a50" d="M50 21 15 89H85Z"/><path fill="#60b951" d="M50 9 22 66H78Z"/><path fill="#a1d961" d="M50 0 30 43H70Z"/>`],
    [12000,t('Skyscraper','Hochhaus'),`
      <path fill="#70bbd1" d="M31 100V20H39V10H45V0H55V10H61V20H69V100Z"/><path fill="#376488" d="M54 100V20H69V100Z"/>
      <path stroke="#fff1b2" stroke-width="3" stroke-dasharray="4 4" d="M37 24V98M44 24V98M51 24V98M60 24V98"/>`],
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
  const units=[[9.461e17,t('ly','Lj')],[1e5,'km'],[100,'m'],[1,'cm']]
  const [size,unit]=units.find(([size])=>size<=cm) || units.at(-1)
  const value=cm/size
  if (value>=1e7) {
    const exponent=Math.floor(Math.log10(value))
    const superscript=[...String(exponent)].map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')
    return (value/10**exponent).toLocaleString(locale(),{maximumSignificantDigits:2})+'×10'+superscript+' '+unit
  }
  return value.toLocaleString(locale(),{maximumSignificantDigits:4})+' '+unit
}

// Grow nested cubic shells. The floor under each block is filled before
// that block arrives. The thousandth arrival closes a 10 × 10 × 10 cube.
const shell=[]
for (let edge=0;edge<10;edge++) {
  for (let y=0;y<edge;y++) for (let x=0;x<edge;x++) shell.push([x,y,edge])
  for (let z=0;z<=edge;z++) for (let y=0;y<=edge;y++) for (let x=0;x<=edge;x++) {
    if (Math.max(x,y)===edge) shell.push([x,y,z])
  }
}

function buildScene(target,renderer) {
  const panel=$('#transport'), progress=$('#progress')
  const play=$('#pause'), speed=$('#speed')
  const art=document.createElementNS('http://www.w3.org/2000/svg','svg')
  art.id='comparison'
  art.setAttribute('viewBox','0 0 100 100')
  art.setAttribute('aria-hidden','true')
  const info=document.createElement('div')
  info.id='buildInfo'
  info.innerHTML='<div><span></span><small></small></div><div><span id="total"></span><small></small></div>'
  stage.append(art,info)
  panel.hidden=false
  const refs=referenceObjects()
  const endLog=Math.log10(Number(target))
  const duration=target<=10n ? Number(target)*.38+.34 : 3.8+3.1*Math.min(endLog-1,2)+1.55*Math.max(0,endLog-3)+.34
  let time=0, rate=1, running=false, tick, previous, lastArt
  // The first ten land individually. Speed then grows with the pile so
  // even a googol can be reached in a few minutes.
  const elapsed=()=>time<=3.8 ? time/.38 : 10**(time<=10 ? 1+(time-3.8)/3.1 : 3+(time-10)/1.55)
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

  function reference(pixelsPerCm,w,h,baseline) {
    const limit=Math.min(w*.31,h*.84)/pixelsPerCm
    let [cm,name,image]=refs.findLast(([cm])=>cm<=limit) || refs[0]
    // At scales between familiar objects use a measured distance instead
    // of enlarging the previous illustration out of proportion.
    if (cm<limit/6) {
      cm=10**Math.floor(Math.log10(limit))
      if (limit>=5*cm) cm*=5
      else if (limit>=2*cm) cm*=2
      name=t('Distance','Strecke')
      image='<path stroke="#ffe096" stroke-width="4" d="M37 2H63M50 2V98M37 98H63"/><path stroke="#ffe096" stroke-width="2" d="M50 25H57M50 50H63M50 75H57"/>'
    }
    const size=pixelsPerCm*cm
    art.style.cssText='left:18%;top:'+baseline+'px;width:'+size+'px;height:'+size+'px'
    if (lastArt!==cm) {
      art.innerHTML=image
      if (running && !reducedMotion.matches) {
        art.animate([{opacity:0},{opacity:1}],{duration:260})
      }
      info.firstChild.firstChild.textContent=name
      info.firstChild.lastChild.textContent=measure(cm)
      lastArt=cm
    }
  }

  function frame(w,h) {
    const done=time===duration
    const arrivals=elapsed()
    const amount=done?Number(target):Math.min(Number(target),arrivals)
    const count=amount>=Number(target)?target:BigInt(Math.floor(amount))
    const level=Math.floor((String(count||1n).length-1)/3)
    const unit=1000n**BigInt(level)
    const edgeCm=10**level
    const extent=Math.max(1,Math.cbrt(amount/Number(unit)))
    const size=Math.min(w*.307,h*.398)
    const scale=size/extent
    const base=h*.91
    // Use one physical scale for both the reference and the projected stack.
    reference(.87*scale/edgeCm,w,h,base)
    const left=.16*w+.15*size
    const floor=base-h/2-.69*size
    function addPile(qty,step,depth,ox,oy,oz) {
      const capacity=1000n**BigInt(depth)
      const full=Number(qty/capacity)
      const rest=qty%capacity
      const color=palette[depth%palette.length]
      const close=smooth((full-900)/100)
      const tint=color.map((c,i)=>mix(c,palette[(depth+1)%palette.length][i],close))
      for (let i=0;i<full;i++) {
        const [a,b,c]=shell[i]
        const x=ox+(a+.5)*step,y=oy+(b+.5)*step
        let z=oz-(c+.5)*step
        if (depth===0 && !done && !reducedMotion.matches) {
          const age=arrivals-(Number(count)-full+i+1)
          const phase=clamp(age/Math.max(.85,amount*.065))
          z-=Math.min(1.8*step,.23*h)*(1-phase*phase)
        }
        renderer.add(left-.84*x+.54*y,floor+.27*x+.42*y+.87*z,
          -.47*x-.73*y+.49*z,step*mix(.94,1,close),tint,1-close)
      }
      if (rest && step>.65) {
        const [a,b,c]=shell[full]
        addPile(rest,step/10,depth-1,ox+a*step,oy+b*step,oz-c*step)
      }
    }
    addPile(count,scale,level,0,0,0)
    const total=info.lastChild.firstChild
    const caption=info.lastChild.lastChild
    const value=String(count)
    if (value.length<=13) {
      total.textContent=format(count)
    } else {
      const lead=value[0]+t('.',',')+value.slice(1,4)
      total.innerHTML='≈ '+lead+' × 10<sup>'+(value.length-1)+'</sup>'
    }
    if (level) {
      const power=[...String(level*3)].map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')
      const label=level<=2 ? format(unit) : '10'+power
      caption.innerHTML='<i style="background:'+colors[level%colors.length]+'"></i> = '+label+t(' blocks',' Würfel')
    } else {
      caption.textContent=done?t('All blocks placed','Alle Würfel gebaut'):
        count===1n?t('block','Würfel'):t('blocks','Würfel')
    }
  }
  if (reducedMotion.matches) { time=duration; controls() }
  else toggle()
  return {frame,toggle,dispose:pause}
}
