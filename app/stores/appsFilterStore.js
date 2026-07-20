export const useAppsFilterStore = defineStore('appsFilter', () => {

  const phrase = ref('')
  const isArchived = ref(false)
  const createdFrom = ref(null)
  const createdTo = ref(null)
  const date = shallowRef([])

  const ServerId = ref(null)


  const filter = computed(() => ({
    phrase: phrase.value,
    isArchived: isArchived.value,
    createdFrom: createdFrom.value,
    createdTo: createdTo.value,
    ServerId: ServerId.value
  }))


  function toggleArchived() {
    isArchived.value = !isArchived.value
  }


  function applyDateRange() {
    createdFrom.value = date.value[0] ?? null
    createdTo.value = date.value[1] ?? null
  }


  function reset() {
    phrase.value = ''
    isArchived.value = false
    createdFrom.value = null
    createdTo.value = null
    date.value = []
    ServerId.value = null
  }


  return {
    phrase,
    isArchived,
    createdFrom,
    createdTo,
    date,
    ServerId,
    filter,
    toggleArchived,
    applyDateRange,
    reset
  }

})