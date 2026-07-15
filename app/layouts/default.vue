<template>
  <v-app>
    <v-app-bar color="primary" elevation="2">
      <v-app-bar-title>
        <NuxtLink to="/" class="text-white text-decoration-none">
          Vectio
        </NuxtLink>
      </v-app-bar-title>

      <v-btn to="/Servers" variant="text">{{ $t('nav.servers') }}</v-btn>
      <v-btn to="/Apps" variant="text">{{ $t('nav.apps') }}</v-btn>
      <v-btn to="/Tasks" variant="text">{{ $t('nav.tasks') }}</v-btn>

      <v-divider vertical class="mx-3" />

      <v-select
        v-model="selectedLocale"
        :items="languages"
        :label="$t('nav.language')"
        item-title="title"
        item-value="value"
        density="compact"
        hide-details
        class="language-select"
      />

      <v-btn
        :icon="isDark ? 'mdi-weather-sunny' : 'mdi-weather-night'"
        :title="isDark ? $t('nav.lightTheme') : $t('nav.darkTheme')"
        @click="changeTheme"
      />
    </v-app-bar>

    <v-main>
      <slot />
    </v-main>
  </v-app>
</template>

<script setup>
const theme = useTheme()
const { locale, setLocale } = useI18n()

const isDark = computed(() => theme.global.name.value === 'dark')
const selectedLocale = computed({
  get: () => locale.value,
  set: (value) => setLocale(value)
})
const languages = [
  { title: 'Polski', value: 'pl' },
  { title: 'English', value: 'en' }
]

function changeTheme() {
  theme.global.name.value = isDark.value ? 'light' : 'dark'
}
</script>

<style scoped>
.language-select {
  max-width: 150px;
}
</style>
