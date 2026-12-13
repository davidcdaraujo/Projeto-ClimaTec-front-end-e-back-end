import { defineStore } from 'pinia';
import api from '@/services/api';

const CHAVE_TOKEN = 'climatec_token';
const CHAVE_USUARIO = 'climatec_usuario';

// Lê o campo "exp" do JWT (sem validar assinatura; quem valida é o back-end)
function tokenExpirado(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return !payload.exp || payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    usuario: null,
    token: null
  }),

  getters: {
    autenticado: (state) => !!state.token && !tokenExpirado(state.token),
    primeiroNome: (state) => state.usuario?.nome?.split(' ')[0] || ''
  },

  actions: {
    // Chamada no main.js antes do router: restaura a sessão salva (mantém login após F5)
    inicializar() {
      const token = localStorage.getItem(CHAVE_TOKEN);
      const usuario = localStorage.getItem(CHAVE_USUARIO);
      if (token && !tokenExpirado(token)) {
        this.token = token;
        try {
          this.usuario = JSON.parse(usuario);
        } catch {
          this.usuario = null;
        }
      } else {
        this.logout();
      }
    },

    async login(email, senha) {
      const { data } = await api.post('/login', { email, senha });
      this.token = data.token;
      this.usuario = data.usuario;
      localStorage.setItem(CHAVE_TOKEN, data.token);
      localStorage.setItem(CHAVE_USUARIO, JSON.stringify(data.usuario));
    },

    async cadastrar(nome, email, senha) {
      await api.post('/usuarios', { nome, email, senha });
      await this.login(email, senha);
    },

    logout() {
      this.token = null;
      this.usuario = null;
      localStorage.removeItem(CHAVE_TOKEN);
      localStorage.removeItem(CHAVE_USUARIO);
    }
  }
});
