<script setup>
import { computed, reactive, ref, watch, nextTick } from 'vue'
import { useFanJourney } from '../composables/useFanJourney'
import { blank, summarize, moments } from '../utils/yearRecap'
import { designs, other, nextStyle, originText } from '../utils/coverDesign'
const { EVENTS, state } = useFanJourney()
const key='fan-journey-recap-v1', message=ref(''), photoMessage=ref('')
let saved={}
try { saved=JSON.parse(localStorage.getItem(key)||'{}') || {} } catch { message.value='อ่านข้อมูลเดิมไม่ได้' }
const data=reactive({source:saved.source||'',custom:saved.custom||'',era:saved.era||'',pages:saved.pages||{}})
const years=[...new Set([2026,new Date().getFullYear(),...EVENTS.map(e=>Number(e.date.slice(0,4)))])].sort((a,b)=>b-a)
const year=ref(2026), onlyCard=ref(false), cover=ref(null), busy=ref(false)
const page=computed(()=>data.pages[year.value]||blank())
const recap=computed(()=>summarize(EVENTS,state.attendances,year.value,page.value))
const sources=['คลิป TikTok','โพสต์ใน X','YouTube','ทีวี','เพื่อนป้ายยา','ดูซีรีส์เอง','เจอที่อีเวนต์','จำไม่ได้แล้ว',other]
const eras=['ตั้งแต่ละครช่อง','ซีรีส์เรื่องแรก · รักสุดท้าย My Safe Zone','ซีรีส์เรื่องที่ 2 · Pls Love รักได้ไหม','เริ่มตามจากอีเวนต์','ไม่แน่ใจ']
const eraList=computed(()=>data.era && !eras.includes(data.era)?[...eras,data.era]:eras)
const initialOpen=!data.source||!data.era
const labels=['ไปหน้างาน','ดูออนไลน์','เช็กอินเดิม · ยังไม่ระบุวิธีร่วมงาน']
const stats=computed(()=>recap.value.counts.map((n,i)=>({n,label:labels[i]})).filter(x=>x.n))
const story=computed(()=>originText(data.source,data.custom,data.era))
function entry(y=year.value){return data.pages[y] ||= blank()}
function edit(fn){const p=entry();fn(p);if(!recap.value.star)p.star=''}
function mode(e,v){edit(p=>{p.modes[e.id]=e.mode===v?(state.attendances[e.id]?'legacy':''):v})}
function pick(m){edit(p=>{p.picks=p.picks.includes(m)?p.picks.filter(x=>x!==m):[...p.picks,m]})}
watch(data,()=>{try{localStorage.setItem(key,JSON.stringify(data));message.value=''}catch{message.value='พื้นที่เก็บข้อมูลไม่พอ การแก้ไขยังอยู่ในหน้านี้ กรุณาจับภาพก่อนปิด'}},{deep:true})
watch(year,()=>{const p=entry();if(!Number.isInteger(p.design)||!designs[p.design])p.design=nextStyle(null);photoMessage.value=''}, {immediate:true})
const photo=ref(''), photoKey=y=>`fan-journey-cover-photo-${y}`
watch(year,y=>{try{photo.value=localStorage.getItem(photoKey(y))||''}catch{photo.value=''}},{immediate:true})
async function addPhoto(ev){const file=ev.target.files?.[0];ev.target.value='';if(!file)return;const y=year.value;photoMessage.value='';if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024*1024){photoMessage.value='เลือกรูป JPG, PNG หรือ WebP ไม่เกิน 12 MB';return}busy.value=true;const url=URL.createObjectURL(file);try{const img=new Image();img.src=url;await img.decode();const scale=Math.min(1,900/Math.max(img.naturalWidth,img.naturalHeight));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale));const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);const src=c.toDataURL('image/jpeg',.78);localStorage.setItem(photoKey(y),src);if(year.value===y)photo.value=src}catch{photoMessage.value='เก็บรูปไม่ได้ ลองใช้ภาพขนาดเล็กลง'}finally{URL.revokeObjectURL(url);busy.value=false}}
function removePhoto(){try{localStorage.removeItem(photoKey(year.value));photo.value='';photoMessage.value=''}catch{photoMessage.value='ลบรูปจากเครื่องไม่ได้'}}
const caption=computed(()=>[`ปี ${year.value} ของฉันกับลีน่า–หมิว`,story.value,...stats.value.map(s=>`${s.label} ${s.n} งาน`),...recap.value.picks,recap.value.star&&`โมเมนต์โปรด: ${recap.value.star}`,'#LenaMiu'].filter(Boolean).join('\n'))
async function preview(){onlyCard.value=true;await nextTick();cover.value?.focus()}
</script>
<template>
<main class="recap" :data-art="page.design">
  <div class="rail"><span class="micro">FAN JOURNEY / YEARBOOK</span></div>
  <article ref="cover" tabindex="-1" class="cover" aria-label="การ์ดประจำปี" aria-live="polite">
    <div class="mast micro"><span>LENA × MIU</span><span>ANNUAL EDITION</span></div>
    <div class="hero"><div><div class="year">{{ year }}</div><h1>ปีของฉันกับลีน่า–หมิว</h1></div><figure v-if="photo"><img :src="photo" alt="ภาพที่เลือกสำหรับการ์ด"/></figure><span v-else class="mark" aria-hidden="true">{{ ['✿','☁','❧','✧','☀'][page.design] }}</span></div>
    <p class="story">{{ story || 'ทุกคนมีหน้าแรกของตัวเอง' }}</p>
    <dl v-if="stats.length"><div v-for="s in stats" :key="s.label"><dt>{{s.label}}</dt><dd>{{s.n}} <small>งาน</small></dd></div></dl>
    <p v-if="recap.picks.length">{{ recap.picks.join(' · ') }}</p><blockquote v-if="recap.star"><small>✦ โมเมนต์โปรด</small><br>{{recap.star}}</blockquote>
    <footer class="micro"><span>MY FAN JOURNEY</span><span>{{ designs[page.design] }}</span></footer>
  </article>
  <p v-if="message" role="alert">{{message}}</p>
  <template v-if="!onlyCard">
    <div class="tools"><div><h2>เติมเรื่องของเรา</h2><p>แตะเฉพาะที่อยากเล่า ข้ามได้ทุกข้อ</p></div><label>ปี <select v-model="year"><option v-for="y in years" :key="y" :value="y">{{y}}</option></select></label></div>
    <section class="studio"><h3>แต่งหน้าปก</h3><div class="chips"><button @click="entry().design=nextStyle(page.design)">⤨ สุ่มสไตล์ใหม่</button><label class="upload"><input type="file" accept="image/jpeg,image/png,image/webp" :disabled="busy" @change="addPhoto">{{busy?'กำลังเตรียมรูป…':photo?'เปลี่ยนรูป':'＋ เพิ่มรูปดารา'}}</label><button v-if="photo" :disabled="busy" @click="removePhoto">ลบรูป</button></div><small>ใช้รูปที่มีสิทธิ์ใช้ รูปเก็บในอุปกรณ์นี้เท่านั้น</small><p v-if="photoMessage" role="alert">{{photoMessage}}</p></section>
    <details :open="initialOpen"><summary>01　จุดเริ่มต้นของเรา</summary><h4>โดนตกจากไหน?</h4><div class="chips"><button v-for="v in sources" :key="v" :aria-pressed="data.source===v" @click="data.source=data.source===v?'':v">{{v}}</button></div><label v-if="data.source===other" class="custom">ระบุช่องทางอื่น (ไม่บังคับ)<input v-model="data.custom" maxlength="80" placeholder="เช่น คลิปที่เพื่อนส่งมา"></label><h4>เริ่มตามช่วงไหน?</h4><div class="chips"><button v-for="v in eraList" :key="v" :aria-pressed="data.era===v" @click="data.era=data.era===v?'':v">{{v}}</button></div></details>
    <details><summary>02　งานที่ร่วมปีนี้ · {{recap.counts.reduce((a,b)=>a+b,0)}} งาน</summary><p>เลือกวิธีร่วมงานได้โดยไม่เปลี่ยนบันทึกเดิม</p><p v-if="!recap.rows.length">ปีนี้ยังไม่มีงานในรายการ</p><div v-for="e in recap.rows" :key="e.id" class="row"><small>{{e.date}} {{e.mode==='legacy'?'· เช็กอินไว้แล้ว':''}}</small><b>{{e.title}}</b><div class="chips"><button v-for="(v,i) in ['onsite','online']" :key="v" :aria-pressed="e.mode===v" @click="mode(e,v)">{{labels[i]}}</button><button v-if="e.mode" @click="edit(p=>{p.modes[e.id]=''})">ไม่ใส่ในการ์ด</button></div></div></details>
    <details open><summary>03　โมเมนต์กับด้อม</summary><div class="chips"><button v-for="m in moments" :key="m" :aria-pressed="recap.picks.includes(m)" @click="pick(m)">{{m}}</button></div></details>
    <details v-if="recap.favorites.length"><summary>04　โมเมนต์โปรด</summary><div class="chips"><button v-for="f in recap.favorites" :key="f.id" :aria-pressed="page.star===f.id" @click="edit(p=>{p.star=p.star===f.id?'':f.id})">{{f.title}}</button></div></details>
    <button class="primary" @click="preview">ดูการ์ดของฉัน →</button>
  </template><div v-else class="actions"><button @click="onlyCard=false">← แก้ไขการ์ด</button><a :href="'https://twitter.com/intent/tweet?text='+encodeURIComponent(caption)" target="_blank" rel="noopener noreferrer">แชร์ข้อความไป X ↗</a><p>จับภาพหน้าจอเพื่อเก็บการ์ดพร้อมรูป</p></div>
</main>
</template>
<style src="./yearbook.css"></style>
