export const useServersFilterStore = defineStore('serversFilter', () => {

  const phrase = ref('')
  const isArchived = ref(false)
  const createdFrom = ref(null)
  const createdTo = ref(null)
  const date = shallowRef([])
  const capacityFrom = ref(null)
  const capacityTo = ref(null)
  const capacityFromModel = ref(null)
  const capacityToModel = ref(null)


  const filter = computed(() => ({
    phrase: phrase.value,
    isArchived: isArchived.value,
    createdFrom: createdFrom.value,
    createdTo: createdTo.value,
    capacityFrom: capacityFrom.value,
    capacityTo: capacityTo.value
  }))

 
  function toggleArchived() {
    isArchived.value = !isArchived.value
  }

  function applyDateRange() {
    createdFrom.value = date.value[0] ?? null
    createdTo.value = date.value[1] ?? null
  }

  function applyCapacity() {
    capacityFrom.value = capacityFromModel.value
    capacityTo.value = capacityToModel.value
  }

  function reset() {
    phrase.value = ''
    isArchived.value = false
    createdFrom.value = null
    createdTo.value = null
    date.value = []
    capacityFrom.value = null
    capacityTo.value = null
    capacityFromModel.value = 0
    capacityToModel.value = 0
  }

  return {
    phrase,
    isArchived,
    createdFrom,
    createdTo,
    date,
    capacityFrom,
    capacityTo,
    capacityFromModel,
    capacityToModel,
    filter,
    toggleArchived,
    applyDateRange,
    applyCapacity,
    reset
  }
})