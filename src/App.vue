<script setup>
import {ref} from 'vue'
const dark=ref(true)
try {dark.value=localStorage.getItem('fj-theme-v2')!=='light'}catch{}
function apply(){document.documentElement.dataset.theme=dark.value?'dark':'light'}
function toggle(){dark.value=!dark.value;apply();try{localStorage.setItem('fj-theme-v2',document.documentElement.dataset.theme)}catch{}}
apply()
</script>
<template><div class="journey-only"><button class="theme" aria-label="ใช้ธีมมืด" :aria-pressed="dark" @click="toggle">{{dark?'☾':'☼'}}</button><RouterView/></div></template>
<style>.journey-only{position:relative;max-width:39rem;margin:auto}.journey-only .rail{padding-inline-end:52px;min-height:44px}.journey-only .theme{position:absolute;z-index:1;top:18px;right:clamp(14px,4vw,28px);width:44px;height:44px;border:1px solid var(--line);border-radius:50%;background:var(--surface);color:var(--pearl);cursor:pointer;font-size:20px}</style>
