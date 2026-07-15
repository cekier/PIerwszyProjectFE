<template>
    <div class="d-flex  w-75 py-10 ma-auto justify-space-between">
    
    <NuxtLink to="Servers">
        <v-btn size="x-large">
            {{ $t('home.servers') }}
        </v-btn>
    </NuxtLink> 
    <NuxtLink to="Apps">
        <v-btn size="x-large">
            {{ $t('home.apps') }}
        </v-btn>
    </NuxtLink> 
    <NuxtLink to="Tasks" >
        <v-btn size="x-large"  >
            {{ $t('home.tasks') }}
        </v-btn>
    </NuxtLink> 
    </div>
</template>

<script setup>

</script>

<style lang="scss" scoped>

</style>
