const dots = document.querySelector('#dots')
const choices = document.querySelector('#choices')
const result = document.querySelector('#result')
let count = 0

function round() {
  const previous = count
  while (count === previous) count = 1 + Math.floor(Math.random() * 9)
  const cells = Array.from({ length: 9 }, (_, i) => i)
  dots.replaceChildren()
  dots.setAttribute('role', 'img')
  dots.setAttribute('aria-label', '● '.repeat(count))
  for (let i = 0; i < count; i++) {
    const [cell] = cells.splice(Math.floor(Math.random() * cells.length), 1)
    const dot = document.createElement('i')
    dot.style.gridArea = (1 + Math.floor(cell / 3)) + ' / ' + (1 + cell % 3)
    dots.append(dot)
  }
  const first = Math.max(1, Math.min(7, count - Math.floor(Math.random() * 3)))
  for (let i = 0; i < 3; i++) choices.children[i].textContent = first + i
}

for (let i = 0; i < 3; i++) {
  const button = document.createElement('button')
  choices.append(button)
  button.onclick = () => {
    if (+button.textContent !== count) {
      result.textContent = 'Take another look.'
      return
    }
    result.textContent = 'Yes, ' + count + '! Try the next one.'
    round()
  }
}
round()

// Project trees from a repeating woodland into the camera's field of view.
const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
let x = 0, z = 0, angle = 0
const trees = []
for (let i = 1; i <= 420; i++) {
  const tx = (i * 37.147 % 100) - 50
  const tz = (i * i * 1.723 % 100) - 50
  if (Math.abs(tx) > 2.5) trees.push([tx, tz, 3 + i % 4])
}
const wrap = n => n - 100 * Math.round(n / 100)
function draw() {
  const s = Math.sin(angle), c = Math.cos(angle)
  ctx.fillStyle = '#bde3e4'
  ctx.fillRect(0, 0, 1200, 290)
  ctx.fillStyle = '#ffefae'
  ctx.beginPath()
  ctx.arc(600 + 950 * Math.sin(.32 - angle), 130, 62, 0, Math.PI * 2)
  if (Math.cos(.32 - angle) > 0) ctx.fill()
  ctx.fillStyle = '#a4c76d'
  ctx.fillRect(0, 290, 1200, 290)
  const visible = []
  for (const [tx, tz, height] of trees) {
    const dx = wrap(tx - x), dz = wrap(tz - z)
    const depth = dx * s + dz * c
    const side = dx * c - dz * s
    if (depth > .25 && depth < 48 && Math.abs(side) < depth + 2)
      visible.push([depth, side, height])
  }
  visible.sort((a,b) => b[0] - a[0])
  for (const [depth, side, height] of visible) {
    const scale = 680 / depth
    ctx.save()
    ctx.translate(600 + side * scale, 290 + 1.65 * scale)
    ctx.scale(scale, scale)
    ctx.globalAlpha = Math.min(1, (48 - depth) / 22)
    ctx.fillStyle = '#719e58'
    ctx.beginPath()
    ctx.ellipse(-.6, 0, 1.55, .22, 0, 0, 2 * Math.PI)
    ctx.fill()
    ctx.fillStyle = '#684a37'
    ctx.fillRect(-.14, -2, .28, 2)
    for (const sign of [-1, 1]) {
      ctx.fillStyle = sign === 1 ? '#327856' : '#1c503e'
      ctx.beginPath()
      ctx.moveTo(0, -height)
      ctx.lineTo(sign * height * .23, -.85)
      ctx.lineTo(0, -.85)
      ctx.fill()
    }
    ctx.restore()
  }
}
draw()

const held = new Set()
const controls = document.querySelectorAll('#controls button')
let last, frame
function step(time) {
  const dt = Math.min(.05, (time - last) / 1000)
  last = time
  angle += (held.has('ArrowRight') - held.has('ArrowLeft')) * dt * 1.6
  const distance = (held.has('ArrowUp') - held.has('ArrowDown')) * dt * 5
  x += Math.sin(angle) * distance
  z += Math.cos(angle) * distance
  draw()
  frame = held.size ? requestAnimationFrame(step) : null
}
function start(key) {
  held.add(key)
  if (!frame) {
    last = performance.now() - 32
    step(performance.now())
  }
}
for (const button of controls) {
  const key = button.dataset.key
  button.onpointerdown = e => {
    button.setPointerCapture(e.pointerId)
    start(key)
  }
  button.onlostpointercapture = () => held.delete(key)
  button.onclick = e => {
    if (e.detail === 0) {
      start(key)
      held.delete(key)
    }
  }
}
window.addEventListener('keydown', e => {
  const rect = canvas.getBoundingClientRect()
  if (!e.key.startsWith('Arrow') || rect.top < 0 || rect.bottom > innerHeight || e.altKey || e.metaKey || e.ctrlKey) return
  e.preventDefault()
  start(e.key)
})
window.addEventListener('keyup', e => held.delete(e.key))
window.addEventListener('blur', () => held.clear())
