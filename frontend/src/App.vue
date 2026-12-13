<template>
  <v-app>
    <!-- Telas privadas: barra superior + menu lateral -->
    <template v-if="!rota.meta.publica">
      <v-app-bar color="primary" density="comfortable" elevation="2">
        <v-app-bar-nav-icon aria-label="Abrir menu" @click="drawer = !drawer" />
        <v-app-bar-title>
          <span class="font-weight-bold">❄️ ClimaTec</span>
          <span v-if="!mobile" class="text-body-2 ml-2 opacity-80">· {{ rota.meta.titulo }}</span>
        </v-app-bar-title>

        <template #append>
          <v-chip v-if="auth.usuario" class="mr-2" variant="tonal" prepend-icon="mdi-account-circle">
            {{ mobile ? auth.primeiroNome : auth.usuario.nome }}
          </v-chip>
          <v-btn
            :icon="mobile"
            :prepend-icon="mobile ? undefined : 'mdi-logout'"
            variant="text"
            aria-label="Sair"
            @click="sair"
          >
            <v-icon v-if="mobile">mdi-logout</v-icon>
            <span v-else>Sair</span>
          </v-btn>
        </template>
      </v-app-bar>

      <v-navigation-drawer v-model="drawer" :temporary="mobile">
        <AppMenu :itens="itensMenu" :usuario="auth.usuario" @navegou="mobile && (drawer = false)" />
      </v-navigation-drawer>
    </template>

    <v-main>
      <router-view />
    </v-main>

    <AppSnackbar />
  </v-app>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useDisplay } from 'vuetify';
import { useAuthStore } from '@/stores/auth';
import { useNotificacaoStore } from '@/stores/notificacao';
import AppMenu from '@/components/AppMenu.vue';
import AppSnackbar from '@/components/AppSnackbar.vue';

const rota = useRoute();
const router = useRouter();
const auth = useAuthStore();
const notificacao = useNotificacaoStore();
const { mobile } = useDisplay();

const drawer = ref(!mobile.value);
watch(mobile, (ehMobile) => { drawer.value = !ehMobile; });

const itensMenu = [
  { titulo: 'Início', icone: 'mdi-home', rota: { name: 'home' } },
  { titulo: 'Serviços', icone: 'mdi-air-conditioner', rota: { name: 'servicos' } },
  { titulo: 'Clientes', icone: 'mdi-account-group', rota: { name: 'clientes' } }
];

function sair() {
  auth.logout();
  notificacao.sucesso('Você saiu do sistema.');
  router.push({ name: 'login' });
}
</script>
