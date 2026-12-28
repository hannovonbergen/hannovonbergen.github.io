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
const current = () => trail.at(-1)?.value ?? number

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
    trail.push({value, tone: trail.at(-1)?.tone})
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
  const active = recognition
  recognition = null
  active?.abort()
  $('#mic').classList.remove('active')
  playback++
  const speech = window.speechSynthesis
  if (speech?.speaking || speech?.pending) speech.cancel()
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
function speechError(code, detail = '') {
  const apple = /Apple/.test(navigator.vendor)
  if (/siri|dictation/i.test(detail) || (apple && ['not-allowed','service-not-allowed','unsupported'].includes(code))) {
    return t('Check Siri or Dictation in System Settings and allow microphone access in Safari.',
      'Prüfe Siri oder die Diktierfunktion in den Systemeinstellungen und erlaube Safari den Mikrofonzugriff.')
  }
  switch (code) {
    case 'unsupported':
      return t('This browser has no speech input. Try dictating into the pencil box.',
        'Dieser Browser hat keine Spracheingabe. Diktiere ins Stiftfeld.')
    case 'not-allowed':
    case 'NotAllowedError':
    case 'SecurityError':
      return t('Allow microphone and speech access for this site.',
        'Erlaube dieser Seite den Zugriff auf Mikrofon und Spracherkennung.')
    case 'service-not-allowed':
      return t('Speech recognition is disabled.','Die Spracherkennung ist deaktiviert.')
    case 'audio-capture':
      return t('Check your microphone in Sound settings.','Prüfe dein Mikrofon in den Toneinstellungen.')
    case 'network':
      return t('Can’t reach the speech service. Check your connection.',
        'Spracherkennung nicht erreichbar. Prüfe deine Verbindung.')
    case 'language-not-supported':
      return t('English speech recognition is unavailable.','Deutsche Spracherkennung ist nicht verfügbar.')
    case 'no-speech':
      return t('No speech detected. Speak after the ring appears.',
        'Keine Sprache erkannt. Sprich, sobald der Ring erscheint.')
    case 'aborted':
      return t('Listening was interrupted. Tap to retry.','Aufnahme unterbrochen. Tippe erneut.')
    case 'empty':
      return t('No words returned. Try dictating into the pencil box.',
        'Keine Wörter erhalten. Diktiere ins Stiftfeld.')
    default:
      return t('Speech input failed','Spracheingabe fehlgeschlagen') + ' (' + code + ')'
  }
}

$('#mic').onclick = () => {
  if (recognition) {
    recognition.stop()
    return
  }
  stopSpeech()
  listen(true)
}

function listen(canRetry) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
  const message = $('#message')
  if (!Recognition) {
    message.textContent = speechError('unsupported')
    return
  }
  let session, owner
  const started = performance.now()
  let candidates = []
  function finish(code, detail) {
    if (recognition !== owner) return
    $('#mic').classList.remove('active')
    // Some mobile sessions close during microphone startup. Retry only once,
    // never after a permission error, deliberate stop, or backgrounding.
    if (canRetry && !candidates.length && !document.hidden &&
        performance.now() - started < 1500 && (!code || code === 'no-speech' || code === 'aborted')) {
      message.textContent = t('Restarting microphone…','Mikrofon startet erneut…')
      const timer = setTimeout(() => {
        recognition = null
        if (!document.hidden) listen(false)
        else hint()
      },450)
      recognition = {
        abort: () => clearTimeout(timer),
        stop() { stopSpeech(); hint() }
      }
      return
    }
    recognition = null
    if (code) {
      message.textContent = speechError(code,detail)
      return
    }
    const value = candidates.map(text => parseNumber(text,de)).find(n => n != null)
    if (value != null) show(value)
    else if (candidates.length) message.textContent = t('I heard “','Ich habe „') +
      candidates[0].slice(0,70) + t('”. Try a number.','“ gehört. Versuche eine Zahl.')
    else message.textContent = speechError('empty')
  }
  try {
    session = new Recognition()
    recognition = {
      abort: () => session.abort(),
      stop() {
        canRetry = false
        session.stop()
      }
    }
    owner = recognition
    session.lang = locale()
    session.interimResults = true
    session.maxAlternatives = 4
    session.continuous = false
    session.onaudiostart = () => {
      if (recognition !== owner) return
      $('#mic').classList.add('active')
      message.textContent = t('Listening…','Ich höre zu…')
    }
    session.onresult = event => {
      if (recognition !== owner || !event.results.length) return
      // Interim results can change. Only commit once the whole phrase is final or capture ends.
      const results = Array.from(event.results)
      const prefix = results.slice(0,-1).map(result => result[0].transcript.trim()).join(' ')
      candidates = Array.from(results.at(-1), alt => (prefix + ' ' + alt.transcript).trim())
      if (results.every(result => result.isFinal !== false)) finish()
      else message.textContent = candidates[0].slice(-70)
    }
    session.onerror = event => {
      if (candidates.length && ['aborted','no-speech'].includes(event.error)) finish()
      else finish(event.error,event.message)
    }
    session.onend = () => finish()
    message.textContent = t('Starting microphone…','Mikrofon startet…')
    session.start()
  } catch (error) {
    recognition = null
    $('#mic').classList.remove('active')
    message.textContent = speechError(error.name,error.message)
  }
}
window.addEventListener('resize',layout)
document.fonts.ready.then(layout)
render()
