import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

import LoginPage from '@/pages/LoginPage.vue';
import HomePage from '@/pages/HomePage.vue';
import ServicosPage from '@/pages/ServicosPage.vue';
import ClientesPage from '@/pages/ClientesPage.vue';

const routes = [
  { path: '/login', name: 'login', component: LoginPage, meta: { publica: true, titulo: 'Entrar' } },
  { path: '/', name: 'home', component: HomePage, meta: { titulo: 'Início' } },
  { path: '/servicos', name: 'servicos', component: ServicosPage, meta: { titulo: 'Serviços' } },
  { path: '/clientes', name: 'clientes', component: ClientesPage, meta: { titulo: 'Clientes' } },
  { path: '/:pathMatch(.*)*', redirect: { name: 'home' } }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// Proteção de rotas: sem autenticação, qualquer tela privada (inclusive pela URL) vai para o login
router.beforeEach((to) => {
  const auth = useAuthStore();

  if (!to.meta.publica && !auth.autenticado) {
    auth.logout(); // limpa token expirado, se houver
    return { name: 'login', query: { redirect: to.fullPath } };
  }

  if (to.name === 'login' && auth.autenticado) {
    return { name: 'home' };
  }

  return true;
});

router.afterEach((to) => {
  document.title = to.meta.titulo ? `${to.meta.titulo} · ClimaTec` : 'ClimaTec';
});

export default router;
