const $ = selector => document.querySelector(selector)
const stage = $('#stage')
const statusLine = $('#status')
const languages = [...document.querySelectorAll('#languages button')]
let de = navigator.language.startsWith('de')
let number = 1234n
let trail = []
let recognition
let playback = 0
const t = (en, german) => de ? german : en
const locale = () => t('en-US','de-DE')
const format = n => n.toLocaleString(locale())
const current = () => trail.at(-1) ?? number

function label(element, text) {
  element.title = text
  element.setAttribute('aria-label', text)
}

function layout() {
  const size = Math.min(innerHeight * .145, (innerWidth * .88 - 84) / (format(current()).length * .64), 150)
  $('#say').style.fontSize = Math.max(22,size) + 'px'
  if (view === 'dots') layoutDots()
  if (view !== 'blocks') return
  const n = stage.childElementCount || 1
  const cols = Math.min(n, Math.max(2, Math.floor(stage.clientWidth / 157)))
  const rows = Math.ceil(n / cols)
  stage.style.gridTemplateColumns = 'repeat(' + cols + ', minmax(0, 1fr))'
  stage.style.gridTemplateRows = 'repeat(' + rows + ', minmax(135px, 1fr))'
  // Match the size of one unit within each thousand-based level.
  const scales = {}
  const canvases = [...stage.querySelectorAll('canvas')]
  for (const canvas of canvases) {
    const {width,height,level} = canvas.dataset
    const box = canvas.parentElement
    const available = box.clientHeight - box.lastChild.offsetHeight - innerHeight * .018
    scales[level] = Math.min(scales[level] ?? Infinity, box.clientWidth / width, available / height)
  }
  for (const canvas of canvases) {
    canvas.style.width = canvas.dataset.width * scales[canvas.dataset.level] + 'px'
  }
}

function tile(power, count) {
  const value = 10n ** BigInt(power)
  const button = document.createElement('button')
  button.className = 'tile'
  const canvas = document.createElement('canvas')
  const caption = document.createElement('span')
  draw(canvas, power, count, String(current()).length > 15 && !trail.length ? 360 : 1100)
  caption.textContent = count + ' × ' + compact(value)
  button.append(canvas, caption)
  label(button, caption.textContent + ' · ' + (power ? t('Look inside','Hineinschauen') : t('Count','Zählen')))
  button.onclick = () => {
    if (!power) return speak(count)
    const origin = canvas.getBoundingClientRect()
    trail.push(value)
    render()
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const target = stage.querySelector('canvas')
      const box = target.getBoundingClientRect()
      const dx = origin.left + origin.width / 2 - box.left - box.width / 2
      const dy = origin.top + origin.height / 2 - box.top - box.height / 2
      target.animate([
        {transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.25)'},
        {transform: 'none'}
      ], {duration:420, easing:'ease-out'})
    }
    $('#back').focus({preventScroll:true})
  }
  stage.append(button)
}

function hint() {
  statusLine.replaceChildren()
  const message = document.createElement('span')
  message.id = 'message'
  if (trail.length) {
    const back = document.createElement('button')
    back.id = 'back'
    back.textContent = '↶ ' + t('Back','Zurück')
    label(back,t('Back','Zurück'))
    back.onclick = () => { trail.pop(); render() }
    statusLine.append(back)
    if (trail.length > 1) {
      const reset = document.createElement('button')
      reset.id = 'reset'
      reset.textContent = t('All','Alles')
      reset.onclick = () => show(number)
      statusLine.append(reset)
    }
  }
  if (view === 'beads') {
    message.textContent = describe(current())
  } else if (view === 'dots') {
    message.textContent = ''
  } else if (trail.length) {
    message.textContent = t('One block up close','Ein Block ganz nah')
  } else {
    message.textContent = number >= 10 ? t('Tap a block to look inside','Tippe auf einen Block und schau hinein')
      : t('Say a number or tap the pencil','Sag eine Zahl oder tippe auf den Stift')
  }
  statusLine.append(message)
}

