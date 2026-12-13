<template>
  <v-container class="py-6">
    <div class="d-flex flex-wrap align-center ga-2 mb-4">
      <div>
        <h1 class="text-h5 font-weight-bold">Serviços</h1>
        <p class="text-medium-emphasis text-body-2">Limpezas, instalações e consertos de ar-condicionado</p>
      </div>
      <v-spacer />
      <v-btn color="primary" prepend-icon="mdi-plus" @click="abrirCadastro">Novo serviço</v-btn>
    </div>

    <!-- Filtros enviados à API por query string (combináveis) -->
    <v-card class="mb-4" variant="outlined">
      <v-card-text>
        <v-row dense>
          <v-col cols="12" sm="6" md="3">
            <v-text-field
              v-model="filtros.equipamento"
              label="Buscar por equipamento"
              prepend-inner-icon="mdi-magnify"
              clearable
              hide-details
            />
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-autocomplete
              v-model="filtros.clienteId"
              :items="clientes"
              item-title="nome"
              item-value="id"
              label="Cliente"
              clearable
              hide-details
              :loading="carregandoClientes"
            />
          </v-col>
          <v-col cols="12" sm="6" md="2">
            <v-select v-model="filtros.tipo" :items="TIPOS" label="Tipo" clearable hide-details />
          </v-col>
          <v-col cols="12" sm="6" md="2">
            <v-select
              v-model="filtros.concluido"
              :items="[{ title: 'Concluído', value: 'true' }, { title: 'Pendente', value: 'false' }]"
              label="Situação"
              clearable
              hide-details
            />
          </v-col>
          <v-col cols="12" md="2" class="d-flex align-center">
            <v-btn variant="text" prepend-icon="mdi-filter-remove" block :disabled="!temFiltro" @click="limparFiltros">
              Limpar
            </v-btn>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <v-card>
      <v-data-table
        :headers="headers"
        :items="servicos"
        :loading="carregando"
        loading-text="Carregando serviços..."
        no-data-text="Nenhum serviço encontrado."
        items-per-page-text="Itens por página:"
        mobile-breakpoint="md"
        hover
      >
        <template #item.data_servico="{ item }">{{ formatarData(item.data_servico) }}</template>
        <template #item.tipo="{ item }">
          <v-chip :color="CORES_TIPO[item.tipo]" size="small" variant="tonal" :prepend-icon="ICONES_TIPO[item.tipo]">
            {{ item.tipo }}
          </v-chip>
        </template>
        <template #item.equipamento="{ item }">
          <span class="font-weight-medium">{{ item.equipamento }}</span>
        </template>
        <template #item.btus="{ item }">{{ formatarBtus(item.btus) }}</template>
        <template #item.valor="{ item }">{{ formatarMoeda(item.valor) }}</template>
        <template #item.concluido="{ item }">
          <v-chip :color="item.concluido ? 'success' : 'warning'" size="small" variant="flat">
            {{ item.concluido ? 'Concluído' : 'Pendente' }}
          </v-chip>
        </template>
        <template #item.pago="{ item }">
          <SimNao :valor="item.pago" />
        </template>
        <template #item.acoes="{ item }">
          <div class="d-flex ga-1 justify-end">
            <v-btn
              icon="mdi-pencil"
              size="small"
              variant="text"
              color="primary"
              :aria-label="`Editar serviço ${item.id}`"
              :loading="carregandoEdicao === item.id"
              @click="abrirEdicao(item)"
            />
            <v-btn
              icon="mdi-delete"
              size="small"
              variant="text"
              color="error"
              :aria-label="`Excluir serviço ${item.id}`"
              @click="pedirExclusao(item)"
            />
          </div>
        </template>
      </v-data-table>
    </v-card>

    <ServicoForm
      v-model="formAberto"
      :servico="servicoSelecionado"
      :clientes="clientes"
      :carregando-clientes="carregandoClientes"
      :salvando="salvando"
      @salvar="salvar"
    />

    <ConfirmDialog
      v-model="confirmacaoAberta"
      :mensagem="mensagemExclusao"
      :carregando="excluindo"
      @confirmar="excluir"
    />
  </v-container>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue';
import api, { mensagemDeErro } from '@/services/api';
import { useNotificacaoStore } from '@/stores/notificacao';
import { formatarData, formatarMoeda, formatarBtus } from '@/utils/formatadores';
import ServicoForm from '@/components/ServicoForm.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import SimNao from '@/components/SimNao.vue';

const TIPOS = ['Limpeza', 'Instalação', 'Conserto'];
const CORES_TIPO = { Limpeza: 'info', Instalação: 'primary', Conserto: 'deep-orange' };
const ICONES_TIPO = { Limpeza: 'mdi-spray-bottle', Instalação: 'mdi-hammer-wrench', Conserto: 'mdi-wrench' };

