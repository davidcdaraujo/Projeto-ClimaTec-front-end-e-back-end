<template>
  <v-dialog
    :model-value="modelValue"
    max-width="720"
    :fullscreen="mobile"
    persistent
    scrollable
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card>
      <v-toolbar color="primary" density="comfortable">
        <v-toolbar-title>{{ servico?.id ? 'Editar serviço' : 'Novo serviço' }}</v-toolbar-title>
        <v-btn icon="mdi-close" aria-label="Fechar" :disabled="salvando" @click="emit('update:modelValue', false)" />
      </v-toolbar>

      <v-card-text>
        <v-form ref="formRef" @submit.prevent="enviar">
          <v-row dense>
            <v-col cols="12" md="6">
              <v-autocomplete
                v-model="form.cliente_id"
                :items="clientes"
                item-title="nome"
                item-value="id"
                label="Cliente *"
                prepend-inner-icon="mdi-account"
                :loading="carregandoClientes"
                :rules="[obrigatorio]"
                no-data-text="Nenhum cliente cadastrado"
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-select
                v-model="form.tipo"
                :items="TIPOS"
                label="Tipo de serviço *"
                prepend-inner-icon="mdi-wrench"
                :rules="[obrigatorio]"
              />
            </v-col>

            <v-col cols="12" md="8">
              <v-text-field
                v-model="form.equipamento"
                label="Equipamento *"
                placeholder="Ex.: Split LG Dual Inverter"
                prepend-inner-icon="mdi-air-conditioner"
                :rules="[obrigatorio, minimo(2), maximo(100)]"
                counter="100"
              />
            </v-col>
            <v-col cols="12" md="4">
              <v-combobox
                v-model="form.btus"
                :items="BTUS_COMUNS"
                label="BTUs *"
                type="number"
                :rules="[obrigatorio, inteiroEntre(5000, 80000)]"
                hint="Escolha ou digite"
                persistent-hint
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.valor"
                label="Valor (R$) *"
                type="number"
                step="0.01"
                min="0"
                prefix="R$"
                :rules="[obrigatorio, decimalEntre(0, 100000)]"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.data_servico"
                label="Data do serviço *"
                type="date"
                :rules="[obrigatorio]"
                hint="Pode ser uma data futura (agendamento)"
                persistent-hint
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-switch v-model="form.concluido" label="Serviço concluído" color="success" inset hide-details />
            </v-col>
            <v-col cols="12" sm="6">
              <v-switch v-model="form.pago" label="Pagamento recebido" color="primary" inset hide-details />
            </v-col>

            <v-col cols="12" class="mt-2">
              <v-textarea
                v-model="form.observacoes"
                label="Observações"
                placeholder="Ex.: troca de capacitor, local de difícil acesso..."
                rows="3"
                auto-grow
                counter="500"
                :rules="[maximo(500)]"
              />
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>

      <v-divider />
      <v-card-actions>
        <span class="text-caption text-medium-emphasis ml-2">* obrigatórios</span>
        <v-spacer />
        <v-btn variant="text" :disabled="salvando" @click="emit('update:modelValue', false)">Cancelar</v-btn>
        <v-btn color="primary" variant="flat" prepend-icon="mdi-content-save" :loading="salvando" @click="enviar">
          Salvar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useDisplay } from 'vuetify';
import { obrigatorio, minimo, maximo, inteiroEntre, decimalEntre } from '@/utils/regras';
import { hojeISO } from '@/utils/formatadores';

const TIPOS = ['Limpeza', 'Instalação', 'Conserto'];
const BTUS_COMUNS = [7500, 9000, 12000, 18000, 24000, 30000, 36000, 48000, 60000];

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  servico: { type: Object, default: null },        // null = cadastro; objeto = edição
  clientes: { type: Array, default: () => [] },     // carregados da API pela página
  carregandoClientes: { type: Boolean, default: false },
  salvando: { type: Boolean, default: false }
});

const emit = defineEmits(['update:modelValue', 'salvar']);
const { mobile } = useDisplay();
const formRef = ref(null);

function formVazio() {
  return {
    tipo: null,
    equipamento: '',
    btus: null,
    valor: '',
    data_servico: hojeISO(),
    concluido: false,
    pago: false,
    observacoes: '',
    cliente_id: null
  };
}

const form = ref(formVazio());

// Sempre que o diálogo abre, carrega o registro (edição) ou limpa (cadastro)
watch(() => props.modelValue, (aberto) => {
  if (!aberto) return;
  form.value = props.servico
    ? { ...formVazio(), ...props.servico, observacoes: props.servico.observacoes || '' }
    : formVazio();
  formRef.value?.resetValidation();
});

async function enviar() {
  const { valid } = await formRef.value.validate();
  if (!valid) return; // dados inválidos não são enviados

  emit('salvar', {
    tipo: form.value.tipo,
    equipamento: form.value.equipamento.trim(),
    btus: Number(form.value.btus),
    valor: Number(String(form.value.valor).replace(',', '.')),
    data_servico: form.value.data_servico,
    concluido: form.value.concluido,
    pago: form.value.pago,
    observacoes: form.value.observacoes?.trim() || null,
    cliente_id: form.value.cliente_id
  });
}
</script>
