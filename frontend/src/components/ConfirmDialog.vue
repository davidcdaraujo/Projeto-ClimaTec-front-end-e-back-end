<template>
  <v-dialog :model-value="modelValue" max-width="420" persistent @update:model-value="emit('update:modelValue', $event)">
    <v-card>
      <v-card-title class="d-flex align-center ga-2">
        <v-icon color="error">mdi-alert</v-icon>
        {{ titulo }}
      </v-card-title>
      <v-card-text>{{ mensagem }}</v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" :disabled="carregando" @click="emit('update:modelValue', false)">Cancelar</v-btn>
        <v-btn color="error" variant="flat" :loading="carregando" @click="emit('confirmar')">
          {{ textoConfirmar }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
defineProps({
  modelValue: { type: Boolean, default: false },
  titulo: { type: String, default: 'Confirmar exclusão' },
  mensagem: { type: String, required: true },
  textoConfirmar: { type: String, default: 'Excluir' },
  carregando: { type: Boolean, default: false }
});

const emit = defineEmits(['update:modelValue', 'confirmar']);
</script>