const headers = [
  { title: 'Data', key: 'data_servico', nowrap: true },
  { title: 'Tipo', key: 'tipo' },
  { title: 'Cliente', key: 'cliente_nome' },
  { title: 'Equipamento', key: 'equipamento' },
  { title: 'Capacidade', key: 'btus', nowrap: true },
  { title: 'Valor', key: 'valor', align: 'end', nowrap: true },
  { title: 'Situação', key: 'concluido' },
  { title: 'Pago', key: 'pago', align: 'center' },
  { title: 'Ações', key: 'acoes', sortable: false, align: 'end' }
];

const notificacao = useNotificacaoStore();

const servicos = ref([]);
const clientes = ref([]);
const carregando = ref(false);
const carregandoClientes = ref(false);

const filtros = reactive({ equipamento: '', clienteId: null, tipo: null, concluido: null });
const temFiltro = computed(() => Object.values(filtros).some((v) => v !== null && v !== ''));

const formAberto = ref(false);
const servicoSelecionado = ref(null);
const carregandoEdicao = ref(null);
const salvando = ref(false);

const confirmacaoAberta = ref(false);
const servicoExcluir = ref(null);
const excluindo = ref(false);

const mensagemExclusao = computed(() => {
  const s = servicoExcluir.value;
  return s
    ? `Deseja realmente excluir o serviço de ${s.tipo.toLowerCase()} (${s.equipamento}) de ${s.cliente_nome}? Esta ação não pode ser desfeita.`
    : '';
});

function tratarErro(e, padrao) {
  // 401/403 já são tratados pelo interceptor (volta ao login)
  if (![401, 403].includes(e.response?.status)) notificacao.erro(mensagemDeErro(e, padrao));
}

// Lista os serviços aplicando os filtros na API: GET /servicos?equipamento=&clienteId=&tipo=&concluido=
async function carregarServicos() {
  carregando.value = true;
  try {
    const params = {};
    if (filtros.equipamento) params.equipamento = filtros.equipamento.trim();
    if (filtros.clienteId) params.clienteId = filtros.clienteId;
    if (filtros.tipo) params.tipo = filtros.tipo;
    if (filtros.concluido) params.concluido = filtros.concluido;

    const { data } = await api.get('/servicos', { params });
    servicos.value = data;
  } catch (e) {
    tratarErro(e, 'Erro ao carregar serviços.');
  } finally {
    carregando.value = false;
  }
}

// Clientes para o v-autocomplete do formulário e do filtro (carregados da API)
async function carregarClientes() {
  carregandoClientes.value = true;
  try {
    const { data } = await api.get('/clientes');
    clientes.value = data;
  } catch (e) {
    tratarErro(e, 'Erro ao carregar clientes.');
  } finally {
    carregandoClientes.value = false;
  }
}

// Refaz a busca quando um filtro muda (espera o usuário parar de digitar)
let temporizador;
watch(filtros, () => {
  clearTimeout(temporizador);
  temporizador = setTimeout(carregarServicos, 350);
});

function limparFiltros() {
  Object.assign(filtros, { equipamento: '', clienteId: null, tipo: null, concluido: null });
}

function abrirCadastro() {
  servicoSelecionado.value = null;
  formAberto.value = true;
}

// Edição: busca o registro atualizado na API (GET /servicos/:id) e abre o formulário
async function abrirEdicao(item) {
  carregandoEdicao.value = item.id;
  try {
    const { data } = await api.get(`/servicos/${item.id}`);
    servicoSelecionado.value = data;
    formAberto.value = true;
  } catch (e) {
    tratarErro(e, 'Erro ao carregar o serviço.');
    if (e.response?.status === 404) carregarServicos();
  } finally {
    carregandoEdicao.value = null;
  }
}

async function salvar(dados) {
  salvando.value = true;
  try {
    if (servicoSelecionado.value?.id) {
      await api.put(`/servicos/${servicoSelecionado.value.id}`, dados);
      notificacao.sucesso('Serviço atualizado com sucesso!');
    } else {
      await api.post('/servicos', dados);
      notificacao.sucesso('Serviço cadastrado com sucesso!');
    }
    formAberto.value = false;
    await carregarServicos();
  } catch (e) {
    tratarErro(e, 'Erro ao salvar o serviço.');
  } finally {
    salvando.value = false;
  }
}

function pedirExclusao(item) {
  servicoExcluir.value = item;
  confirmacaoAberta.value = true;
}

async function excluir() {
  excluindo.value = true;
  try {
    await api.delete(`/servicos/${servicoExcluir.value.id}`);
    notificacao.sucesso('Serviço excluído.');
    confirmacaoAberta.value = false;
    await carregarServicos();
  } catch (e) {
    tratarErro(e, 'Erro ao excluir o serviço.');
  } finally {
    excluindo.value = false;
  }
}

onMounted(() => {
  carregarServicos();
  carregarClientes();
});
</script>
