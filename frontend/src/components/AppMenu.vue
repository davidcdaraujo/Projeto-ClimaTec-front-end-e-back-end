<template>
  <div>
    <v-list-item
      v-if="usuario"
      class="py-4"
      prepend-icon="mdi-account-circle"
      :title="usuario.nome"
      :subtitle="usuario.email"
    />
    <v-divider />
    <v-list nav density="comfortable" color="primary">
      <v-list-item
        v-for="item in itens"
        :key="item.titulo"
        :to="item.rota"
        :prepend-icon="item.icone"
        :title="item.titulo"
        exact
        @click="emit('navegou')"
      />
    </v-list>
  </div>
</template>

<script setup>
defineProps({
  itens: { type: Array, required: true },
  usuario: { type: Object, default: null }
});

const emit = defineEmits(['navegou']);
</script>
