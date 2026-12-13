<template>
  <v-container class="py-6">
    <h1 class="text-h5 font-weight-bold mb-1">Olá, {{ auth.primeiroNome }}!</h1>
    <p class="text-medium-emphasis mb-6">Resumo dos serviços e clientes da empresa.</p>

    <v-progress-linear v-if="carregando" indeterminate color="primary" class="mb-4" />

    <v-row>
      <v-col v-for="card in cards" :key="card.titulo" cols="12" sm="6" md="3">
        <v-card :color="card.cor" variant="tonal" :to="card.rota" class="h-100">
          <v-card-text class="d-flex align-center ga-4">
            <v-icon size="40">{{ card.icone }}</v-icon>
            <div>
              <div class="text-h5 font-weight-bold">{{ carregando ? '–' : card.valor }}</div>
              <div class="text-body-2">{{ card.titulo }}</div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row class="mt-4">
      <v-col cols="12" md="6">
        <v-card title="Próximos serviços pendentes" prepend-icon="mdi-calendar-clock">
          <v-list v-if="pendentes.length">
            <v-list-item
              v-for="s in pendentes"
              :key="s.id"
              :title="`${s.tipo} · ${s.equipamento}`"
              :subtitle="`${s.cliente_nome} · ${formatarData(s.data_servico)}`"
              prepend-icon="mdi-air-conditioner"
            />
          </v-list>
          <v-card-text v-else-if="!carregando">Nenhum serviço pendente. 🎉</v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" md="6">
        <v-card title="Serviços por tipo" prepend-icon="mdi-chart-bar">
          <v-card-text>
            <div v-for="t in porTipo" :key="t.tipo" class="mb-3">
              <div class="d-flex justify-space-between text-body-2 mb-1">
                <span>{{ t.tipo }}</span>
                <span>{{ t.qtd }}</span>
              </div>
              <v-progress-linear :model-value="t.pct" color="primary" height="8" rounded />
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import api, { mensagemDeErro } from '@/services/api';
import { useAuthStore } from '@/stores/auth';
import { useNotificacaoStore } from '@/stores/notificacao';
import { formatarData, formatarMoeda } from '@/utils/formatadores';

const auth = useAuthStore();
const notificacao = useNotificacaoStore();

const servicos = ref([]);
const clientes = ref([]);
const carregando = ref(false);

const cards = computed(() => [
  { titulo: 'Serviços cadastrados', valor: servicos.value.length, icone: 'mdi-air-conditioner', cor: 'primary', rota: { name: 'servicos' } },
  { titulo: 'Pendentes', valor: servicos.value.filter((s) => !s.concluido).length, icone: 'mdi-clock-outline', cor: 'warning', rota: { name: 'servicos' } },
  {
    titulo: 'A receber',
    valor: formatarMoeda(servicos.value.filter((s) => !s.pago).reduce((soma, s) => soma + s.valor, 0)),
    icone: 'mdi-cash-clock',
    cor: 'deep-orange',
    rota: { name: 'servicos' }
  },
  { titulo: 'Clientes', valor: clientes.value.length, icone: 'mdi-account-group', cor: 'info', rota: { name: 'clientes' } }
]);

const pendentes = computed(() =>
  servicos.value
    .filter((s) => !s.concluido)
    .sort((a, b) => a.data_servico.localeCompare(b.data_servico))
    .slice(0, 5)
);

const porTipo = computed(() => {
  const total = servicos.value.length || 1;
  return ['Limpeza', 'Instalação', 'Conserto'].map((tipo) => {
    const qtd = servicos.value.filter((s) => s.tipo === tipo).length;
    return { tipo, qtd, pct: (qtd / total) * 100 };
  });
});

onMounted(async () => {
  carregando.value = true;
  try {
    const [resServicos, resClientes] = await Promise.all([api.get('/servicos'), api.get('/clientes')]);
    servicos.value = resServicos.data;
    clientes.value = resClientes.data;
  } catch (e) {
    if (![401, 403].includes(e.response?.status)) notificacao.erro(mensagemDeErro(e));
  } finally {
    carregando.value = false;
  }
});
</script>
