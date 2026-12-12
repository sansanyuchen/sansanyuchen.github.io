(() => {
  const $ = (s,base=document) => base.querySelector(s)
  const $$ = (s,base=document) => [...base.querySelectorAll(s)]
  const root = document.documentElement
  const dialog = $('#reader')
  const zoom = $('.zoom')
  const tabs = root.classList.contains('paper')
  let current
  const panels = $$('[data-section]')
  const linkTabs = $$('nav a')
  const variants = $$('.modes button')
  let opened
  function panel(id) {
    const target = document.getElementById(id)
    current = target?.closest('[data-section]') || panels[0]
    panels.forEach(p=>p.hidden=p!==current)
    linkTabs.forEach(l=>{
      if (l.hash.slice(1)===current.id) l.setAttribute('aria-current','page')
      else l.removeAttribute('aria-current')
    })
    $('.modes').hidden=current!==panels[0]
    if (target && target!==current && target!==root) target.scrollIntoView()
  }
  if (tabs) {
    panel(location.hash.slice(1))
    window.addEventListener('hashchange',()=>panel(location.hash.slice(1)))
    for(const l of linkTabs) l.addEventListener('click',e=>{
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
      e.preventDefault()
      panel(l.hash.slice(1))
      try {history.replaceState(null,'',l.hash)}catch{}
      const t=$('.tabbar')
      const y=$('.intro').getBoundingClientRect().bottom + scrollY
      if(t.getBoundingClientRect().top<=1 && scrollY>y+2) window.scrollTo({top:y,behavior:'instant'})
    })
  }
  for (const button of variants) button.addEventListener('click',()=>{
    root.dataset.mode=button.dataset.mode
    variants.forEach(b=>b.setAttribute('aria-pressed',b===button?'true':'false'))
  })
  function show(content){
    $('.reader-content').replaceChildren(content.content.cloneNode(true))
    dialog.showModal()
    dialog.scrollTop=0
  }
  document.addEventListener('click',e=>{
    const target=e.target.closest('button')
    if(!target)return
    if(target.matches('.dismiss'))target.closest('dialog').close()
    if(target.hasAttribute('data-about'))show($('#intro-details'))
    if(target.hasAttribute('data-more')){opened=target.closest('article');show($('template',opened))}
    if(target.hasAttribute('data-zoom')){
      const pub = target.closest('article') || opened
      const image = $('img',zoom)
      image.src = $('.graph img',pub).getAttribute('src')
      image.alt=$('p',zoom).textContent=pub.dataset.caption
      zoom.showModal()
    }
  })
  for (let d of [dialog,zoom]) d.addEventListener('click',e=>{
    const b=d.getBoundingClientRect()
    if(e.target===d && (e.clientX<b.left||e.clientY<b.top||e.clientX>b.right||e.clientY>b.bottom)) d.close()
  })
})()
