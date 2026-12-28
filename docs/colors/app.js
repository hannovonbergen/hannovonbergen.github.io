const paints = document.querySelectorAll('.mix b')
const recipe = document.querySelector('#recipe')
const mixtures = { BlueRed: 'Purple', BlueYellow: 'Green', RedYellow: 'Orange' }
let first

function reset() {
  first = null
  for (const paint of paints) paint.removeAttribute('data-color')
  recipe.textContent = 'Choose your first paint.'
}

document.querySelector('#reset').onclick = reset
for (const button of document.querySelectorAll('.palette button')) {
  button.onclick = () => {
    const color = button.dataset.color
    if (!first) {
      reset()
      first = color
      paints[0].dataset.color = color
      recipe.textContent = color + ' + …'
      return
    }
    const result = mixtures[[first, color].sort().join('')] || color
    paints[1].dataset.color = color
    paints[2].dataset.color = result
    recipe.textContent = first + ' + ' + color + ' = ' + result
    first = null
  }
}
