// Each new place extends one axis tenfold. Draw only the three visible
// faces, so a trillion costs no more to render than a thousand.
const colors = ['#52dba3', '#ff765d', '#ffca45', '#54bafa', '#b490ff']
function dimensions(power) {
  const axes = power ? (power - 1) % 3 + 1 : 0
  return [axes >= 1 ? 10 : 1, axes >= 2 ? 10 : 1, axes >= 3 ? 10 : 1]
}

function draw(canvas, power, count, resolution) {
  const [x,z,y] = dimensions(power)
  const width = x + .72*z
  const height = y + .34*x + .48*z
  const cols = count === 10 && power === 0 ? 10 : power % 3 === 1 ? 1 : power % 3 === 2 ? Math.ceil(count / 2) : Math.ceil(Math.sqrt(count))
  const rows = Math.ceil(count / cols)
  const gap = Math.min(width,height)*.16
  const w = (width+gap)*cols
  const h = (height+gap)*rows
  canvas.dataset.width = w
  canvas.dataset.height = h
  canvas.dataset.level = Math.max(0, Math.ceil(power / 3) - 1)
  const scale = resolution / Math.max(w,h)
  canvas.width = Math.ceil(w*scale)
  canvas.height = Math.ceil(h*scale)
  const ctx = canvas.getContext('2d')
  ctx.scale(scale,scale)
  const color = colors[power % colors.length]

  function face(a,b,c,d,nu,nv,shade) {
    ctx.save()
    ctx.transform(a,b,c,d,0,0)
    ctx.fillStyle = color
    ctx.fillRect(0,0,nu,nv)
    const light = ctx.createLinearGradient(0,0,nu,nv)
    light.addColorStop(0,shade[0])
    light.addColorStop(1,shade[1])
    ctx.fillStyle = light
    ctx.fillRect(0,0,nu,nv)
    for (let i=0;i<nu;i++) for (let j=0;j<nv;j++) {
      ctx.lineWidth = .055
      ctx.strokeStyle = '#30161466'
      ctx.strokeRect(i,j,1,1)
      ctx.strokeStyle = '#ffffff73'
      ctx.beginPath()
      ctx.moveTo(i+.06,j+.93)
      ctx.lineTo(i+.06,j+.06)
      ctx.lineTo(i+.93,j+.06)
      ctx.stroke()
    }
    ctx.restore()
  }

  for (let i=0;i<count;i++) {
    ctx.save()
    const row = Math.floor(i/cols)
    const offset = (cols-Math.min(cols,count-row*cols))/2
    ctx.translate((i%cols+offset)*(width+gap)+gap/2+.72*z,row*(height+gap)+gap/2)
    face(1,.34,-.72,.48,x,z,['#fff9','#fff2'])
    ctx.save()
    ctx.translate(x,.34*x)
    face(-.72,.48,0,1,z,y,['#37202445','#28102b80'])
    ctx.restore()
    ctx.translate(-.72*z,.48*z)
    face(1,.34,0,1,x,y,['#fff1','#62210f32'])
    ctx.restore()
  }
}
