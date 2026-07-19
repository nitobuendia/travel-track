/**
 * @fileoverview Main entry point for the Travel Track Vue application.
 */

import './assets/main.css';

import { createApp } from 'vue';
import App from './App.vue';
import { router } from './router';

const app = createApp(App);

app.use(router);

app.mount('#app');
