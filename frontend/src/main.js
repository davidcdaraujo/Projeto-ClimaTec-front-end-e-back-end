import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import vuetify from './plugins/vuetify';
import { useAuthStore } from './stores/auth';

const app = createApp(App);
const pinia = createPinia();

// Pinia antes do router: o guard usa a store de autenticação
app.use(pinia);

// Restaura a sessão do localStorage ANTES de o guard decidir (mantém login após F5)
useAuthStore().inicializar();

app.use(router);
app.use(vuetify);

app.mount('#app');
