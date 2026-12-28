// The wheel runs red, orange, yellow, green, blue, purple, then back to red.
// Separate full-strength light values keep additive primaries pure.
const palettes = {
  Basics: [
    [['Red', 'Rot'], 'ee3636', 'ff0000'], [['Orange', 'Orange'], 'ff8820', 'ff8000'],
    [['Yellow', 'Gelb'], 'ffda18', 'ffff00'], [['Green', 'Grün'], '46bc52', '00ff00'],
    [['Blue', 'Blau'], '286be9', '0000ff'], [['Purple', 'Lila'], '9145cf', '8000ff'],
    [['Pink', 'Rosa'], 'ff78ae', 'ff0080'], [['White', 'Weiß'], 'ffffff'],
    [['Black', 'Schwarz'], '23202a', '000000'], [['Brown', 'Braun'], '99572e', '803000']
  ],
  Brights: [
    [['Coral', 'Koralle'], 'ff6157'], [['Gold', 'Gold'], 'ffb500'],
    [['Lime', 'Limette'], 'a3df33', '80ff00'], [['Emerald', 'Smaragdgrün'], '00c67b'],
    [['Turquoise', 'Türkis'], '00d6bd'], [['Cyan', 'Cyan'], '14dce2', '00ffff'],
    [['Azure', 'Azurblau'], '0099ff'], [['Violet', 'Violett'], '7033ff'],
    [['Magenta', 'Magenta'], 'db1cb3', 'ff00ff'], [['Hot pink', 'Pink'], 'ff1682']
  ],
  Pastels: [
    [['Rose', 'Rosé'], 'ffb3cb'], [['Peach', 'Pfirsich'], 'ffbd90'],
    [['Cream', 'Creme'], 'fff3c9'], [['Lemon', 'Zitronengelb'], 'fff485'],
    [['Honeydew', 'Honigmelone'], 'caf497'], [['Mint', 'Minzgrün'], '97efc3'],
    [['Ice blue', 'Eisblau'], 'bdf7fa'], [['Light blue', 'Hellblau'], '91caff'],
    [['Lavender', 'Lavendel'], 'cda4ef'], [['Lilac', 'Flieder'], 'ecaff6']
  ],
  Earth: [
    [['Dark red', 'Dunkelrot'], '880000'], [['Rust', 'Rostrot'], 'bd4923'],
    [['Sand', 'Sand'], 'dfbe86'], [['Olive', 'Olivgrün'], '808000'],
    [['Sage', 'Salbei'], '90aa83'], [['Dark green', 'Dunkelgrün'], '145820'],
    [['Teal', 'Türkisgrün'], '008888'], [['Dark blue', 'Dunkelblau'], '101368'],
    [['Plum', 'Pflaume'], '682955'], [['Gray', 'Grau'], '888888']
  ]
}
const palette = Object.values(palettes).flat()
const rgb = hex => hex.match(/../g).map(pair => parseInt(pair, 16))
const paints = palette.map(([, paint]) => rgb(paint))
const lights = palette.map(([, paint, light = paint]) => rgb(light))
const names = palette.flatMap(([name], i) => [[name, paints[i]], [name, lights[i]]])

for (const [hex, en, de] of shades) names.push([[en, de], rgb(hex)])

let language = 0
const t = (en, de) => language ? de : en

function closest(color) {
  const distance = ([, sample]) => sample.reduce((sum, c, i) => sum + (color[i] - c) ** 2, 0)
  return names.reduce((a, b) => distance(a) <= distance(b) ? a : b)[0][language]
}

// Approximate equal parts of artist paints. Opposite hues muddy each other.
// Retain wheel position for subsequent mixes, including intermediate hues.
function mix(a, b) {
  const color = a.rgb.map((v, i) => (v + b.rgb[i]) / 2)
  if (a.light && b.light) {
    return { light: true, rgb: a.rgb.map((v, i) => Math.min(255, v + b.rgb[i])) }
  }
  if (a.light || b.light) {
    return { light: true, rgb: a.rgb.map((v, i) => v * b.rgb[i] / 255) }
  }
  if (a.hue == null || b.hue == null) return { rgb: color }
  const gap = (b.hue - a.hue + 9) % 6 - 3
  if (Math.abs(gap) === 3) return { rgb: [127, 88, 59] }
  const hue = (a.hue + gap / 2 + 6) % 6
  const i = Math.floor(hue)
  return { hue, rgb: paints[i].map((v, k) => v + (paints[(i + 1) % 6][k] - v) * (hue - i)) }
}

const $ = selector => document.querySelector(selector)
const speech = window.SpeechSynthesisUtterance && window.speechSynthesis
let sound = true

const voiceMenu = $('#voice')
const locale = () => t('en-US', 'de-DE')
const voiceKey = () => 'mixer-voice-' + locale()
let voices = []

