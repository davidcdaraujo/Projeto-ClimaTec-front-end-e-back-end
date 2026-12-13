<template>
  <v-container class="py-6">
    <div class="d-flex flex-wrap align-center ga-2 mb-4">
      <div>
        <h1 class="text-h5 font-weight-bold">Clientes</h1>
        <p class="text-medium-emphasis text-body-2">Pessoas e empresas atendidas</p>
      </div>
      <v-spacer />
      <v-btn color="primary" prepend-icon="mdi-plus" @click="abrirCadastro">Novo cliente</v-btn>
    </div>

    <v-card>
      <v-card-text class="pb-0">
        <v-text-field
          v-model="busca"
          label="Buscar cliente pelo nome"
          prepend-inner-icon="mdi-magnify"
          clearable
          hide-details
          max-width="400"
        />
      </v-card-text>

      <v-data-table
        :headers="headers"
        :items="clientes"
        :loading="carregando"
        loading-text="Carregando clientes..."
        no-data-text="Nenhum cliente encontrado."
        items-per-page-text="Itens por página:"
        mobile-breakpoint="md"
        hover
      >
        <template #item.nome="{ item }">
          <span class="font-weight-medium">{{ item.nome }}</span>
        </template>
        <template #item.cep="{ item }">{{ formatarCep(item.cep) }}</template>
        <template #item.cidade="{ item }">{{ item.cidade }}/{{ item.uf }}</template>
        <template #item.total_servicos="{ item }">
          <v-chip size="small" color="primary" variant="tonal">{{ item.total_servicos }}</v-chip>
        </template>
        <template #item.acoes="{ item }">
          <div class="d-flex ga-1 justify-end">
            <v-btn
              icon="mdi-pencil"
              size="small"
              variant="text"
              color="primary"
              :aria-label="`Editar ${item.nome}`"
              :loading="carregandoEdicao === item.id"
              @click="abrirEdicao(item)"
            />
            <v-btn
              icon="mdi-delete"
              size="small"
              variant="text"
              color="error"
              :aria-label="`Excluir ${item.nome}`"
              @click="pedirExclusao(item)"
            />
          </div>
        </template>
      </v-data-table>
    </v-card>

    <ClienteForm v-model="formAberto" :cliente="clienteSelecionado" :salvando="salvando" @salvar="salvar" />

    <ConfirmDialog
      v-model="confirmacaoAberta"
      :mensagem="`Deseja realmente excluir o cliente &quot;${clienteExcluir?.nome}&quot;? Esta ação não pode ser desfeita.`"
      :carregando="excluindo"
      @confirmar="excluir"
    />
  </v-container>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue';
import api, { mensagemDeErro } from '@/services/api';
import { useNotificacaoStore } from '@/stores/notificacao';
import { formatarCep } from '@/utils/formatadores';
import ClienteForm from '@/components/ClienteForm.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';

const headers = [
  { title: 'Nome', key: 'nome' },
  { title: 'Telefone', key: 'telefone', nowrap: true },
  { title: 'Endereço', key: 'endereco' },
  { title: 'CEP', key: 'cep', nowrap: true },
  { title: 'Cidade/UF', key: 'cidade' },
  { title: 'Serviços', key: 'total_servicos', align: 'center' },
  { title: 'Ações', key: 'acoes', sortable: false, align: 'end' }
];

const notificacao = useNotificacaoStore();

const clientes = ref([]);
const carregando = ref(false);
const busca = ref('');

const formAberto = ref(false);
const clienteSelecionado = ref(null);
const carregandoEdicao = ref(null);
const salvando = ref(false);

const confirmacaoAberta = ref(false);
const clienteExcluir = ref(null);
const excluindo = ref(false);

function tratarErro(e, padrao) {
  if (![401, 403].includes(e.response?.status)) notificacao.erro(mensagemDeErro(e, padrao));
}

async function carregarClientes() {
  carregando.value = true;
  try {
    const { data } = await api.get('/clientes', { params: busca.value ? { nome: busca.value.trim() } : {} });
    clientes.value = data;
  } catch (e) {
    tratarErro(e, 'Erro ao carregar clientes.');
  } finally {
    carregando.value = false;
  }
}

let temporizador;
watch(busca, () => {
  clearTimeout(temporizador);
  temporizador = setTimeout(carregarClientes, 350);
});

function abrirCadastro() {
  clienteSelecionado.value = null;
  formAberto.value = true;
}

async function abrirEdicao(item) {
  carregandoEdicao.value = item.id;
  try {
    const { data } = await api.get(`/clientes/${item.id}`);
    clienteSelecionado.value = data;
    formAberto.value = true;
  } catch (e) {
    tratarErro(e, 'Erro ao carregar o cliente.');
  } finally {
    carregandoEdicao.value = null;
  }
}

async function salvar(dados) {
  salvando.value = true;
  try {
    if (clienteSelecionado.value?.id) {
      await api.put(`/clientes/${clienteSelecionado.value.id}`, dados);
      notificacao.sucesso('Cliente atualizado com sucesso!');
    } else {
      await api.post('/clientes', dados);
      notificacao.sucesso('Cliente cadastrado com sucesso!');
    }
    formAberto.value = false;
    await carregarClientes();
  } catch (e) {
    tratarErro(e, 'Erro ao salvar o cliente.');
  } finally {
    salvando.value = false;
  }
}

function pedirExclusao(item) {
  clienteExcluir.value = item;
  confirmacaoAberta.value = true;
}

async function excluir() {
  excluindo.value = true;
  try {
    await api.delete(`/clientes/${clienteExcluir.value.id}`);
    notificacao.sucesso(`"${clienteExcluir.value.nome}" foi excluído.`);
    confirmacaoAberta.value = false;
    await carregarClientes();
  } catch (e) {
    // Ex.: 409 quando o cliente ainda tem serviços vinculados
    tratarErro(e, 'Erro ao excluir o cliente.');
    confirmacaoAberta.value = false;
  } finally {
    excluindo.value = false;
  }
}

onMounted(carregarClientes);
</script>
