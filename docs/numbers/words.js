const small = [
  'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '),
  'null eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn'.split(' ')
]
const tens = [
  'twenty thirty forty fifty sixty seventy eighty ninety'.split(' '),
  'zwanzig dreißig vierzig fünfzig sechzig siebzig achtzig neunzig'.split(' ')
]
// English uses the short scale. German alternates -illion and -illiarde.
const stems = 'M B Tr Quadr Quint Sext Sept Okt Non Dez'.split(' ')
const scales = [
  ['', 'thousand', ...('million billion trillion quadrillion quintillion sextillion septillion ' +
    'octillion nonillion decillion undecillion duodecillion tredecillion quattuordecillion ' +
    'quindecillion sexdecillion septendecillion octodecillion novemdecillion vigintillion').split(' ')],
  ['', 'tausend', ...stems.flatMap(stem => [stem + 'illion', stem + 'illiarde'])]
]
const plural = scales[1].map(name => name + (name.endsWith('e') ? 'n' : 'en'))
const specials = [
  {googol: 100},
  {Googol: 100}
]
const maxDigits = 101

function namedPowers(de) {
  const names = new Map([[0, group(1,de)], [1, group(10,de)], [2, de ? 'hundert' : 'hundred']])
  scales[+de].forEach((name,i) => { if (i) names.set(i*3,name) })
  for (const [name,power] of Object.entries(specials[+de])) names.set(power,name)
  return names
}

function group(n, de) {
  const units = small[+de]
  if (n < 20) return units[n]
  if (n >= 100) {
    const h = Math.floor(n / 100)
    const prefix = de ? (h === 1 ? 'ein' : units[h]) + 'hundert' : units[h] + ' hundred'
    return prefix + (n % 100 ? (de ? '' : ' ') + group(n % 100, de) : '')
  }
  const ten = tens[+de][Math.floor(n / 10) - 2]
  const u = n % 10
  if (!u) return ten
  return de ? (u === 1 ? 'ein' : units[u]) + 'und' + ten : ten + '-' + units[u]
}

function words(n, de) {
  if (!n) return group(0, de)
  const digits = String(n)
  if (digits.length > scales[+de].length * 3) {
    const name = namedPowers(de).get(digits.length - 1)
    if (name && /^10+$/.test(digits)) return name
    return [...digits].map(d => small[+de][d]).join(' ')
  }
  n = BigInt(n)
  let result = ''
  for (let i = 0; n; i++, n /= 1000n) {
    const part = Number(n % 1000n)
    if (!part) continue
    let name = group(part, de)
    let scale = scales[+de][i]
    if (de && i === 1) name = name.replace(/eins$/, 'ein')
    if (de && i > 1) {
      name = name.replace(/eins$/, 'eine')
      if (part !== 1) scale = plural[i]
    }
    result = name + (scale && !(de && i === 1) ? ' ' : '') + scale +
      (result && !(de && i === 1) ? ' ' : '') + result
  }
  return result
}

// Index the same spoken groups we use for playback, including common short forms.
function normalize(s, de) {
  return de ? s.replaceAll('ß', 'ss').replace(/hundertund/g, 'hundert').replaceAll(' ', '')
    : s.replace(/\band\b/g, '').replace(/ +/g, ' ').trim()
}
const groups = [false, true].map(de => {
  const map = new Map()
  for (let n = 0; n < 1000; n++) {
    const key = normalize(group(n, de).replaceAll('-', ' '), de)
    map.set(key, n)
    if (de) {
      map.set(key.replace(/^einhundert/, 'hundert'), n)
      map.set(key.replace(/eins$/, 'ein'), n)
      map.set(key.replace(/eins$/, 'eine'), n)
    }
  }
  return map
})

const dictionaries = [false,true].map(de => {
  const powers = new Map()
  for (const [power,name] of namedPowers(de)) {
    if (power < 3) continue
    powers.set(name.toLowerCase(),power)
    if (de && plural[power/3]) powers.set(plural[power/3].toLowerCase(),power)
  }
  const names = [...powers.keys()].sort((a,b) => b.length-a.length).join('|')
  const boundary = de ? '' : '\\b'
  return {powers, split: new RegExp(boundary + '(' + names + ')' + boundary)}
})

function parseNumber(input, de) {
  let s = input.toLowerCase().trim().replace(/[.!?]$/, '').trim()
  if (!s || /^[-−]/.test(s)) return null
  if (/^\d{1,3}([., ])\d{3}(?:\1\d{3})*$/.test(s)) s = s.replace(/[., ]/g, '')
  if (/^[\d\s]+$/.test(s)) {
    const digits = s.replace(/\s/g,'')
    return digits.length <= maxDigits ? BigInt(digits) : null
  }
  s = s.replace(/[-,\s]+/g, ' ')
  if (!de) s = s.replace(/^hundred\b/, 'one hundred').replace(/\ba /g, 'one ')
  const sequence = s.split(' ').map(word => small[+de].indexOf(word))
  if (sequence.every(d => d >= 0 && d < 10)) {
    return sequence.length <= maxDigits ? BigInt(sequence.join('')) : null
  }
  const dict = dictionaries[+de]
  const parts = s.split(dict.split)
  let total = 0n, last = Infinity
  for (let i = 0; i < parts.length; i += 2) {
    const unit = parts[i + 1]
    let key = normalize(parts[i], de)
    if (!key && !unit) return total || null
    if (!key && unit && !i) key = '1'
    const value = /^\d{1,3}$/.test(key) ? +key : groups[+de].get(key)
    if (value == null || (!value && (unit || total))) return null
    if (!unit) return total + BigInt(value)
    const power = dict.powers.get(unit)
    if (power >= last) return null
    total += BigInt(value) * 10n ** BigInt(power)
    if (total >= 10n ** BigInt(maxDigits)) return null
    last = power
  }
}
