let view = 'blocks'
const viewButtons = [...document.querySelectorAll('[data-view]')]


function updateViews() {
  const names = [t('Blocks','Blöcke'),t('Dots','Punkte'),t('Beads','Perlen'),t('Build','Bauen')]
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
