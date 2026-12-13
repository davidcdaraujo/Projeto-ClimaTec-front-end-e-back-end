<template>
  <v-dialog
    :model-value="modelValue"
    max-width="640"
    :fullscreen="mobile"
    persistent
    scrollable
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card>
      <v-toolbar color="primary" density="comfortable">
        <v-toolbar-title>{{ cliente?.id ? 'Editar cliente' : 'Novo cliente' }}</v-toolbar-title>
        <v-btn icon="mdi-close" aria-label="Fechar" :disabled="salvando" @click="emit('update:modelValue', false)" />
      </v-toolbar>

      <v-card-text>
        <v-form ref="formRef" @submit.prevent="enviar">
          <v-row dense>
            <v-col cols="12">
              <v-text-field
                v-model="form.nome"
                label="Nome do cliente / empresa *"
                prepend-inner-icon="mdi-account"
                :rules="[obrigatorio, minimo(3), maximo(100)]"
                counter="100"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.telefone"
                label="Telefone *"
                placeholder="(66) 99999-0000"
                prepend-inner-icon="mdi-phone"
                :rules="[obrigatorio, telefone]"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <!-- CEP consulta a API pública ViaCEP e preenche endereço, cidade e UF -->
              <v-text-field
                v-model="form.cep"
                label="CEP *"
                placeholder="78550-000"
                prepend-inner-icon="mdi-map-marker"
                maxlength="9"
                :rules="[obrigatorio, cep]"
                :loading="buscandoCep"
                :error-messages="erroCep"
                :hint="dicaCep"
                persistent-hint
                @update:model-value="aoDigitarCep"
              >
                <template #append-inner>
                  <v-btn
                    icon="mdi-magnify"
                    size="small"
                    variant="text"
                    aria-label="Buscar CEP"
                    :disabled="buscandoCep"
                    @click="consultarCep"
                  />
                </template>
              </v-text-field>
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="form.endereco"
                label="Endereço (rua, número, bairro) *"
                prepend-inner-icon="mdi-home"
                :rules="[obrigatorio, minimo(5), maximo(150)]"
              />
            </v-col>
            <v-col cols="12" sm="8">
              <v-text-field v-model="form.cidade" label="Cidade *" :rules="[obrigatorio, maximo(100)]" />
            </v-col>
            <v-col cols="12" sm="4">
              <v-select v-model="form.uf" :items="UFS" label="UF *" :rules="[obrigatorio]" />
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
import { obrigatorio, minimo, maximo, telefone, cep } from '@/utils/regras';
import { formatarCep } from '@/utils/formatadores';
import { buscarCep } from '@/services/viacep';

const UFS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
  'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];
const DICA_PADRAO = 'Digite o CEP para preencher o endereço (ViaCEP).';

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  cliente: { type: Object, default: null },
  salvando: { type: Boolean, default: false }
});

const emit = defineEmits(['update:modelValue', 'salvar']);
const { mobile } = useDisplay();
const formRef = ref(null);

const form = ref(formVazio());
const buscandoCep = ref(false);
const erroCep = ref('');
const dicaCep = ref(DICA_PADRAO);

function formVazio() {
  return { nome: '', telefone: '', cep: '', endereco: '', cidade: '', uf: null };
}

watch(() => props.modelValue, (aberto) => {
  if (!aberto) return;
  form.value = props.cliente
    ? { ...props.cliente, cep: formatarCep(props.cliente.cep) }
    : formVazio();
  erroCep.value = '';
  dicaCep.value = DICA_PADRAO;
  formRef.value?.resetValidation();
});

function aoDigitarCep(valor) {
  erroCep.value = '';
  // Consulta automaticamente ao completar 8 dígitos
  if (String(valor || '').replace(/\D/g, '').length === 8) consultarCep();
}

async function consultarCep() {
  erroCep.value = '';
  buscandoCep.value = true;
  try {
    const endereco = await buscarCep(form.value.cep);
    form.value.cidade = endereco.cidade;
    form.value.uf = endereco.uf;
    // CEPs de rua trazem logradouro e bairro; o usuário completa com o número
    const partes = [endereco.logradouro, endereco.bairro].filter(Boolean);
    if (partes.length) form.value.endereco = partes.join(' - ');
    form.value.cep = formatarCep(form.value.cep);
    dicaCep.value = `Endereço encontrado: ${endereco.cidade}/${endereco.uf}. Complete com o número.`;
  } catch (e) {
    erroCep.value = e.message;
  } finally {
    buscandoCep.value = false;
  }
}

async function enviar() {
  const { valid } = await formRef.value.validate();
  if (!valid) return;

  emit('salvar', {
    nome: form.value.nome.trim(),
    telefone: form.value.telefone.trim(),
    cep: form.value.cep.replace(/\D/g, ''),
    endereco: form.value.endereco.trim(),
    cidade: form.value.cidade.trim(),
    uf: form.value.uf
  });
}
</script>