function render() {
  document.documentElement.lang = t('en','de')
  document.title = t('Number blocks','Zahlenblöcke')
  languages.forEach((b,i) => b.setAttribute('aria-pressed', i === +de))
  const n = current()
  const readout = $('#say span')
  readout.replaceChildren()
  for (const part of format(n).split(/(?<=[.,])/)) {
    if (readout.childNodes.length) readout.append(document.createElement('wbr'))
    readout.append(part)
  }
  label($('#say'),t('Read aloud','Vorlesen') + ' · ' + format(n))
  label($('#edit'),t('Enter a number','Zahl eingeben'))
  label($('#mic'),t('Say a number','Sag eine Zahl'))
  label($('#home'),t('All projects','Alle Projekte'))
  label($('#random'),t('Surprise me','Überrasch mich'))
  $('#plus').disabled = n === 10n ** BigInt(maxDigits) - 1n
  $('#say span').scrollTop = 0
  updateViews()
  hint()
  stage.replaceChildren()
  stage.scrollTop = stage.scrollLeft = 0
  if (view === 'dots') renderDotField(n)
  else if (view === 'beads') beads(n)
  else if (trail.length && /^10+$/.test(String(n))) tile(String(n).length-2,10)
  else if (!n) stage.textContent = t('No blocks','Keine Blöcke')
  else [...String(n)].forEach((digit,i,s) => {
    if (+digit) tile(s.length-1-i,+digit)
  })
  layout()
}

function stopSpeech() {
  recognition?.abort()
  recognition = null
  $('#mic').classList.remove('active')
  playback++
  window.speechSynthesis?.cancel()
}

function show(n) {
  stopSpeech()
  number = n
  trail = []
  render()
}

languages.forEach((b,i) => b.onclick = () => { stopSpeech(); de = !!i; render() })
viewButtons.forEach(button => button.onclick = () => {
  view = button.dataset.view
  stopSpeech()
  render()
})
$('#plus').onclick = () => show(current()+1n)
$('#random').onclick = () => {
  const powers = [...namedPowers(de).keys()]
  if (Math.random() < .5) show(BigInt(Math.floor(Math.random()*10000)))
  else show(10n ** BigInt(powers[Math.floor(Math.random()*powers.length)]))
}
const invalid = () => t('Try a number like quadrillion or up to 101 digits.',
  'Versuche eine Zahl wie Billiarde oder bis zu 101 Ziffern.')
const dialog = $('dialog')
const entry = $('#entry')
$('#edit').onclick = () => {
  stopSpeech()
  $('label').textContent = t('Enter a number','Zahl eingeben')
  entry.value = current()
  $('#error').textContent = ''
  label($('#cancel'),t('Cancel','Abbrechen'))
  label($('#ok'),t('Show','Anzeigen'))
  dialog.showModal()
  entry.select()
}
$('#cancel').onclick = () => dialog.close()
$('form').onsubmit = event => {
  event.preventDefault()
  const n = parseNumber(entry.value,de)
  if (n == null) return $('#error').textContent = invalid()
  dialog.close()
  show(n)
}

function speak(n) {
  const unavailable = () => $('#message').textContent = t('Voice unavailable','Stimme nicht verfügbar')
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return unavailable()
  const id = ++playback
  speechSynthesis.cancel()
  const chunks = words(n,de).match(/.{1,140}(?: |$)/g)
  const lang = locale()
  function next() {
    if (id !== playback) return
    const utterance = new SpeechSynthesisUtterance(chunks.shift())
    utterance.lang = lang
    utterance.rate = .86
    utterance.onerror = e => {
      if (!['interrupted','canceled'].includes(e.error)) unavailable()
    }
    if (chunks.length) utterance.onend = next
    speechSynthesis.speak(utterance)
  }
  next()
}
$('#say').onclick = () => speak(current())
$('#mic').onclick = () => {
  if (recognition) return recognition.stop()
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
  const failed = () => {
    recognition = null
    $('#mic').classList.remove('active')
    $('#message').textContent = t('Can’t hear you. Try the pencil.','Ich höre dich nicht. Probier den Stift.')
  }
  if (!Recognition) return failed()
  playback++
  window.speechSynthesis?.cancel()
  const session = recognition = new Recognition()
  session.lang = locale()
  session.maxAlternatives = 4
  session.onresult = event => {
    if (session !== recognition) return
    const n = Array.from(event.results[0], a => parseNumber(a.transcript,de)).find(v => v != null)
    recognition = null
    $('#mic').classList.remove('active')
    if (n == null) $('#message').textContent = invalid()
    else show(n)
  }
  session.onerror = session.onend = () => { if (recognition === session) failed() }
  $('#mic').classList.add('active')
  $('#message').textContent = t('Listening…','Ich höre zu…')
  try { session.start() } catch { failed() }
}
window.addEventListener('resize',layout)
document.fonts.ready.then(layout)
render()
