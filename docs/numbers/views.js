let view = 'blocks'
const viewButtons = [...document.querySelectorAll('[data-view]')]


function updateViews() {
  const names = [t('Blocks','Blöcke'),t('Dots','Punkte'),t('Beads','Perlen')]
  viewButtons.forEach((button,i) => {
    button.querySelector('span').textContent = names[i]
    button.setAttribute('aria-pressed',view === button.dataset.view)
    label(button,names[i])
  })
  stage.className = view
}

function describe(n) {
  const digits = String(n)
  const name = words(n,de)
  const size = digits.length + t(' digits',' Ziffern')
  if (name.length <= 56) return name
  return size + ' · ' + t('Tap the number to hear it','Tippe auf die Zahl zum Anhören')
}

// A bead on the next rod to the left is worth ten of its neighbours.
function beads(n) {
  const digits = String(n)
  for (let i=0; i<digits.length; i++) {
    const power = digits.length-1-i
    const rod = document.createElement('button')
    rod.className = 'rod'
    rod.style.setProperty('--color',colors[power % colors.length])
    const place = power < 4 ? format(10 ** power) : '10<sup>' + power + '</sup>'
    rod.innerHTML = '<strong>' + digits[i] + '</strong><span>' +
      '<i></i>'.repeat(+digits[i]) + '</span><small>' + place + '</small>'
    const value = BigInt(digits[i]) * 10n ** BigInt(power)
    label(rod,digits[i] + ' × ' + format(10n ** BigInt(power)))
    rod.onclick = () => {
      $('#message').textContent = power < 12 ? rod.title + ' = ' + format(value) :
        digits[i] + ' × 10' + t(' to the power of ',' hoch ') + power
      speak(value)
    }
    stage.append(rod)
  }
}

function compact(value) {
  const digits = String(value)
  if (digits.length <= 10) return format(value)
  if (/^10+$/.test(digits)) {
    return '10' + [...String(digits.length-1)].map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')
  }
  return digits.length + t(' digits',' Ziffern')
}

// Keep each field countable. Each zoom step opens a packet of 100,
// with the exact leftover quantity available on its own button.
function renderDotField(n) {
  if (!n) {
    $('#message').textContent = t('No dots','Keine Punkte')
    return
  }
  let unit = 1n
  while (n > 2000n * unit) unit *= 100n
  const count = Number(n / unit)
  const rest = n % unit
  const field = document.createElement('div')
  field.id = 'field'
  stage.append(field)
  const message = $('#message')
  message.textContent = unit > 1n ? t('Each dot = ','Jeder Punkt = ') + compact(unit)
    : count > 100 ? t('Tap a group to zoom in','Tippe auf eine Gruppe zum Vergrößern')
    : t('Tap the dots','Tippe auf die Punkte')

  function open(value,origin,tone) {
    stopSpeech()
    const from = origin.getBoundingClientRect()
    trail.push({value,tone})
    render()
    const next = $('#field')
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const to = next.getBoundingClientRect()
      const x = from.left + from.width/2 - to.left - to.width/2
      const y = from.top + from.height/2 - to.top - to.height/2
      next.animate([{transform:'translate(' + x + 'px,' + y + 'px) scale(.15)'}, {transform:'none'}],
        {duration:420,easing:'ease-out'})
    }
    $('#back').focus({preventScroll:true})
  }

  const cols = count <= 10 ? Math.ceil(Math.sqrt(count)) : 10
  const rows = count <= 100 ? Math.ceil(count/cols) : 10
  field.dataset.cols = cols
  field.dataset.rows = rows
  for (let start=0; start<count; start+=100) {
    const group = document.createElement('button')
    const amount = Math.min(100,count-start)
    group.className = 'cluster'
    group.style.gridTemplateColumns = 'repeat(' + cols + ',1fr)'
    group.style.gridTemplateRows = 'repeat(' + rows + ',1fr)'
    const tone = trail.at(-1)?.tone ?? ['#ffbd38','#65dcff','#ff8069','#8dedac','#d4afff'][start/100%5]
    group.style.setProperty('--tone',tone)
    group.innerHTML = '<i></i>'.repeat(amount)
    const value = count > 100 ? BigInt(amount)*unit : unit
    label(group,format(value))
    group.onclick = event => {
      if (unit > 1n || count > 100) return open(value,group,tone)
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return speak(n)
      const balls = [...group.children]
      const index = Math.max(0,balls.indexOf(event.target))
      balls.forEach((ball,i) => {
        const dx = i%cols - index%cols
        const dy = Math.floor(i/cols) - Math.floor(index/cols)
        const distance = Math.hypot(dx,dy)
        const height = 50/(1+distance*.38)
        ball.getAnimations().forEach(animation => animation.cancel())
        ball.animate([
          {transform:'none',easing:'ease-out'},
          {transform:'translateY(-' + height + '%) scale(1.08)',offset:.33,easing:'ease-in'},
          {transform:'scale(1.08,.88)',offset:.64},
          {transform:'translateY(-' + height*.23 + '%)',offset:.8},
          {transform:'none'}
        ],{delay:distance*36,duration:480})
      })
    }
    field.append(group)
  }
  if (rest) {
    const remainder = document.createElement('button')
    remainder.id = 'rest'
    remainder.textContent = '+ ' + compact(rest)
    label(remainder,'+ ' + format(rest))
    remainder.onclick = () => open(rest,remainder)
    stage.append(remainder)
  }
}

function layoutDots() {
  const field = $('#field')
  if (!field) return
  const count = field.childElementCount
  const {cols, rows} = field.dataset
  const width = stage.clientWidth - 12
  const height = stage.clientHeight - ($('#rest')?.offsetHeight || 0) - 24
  let best = 0
  for (let across=1; across<=count; across++) {
    const down = Math.ceil(count/across)
    const size = Math.min(width/across/cols,height/down/rows,116)
    if (size <= best) continue
    best = size
    field.style.setProperty('--padding',size*rows*.04 + 'px ' + size*cols*.04 + 'px')
    field.style.gridTemplateColumns = 'repeat(' + across + ',' + size*cols + 'px)'
    field.style.gridAutoRows = size*rows + 'px'
  }
}
