<script setup>
import { computed, reactive, ref, watch, nextTick } from 'vue'
import { useFanJourney } from '../composables/useFanJourney'
import { blank, summarize, moments } from '../utils/yearRecap'
const { EVENTS, state } = useFanJourney()
const key = 'fan-journey-recap-v1'
const message = ref('')
let saved = {}
try { saved = JSON.parse(localStorage.getItem(key) || '{}') || {} } catch { message.value = 'อ่านการ์ดเดิมไม่ได้ แต่ยังทำการ์ดได้' }
const data = reactive({ source: saved.source || '', era: saved.era || '', pages: saved.pages || {} })
const years = [...new Set([2026, new Date().getFullYear(), ...EVENTS.map(e => Number(e.date.slice(0,4)))])].sort((a,b)=>b-a)
const year = ref(2026), onlyCard = ref(false), cover = ref(null)
const initialOpen = !data.source && !data.era
const page = computed(() => data.pages[year.value] || blank())
const recap = computed(() => summarize(EVENTS,state.attendances,year.value,page.value))
const sources = ['คลิป TikTok','โพสต์ใน X','เพื่อนป้ายยา','ดูซีรีส์เอง','จำไม่ได้แล้ว']
const eras = ['ก่อนซีรีส์เรื่องแรก','ช่วงเรื่องแรก','ช่วงเรื่องที่ 2','ไม่แน่ใจ']
const modeLabels = ['ไปหน้างาน','ดูออนไลน์','เช็กอินเดิม · ยังไม่ระบุวิธีร่วมงาน']
const stats = computed(()=>recap.value.counts.map((n,i)=>({n,label:modeLabels[i]})).filter(x=>x.n))
function edit(fn) { const p = data.pages[year.value] ||= blank(); fn(p); if (!recap.value.star) p.star = '' }
function origin(k,v) { data[k] = data[k] === v ? '' : v }
function mode(e,v) { edit(p => { p.modes[e.id] = e.mode === v ? (state.attendances[e.id] ? 'legacy' : '') : v }) }
function pick(m) { edit(p => { p.picks = p.picks.includes(m) ? p.picks.filter(x=>x!==m) : [...p.picks,m] }) }
watch(data, () => { try { localStorage.setItem(key,JSON.stringify(data)); message.value='' } catch { message.value='บันทึกในเครื่องไม่ได้ กรุณาเก็บภาพหน้าจอก่อนปิด' } }, {deep:true,flush:'sync'})
const originLine = computed(()=>[data.source && `โดนตกจาก${data.source}`, data.era && `เริ่มตาม${data.era}`].filter(Boolean).join(' · ').replace('โดนตกจากจำไม่ได้แล้ว','จำจุดเริ่มต้นไม่ได้แล้ว').replace('เริ่มตามไม่แน่ใจ','จำช่วงที่เริ่มตามไม่ได้'))
const caption = computed(()=>[`ปี ${year.value} ของฉันกับลีน่า–หมิว`,originLine.value,...stats.value.map(s=>`${s.label} ${s.n} งาน`),...recap.value.picks,recap.value.star && `โมเมนต์โปรด: ${recap.value.star}`,'#LenaMiu'].filter(Boolean).join('\n'))
async function preview() { onlyCard.value=true; await nextTick(); cover.value?.focus() }
</script>
<template>
  <main class="recap">
    <div class="rail"><span class="micro">FAN JOURNEY / YEARBOOK</span><RouterLink to="/journey/timeline">ไทม์ไลน์ของฉัน ↗</RouterLink></div>
    <article ref="cover" tabindex="-1" class="cover" aria-label="การ์ดประจำปี" aria-live="polite">
      <div class="mast micro"><span>LENA × MIU</span><span>ANNUAL EDITION</span></div>
      <svg class="flower" viewBox="0 0 120 160" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M40 153Q73 116 70 58M52 136Q34 129 30 110Q50 112 56 128M63 111Q83 106 93 86Q69 92 64 105"/><g transform="translate(70 52)"><ellipse v-for="a in [0,60,120,180,240,300]" :key="a" cx="0" cy="-16" rx="8" ry="17" :transform="`rotate(${a})`"/><circle r="4"/></g></svg>
      <div class="year">{{ year }}</div><h2>ปีของฉันกับลีน่า–หมิว</h2>
      <p class="story">{{ originLine || (stats.length || recap.picks.length ? 'โมเมนต์ที่ฉันอยากเก็บไว้' : 'ทุกคนมีหน้าแรกของตัวเอง') }}</p>
      <dl v-if="stats.length" class="stats"><div v-for="s in stats" :key="s.label"><dt>{{ s.label }}</dt><dd>{{ s.n }} <small>งาน</small></dd></div></dl>
      <p v-if="recap.picks.length" class="memories">{{ recap.picks.join('  ·  ') }}</p>
      <div v-if="recap.star" class="favorite"><span class="micro">✦ โมเมนต์โปรด</span><p>{{ recap.star }}</p></div>
      <div class="folio micro"><span>MY FAN JOURNEY</span><span>VOL. {{ year }}</span></div>
    </article>
    <p v-if="message" role="alert">{{ message }}</p>
    <template v-if="!onlyCard">
      <div class="tools"><div><h3>เติมเรื่องของเรา</h3><p>แตะเฉพาะที่อยากเล่า ข้ามได้ทุกข้อ</p></div><label>ปี <select v-model="year"><option v-for="y in years" :key="y" :value="y">{{ y }}</option></select></label></div>
      <details :open="initialOpen"><summary><i>01</i>จุดเริ่มต้นของเรา</summary><h4>โดนตกจากไหน?</h4><div class="chips"><button v-for="v in sources" :key="v" :aria-pressed="data.source===v" @click="origin('source',v)">{{ v }}</button></div><h4>เริ่มตามช่วงไหน?</h4><div class="chips"><button v-for="v in eras" :key="v" :aria-pressed="data.era===v" @click="origin('era',v)">{{ v }}</button></div></details>
      <details><summary><i>02</i>งานที่ร่วมปีนี้ <small>{{ recap.counts.reduce((a,b)=>a+b,0) }} งาน</small></summary><p>เช็กอินเดิมยังอยู่ เลือกได้ว่าไปเองหรือดูออนไลน์</p><p v-if="!recap.rows.length">ยังไม่มีงานในรายการปีนี้ เลือกโมเมนต์ด้านล่างแทนได้</p><div v-for="e in recap.rows" :key="e.id" class="row"><small>{{ e.date }} {{ e.mode==='legacy'?'· เช็กอินไว้แล้ว':'' }}</small><b>{{ e.title }}</b><div class="chips"><button v-for="(v,i) in ['onsite','online']" :key="v" :aria-pressed="e.mode===v" @click="mode(e,v)">{{ modeLabels[i] }}</button><button v-if="e.mode" @click="edit(p=>{p.modes[e.id]=''})">ไม่ใส่ในการ์ด</button></div></div></details>
      <details open><summary><i>03</i>โมเมนต์กับด้อม</summary><div class="chips"><button v-for="m in moments" :key="m" :aria-pressed="recap.picks.includes(m)" @click="pick(m)">{{ m }}</button></div></details>
      <details v-if="recap.favorites.length"><summary><i>04</i>โมเมนต์โปรด</summary><div class="chips"><button v-for="f in recap.favorites" :key="f.id" :aria-pressed="page.star===f.id" @click="edit(p=>{p.star=p.star===f.id?'':f.id})">{{ f.title }}</button></div></details>
      <button class="primary" @click="preview">ดูการ์ดของฉัน <span>→</span></button>
    </template>
    <div v-else class="actions"><button @click="onlyCard=false">← แก้ไขการ์ด</button><a :href="'https://twitter.com/intent/tweet?text='+encodeURIComponent(caption)" target="_blank" rel="noopener noreferrer">แชร์ข้อความไป X ↗</a><p>จับภาพหน้าจอเพื่อเก็บการ์ดใบนี้</p></div>
  </main>
