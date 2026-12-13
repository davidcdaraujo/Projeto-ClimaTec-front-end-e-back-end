<template>
  <v-chip :color="valor ? 'success' : 'grey'" size="small" variant="tonal" :prepend-icon="valor ? 'mdi-check' : 'mdi-close'">
    {{ valor ? 'Sim' : 'Não' }}
  </v-chip>
</template>

<script setup>
// Exibe um booleano formatado como "Sim"/"Não"
defineProps({
  valor: { type: Boolean, default: false }
});
</script>
