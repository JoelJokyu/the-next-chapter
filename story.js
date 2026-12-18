const content = document.querySelector('#content')
const next = document.querySelector('#next')
const sound = document.querySelector('#sound')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const thankYouPage = 3 + gift.wishes.length
const end = thankYouPage + 1
let page = 0, busy = false
const ornament = '<div class="ornament"><img src="star.svg" alt=""></div>'
const drawings = [
  'M50 22Q34 10 6 15V54Q29 50 50 62Q71 50 94 54V15Q66 10 50 22V62M11 15V49Q35 46 50 60Q65 46 89 49V15M16 21Q30 18 44 25M16 27Q30 24 44 31M56 25Q70 18 84 21',
  'M18 61H82M28 61V27A22 22 0 0 1 72 27V61M34 61V27A16 16 0 0 1 66 27V61M34 27L51 20V55L34 61M46 40h1M57 34l2-7 2 7 5 2-5 1-2 7-2-7-5-1z',
  'M61 32A19 19 0 1 1 23 32A19 19 0 1 1 61 32M77 32A19 19 0 1 1 39 32A19 19 0 1 1 77 32M50 2V9M39 3l3 5M61 3l-3 5M50 55v7',
  'M8 58L34 28L46 41M32 58L64 15L95 58ZM53 30L64 36L71 25M64 15V2L81 6L64 10M16 16h10M21 11v10M83 21h6M86 18v6'
]
function personalize(value) {
  return value.replaceAll('{name}', gift.recipient).replaceAll('{year}', gift.year)
    .replaceAll('&','&amp;').replaceAll('<','&lt;')
}
function render() {
  document.body.className = page === 1 ? 'winter' : page === thankYouPage ? 'gratitude' : page === end ? 'final' : ''
  let label, html
  if (!page) {
    label = 'Open your Christmas wish'
    html = ornament + '<h1>'+personalize(gift.dedication)+'</h1><small>'+personalize(gift.date)+'</small><button id="seal" aria-label="Open sealed envelope"><img src="seal.webp" width="1120" alt=""></button>'
  } else if (page === 1) {
    label = 'Turn the page'
    html = '<h1>'+personalize(gift.greeting).replace(', ', ',<br>')+'</h1>'
  } else if (page === thankYouPage) {
    label = 'Turn the page'
    const paragraphs = gift.thankYou.paragraphs.map(line=>'<p>'+personalize(line)+'</p>').join('')
    html = '<article class="paper"><h2 class="ink">'+personalize(gift.thankYou.title)+'</h2>'+paragraphs+'</article>'
  } else if (page === end) {
    label = 'Replay'
    html = '<article class="paper"><img width="32" src="star.svg" alt="">'+gift.letter.map(line=>'<p>'+personalize(line)+'</p>').join('')+'<h2 class="ink">'+personalize(gift.greeting)+'</h2><small>'+personalize(gift.signature)+'</small></article>'
  } else {
    const wish = gift.wishes[page-3]
    label = page === thankYouPage-1 ? 'Read your letter' : wish ? 'Next wish' : 'Discover your wishes'
    const body = wish ? '<h2>'+personalize(wish[0])+'</h2><p>'+personalize(wish[1])+'</p>' : '<h2 class="ink">'+personalize(gift.quote)+'</h2>'
    const heading = wish ? (gift.year+1)+' · '+(page-2)+' of '+gift.wishes.length : personalize(gift.chapter)
    html = '<article class="paper"><small>'+heading+'</small><svg class="drawing" aria-hidden="true" viewBox="0 0 100 66"><path d="'+(drawings[page-2] || drawings[0])+'"/></svg>'+body+'</article>'
  }
  content.innerHTML = html
  next.innerHTML = label+'<svg aria-hidden="true" viewBox="0 0 32 16"><path d="M0 8h30m-8-6 8 6-8 6" stroke="currentColor" fill="none"/></svg>'
  if (!page) document.querySelector('#seal').onclick = advance
}
const delay = ms => new Promise(resolve=>setTimeout(resolve,reduced.matches ? 0 : ms))
async function advance() {
  if (busy) return
  busy = true
  if (!page) {
    document.body.classList.add('opening')
    await delay(340)
  }
  document.querySelector('main').classList.add('leaving')
  await delay(405)
  page = (page+1)%(end+1)
  render()
  window.scrollTo(0,0)
  document.querySelector('main').classList.remove('leaving')
  next.focus({preventScroll:true})
  await delay(260)
  busy = false
}
next.onclick = advance
render()
for(let i=0;i<78;i++){
  const dot = document.createElement('i')
  const size = Math.random()*3+1
  dot.style.cssText = 'left:'+Math.random()*100+'%;width:'+size+'px;height:'+size+'px;animation-duration:'+(32-size*5)+'s;animation-delay:-'+Math.random()*32+'s'
  document.querySelector('#dust').append(dot)
}

// A quiet original music-box arpeggio, scheduled one measure at a time.
const AudioEngine = window.AudioContext || window.webkitAudioContext
sound.hidden = !gift.audio.enabled || !AudioEngine
let context, timer, bar = 0
function measure(){
  const notes = [[48,55,64,67,76,74],[45,52,60,67,72,76],[41,48,60,65,69,72],[43,50,59,62,74,71]][bar++%4]
  notes.forEach((note,i)=>{
    const start = context.currentTime+i*.6
    const osc = context.createOscillator()
    const gain = context.createGain()
    osc.frequency.value = 440*2**((note-69)/12)
    gain.gain.setValueAtTime(0,start)
    gain.gain.linearRampToValueAtTime(gift.audio.volume*.48,start+.045)
    gain.gain.exponentialRampToValueAtTime(.00001,start+3.4)
    osc.connect(gain).connect(context.destination)
    osc.start(start)
    osc.stop(start+3.5)
  })
}
sound.onclick = async ()=>{
  if (context) {
    clearInterval(timer)
    context.close()
    context = null
  } else {
    context = new AudioEngine()
    context.resume()
    measure()
    timer = setInterval(measure,3600)
  }
  sound.setAttribute('aria-pressed',String(Boolean(context)))
}
