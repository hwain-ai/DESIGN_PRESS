// Each background is rendered locally, once per palette. No image or font downloads.
const artCache=new Map()
function artwork(m,t){
 const key=m+'-'+t
 if(artCache.has(key))return artCache.get(key)
 const canvas=document.createElement('canvas')
 canvas.width=1050;canvas.height=600
 const ctx=canvas.getContext('2d')
 ctx.scale(2.5,2.5)
 const [paper,ink,accent,light,soft]=palettes[t]
 let seed=49
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const pi=Math.PI*2
 const stops=(g,list)=>{list.forEach((c,i)=>g.addColorStop(i/(list.length-1),c));return g}
 const grad=(y,y2,...list)=>stops(ctx.createLinearGradient(0,y,0,y2),list)
 const rect=fill=>{ctx.fillStyle=fill;ctx.fillRect(0,0,420,240)}
 const disc=(x,y,r,fill)=>{ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,pi);ctx.fill()}
 const glow=(x,y,r,c)=>disc(x,y,r,stops(ctx.createRadialGradient(x,y,0,x,y,r),[c,c.slice(0,7)+'00']))
 const path=(d,c)=>{ctx.fillStyle=c;ctx.fill(new Path2D(d))}
 if(m===0 || m===4){
   const warm=m===4
   rect(grad(0,169,t===5?'#87caff':t===2?'#ff9d7a':light,soft,warm?'#ffe091':'#ffedd5'))
   if(t===3)rect(grad(0,192,paper,soft,light))
   glow(212,119,85,'#fff4cce3')
   disc(210,120,warm?41:29,grad(85,150,'#fffef5','#fff2bb'))
   ctx.globalAlpha=.6
   path('M-9 84 Q20 75 48 76 Q60 64 85 73 Q113 72 133 81 Q95 79 60 84Z M270 68 Q292 63 323 62 Q332 55 342 57 Q365 44 404 61 L430 61 L430 72Z','#ffffff')
   ctx.globalAlpha=1
   for(let i=0;i<6;i++){
     let d='M-2 240'
     const k=80+i*14, p=rand()*9
     for(let x=-2;x<=422;x+=2){
       const y=k+57*Math.sin((x+20)/460*Math.PI)+12*Math.cos(x/46+p)+5*Math.sin(x/19+p)+1.6*Math.sin(x/6+p)+rand()*1.5
       d+='L'+x+' '+y
     }
     ctx.globalAlpha=.38+i*.096
     path(d+' L422 240Z',grad(k,k+70,i<3?light:accent,i===5?ink:soft))
   }
   ctx.globalAlpha=.7;ctx.lineWidth=1.35;ctx.strokeStyle=ink;ctx.lineCap='round'
   for(let [x,y,r] of [[128,85,5],[147,75,3],[158,88,2.4],[278,101,4]]){
      ctx.beginPath();ctx.moveTo(x-r,y-1);ctx.quadraticCurveTo(x-1,y-.8,x,y+2);ctx.quadraticCurveTo(x+1,y-1,x+r,y-2);ctx.stroke()
   }
   ctx.globalAlpha=1
 }else if(m===1){
   // Preserve transparency around the loop in wide and narrow previews.
   glow(210,123,93,light+'21')
   // Layered twisted strands form a glass loop.
   const colors=t===0?['#3923b0','#6446f5','#a792ff','#849cff','#ecf4ff','#5a43ef']:[ink,accent,light,soft,'#ffffff',accent]
   ctx.translate(210,121);ctx.rotate(-.36)
   for(let i=0;i<185;i++){
    const v=i/184*pi
    ctx.beginPath()
    for(let j=0;j<=280;j++){
     const u=j/280*pi
     const r=38+9*Math.sin(u*3+.5)+Math.cos(v)*12+6*Math.cos(v+u*3)
     const x=r*Math.cos(u)+8*Math.sin(2*u+v)
     const y=.87*r*Math.sin(u)+10*Math.sin(2*u+.5)+7*Math.sin(u*2+v)
     ctx.lineTo(x,y)
    }
    ctx.strokeStyle=stops(ctx.createLinearGradient(-43+12*Math.sin(v),43,45+9*Math.cos(v),-38),colors)
    ctx.globalAlpha=.12+.1*Math.cos(5*v)
    ctx.lineWidth=1.35;ctx.stroke()
   }
   ctx.globalAlpha=1;ctx.setTransform(2.5,0,0,2.5,0,0)
 }else if(m===2){
   const dark=t===3
   rect(grad(0,200,dark?'#090b27':ink,soft,light))
   if(!dark)rect(grad(0,190,accent,light,soft))
   glow(164,153,188,light+'a0');glow(317,133,132,dark?'#c050c585':accent+'99')
   for(let i=0;i<210;i++){
     let x=rand()*420,y=rand()*173,r=rand()**3*1.15
     ctx.globalAlpha=.4+rand()*.57;if(y<47&&x<118)continue;disc(x,y,r,'#ffffff')
     if(i%24===0){glow(x,y,8,'#ffffff89');ctx.fillStyle='#ffffff';ctx.fillRect(x-.45,y-3.4,.9,6.8);ctx.fillRect(x-3.4,y-.45,6.8,.9)}
   }
   ctx.globalAlpha=1
   const horizon=ctx.createRadialGradient(222,492,313,222,492,406)
   rect(stops(horizon,[paper,paper,dark?'#533499':light,dark?'#bf91ff':soft,'#ffffff00']))
   const r=ctx.createRadialGradient(222,492,330,222,492,362)
   disc(222,492,362,stops(r,[paper,dark?'#151331':soft,dark?'#39255d':accent,dark?'#ffbbfd':'#ffffff']))
   glow(241,125,41,'#ffe3ff9b')
   ctx.fillStyle='#fff';ctx.fillRect(240.6,114,.9,22);ctx.fillRect(230,124.5,22,1)
 }else if(m===3){
   glow(210,120,130,soft+'bb')
   for(let i=0;i<13;i++){
     ctx.save();ctx.translate(210,162);ctx.rotate((i-6)*.21)
     const len=58+rand()*53
     ctx.globalAlpha=.75;ctx.scale(.65+rand()*.66,len/100)
     path('M0 0 Q-34 -54 0 -100 Q32 -60 0 0',grad(-100,0,light,i%2?accent:ink));ctx.restore()
   }
 }else{
  ctx.translate(210,123)
  for(let i=0;i<29;i++){ctx.rotate(pi/29);ctx.beginPath();ctx.ellipse(0,-20,12,33,0,0,pi);ctx.lineWidth=1.25;ctx.strokeStyle=ink;ctx.stroke()}
  ctx.setTransform(2.5,0,0,2.5,0,0)
 }
 if([0,2,4].includes(m))rect(grad(138,212,paper+'00',paper+'ac',paper))
 const px=ctx.getImageData(0,0,canvas.width,canvas.height)
 for(let i=0;i<px.data.length;i+=4){
   const d=(rand()-.5)*7*(1-i/px.data.length)
   for(let j=0;j<3;j++)px.data[i+j]+=d
 }
 ctx.putImageData(px,0,0)
 const url=canvas.toDataURL('image/webp',.96)
 artCache.set(key,url);return url
}