function refreshVoices() {
  const lang = locale().slice(0, 2)
  const tag = voice => voice.lang.replace('_', '-').toLowerCase()
  function rank(voice) {
    if (/^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Trinoids|Whisper|Wobble|Zarvox)\b/i.test(voice.name)) return -100
    const quality = /premium|natural|neural/i.test(voice.name) ? 20 :
      /enhanced|erweitert|google/i.test(voice.name) ? 12 : 0
    const preference = /^(Daniel|Anna)\b/i.test(voice.name) ? -5 :
      /^(Samantha|Flo|Sandy)\b/i.test(voice.name) ? 3 : 0
    return quality + preference + 2 * (tag(voice) === locale().toLowerCase()) + Number(!!voice.default)
  }
  voices = (speech?.getVoices() || []).filter(v => tag(v).split('-')[0] === lang)
    .sort((a, b) => rank(b) - rank(a))
  const automatic = t('Automatic', 'Automatisch') + (voices.length ? ' · ' + voices[0].name : '')
  voiceMenu.replaceChildren(new Option(canPlayClips ? t('AI voice · Color recordings', 'KI-Stimme · Farbaufnahmen') : automatic, ''))
  for (const voice of voices) {
    voiceMenu.add(new Option(voice.name + ' (' + voice.lang + ')', voice.voiceURI))
  }
  try {
    const saved = localStorage.getItem(voiceKey())
    if (voices.some(v => v.voiceURI === saved)) voiceMenu.value = saved
  } catch { /* Storage can be disabled. */ }
}

// Keep one player so the next tap can interrupt a sentence immediately.
const player = new Audio()
const canPlayClips = !!player.canPlayType('audio/ogg; codecs=opus')
function stopSpeaking() {
  speech?.cancel()
  player.onended = player.onerror = null
  player.pause()
}

function speak(...words) {
  if (!sound || !words.length) return
  const text = words.join(' ') + (words.length > 1 ? '.' : '')
  stopSpeaking()
  if (!voiceMenu.value && canPlayClips) {
    const next = () => {
      if (!words.length) return
      const slug = words.shift().toLowerCase().replace('ß', 'ss').normalize('NFD')
        .replace(/ /g, '-').replace(/[^a-z-]/g, '')
      player.src = t('en/', 'de/') + slug + '.opus'
      player.play().catch(error => {
        if (error.name !== 'AbortError' && player.onended === next) player.onerror?.()
      })
    }
    player.onended = next
    player.onerror = () => {
      stopSpeaking()
      speakWithDevice(text)
    }
    next()
  } else {
    speakWithDevice(text)
  }
}

function speakWithDevice(text) {
  if (!speech) return
  const utterance = new SpeechSynthesisUtterance(text)
  const voice = voices.find(v => v.voiceURI === voiceMenu.value) || voices[0]
  if (voice) utterance.voice = voice
  utterance.lang = voice?.lang || locale()
  utterance.rate = 0.88
  speech.speak(utterance)
}

speech?.addEventListener('voiceschanged', refreshVoices)
$('#preview').onclick = () => speakRecipe(t('Yellow', 'Gelb'), t('Blue', 'Blau'), t('Green', 'Grün'))
voiceMenu.onchange = () => {
  try { localStorage.setItem(voiceKey(), voiceMenu.value) } catch { /* Optional preference */ }
  $('#preview').click()
}

const slots = [{ index: 2 }, { index: 4 }]
let active = 0
let result

function sample(slot) {
  if (slot.index == null) return slot.rgb && slot
  const { index, light } = slot
  return { light, rgb: (light ? lights : paints)[index], hue: index < 6 ? index : null }
}

function show(button, value, label, light = value?.light) {
  const pot = button.querySelector('.pot')
  pot.classList.toggle('empty', !value)
  pot.querySelector('use').setAttribute('href', light ? '#stage' : '#can')
  pot.style.setProperty('--color', value ? cssColor(value.rgb) : '#ddd7ca')
  const name = button.querySelector('.name')
  name.textContent = label
  if (value && sound && !$('#speaker').disabled) name.insertAdjacentHTML('beforeend', '<svg aria-hidden="true"><use href="#sound"/></svg>')
}

function speakMix() {
  const [a, b] = slots.map(slot => closest(sample(slot).rgb))
  const c = closest(result.rgb)
  speakRecipe(a, b, c)
}

function speakRecipe(a, b, c) {
  speak(a, t('and', 'und'), b, t('make', 'ergeben'), c)
}

const cssColor = color => 'rgb(' + color.join(',') + ')'
const terms = [...document.querySelectorAll('.mix b')].map((sign, i) => {
  const term = $('#input').content.firstElementChild.cloneNode(true)
  sign.before(term)
  term.querySelector('.pick').onclick = () => {
    active = i
    render()
    const value = sample(slots[i])
    if (value) speak(closest(value.rgb))
  }
  term.querySelectorAll('.switch button').forEach((button, j) => {
    button.onclick = () => {
      active = i
      slots[i].light = !!j
      render()
      if (result) speakMix()
    }
  })
  return term
})

