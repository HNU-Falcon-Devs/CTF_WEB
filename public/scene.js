const $ = selector => document.querySelector(selector)
const motion = matchMedia('(prefers-reduced-motion: reduce)')
let paused = motion.matches

// Rasterize the feather and bill shapes on a small pixel grid.
function drawEagle(open=0,blink=0){
  const c=$('#eagle').getContext('2d')
  c.clearRect(0,0,80,64)
  function shape(color,...points){
    for(let y=0;y<64;y++){
      const edges=[]
      for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
        const a=points[i+1], b=points[j+1]
        if((a>y)!=(b>y))edges.push(Math.round(points[i]+(points[j]-points[i])*(y-a)/(b-a)))
      }
      edges.sort((a,b)=>a-b)
      c.fillStyle=color
      for(let i=0;i<edges.length;i+=2)c.fillRect(edges[i],y,edges[i+1]-edges[i],1)
    }
  }
  const black='#14072a',dark='#512197',mid='#9244ed',lime='#c17aff',white='#fcfaff',gray='#beafe4'
  shape(lime,2,51,18,33,10,35,26,19,17,21,34,9,29,7,47,4,59,7,68,17,68,22,76,27,78,34,74,41,72,35,59,40,54,47,57,57,45,52,41,62,31,56,16,62,20,54)
  shape(black,4,50,21,31,13,33,29,17,21,19,37,9,32,7,48,5,59,8,67,17,67,23,75,28,77,34,74,40,72,34,59,39,53,47,55,55,44,51,40,60,31,54,18,60,23,52)
  shape(dark,6,49,32,21,59,26,51,41,53,53,43,48,39,58,31,52,20,58,26,50)
  shape(mid,7,48,25,32,39,27,24,43,33,39,21,48)
  shape(lime,9,47,29,30,21,40)
  shape(mid,22,56,39,38,35,51,31,49)
  shape(lime,37,54,43,40,41,50)
  shape(white,16,32,33,16,24,18,40,9,36,8,48,6,58,9,66,17,65,23,59,24,48,35,55,35,49,42,51,50,43,44,42,39,36,45,38,35,26,41,34,28)
  shape(gray,19,31,42,15,31,26,43,21,36,30,48,26,44,33,54,29,48,36,53,36,48,42,50,48,43,42,43,37,37,44,39,33,28,39,36,26)
  shape(white,43,35,57,26,53,31)
  shape(black,40,16,55,20,66,18,62,24,56,24,49,27,52,24)
  shape(lime,50,20,60,21,55,24,52,23)
  c.fillStyle=black;c.fillRect(55,21,2,2)
  if(blink){
    c.fillRect(49,20,12,blink*4)
    c.fillStyle=gray
    c.fillRect(49,19,12,blink*3)
    c.fillStyle=white
    c.fillRect(49,19,11,blink*2)
  }
  shape(black,51,34,71,32+open,66,38+open,55,38)
  shape(dark,51,34,70,31+open,68,36+open,57,37)
  shape(lime,53,34,71,33+open,66,36+open,58,36+open*.35)
  shape(black,50,34,61,24,66,22,75,28,77,34,74,40,71,34,65,32)
  shape(lime,53,33,62,24,66,23,74,28,76,34,74,38,73,34,67,30)
  shape('#efdaff',58,29,65,23,73,28,66,26)
  shape(black,63,29,66,26,68,28)
}
drawEagle()
const sky=$('#sky'), woods=$('#woods')
let rain=[],last=0
function paint(){
  let w=sky.width=sky.clientWidth,h=sky.height=sky.clientHeight
  let seed=53
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  rain=[]
  const strip=document.createElement('canvas')
  strip.width=320;strip.height=480
  const ctx=strip.getContext('2d')
  ctx.font='12px monospace'
  for(let x=0;x<320;x+=16)for(let y=0;y<480;y+=16){
    const intensity=(y%240)/224
    ctx.fillStyle=intensity===1?'#ead5ff':'rgba(172,90,255,'+(.08+intensity*(.5+rand()*.42))+')'
    ctx.fillText(rand()<.5?'1':'0',x,y+12)
  }
  for(let x=0;x<w;x+=17){
    rain.push({x,y:rand()*480,s:Math.floor(rand()*20)*16,v:48+rand()*96,a:.3+rand()**2*.52,strip})
  }
  w=woods.width=Math.ceil(w/2);h=woods.height=Math.ceil(h/2)
  const c=woods.getContext('2d')
  for(let i=0;i<w*h/1400;i++){
    const x=Math.floor(rand()*w),y=Math.floor(rand()*h)
    c.fillStyle=rand()<.4?'#ce97ff':'#864bcb'
    c.fillRect(x,y,1,1)
    if(rand()<.07){c.fillRect(x-1,y,3,1);c.fillRect(x,y-1,1,3)}
  }
  ;['#522283','#38175e','#230e41','#130821','#090414'].forEach((color,j)=>{
    c.fillStyle=color
    let noise=0
    for(let x=0;x<w;x++){
      noise=noise*.94+rand()*2-1
      const d=Math.abs(2*x/w-1)
      const y=Math.round(h*(.79+j*.054-d**2*.14)+noise+Math.sin(x/24+j*7)*6+Math.sin(x/47+j)*9)
      c.fillRect(x,y,1,h)
      if(j>0 && rand()<.22){
        const size=Math.floor((3+rand()**3*(j*j*2+6))*(.6+d*d*1.45))
        c.fillRect(x,y-size,1,size)
        for(let k=3;k<size;k++){
          const r=Math.floor(k*.21*(.6+rand()*.65)*(1-(k%Math.ceil(size/5))*.018))
          c.fillRect(x-r,y-size+k,2*r+1,1)
        }
      }
    }
  })
  render(0)
}
function render(dt){
  let c=sky.getContext('2d')
  c.clearRect(0,0,sky.width,sky.height)
  for(const col of rain){
    col.y=(col.y+col.v*dt)%480
    c.globalAlpha=col.a
    for(let y=Math.floor(col.y)-480;y<sky.height;y+=480){
      c.drawImage(col.strip,col.s,0,15,480,col.x,y,15,480)
    }
  }
}
let visible=true,request
let nextBlink=0
function idleBlink(now){
  if(!nextBlink)nextBlink=now+1450
  const t=now-nextBlink
  if(t<0)return
  const amount=Math.max(0,Math.min(1,t/85,(235-t)/125))
  drawEagle(0,amount*amount*(3-2*amount))
  if(t>=235)nextBlink=now+2400+Math.random()*2100
}
function tick(now){
  if(paused||!visible)return
  if(now-last>=15){
    render(Math.min(now-last,100)/1000)
    if($('#intro').hidden)idleBlink(now)
    last=now
  }
  request=requestAnimationFrame(tick)
}
function pause(value){
  paused=value
  if(paused&&$('#intro').hidden)drawEagle()
  document.body.classList.toggle('still',paused)
  cancelAnimationFrame(request)
  if(!paused)request=requestAnimationFrame(tick)
}
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  cancelAnimationFrame(request)
  if(visible&&!paused)request=requestAnimationFrame(tick)
}).observe(sky)
// Keep mobile browser toolbar changes from moving every section during a swipe.
const mobileLayout=matchMedia('(max-width:970px) and (pointer:coarse)')
let layoutWidth
function stabilizeHome(){
  const home=$('#home')
  if(!mobileLayout.matches){
    if(layoutWidth!=null)home.style.removeProperty('height')
    layoutWidth=null
    return
  }
  if(layoutWidth===innerWidth)return
  layoutWidth=innerWidth
  home.style.removeProperty('height')
  home.style.height=getComputedStyle(home).height
}
stabilizeHome()
mobileLayout.addEventListener('change',stabilizeHome)
addEventListener('resize',stabilizeHome)
paint()
pause(paused)
motion.addEventListener('change',event=>pause(event.matches))
let timer
new ResizeObserver(()=>{
  clearTimeout(timer)
  if(sky.width!==sky.clientWidth||sky.height!==sky.clientHeight)timer=setTimeout(paint,120)
}).observe(sky)
