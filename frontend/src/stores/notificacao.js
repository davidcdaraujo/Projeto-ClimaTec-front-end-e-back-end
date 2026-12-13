import { defineStore } from 'pinia';

// Mensagens de sucesso/erro exibidas no v-snackbar global (componente AppSnackbar)
export const useNotificacaoStore = defineStore('notificacao', {
  state: () => ({
    visivel: false,
    texto: '',
    cor: 'success'
  }),

  actions: {
    sucesso(texto) {
      this.mostrar(texto, 'success');
    },
    erro(texto) {
      this.mostrar(texto, 'error');
    },
    mostrar(texto, cor) {
      this.texto = texto;
      this.cor = cor;
      this.visivel = true;
    }
  }
});