</template>
<style scoped>
.recap{--ink:#30332e;--muted:#595f54;--rule:#d8d9d1;--chip:#fafbf6;--sel:#324b40;color:var(--ink);max-width:39rem;margin:auto;padding:18px clamp(14px,4vw,28px) 6rem;line-height:1.55}.micro,.year,.row small,.recap i{font-variant-numeric:tabular-nums}.micro{font:600 .65rem/1.5 ui-monospace,monospace;letter-spacing:.13em}.rail,.mast,.folio,.tools,.actions{display:flex;align-items:center;justify-content:space-between;gap:12px}.rail{color:var(--muted);margin-bottom:10px}.recap a{color:inherit;text-underline-offset:4px}.rail a,.actions a{display:inline-flex;align-items:center;min-height:44px;font-size:.88rem}.cover{position:relative;isolation:isolate;overflow:hidden;padding:clamp(20px,5vw,36px);border:1px solid #d5cfbf;border-radius:4px 16px 16px 4px;color:#30372f;background:linear-gradient(90deg,#dfd8c8 0,#f6f1e6 6px,#fffaf0 15px,#f9f4e9 85%,#f0ebdd);box-shadow:0 12px 28px -16px #232b2880}.mast,.folio{color:#536052}.mast{border-bottom:1px solid #c7c8b7;padding-bottom:12px}.year{font:italic clamp(4.5rem,15vw,7.2rem)/1 Georgia,serif;letter-spacing:-.08em;margin:24px 0 8px;color:#344a3c}.flower{position:absolute;z-index:-1;right:4%;top:52px;width:clamp(65px,18%,110px);color:#829582}.cover h2{font-size:clamp(1.35rem,5vw,2rem);font-weight:600;line-height:1.45;margin:0}.story,.memories{margin:8px 0;color:#505a4e}.folio{margin-top:24px;padding-top:12px;border-top:1px solid #c7c8b7}.stats{display:flex;flex-wrap:wrap;gap:12px 24px;margin:18px 0}.stats dt{font-size:.8rem;color:#505a4e}.stats dd{margin:0;font:1.7rem Georgia,serif}.stats small{font:normal .85rem sans-serif}.favorite{border-inline-start:2px solid #a36962;padding:2px 12px;margin:16px 0;color:#714340}.favorite p{margin:3px 0}.tools{margin:28px 0 12px;flex-wrap:wrap}.tools h3{margin:0;font-size:1.28rem}.tools p,.actions p{margin:3px 0;color:var(--muted);font-size:.88rem}.recap details{border-top:1px solid var(--rule);padding:4px 0}.recap summary{min-height:48px;display:flex;align-items:center;gap:10px;cursor:pointer;font-weight:600;list-style:none}.recap summary::-webkit-details-marker{display:none}.recap summary:after{content:'+';margin-left:auto;color:var(--muted)}.recap details[open]>summary:after{content:'−'}.recap i,.row small,.recap summary small{color:var(--muted);font:500 .77rem ui-monospace,monospace}.recap h4{margin:12px 0 6px;font-size:.92rem}.chips{display:flex;flex-wrap:wrap;gap:6px;padding:4px 0 12px}.recap button,.recap select{font:inherit;min-height:44px;background:var(--chip);color:var(--ink);border:1px solid var(--rule);border-radius:11px;padding:7px 12px;cursor:pointer}.chips button{font-size:.9rem}.chips button[aria-pressed=true],.recap .primary{background:var(--sel);color:white;border-color:var(--sel)}.chips button[aria-pressed=true]:before{content:'✓ '}.recap :focus-visible{outline:3px solid #b47550;outline-offset:3px}.recap .primary{width:100%;margin-top:16px;display:flex;justify-content:space-between;align-items:center;padding:12px 18px}.row{border-top:1px solid var(--rule);padding-top:12px}.row b{display:block;margin:4px 0}.actions{margin-top:16px;flex-wrap:wrap}.actions p{width:100%}:global(html[data-theme=dark]) .recap{--ink:#f3f1e8;--muted:#c0c6b8;--rule:#535951;--chip:#303630;--sel:#3f6453}.recap article,.recap button{overflow-wrap:anywhere}
</style>
