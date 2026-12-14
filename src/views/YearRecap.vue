<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useFanJourney } from '../composables/useFanJourney'
import { blank, summarize, moments } from '../utils/yearRecap'
const { EVENTS, state } = useFanJourney()
const key = 'fan-journey-recap-v1'
const message = ref('')
let saved = {}
try { saved = JSON.parse(localStorage.getItem(key) || '{}') || {} } catch { message.value = 'อ่านการ์ดเดิมไม่ได้ แต่ยังทำการ์ดได้' }
const data = reactive({ source: saved.source || '', era: saved.era || '', pages: saved.pages || {} })
const years = [...new Set([2026, new Date().getFullYear(), ...EVENTS.map(e => Number(e.date.slice(0,4)))])].sort((a,b)=>b-a)
const year = ref(2026), onlyCard = ref(false)
const page = computed(() => data.pages[year.value] || blank())
const recap = computed(() => summarize(EVENTS,state.attendances,year.value,page.value))
const sources = ['คลิป TikTok','โพสต์ใน X','เพื่อนป้ายยา','ดูซีรีส์เอง','จำไม่ได้แล้ว']
const eras = ['ก่อนซีรีส์เรื่องแรก','ช่วงเรื่องแรก','ช่วงเรื่องที่ 2','ไม่แน่ใจ']
const modeLabels = ['ไปหน้างาน','ดูออนไลน์','เช็กอินเดิม (ยังไม่ระบุว่าไปหรือดู)']
function edit(fn) { const p = data.pages[year.value] ||= blank(); fn(p); if (!recap.value.star) p.star = '' }
function origin(k,v) { data[k] = data[k] === v ? '' : v }
function mode(e,v) { edit(p => { p.modes[e.id] = e.mode === v ? (state.attendances[e.id] ? 'legacy' : '') : v }) }
function pick(m) { edit(p => { p.picks = p.picks.includes(m) ? p.picks.filter(x=>x!==m) : [...p.picks,m] }) }
watch(data, () => { try { localStorage.setItem(key,JSON.stringify(data)); message.value='' } catch { message.value='บันทึกในเครื่องไม่ได้ กรุณาเก็บภาพหน้าจอก่อนปิด' } }, {deep:true,flush:'sync'})
const lines = computed(() => [data.source && `จุดเริ่มต้น: ${data.source}`, data.era && `เริ่มตาม: ${data.era}`, ...recap.value.counts.map((n,i)=>n && `${modeLabels[i]} ${n} งาน`), ...recap.value.picks, recap.value.star && `⭐ โมเมนต์โปรด: ${recap.value.star}`].filter(Boolean))
const caption = computed(()=>`ปี ${year.value} ของฉันกับลีน่า–หมิว 🤍\n${lines.value.join('\n')}\n#LenaMiu`)
</script>
<template>
  <main class="recap">
    <header><span>FAN JOURNEY / YEARBOOK</span><RouterLink to="/journey/timeline">ดูไทม์ไลน์เดิม →</RouterLink></header>
    <label v-if="!onlyCard">เลือกปี <select v-model="year"><option v-for="y in years" :key="y" :value="y">{{ y }}</option></select></label>
    <article aria-live="polite"><small>LENA × MIU · {{ year }}</small><h2>ปี {{ year }} ของฉันกับลีน่า–หมิว 🤍</h2><p v-if="!lines.length">เรื่องของเราเริ่มตรงนี้</p><p v-for="line in lines" :key="line">{{ line }}</p></article>
    <p v-if="message" role="alert">{{ message }}</p>
    <template v-if="!onlyCard">
      <p>แตะเลือกเฉพาะที่อยากเล่า ข้ามได้ทุกข้อ</p>
      <details :open="!data.source && !data.era"><summary>จุดเริ่มต้นของเรา</summary><h3>โดนตกจากไหน?</h3><button v-for="v in sources" :key="v" :aria-pressed="data.source===v" @click="origin('source',v)">{{ v }}</button><h3>เริ่มตามช่วงไหน?</h3><button v-for="v in eras" :key="v" :aria-pressed="data.era===v" @click="origin('era',v)">{{ v }}</button></details>
      <details><summary>เลือกงาน · {{ recap.counts.reduce((a,b)=>a+b,0) }} งาน</summary><p>ดึงเช็กอินเดิมให้แล้ว เลือกวิธีร่วมงานได้โดยไม่เปลี่ยนบันทึกเดิม</p><p v-if="!recap.rows.length">ปีนี้ยังไม่มีงานในรายการ เลือกโมเมนต์ด้านล่างแทนได้</p><div v-for="e in recap.rows" :key="e.id" class="row"><small>{{ e.date }} {{ e.mode==='legacy'?'· เช็กอินไว้แล้ว':'' }}</small><b>{{ e.title }}</b><button v-for="(v,i) in ['onsite','online']" :key="v" :aria-pressed="e.mode===v" @click="mode(e,v)">{{ modeLabels[i] }}</button><button v-if="e.mode" @click="edit(p=>{p.modes[e.id]=''})">ไม่ใส่ในการ์ด</button></div></details>
      <section><h3>ปีนี้ทำอะไรกับด้อมบ้าง?</h3><button v-for="m in moments" :key="m" :aria-pressed="recap.picks.includes(m)" @click="pick(m)">{{ m }}</button></section>
      <details v-if="recap.favorites.length"><summary>⭐ เลือกโมเมนต์โปรด</summary><button v-for="f in recap.favorites" :key="f.id" :aria-pressed="page.star===f.id" @click="edit(p=>{p.star=p.star===f.id?'':f.id})">{{ f.title }}</button></details>
      <button class="primary" @click="onlyCard=true">ดูการ์ดของฉัน</button>
    </template>
    <div v-else><button @click="onlyCard=false">← แก้ไขการ์ด</button><a :href="'https://twitter.com/intent/tweet?text='+encodeURIComponent(caption)" target="_blank" rel="noopener noreferrer">แชร์ข้อความไป X ↗</a><p>เก็บการ์ดเป็นรูปได้ด้วยการจับภาพหน้าจอ</p></div>
  </main>
</template>
<style scoped>
.recap{max-width:38rem;margin:auto;padding:1rem;font:inherit}.recap header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}.recap small,.recap header span{font-size:.76rem;letter-spacing:.07em}.recap article{background:#ffF5ed;color:#422c40;border:2px dashed #ca949a;border-radius:20px;padding:1.3rem;margin:14px 0}.recap h2,.recap h3{margin:.5rem 0}.recap article p{margin:.3rem 0}.recap details,.recap section{border-bottom:1px solid #bfacbc;padding:12px 0}.recap summary{cursor:pointer;min-height:44px;line-height:44px}.recap button,.recap select{font:inherit;min-height:44px;border:1px solid #ad8b9b;border-radius:18px;padding:6px 12px;background:#fff;color:#402537;cursor:pointer;margin:3px}.recap button[aria-pressed=true],.recap .primary{background:#603451;color:white}.recap button[aria-pressed=true]:before{content:'✓ '}.recap .primary{margin-top:16px}.recap .row{padding:8px 0}.recap .row b{display:block}.recap a{color:inherit;text-decoration:underline}
</style>
