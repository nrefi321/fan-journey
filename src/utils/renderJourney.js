// The preview and every export use the exact same PNG. No screenshot of the dialog chrome.
export async function renderJourney({year,theme,story,stats,picks,star}) {
  await document.fonts?.ready
  const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d'); if(!ctx) throw Error('canvas')
  const W=1080, pad=78, max=W-2*pad, family='system-ui, sans-serif'
  const split=(text,font)=>{ctx.font=font;const out=[];let row='';const units=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('th',{granularity:'word'}).segment(text)].map(x=>x.segment):Array.from(text);for(const word of units){if(row && ctx.measureText(row+word).width>max){out.push(row.trimEnd());row=''}for(const ch of word){if(row && ctx.measureText(row+ch).width>max){out.push(row);row=''}row+=ch}}if(row.trim())out.push(row.trimEnd());return out}
  const blocks=[];function add(text,size,weight=400,color='#342f35',gap=16){if(!text)return;const font=`${weight} ${size}px ${family}`;blocks.push({font,color,lines:split(text,font),step:Math.ceil(size*1.6),gap})}
  add('ปีของฉันกับลีน่า–หมิว',58,700);add(story,36);add(stats.join('   ·   '),38,600,theme.accent);add(picks.join('  ·  '),36);if(star){add('✦  โมเมนต์โปรด',30,700,theme.accent,0);add(star,39,600)}
  let img=null;if(theme.image){const url=new URL(theme.image,location.origin);if(url.origin===location.origin){try{img=new Image();img.src=url.href;await img.decode()}catch{img=null}}}
  const start=img?780:374;const H=Math.max(1110,start+blocks.reduce((n,b)=>n+b.lines.length*b.step+b.gap,0)+156);canvas.width=W;canvas.height=H
  const grad=ctx.createLinearGradient(0,0,W,H);grad.addColorStop(0,theme.wash);grad.addColorStop(1,theme.paper);ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);ctx.strokeStyle=theme.line;ctx.lineWidth=3;ctx.strokeRect(32,32,W-64,H-64)
  const write=(text,x,y,font,color)=>{ctx.font=font;ctx.fillStyle=color;ctx.fillText(text,x,y)}
  write('LENA × MIU     /     YEARBOOK',pad,118,`600 29px ${family}`,theme.accent);write(String(year),pad,316,'italic 170px Georgia, serif',theme.accent);write(theme.mark,W-215,284,'104px serif',theme.accent)
  if(img){const width=Math.min(max,385*img.naturalWidth/img.naturalHeight),height=width*img.naturalHeight/img.naturalWidth;ctx.drawImage(img,(W-width)/2,371+(385-height)/2,width,height)}
  let y=start;ctx.textBaseline='top';for(const b of blocks){for(const line of b.lines){write(line,pad,y,b.font,b.color);y+=b.step}y+=b.gap}
  ctx.fillStyle=theme.line;ctx.fillRect(pad,H-128,max,2);write('MY FAN JOURNEY',pad,H-100,`600 26px ${family}`,theme.accent);ctx.textAlign='right';write(theme.name,W-pad,H-100,`500 26px ${family}`,theme.accent)
  return new Promise((ok,no)=>canvas.toBlob(b=>b?ok(b):no(Error('png')),'image/png'))
}
