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
