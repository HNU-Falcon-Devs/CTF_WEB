const ids=['home','about','team','achievements','projects','blog','join']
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
function showMember({name,role,bio,events=[],projects=[],awards=[]},avatar){
  show(name)
  const heading=article.querySelector('h3')
  heading.className='member-heading'
  heading.prepend(avatar.cloneNode(true))
  add(heading,'span',role,'role').dataset.role=role.toLowerCase()
  if(bio)add(article,'p',bio)
  for(const [title,items] of [['Projects',projects],['Awards',awards]]){
    if(!items.length)continue
    add(article,'h4',title)
    const list=add(article,'ul')
    for(const item of items)add(list,'li',item)
  }
  if(!events.length){
    if(!projects.length&&!awards.length)add(article,'p','No achievements recorded yet.')
    return
  }
  const table=add(article,'table',null,'scores')
  const header=table.createTHead().insertRow()
  add(header,'th','#').scope='col'
  add(header,'th','Events joined ('+events.length+')').scope='col'
  add(header,'th','Points').scope='col'
  const body=table.createTBody()
  const hasPoints=events.some(e=>Number.isFinite(e.points))
  if(!hasPoints)header.lastChild.remove()
  let total=0
  for(const event of events){
    const row=body.insertRow()
    const rank=add(row,'td',event.place?'#'+event.place:event.outcome==='Joined'?'Joined':'—')
    if(event.place)rank.title=event.internal?'Rank among scoring members':'Individual placement'
    const cell=add(row,'th',event.name)
    cell.scope='row'
    add(cell,'small',[event.category,event.outcome,event.role,event.contribution,event.award].filter(Boolean).join(' · '))
    const scored=Number.isFinite(event.points)
    if(hasPoints)add(row,'td',scored?event.points.toLocaleString('en-US'):'—')
    if(scored)total+=event.points
  }
  if(!hasPoints)return
  const summary=table.createTFoot().insertRow()
  const label=add(summary,'th','Total points')
  label.scope='row'
  label.colSpan=2
  add(summary,'td',total.toLocaleString('en-US'))
}
function addMember(grid,member){
  const {name,role,photo,socials={}}=member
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
  const targets='a,button,h1,h2,h3,h4,p,.prompt,.card,.role,.row>*,.discipline div>span,.perk div,.copyright span,th,td'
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
    if(event.pointerType!=='mouse'||event.buttons||motion.matches||event.target.closest('.event-pages'))return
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
function placement(event){
  return event.place>0?Number(event.place):Infinity
}
function byPlacement(a,b){
  return placement(a)-placement(b)||b.year-a.year
}
function eventScores(data){
  const results=[...data.achievements.results].sort(byPlacement)
  return results.map(event=>{
    const participants=[]
    for(const member of data.team.members){
      const entry=member.events?.find(e=>e.name===event.name+' '+event.year)
      if(entry)participants.push({...entry,name:member.name})
    }
    const scores=participants.map(p=>p.points).filter(Number.isFinite)
    const points=Number.isFinite(event.points)?event.points:scores.length?scores.reduce((a,b)=>a+b):null
    return {...event,participants,category:event.category||'CTF',
      rank:event.place?'#'+event.place:event.result||'—',score:points?.toLocaleString('en-US')}
  })
}
function resource(parent,label,url){
  if(typeof url!=='string'||!url.trim())return
  if(!URL.canParse(url,location.href))return
  const target=new URL(url,location.href)
  if(target.protocol!=='https:'&&target.origin!==location.origin)return
  const a=link(parent,label+' ↗',target.href)
  a.rel='noopener noreferrer'
  a.target='_blank'
  return a
}
function showEvent(event){
  show(event.name+' '+event.year,[event.category,event.rank,event.place&&event.result].filter(Boolean).join(' · '))
  if(event.description)add(article,'p',event.description)
  if(event.prize)add(article,'strong','Prize: '+event.prize)
  if(event.participants.length){
    const table=add(article,'table',null,'scores')
    const header=table.createTHead().insertRow()
    const scored=event.participants.some(m=>Number.isFinite(m.points))
    add(header,'th','Participants').scope='col'
    if(scored)add(header,'th','Points').scope='col'
    const body=table.createTBody()
    for(const member of event.participants){
      const row=body.insertRow()
      const cell=add(row,'th',member.name)
      cell.scope='row'
      add(cell,'small',[member.role,member.contribution,member.award].filter(Boolean).join(' · '))
      if(scored)add(row,'td',Number.isFinite(member.points)?member.points.toLocaleString('en-US'):'—')
    }
  }else add(article,'p','No participants listed yet.')
  if(event.score)add(article,'p','Team points: '+event.score)
  const files=add(article,'div',null,'resources')
  resource(files,'Event website',event.url)
  for(const [i,url] of (event.certificates||[]).entries())resource(files,'Certificate '+(i+1),url)
  for(const [i,url] of (event.photos||[]).entries()){
    const a=resource(files,'Photo '+(i+1),url)
    if(!a||a.origin!==location.origin)continue
    a.textContent=''
    const image=add(a,'img')
    image.alt=event.name+' photo '+(i+1)
    image.loading='lazy'
    image.src=a.href
  }
}
function renderResults(container,data){
  const {title,columns,filters}=data.achievements
  const events=eventScores(data)
  const controls=add(container,'div',null,'event-filters')
  const table=add(add(container,'div',null,'standings'),'table')
  table.setAttribute('aria-label',title)
  const titles=table.createTHead().insertRow()
  for(const label of columns)add(titles,'th',label).scope='col'
  const body=table.createTBody()
  const empty=add(container,'p','No events recorded in this category yet.')
  const pages=add(container,'div',null,'event-pages')
  pages.setAttribute('role','navigation')
  pages.setAttribute('aria-label',title+' pages')
  const pageSize=8
  let matches=[]
  function select(category){
    for(const item of controls.children)item.setAttribute('aria-pressed',String(item.textContent===category))
    matches=events.filter(event=>{
      const group=filters.slice(1,-1).includes(event.category)?event.category:filters.at(-1)
      return category===filters[0]||category===group
    })
    const count=Math.ceil(matches.length/pageSize)
    pages.replaceChildren()
    pages.hidden=count<=1
    if(count>1){
      for(let n=1;n<=count;n++){
        const button=add(pages,'button',n)
        button.setAttribute('aria-label','Page '+n+' of '+count)
        button.onclick=()=>{
          if(button.hasAttribute('aria-current'))return
          showPage(n)
          body.querySelector('button').focus({preventScroll:true})
          controls.scrollIntoView({block:'start'})
        }
      }
    }
    showPage(1)
  }
  function showPage(page){
    pages.querySelector('[aria-current]')?.removeAttribute('aria-current')
    pages.children[page-1]?.setAttribute('aria-current','page')
    body.replaceChildren()
    const start=(page-1)*pageSize
    for(const event of matches.slice(start,start+pageSize)){
      const row=body.insertRow()
      const rank=add(row.insertCell(),'strong',event.rank)
      if(event.place)rank.dataset.place=event.place
      else rank.className='event-status'
      const name=add(row,'th')
      name.scope='row'
      add(name,'button',event.name+' ↗')
      row.onclick=()=>showEvent(event)
      add(row,'td',event.category)
      add(row,'td',event.year)
    }
    empty.hidden=!!body.rows.length
  }
  for(const category of filters)add(controls,'button',category).onclick=()=>select(category)
  select(filters[0])
}
function renderProjects(section,d){
  add(section,'p',d.text)
  const list=add(section,'div',null,'project-list')
  for(const project of d.items){
    const card=add(list,'div',null,'post')
    const label=add(card,'strong',project.category)
    if(project.icon){
      const icon=add(label,'span',null,'pixel-icon')
      icon.dataset.icon=project.icon
      icon.setAttribute('aria-hidden','true')
      label.prepend(icon)
    }
    add(card,'h3',project.name)
    add(card,'p',project.description)
    if(project.members?.length)add(card,'p',project.members.join(' · '))
    const link=resource(card,project.linkLabel||'View project',project.url)
    if(link)link.setAttribute('aria-label',project.name+' — '+link.textContent)
  }
}
function recruitment(section,d){
  add(section,'p',d.text)
  const details=add(section,'details')
  add(details,'summary',d.details)
  for(const [title,items] of [[d.needs,d.skills],[d.offers,d.benefits]]){
    add(details,'strong',title)
    const list=add(details,'ul')
    for(const item of items){
      const row=add(list,'li')
      if(Array.isArray(item)){
        add(row,'strong',item[0]+' · ')
        row.append(item[1])
      }else row.textContent=item
    }
  }
  const links=add(section,'div',null,'networks')
  if(/^https:\/\//i.test(d.applyUrl))link(links,d.apply,d.applyUrl).className='apply'
  if(d.email)link(links,'✉ '+d.email,'mailto:'+d.email).className='email'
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
  ids.slice(1).forEach((id,i)=>link(i<5?quick:community,data.nav[i+1],'#'+id))
  for(const a of document.querySelectorAll('.networks a'))social.append(a.cloneNode(true))
  if(data.join.email)link(social,data.join.email,'mailto:'+data.join.email)
  for(const [title,body] of Object.entries(data.legal))add(legal,'button',title).onclick=()=>show(title,body)
  const bottom=add(footer,'div',null,'copyright')
  add(bottom,'span','© '+new Date().getFullYear()+' '+data.name+'. '+data.footer.rights)
  add(bottom,'b','STATUS='+data.status)
}
function renderBlog(section,blog){
  if(!blog.posts.length)return add(section,'p',blog.empty)
  const list=add(section,'div',null,'posts')
  for(const post of blog.posts){
    const image=add(list,'img')
    image.alt=post.alt||post.title||''
    image.loading='lazy'
    image.decoding='async'
    image.src=post.image
  }
}
function build([data,blog]){
  data.blog=blog
  data.nav.splice(ids.indexOf('blog'),0,blog.title)
  enableScramble(data.hoverEffect)
  document.title=data.pageTitle||data.name
  $('.brand span').textContent=data.name
  const words=data.name.split(' '),end=words.pop()
  $('h1').textContent=words.join(' ')+' '
  add($('h1'),'span',end)
  $('.prompt strong').textContent=data.prompt
  $('.prompt span').textContent=data.tagline
  document.querySelectorAll('.buttons span').forEach((s,i)=>s.textContent=data.actions[i])
  $('#terminal span').textContent=data.terminal
  $('#intro button').textContent=data.skip
  const menu=$('#menu'),panel=$('nav')
  function setMenu(open){
    panel.classList.toggle('open',open)
    menu.setAttribute('aria-expanded',String(open))
    menu.textContent=open?'×':'☰'
  }
  menu.onclick=()=>setMenu(!panel.classList.contains('open'))
  panel.onclick=()=>setMenu(false)
  document.addEventListener('pointerdown',e=>{
    if(panel.classList.contains('open')&&!panel.contains(e.target)&&!menu.contains(e.target))setMenu(false)
  })
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&panel.classList.contains('open')){
      setMenu(false)
      menu.focus({preventScroll:true})
    }
  })
  matchMedia('(max-width:970px)').addEventListener('change',()=>setMenu(false))
  const nav=ids.map((id,i)=>{
    const a=add($('nav'),'a',data.nav[i])
    a.href='#'+id
    if(!i)return a
    const section=add($('main'),'section')
    section.id=id
    const d=data[id],title=add(section,'h2')
    add(title,'span','// ').setAttribute('aria-hidden','true')
    title.append(d.title)
    if(id==='projects'){
      renderProjects(section,d)
      return a
    }
    if(id==='blog'){
      renderBlog(section,d)
      return a
    }
    if(id==='join'){
      const box=add(section,'div',null,'join-box')
      box.id='contact'
      box.append(title)
      recruitment(box,d)
      return a
    }
    add(section,'p',d.text)
    if(d.mission){
      const goals=add(section,'div',null,'panels goals')
      for(const [label,text] of Object.entries(d.mission)){
        const box=add(goals,'div',null,'card')
        add(box,'strong',label)
        add(box,'p',text)
      }
    }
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
    d.members?.forEach(member=>{
      const events=(member.events||[]).map(event=>{
        const ahead=d.members.filter(m=>m.events?.some(e=>e.name===event.name&&e.points>event.points))
        const match=data.achievements.results.find(r=>r.name+' '+r.year===event.name)
        const outcome=match?.result||(match?.place?'Team #'+match.place:'')
        const internal=event.place==null&&Number.isFinite(event.points)
        const year=match?.year??(Number(event.name.slice(-4))||0)
        return {category:match?.category||'CTF',outcome,year,...event,internal,place:internal?ahead.length+1:event.place}
      }).sort(byPlacement)
      const projects=data.projects.items.filter(p=>p.members?.includes(member.name)).map(p=>p.name)
      addMember(grid,{...member,events,projects})
    })
    if(id==='achievements'){
      grid.className='results'
      renderResults(grid,data)
    }
    return a
  })
  buildFooter(data)
  const sections=ids.map(id=>$('#'+id))
  let current=-1,navFrame=0
  function active(){
    navFrame=0
    const threshold=innerHeight*.4
    let index=sections.findLastIndex(section=>section.getBoundingClientRect().top<=threshold)
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)index=ids.length-1
    if(index===current)return
    nav[current]?.classList.remove('active')
    nav[index]?.classList.add('active')
    current=index
  }
  function scheduleActive(){
    if(!navFrame)navFrame=requestAnimationFrame(active)
  }
  function reveal(){
    document.body.classList.remove('waiting')
    addEventListener('scroll',scheduleActive,{passive:true})
    addEventListener('resize',scheduleActive)
    addEventListener('hashchange',()=>{modal.close();setMenu(false);scheduleActive()})
    // Only resolve the initial hash here. Native links already scroll smoothly.
    const target=location.hash==='#contact'?$('#contact'):sections[ids.indexOf(location.hash.slice(1))]
    target?.scrollIntoView()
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
      const command=input.value.trim().toLowerCase()
      const cmd=['connect','contact'].includes(command)?'join':command
      input.value=''
      if(cmd==='exit')return modal.close()
      if(cmd==='clear'){log.textContent='';return}
      if(cmd==='home'){modal.close();location.hash='home';return}
      let reply=commands.join('  ')
      if(ids.includes(cmd)){
        const d=data[cmd]
        const topics=(d.disciplines||[]).map(item=>item.name+' — '+item.description)
        const roster=(d.members||[]).map(m=>[m.name,m.role].join(' — '))
        const results=cmd==='achievements'?eventScores(data).map(r=>r.rank+' '+r.name+' '+r.year+' · '+r.category+(r.score?' · '+r.score+' pts':'')):[]
        const needs=(d.skills||[]).map(pair=>pair.join(' — '))
        if(cmd==='projects')topics.push(...d.items.map(p=>p.name+' — '+p.description))
        if(cmd==='blog')topics.push(...blog.posts.map(p=>p.alt||p.title))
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
async function loadBlog(){
  try{
    const blog=await fetch('blog.json',{cache:'no-cache'}).then(r=>r.json())
    blog.posts=Object.values(blog.images??blog.posts??[]).filter(p=>p?.published!==false&&p?.image)
    return blog
  }catch(error){
    console.error(error)
    return {title:'Blog',text:'',posts:[],empty:'Unable to load blog.json.'}
  }
}
Promise.all([fetch('site.json',{cache:'no-cache'}).then(r=>r.json()),loadBlog()]).then(build).catch(error=>{
  document.body.classList.remove('waiting')
  $('.prompt span').textContent='Unable to load site.json. Check the JSON and local server.'
  console.error(error)
})
