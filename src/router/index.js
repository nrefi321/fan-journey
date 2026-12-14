import { createRouter, createWebHistory } from 'vue-router'
import YearRecap from '../views/YearRecap.vue'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/journey', name: 'journey', component: YearRecap },
    { path: '/', redirect: { name: 'journey' } },
    { path: '/:pathMatch(.*)*', redirect: { name: 'journey' } },
  ],
})
