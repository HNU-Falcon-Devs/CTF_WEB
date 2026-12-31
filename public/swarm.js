// Each unit starts at an eagle pixel and docks at a sampled logo pixel.
function createSwarm(canvas,eagle,logo){
  const c=canvas.getContext('2d')
  const logoGrid=62,logoSize=logoGrid*6
  const clamp=x=>Math.max(0,Math.min(1,x))
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
  let units,previous=-1

  function sample(image,w,h,size){
    const grid=document.createElement('canvas')
    grid.width=w
    grid.height=h
    const g=grid.getContext('2d')
    g.drawImage(image,0,0,w,h)
    const data=g.getImageData(0,0,w,h).data
    const points=[]
    for(let i=0;i<w*h;i++){
      if(data[i*4+3]<128)continue
      const x=(i%w-w/2+.5)*size,y=(Math.floor(i/w)-h/2+.5)*size
      points.push({x,y,color:'rgb('+data[i*4]+','+data[i*4+1]+','+data[i*4+2]+')'})
    }
    return points.sort((a,b)=>Math.atan2(a.y,a.x)-Math.atan2(b.y,b.x))
  }

  function assemble(){
    drawEagle()
    const from=sample(eagle,80,64,6),to=sample(logo,logoGrid,logoGrid,6)
    const count=Math.max(from.length,to.length)
    return Array.from({length:count},(_,i)=>{
      const a=from[Math.floor(i*from.length/count)]
      const b=to[Math.floor(i*to.length/count)]
      const lane=i%7
      const angle=Math.atan2(a.y,a.x)
      return {a,b,angle,lane,
        delay:260*(1+(a.x-a.y*.55)/300)+Math.random()*155,
        radius:158+lane*20+Math.random()*36,
        twinkle:Math.random()*6.28}
    })
  }

  return function render(ms,offset=0){
    c.clearRect(0,0,720,720)
    c.save()
    c.translate(360,360+offset*(1-smooth(ms/350)))
    c.imageSmoothingEnabled=false
    if(ms<1470||!logo.naturalWidth){
      const jaw=Math.round((7*smooth((ms-65)/190)+3*smooth((ms-300)/470))*(1-smooth((ms-970)/470)))
      if(jaw!==previous||ms<100)drawEagle(jaw)
      previous=jaw
      const lift=smooth((ms-70)/650)*(1-smooth((ms-870)/600))
      const zoom=.85+.15*smooth(ms/270)+.065*lift
      c.rotate(-.15*lift)
      c.scale(zoom,zoom)
      c.drawImage(eagle,-240,-192,480,384)
    }else{
      if(!units)units=assemble()
      previous=-1
      const lock=smooth((ms-3200)/180)
      if(lock<1){
        c.globalAlpha=1-lock
        for(const u of units){
          const {a,b,lane}=u
          const p=clamp((ms-1470-u.delay)/1150)
          const travel=smooth(p),spread=Math.sin(Math.PI*travel)
          const angle=u.angle+travel*4.6+lane*.18
          const orbit=spread*u.radius
          const x=(a.x+(b.x-a.x)*travel)*(1-spread)+Math.cos(angle)*orbit
          const y=(a.y+(b.y-a.y)*travel)*(1-spread)+Math.sin(angle)*orbit
          const size=6-spread*(lane%3+1)
          const flash=Math.sin(ms*.014+u.twinkle)
          c.fillStyle=p<.11?a.color:p>.89?b.color:flash>.83?'#f8edff':lane%2?'#bb78ff':'#8039ea'
          c.fillRect(Math.round(x-size/2),Math.round(y-size/2),Math.ceil(size),Math.ceil(size))
          if(spread>.2){
            c.fillStyle='#f7e8ff'
            c.fillRect(x-size/2,y-size/2,1.6,1.6)
          }
        }
      }
      if(lock>0){
        c.globalAlpha=lock*(1-smooth((ms-3650)/505))
        c.imageSmoothingEnabled=true
        c.shadowColor='#8c48ff'
        c.shadowBlur=24+22*Math.sin(Math.PI*lock)
        c.drawImage(logo,-logoSize/2,-logoSize/2,logoSize,logoSize)
      }
    }
    c.restore()
  }
}
