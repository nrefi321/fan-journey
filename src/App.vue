<script setup>
import { ref } from 'vue'

const dark = ref(false)
try { dark.value = localStorage.getItem('fj-theme') === 'dark' } catch { /* storage optional */ }
function applyTheme() { document.documentElement.dataset.theme = dark.value ? 'dark' : 'light' }
function toggleTheme() {
  dark.value = !dark.value
  applyTheme()
  try { localStorage.setItem('fj-theme', document.documentElement.dataset.theme) } catch { /* still applies for this visit */ }
}
applyTheme()
</script>

<template>
  <div class="journey-only">
    <h1 class="sr-title">My Fan Journey</h1>
    <button class="theme" type="button" aria-label="ใช้ธีมมืด" :aria-pressed="dark" @click="toggleTheme">{{ dark ? '☾' : '☼' }}</button>
    <RouterView />
  </div>
</template>

<style>
.journey-only { position:relative; max-width:39rem; margin:auto; }
.journey-only .rail { padding-inline-end:52px; min-height:44px; }
/* YearRecap is also usable in the multi-page shell; standalone has no timeline. */
.journey-only .rail a[href$='/journey/timeline'] { display:none; }
.journey-only .theme { position:absolute; z-index:1; top:18px; right:clamp(14px,4vw,28px); width:44px; height:44px; border:1px solid var(--line); background:var(--surface); color:var(--pearl); border-radius:50%; cursor:pointer; font-size:20px; }
.journey-only .theme:focus-visible { outline:3px solid #b47550; outline-offset:2px; }
.journey-only .sr-title { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
html[data-theme='dark'] .journey-only .recap { --ink:#f3f1e8; --muted:#c0c6b8; --rule:#535951; --chip:#303630; --sel:#3f6453; }
</style>
