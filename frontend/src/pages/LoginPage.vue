<template>
  <v-container class="fill-height login-fundo" fluid>
    <v-row justify="center" align="center">
      <v-col cols="12" sm="8" md="5" lg="4">
        <v-card class="pa-2" elevation="8" rounded="lg">
          <v-card-item class="text-center">
            <div class="text-h3 mb-1">❄️</div>
            <v-card-title class="text-h5 font-weight-bold">ClimaTec</v-card-title>
            <v-card-subtitle>Limpeza, instalação e conserto de ar-condicionado</v-card-subtitle>
          </v-card-item>

          <v-tabs v-model="modo" grow color="primary" class="mb-2">
            <v-tab value="entrar">Entrar</v-tab>
            <v-tab value="cadastrar">Criar conta</v-tab>
          </v-tabs>

          <v-card-text>
            <v-alert v-if="route.query.expirou" type="warning" variant="tonal" density="compact" class="mb-4">
              Sua sessão expirou ou é inválida. Faça login novamente.
            </v-alert>
            <v-alert v-if="erro" type="error" variant="tonal" density="compact" class="mb-4" closable @click:close="erro = ''">
              {{ erro }}
            </v-alert>

            <v-form ref="formRef" @submit.prevent="enviar">
              <v-text-field
                v-if="modo === 'cadastrar'"
                v-model="nome"
                label="Nome completo"
                prepend-inner-icon="mdi-account"
                :rules="[obrigatorio, minimo(3)]"
                autocomplete="name"
              />
              <v-text-field
                v-model="email"
                label="E-mail"
                type="email"
                prepend-inner-icon="mdi-email"
                :rules="[obrigatorio, regraEmail]"
                autocomplete="username"
              />
              <v-text-field
                v-model="senha"
                label="Senha"
                :type="mostrarSenha ? 'text' : 'password'"
                prepend-inner-icon="mdi-lock"
                :append-inner-icon="mostrarSenha ? 'mdi-eye-off' : 'mdi-eye'"
                :rules="modo === 'cadastrar' ? [obrigatorio, minimo(6)] : [obrigatorio]"
                :autocomplete="modo === 'cadastrar' ? 'new-password' : 'current-password'"
                @click:append-inner="mostrarSenha = !mostrarSenha"
              />

              <v-btn type="submit" color="primary" size="large" block :loading="carregando" class="mt-2">
                {{ modo === 'entrar' ? 'Entrar' : 'Cadastrar e entrar' }}
              </v-btn>
            </v-form>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useNotificacaoStore } from '@/stores/notificacao';
import { mensagemDeErro } from '@/services/api';
import { obrigatorio, minimo, email as regraEmail } from '@/utils/regras';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const notificacao = useNotificacaoStore();

const modo = ref('entrar');
const formRef = ref(null);
const nome = ref('');
const email = ref('');
const senha = ref('');
const mostrarSenha = ref(false);
const carregando = ref(false);
const erro = ref('');

watch(modo, () => {
  erro.value = '';
  formRef.value?.resetValidation();
});

async function enviar() {
  const { valid } = await formRef.value.validate();
  if (!valid) return;

  carregando.value = true;
  erro.value = '';
  try {
    if (modo.value === 'entrar') {
      await auth.login(email.value.trim(), senha.value);
    } else {
      await auth.cadastrar(nome.value.trim(), email.value.trim(), senha.value);
    }
    notificacao.sucesso(`Bem-vindo(a), ${auth.primeiroNome}!`);
    const destino = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
      ? route.query.redirect
      : '/';
    router.push(destino);
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível entrar.');
  } finally {
    carregando.value = false;
  }
}
</script>

<style scoped>
.login-fundo {
  background: linear-gradient(135deg, #0d47a1 0%, #1e88e5 55%, #81d4fa 100%);
}
</style>
