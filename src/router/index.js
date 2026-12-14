import { createRouter, createWebHistory } from 'vue-router'
import EventsView from '../views/EventsView.vue'
import JourneyView from '../views/JourneyView.vue'
import YearRecap from '../views/YearRecap.vue'
import AchievementsView from '../views/AchievementsView.vue'

export default createRouter({ history: createWebHistory(), routes: [
  { path: '/', redirect: '/events' },
  { path: '/events', name: 'events', component: EventsView },
  { path: '/journey', name: 'journey', component: YearRecap },
  { path: '/journey/timeline', name: 'timeline', component: JourneyView },
  { path: '/achievements', name: 'achievements', component: AchievementsView },
] })