const swatches = palette.map(([name], index) => {
  const button = document.createElement('button')
  button.onclick = () => {
    slots[active] = { index, light: slots[active].light }
    if (!sample(slots[1 - active])) active = 1 - active
    render()
    if (!result) return speak(name[language])
    speakMix()
  }
  $('.tray').append(button)
  return button
})

// Keep global swatch indices so either pot can hold a color from any palette.
const selectors = Object.entries(palettes).map(([name, colors]) => {
  const button = document.createElement('button')
  button.textContent = name
  const preview = document.createElement('span')
  for (const i of [0, 3, 5]) {
    const dot = document.createElement('i')
    dot.style.background = '#' + colors[i][1]
    preview.append(dot)
  }
  button.prepend(preview)
  button.onclick = () => {
    selectors.forEach(item => item.ariaPressed = String(item === button))
    swatches.forEach((swatch, i) => swatch.hidden = !colors.includes(palette[i]))
  }
  $('.palettes').append(button)
  return button
})
selectors[0].click()

const languages = document.querySelectorAll('.languages button')
languages.forEach((button, i) => {
  button.onclick = () => {
    language = i
    translate()
    render()
  }
})
$('#speaker').onclick = () => {
  sound = !sound
  render()
  if (sound && result) speak(closest(result.rgb))
}

function translate() {
  $('#voices summary').textContent = t('Voice settings', 'Stimme auswählen')
  $('#preview').textContent = t('Listen', 'Anhören')
  voiceMenu.ariaLabel = t('Voice', 'Stimme')
  refreshVoices()
  document.documentElement.lang = t('en', 'de')
  document.title = $('h1').textContent = t('Color mixer', 'Farbmischer')
  $('p').textContent = t('Tap a pot, then pick a color!', 'Topf antippen, Farbe wählen!')
  $('nav a').lastChild.textContent = t('All projects', 'Alle Projekte')
  $('#clear').lastChild.textContent = t('Clear', 'Leeren')
  $('#reuse').lastChild.textContent = t('Use mix', 'Mix nutzen')
  $('.languages').ariaLabel = t('Language', 'Sprache')
  languages.forEach((button, i) => button.ariaPressed = String(i === language))
  const speaker = $('#speaker')
  const available = speech || canPlayClips
  speaker.disabled = !available
  $('#voices').hidden = !available
  speaker.ariaLabel = speaker.title = available ? t('Read colors aloud', 'Farben vorlesen') :
    t('Speech unavailable', 'Sprachausgabe nicht verfügbar')
  $('.tray').ariaLabel = t('Colors', 'Farben')
  $('.palettes').ariaLabel = t('Color palettes', 'Farbpaletten')
  const labels = language ? ['Basis', 'Knallig', 'Pastell', 'Erde'] : Object.keys(palettes)
  selectors.forEach((button, i) => button.lastChild.textContent = labels[i])
  swatches.forEach((button, i) => button.ariaLabel = button.title = palette[i][0][language])
}

function render() {
  $('#preview').disabled = !sound
  $('#speaker').ariaPressed = String(sound)
  stopSpeaking()
  const values = slots.map(sample)
  terms.forEach((term, i) => {
    const button = term.querySelector('.pick')
    const label = values[i] ? closest(values[i].rgb) : t('Pick one', 'Wähle')
    const position = i ? t('Second color', 'Zweite Farbe') : t('First color', 'Erste Farbe')
    button.ariaLabel = position + ', ' + label
    term.querySelector('.switch').ariaLabel = position
    button.ariaPressed = String(i === active)
    term.querySelectorAll('.switch button').forEach((toggle, j) => {
      toggle.lastChild.textContent = j ? t('Light', 'Licht') : t('Paint', 'Farbe')
      toggle.ariaPressed = String(!!slots[i].light === !!j)
    })
    show(button, values[i], label, slots[i].light)
  })
  swatches.forEach((button, i) => {
    button.style.setProperty('--color', cssColor((slots[active].light ? lights : paints)[i]))
    button.ariaPressed = String(slots[active].index === i)
  })
  result = values.every(Boolean) ? mix(...values) : null
  const label = result ? closest(result.rgb) : t('Your mix', 'Dein Mix')
  show($('#say'), result, label)
  $('#reuse').disabled = !result
  $('#say').disabled = !result || !sound || $('#speaker').disabled
  $('#say').ariaLabel = result ? label + ', ' + (result.light ? t('light', 'Licht') : t('paint', 'Farbe')) : label
}

$('#say').onclick = () => speak(closest(result.rgb))
$('#reuse').onclick = () => {
  slots[0] = { ...result }
  slots[1] = {}
  active = 1
  render()
}
$('#clear').onclick = () => {
  slots[0] = {}
  slots[1] = {}
  active = 0
  render()
}
translate()
render()
