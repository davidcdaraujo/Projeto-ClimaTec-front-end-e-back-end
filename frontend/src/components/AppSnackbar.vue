<template>
  <v-snackbar
    v-model="notificacao.visivel"
    :color="notificacao.cor"
    :timeout="4000"
    location="bottom right"
    multi-line
  >
    <v-icon class="mr-2">{{ notificacao.cor === 'success' ? 'mdi-check-circle' : 'mdi-alert-circle' }}</v-icon>
    {{ notificacao.texto }}
    <template #actions>
      <v-btn variant="text" @click="notificacao.visivel = false">Fechar</v-btn>
    </template>
  </v-snackbar>
</template>

<script setup>
import { useNotificacaoStore } from '@/stores/notificacao';

const notificacao = useNotificacaoStore();
</script>
