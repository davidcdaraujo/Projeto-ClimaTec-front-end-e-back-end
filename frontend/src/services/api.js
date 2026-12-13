import axios from 'axios';
import { useAuthStore } from '@/stores/auth';
import router from '@/router';

// Instância do Axios que conversa com a NOSSA API (Express)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  timeout: 10000
});

// Antes de cada requisição: envia "Authorization: Bearer <token>"
api.interceptors.request.use((config) => {
  const auth = useAuthStore();
  if (auth.token) {
    config.headers.Authorization = `Bearer ${auth.token}`;
  }
  return config;
});

// Depois de cada resposta: 401/403 em rota protegida => encerra a sessão e volta ao login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const rotaPublica = ['/login', '/usuarios'].includes(error.config?.url);

    if ((status === 401 || status === 403) && !rotaPublica) {
      const auth = useAuthStore();
      auth.logout();
      router.push({
        name: 'login',
        query: { expirou: '1', redirect: router.currentRoute.value.fullPath }
      });
    }
    return Promise.reject(error);
  }
);

// Extrai uma mensagem legível do erro da API
export function mensagemDeErro(error, padrao = 'Ocorreu um erro inesperado.') {
  if (!error.response) return 'Não foi possível conectar à API. Verifique se o back-end está rodando.';
  const dados = error.response.data || {};
  if (Array.isArray(dados.detalhes) && dados.detalhes.length) {
    return `${dados.erro} ${dados.detalhes.join(' ')}`;
  }
  return dados.erro || padrao;
}

export default api;
