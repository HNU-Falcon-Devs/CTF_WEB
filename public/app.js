const ids=['home','about','team','achievements','join','contact']
const modal=$('dialog'),article=$('article'),intro=$('#intro'),sound=$('audio')
function add(parent,tag,text,cls){
  const el=document.createElement(tag)
  if(text!=null)el.textContent=text
  if(cls)el.className=cls
  parent.append(el)
  return el
}
function link(parent,label,href){
  const a=add(parent,'a',label,'link')
  a.href=href
  return a
}
function show(title,body){
  article.replaceChildren()
  add(article,'h3',title)
  if(body)add(article,'p',body)
  modal.showModal()
  modal.scrollTop=0
}
$('.close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal){
  const b=modal.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()
}}
function showMember({name,role,bio,events=[]},avatar){
  show(name)
  const heading=article.querySelector('h3')
  heading.className='member-heading'
  heading.prepend(avatar.cloneNode(true))
  add(heading,'span',role,'role').dataset.role=role.toLowerCase()
  if(bio)add(article,'p',bio)
  const table=add(article,'table',null,'scores')
  const header=table.createTHead().insertRow()
  add(header,'th','Events joined ('+events.length+')').scope='col'
  add(header,'th','Points').scope='col'
  const body=table.createTBody()
  if(!events.length)add(body.insertRow(),'td','No events recorded yet.').colSpan=2
  let total=0
  for(const event of events){
    const row=body.insertRow()
    add(row,'th',event.name).scope='row'
    const scored=Number.isFinite(event.points)
    add(row,'td',scored?event.points.toLocaleString('en-US'):'—')
    if(scored)total+=event.points
  }
  const summary=table.createTFoot().insertRow()
  add(summary,'th','Total points').scope='row'
  add(summary,'td',total.toLocaleString('en-US'))
}
function addMember(grid,member,disciplines){
  const {name,role,photo,skills=[],socials={}}=member
  const card=add(grid,'div',null,'member')
  const profile=add(card,'button',null,'profile')
  const avatar=add(profile,'span',name.slice(0,2).toUpperCase(),'avatar')
  avatar.setAttribute('aria-hidden','true')
  if(photo){
    const img=add(avatar,'img')
    img.alt=''
    img.loading='lazy'
    img.onerror=()=>img.remove()
    img.src=photo
  }
  add(profile,'strong',name)
  profile.setAttribute('aria-label','View profile and scores for '+name)
  profile.setAttribute('aria-haspopup','dialog')
  profile.onclick=()=>showMember(member,avatar)
  const badge=add(card,'span',role,'role')
  badge.dataset.role=role.toLowerCase()
  const tags=add(card,'div',null,'specialties')
  skills.forEach((skill,index)=>{
    const tag=add(tags,'span')
    const discipline=disciplines.find(d=>d.name===skill)
    if(discipline)add(tag,'i',null,'pixel-icon').dataset.icon=discipline.icon
    tag.append((index===0?'★ ':'')+skill)
  })
  const links=add(card,'div',null,'socials')
  for(const [label,url] of Object.entries(socials)){
    if(!/^https:\/\//i.test(url)||!URL.canParse(url))continue
    const a=add(links,'a',label+' ↗')
    a.href=url
    a.target='_blank'
    a.rel='noopener noreferrer'
    a.setAttribute('aria-label',name+' · '+label)
  }
}
// Draw temporary characters over the real text so links, selection and wrapping stay intact.
function enableScramble(mode){
  if(mode==='off'||!CSS.highlights||!window.Highlight)return
  const alphabet=mode==='hex'?'0123456789ABCDEF':'01'
  const measure=document.createElement('canvas').getContext('2d')
  const targets='a,button,h1,h2,h3,h4,p,.prompt,.card,.role,.specialties>span,.row>*,.discipline div>span,.perk div,.copyright span,th,td'
  const layer=document.createElement('div')
  layer.className='cipher'
  layer.setAttribute('aria-hidden','true')
  let timer,current
  function clear(){
    if(!current)return
    current.classList.remove('scrambling')
    current.removeEventListener('pointerleave',clear)
    current=null
    clearTimeout(timer)
    CSS.highlights.delete('scramble')
    layer.remove()
    layer.replaceChildren()
  }
  document.addEventListener('pointerover',event=>{
    if(event.pointerType!=='mouse'||event.buttons||motion.matches)return
    const target=event.target.closest(targets)
    if(!target||target===current||target.closest('#intro,#enter')||target.querySelector('canvas'))return
    clear()
    if(target.innerText.length>250)return
    const walker=document.createTreeWalker(target,NodeFilter.SHOW_TEXT)
    const chars=[]
    for(let node=walker.nextNode();node;node=walker.nextNode()){
      if(node.parentElement.closest('.avatar,svg'))continue
      const style=getComputedStyle(node.parentElement)
      const font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily
      measure.font=font
      const widest=Math.max(...Array.from(alphabet,ch=>measure.measureText(ch).width))
      for(const match of node.data.matchAll(/[a-z0-9]/gi)){
        const range=new Range()
        range.setStart(node,match.index)
        range.setEnd(node,match.index+1)
        const rect=range.getBoundingClientRect()
        if(!rect.width||rect.bottom<0||rect.top>innerHeight)continue
        const glyph=add(layer,'span')
        glyph.style.transform='scaleX('+Math.min(1,rect.width/widest)+')'
        Object.assign(glyph.style,{font,left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',lineHeight:rect.height+'px',color:style.color})
        chars.push({glyph,range})
      }
    }
    if(!chars.length)return
    current=target
    target.classList.add('scrambling')
    target.addEventListener('pointerleave',clear)
    const hidden=new Highlight(...chars.map(c=>c.range))
    CSS.highlights.set('scramble',hidden)
    const host=target.closest('dialog')||document.body
    host.append(layer)
    let frame=0,shown=0
    function step(){
      if(frame>=10||motion.matches)return clear()
      const count=Math.floor(chars.length*Math.max(0,frame-2)/8)
      while(shown<count){
        const {glyph,range}=chars[shown++]
        hidden.delete(range)
        glyph.remove()
      }
      for(let i=shown;i<chars.length;i++){
        chars[i].glyph.textContent=alphabet[Math.floor(Math.random()*alphabet.length)]
      }
      frame++
      timer=setTimeout(step,48)
    }
    step()
  })
  for(const type of ['scroll','resize','pointerdown','keydown','blur'])window.addEventListener(type,clear,true)
}
function hallOfFame(section,grid,data){
  const {results,statLabels,groupLabels,currency}=data
  const groups=[[],[],[],[]]
  let winnings=0
  for(const event of results){
    const rank=Number(event.place)
    const group=[1,2,3].includes(rank)?rank-1:3
    groups[group].push(event)
    if(Number.isFinite(event.prize))winnings+=event.prize
  }
  const money=value=>currency+value.toLocaleString('en-US',{maximumFractionDigits:2})
  const colors=['gold','silver','bronze','violet','gold']
  const icons=['cup','medal','medal','flag','coin']
  function icon(parent,index){
    add(parent,'i',null,'award-icon '+icons[index]).setAttribute('aria-hidden','true')
  }
  grid.className='totals'
  const values=[groups[0].length,groups[1].length,groups[2].length,results.length,winnings]
  const numbers=values.map((value,i)=>{
    const stat=add(grid,'div',null,'stat '+colors[i])
    icon(stat,i)
    const number=add(stat,'strong',i===4?money(value):value)
    add(stat,'span',statLabels[i])
    return number
  })
  if(!motion.matches){
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return
      observer.disconnect()
      const start=performance.now()
      function count(now){
        const t=motion.matches?1:Math.min(1,Math.max(0,(now-start)/800))
        numbers.forEach((number,i)=>{
          const value=t===1?values[i]:Math.round(values[i]*(1-(1-t)**3))
          const text=i===4?money(value):String(value)
          if(number.textContent!==text)number.textContent=text
        })
        if(t<1)requestAnimationFrame(count)
      }
      requestAnimationFrame(count)
    })
    observer.observe(grid)
  }
  const compact=groups.slice(0,3).every(list=>list.length<=1)
  const podium=add(section,'div',null,compact?'podium compact':'podium')
  groups.forEach((events,index)=>{
    if(!events.length)return
    const group=add(index===3?section:podium,'div',null,'placements '+colors[index])
    const heading=add(group,'h3')
    icon(heading,index)
    heading.append(groupLabels[index])
    const list=add(group,'div',null,'events')
    for(const event of events){
      const linked=/^https:\/\//i.test(event.url)&&URL.canParse(event.url)
      const card=add(list,linked?'a':'div',null,'result')
      if(linked){
        card.href=event.url
        card.target='_blank'
        card.rel='noopener noreferrer'
      }
      const top=add(card,'div',null,'rank')
      if(index<3)icon(top,index)
      add(top,'strong','#'+event.place)
      if(index===3)add(top,'span',event.year)
      add(card,'h4',event.name+(linked?' ↗':''))
      if(event.organizer)add(card,'small',event.organizer)
      if(index<3||event.prize>0){
        const badges=add(card,'div',null,'result-meta')
        if(index<3)add(badges,'span',event.year)
        if(event.prize>0)add(badges,'b',money(event.prize))
      }
    }
  })
}
function recruitment(section,d){
  add(section,'p',d.text)
  const panels=add(section,'div',null,'panels')
  function panel(title,icon,rows,icons){
    const box=add(panels,'div',null,'panel')
    const heading=add(box,'h3')
    add(heading,'i',icon)
    heading.append('$ '+title)
    for(const [i,item] of rows.entries()){
      const row=add(box,'div',null,'perk')
      add(row,'i',icons[i]||'✦').setAttribute('aria-hidden','true')
      const copy=add(row,'div')
      if(Array.isArray(item)){
        add(copy,'h4',item[0])
        copy.append(item[1])
      }else copy.append(item)
    }
  }
  panel(d.needs,'⌘',d.skills,['ϟ','⌨','◎'])
  panel(d.offers,'★',d.benefits,['⚑','⚔','◈','↗'])
  const apply=link(section,d.apply+'  →',/^https:\/\//i.test(d.applyUrl)?d.applyUrl:'#contact')
  apply.className='apply'
  apply.rel='noreferrer'
}
function contactPanel(section,d){
  const box=add(section,'div',null,'ping')
  add(box,'strong','$ ')
  box.append(d.prompt)
  add(box,'p','→ '+d.text)
  if(d.email)link(section,'✉ '+d.email,'mailto:'+d.email).className='email'
  const links=add(section,'div',null,'networks')
  for(const [name,url] of Object.entries(d.links)){
    if(!/^https:\/\//i.test(url))continue
    const a=link(links,name,url)
    a.rel='noopener noreferrer'
    a.target='_blank'
  }
}
function buildFooter(data){
  const footer=$('footer')
  const brand=add(footer,'div')
  brand.append($('.brand img').cloneNode())
  add(brand,'p',data.footer.tagline)
  const [quick,community,social,legal]=data.footer.columns.map(label=>{
    const col=add(footer,'div')
    add(col,'h3',label)
    return col
  })
  ids.slice(1).forEach((id,i)=>link(i<3?quick:community,data.nav[i+1],'#'+id))
  for(const a of document.querySelectorAll('.networks a'))social.append(a.cloneNode(true))
  if(data.contact.email)link(social,data.contact.email,'mailto:'+data.contact.email)
  for(const [title,body] of Object.entries(data.legal))add(legal,'button',title).onclick=()=>show(title,body)
  const bottom=add(footer,'div',null,'copyright')
  add(bottom,'span','© '+new Date().getFullYear()+' '+data.name+'. '+data.footer.rights)
  add(bottom,'b','STATUS='+data.status)
}
function build(data){
  enableScramble(data.hoverEffect)
  document.title=data.name+' — '+data.tagline
  $('.brand span').textContent=data.name
  const words=data.name.split(' '),end=words.pop()
  $('h1').textContent=words.join(' ')+' '
  add($('h1'),'span',end)
  $('.prompt strong').textContent=data.prompt
  $('.prompt span').textContent=data.tagline
  document.querySelectorAll('.buttons span').forEach((s,i)=>s.textContent=data.actions[i])
  $('#terminal span').textContent=data.terminal
  $('#intro button').textContent=data.skip
  $('#menu').onclick=()=>$('nav').classList.toggle('open')
  $('nav').onclick=()=>$('nav').classList.remove('open')
  const nav=ids.map((id,i)=>{
    const a=add($('nav'),'a',data.nav[i])
    a.href='#'+id
    if(!i)return a
    const section=add($('main'),'section')
    section.id=id
    const d=data[id],title=add(section,'h2')
    add(title,'span','// ').setAttribute('aria-hidden','true')
    title.append(d.title)
    if(id==='join'||id==='contact'){
      if(id==='join')recruitment(section,d)
      else contactPanel(section,d)
      return a
    }
    add(section,'p',d.text)
    if(d.disciplines)add(section,'h3',d.disciplineTitle,'discipline-title')
    const grid=add(section,'div',null,d.disciplines?'disciplines':'grid')
    d.disciplines?.forEach(({icon,name,description})=>{
      const item=add(grid,'div',null,'discipline')
      const badge=add(item,'span',null,'pixel-icon')
      badge.setAttribute('aria-hidden','true')
      badge.dataset.icon=icon
      const copy=add(item,'div')
      add(copy,'h4',name)
      add(copy,'span',description)
    })
    d.members?.forEach(member=>addMember(grid,member,data.about.disciplines))
    if(id==='achievements')hallOfFame(section,grid,d)
    return a
  })
  buildFooter(data)
  function active(){
    let index=ids.findLastIndex(id=>$('#'+id).getBoundingClientRect().top<=innerHeight*.4)
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)index=ids.length-1
    nav.forEach((a,i)=>a.classList.toggle('active',i===index))
  }
  addEventListener('scroll',active,{passive:true})
  active()
  function route(){
    modal.close()
    const id=location.hash.slice(1)
    if(ids.includes(id))$('#'+id).scrollIntoView()
  }
  function reveal(){
    document.body.classList.remove('waiting')
    addEventListener('hashchange',route)
    route()
    active()
  }
  $('#terminal').onclick=()=>{
    const commands=['help',...ids,'clear','exit']
    show(data.terminal)
    const log=add(article,'p',commands.join('  '))
    const form=add(article,'form')
    add(form,'strong',data.prompt)
    const input=add(form,'input')
    input.setAttribute('aria-label',data.terminal)
    input.maxLength=80
    input.autocomplete='off'
    input.focus()
    form.onsubmit=e=>{
      e.preventDefault()
      const cmd=input.value.trim().toLowerCase()
      input.value=''
      if(cmd==='exit')return modal.close()
      if(cmd==='clear'){log.textContent='';return}
      if(cmd==='home'){modal.close();location.hash='home';return}
      let reply=commands.join('  ')
      if(ids.includes(cmd)){
        const d=data[cmd]
        const topics=(d.disciplines||[]).map(item=>item.name+' — '+item.description)
        const roster=(d.members||[]).map(m=>[m.name,m.role,...(m.skills||[])].join(' — '))
        const results=(d.results||[]).map(r=>'#'+r.place+' '+r.name+' '+r.year+(r.prize?' · '+d.currency+r.prize:''))
        const needs=(d.skills||[]).map(pair=>pair.join(' — '))
        reply=[d.title,d.text,...topics,...needs,...(d.benefits||[]),...roster,...results,d.email].filter(Boolean).join('\n')
      }
      log.textContent=(log.textContent+'\n'+data.prompt+' '+cmd+'\n'+reply).slice(-8000)
      modal.scrollTop=modal.scrollHeight
    }
  }
  const key='falcon.introSeen'
  let seen=false
  try{seen=sessionStorage.getItem(key)==='1'}catch{}
  if(seen||!data.autoIntro||paused)return reveal()
  const enter=$('#enter')
  enter.append($('#eagle'))
  enter.hidden=false
  enter.onclick=play
  $('main').inert=$('header').inert=$('footer').inert=true
  sound.src=/^[\w-]+\.(wav|mp3|m4a|ogg)$/i.test(data.introSound)?data.introSound:'eagle.mp3'
  const swarm=createSwarm($('#swarm'),$('#eagle'),$('.brand img'))
  let frame,finishing=false
  function finish(fade=false){
    if(finishing)return
    finishing=true
    cancelAnimationFrame(frame)
    try{sessionStorage.setItem(key,'1')}catch{}
    sound.pause()
    drawEagle()
    $('.bird').append($('#eagle'))
    reveal()
    function complete(){
      intro.hidden=true
      $('main').inert=$('header').inert=$('footer').inert=false
    }
    if(!fade)return complete()
    swarm(4155)
    intro.animate([{opacity:1},{opacity:0}],{duration:680,easing:'ease-in-out'}).finished.then(complete,complete)
  }
  function play(){
    const shift=$('#eagle').getBoundingClientRect().top-enter.getBoundingClientRect().top
    enter.hidden=true
    intro.hidden=false
    const offset=shift*720/$('#swarm').getBoundingClientRect().width
    document.fonts.load('32px Jersey')
    sound.volume=Math.min(1,Math.max(0,data.volume))
    sound.currentTime=0
    const start=performance.now()
    let silent=false
    swarm(0,offset)
    sound.play().catch(()=>{silent=true})
    function animate(t){
      const elapsed=t-start
      const time=silent?elapsed:sound.currentTime*1000
      if(time>=4155||(!silent&&sound.ended)||elapsed>6500)return finish(true)
      swarm(time,offset)
      frame=requestAnimationFrame(animate)
    }
    frame=requestAnimationFrame(animate)
  }
  $('#intro button').onclick=()=>finish()
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!intro.hidden)finish()})
}
fetch('site.json',{cache:'no-cache'}).then(r=>r.json()).then(build).catch(error=>{
  document.body.classList.remove('waiting')
  $('.prompt span').textContent='Unable to load site.json. Check the JSON and local server.'
  console.error(error)
})
