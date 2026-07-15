<template>

  <v-data-table-server :headers="headers" :items="servers" :items-length="total" :loading="loading"
    @update:options="loadServers">
    <template #item.name="{ item }">
      <NuxtLink
        :to="`/Servers/${item.id}`"
        class="font-weight-bold text-primary text-decoration-none"
      >
        {{ item.name }}
      </NuxtLink>
    </template>
  </v-data-table-server>

  <v-card
    class="pa-4 d-flex align-center justify-space-between flex-wrap ga-4"
  >

    <v-card
      class="pa-4"
      width="30%"
      min-width="300"
    >

      <v-btn
        @click="isArchive"
        class="mb-4"
        block
      >
        <span v-if="!isArchived">
          {{ $t("common.showArchived") }}
        </span>

        <span v-else>
          {{ $t("common.showActive") }}
        </span>
      </v-btn>

      <div class="d-flex align-center ga-2">

        <v-text-field
          v-model="phrase"
          :label="$t('common.searchByNameOrId')"
          density="compact"
          hide-details
        />

        <v-btn
          @click="search"
        >
          {{ $t("common.search") }}
        </v-btn>

      </div>

    </v-card>

    <v-card
      class="pa-4"
      width="35%"
      min-width="350"
    >

      <div class="d-flex align-center ga-2">

        <v-date-input
          v-model="date"
          :label="$t('common.selectRange')"
          multiple
          density="compact"
          hide-details
        />

        <v-btn
          @click="dateSelect"
        >
          {{ $t("common.search") }}
        </v-btn>

      </div>

    </v-card>

    <v-card
      class="pa-4"
      width="35%"
      min-width="400"
    >

      <div class="d-flex align-center ga-2">

        <v-number-input
          v-model="capacityFromModel"
          :label="$t('common.from')"
          :min="0"
          :precision="2"
          density="compact"
          hide-details
        />

        <v-number-input
          v-model="capacityToModel"
          :label="$t('common.to')"
          :min="0"
          :precision="2"
          density="compact"
          hide-details
        />

        <v-btn
          @click="capacityFilter"
        >
          {{ $t("common.filter") }}
        </v-btn>

      </div>

    </v-card>

  </v-card>

  <v-snackbar
    v-model="error"
    :timeout="timeout"
    color="red"
  >
    {{ errorMsg }}
  </v-snackbar>

  <v-snackbar
    v-model="success"
    :timeout="timeout"
    color="green"
  >
    {{ successMsg }}
  </v-snackbar>

  <div>

    <v-card class="pa-6 mb-6">

      <div class="d-flex justify-space-between align-center flex-wrap">
        <div>
          <h1 class="text-h4">
            {{ $t("common.addServer") }}
          </h1>
        </div>
      </div>

      <v-divider class="my-5" />

      <v-form ref="addServerForm" v-model="addServerFormValid">
        <v-list>
          <v-list-item>
            <v-list-item-title>{{ $t("common.name") }}</v-list-item-title>
            <v-text-field
              v-model="newName"
              :placeholder="$t('common.name')"
              :rules="[required, maxLength(100)]"
            />
          </v-list-item>

          <v-list-item>
            <v-list-item-title>{{ $t("common.ipAddress") }}</v-list-item-title>
            <v-text-field
              v-model="newIpAddress"
              :placeholder="$t('common.ipAddress')"
              :rules="[ipAddress]"
            />
          </v-list-item>

          <v-list-item>
            <v-list-item-title>{{ $t("common.capacity") }}</v-list-item-title>
            <v-number-input
              v-model="newCapacity"
              :rules="[positiveNumber]"
            />
          </v-list-item>

          <v-list-item>
            <v-list-item-title>{{ $t("common.description") }}</v-list-item-title>
            <v-text-field
              v-model="newDescription"
              :placeholder="$t('common.description')"
              :rules="[maxLength(500)]"
            />
          </v-list-item>
        </v-list>

        <v-btn :loading="saving" :disabled="saving" @click="AddServer">
          {{ $t("common.addServer") }}
        </v-btn>
      </v-form>

    </v-card>

  </div>
</template>


<script setup>

const { required, maxLength, positiveNumber, ipAddress } = useValidationRules()

const route = useRoute()
const router = useRouter()


const serversFilterStore = useServersFilterStore()
const {
  phrase,
  date,
  isArchived,
  capacityFromModel,
  capacityToModel
} = storeToRefs(serversFilterStore)


const newName = ref("")
const newDescription = ref("")
const newIpAddress = ref("")
const newCapacity = ref(0)

const addServerForm = ref(null)
const addServerFormValid = ref(false)
const saving = ref(false)

const servers = ref([])
const total = ref(0)
const loading = ref(false)

const errorMsg = ref("")
const error = ref(false)
const timeout = ref(2000)

const successMsg = ref("")
const success = ref(false)

const { t } = useI18n()

const headers = computed(() => [
  { title: t("common.name"), key: "name" },
  { title: "ID", key: "id" },
  { title: t("common.created"), key: "createdAt" },
  { title: t("common.updated"), key: "updatedAt" },
  { title: t("common.capacity"), key: "capacity" },
  { title: t("common.application"), key: "appsCount", sortable: false },
  { title: t("common.tasks"), key: "tasksCount", sortable: false }
])

const tableOptions = ref(null)

async function loadServers(options) {
  tableOptions.value = options
  loading.value = true

  try {
    const data = await $fetch(
      "http://localhost:5177/api/servers/list",
      {
        method: "POST",
        body: {
          page: options.page - 1,
          itemsPerPage: options.itemsPerPage,
          sortBy: options.sortBy.map(x => x.key),
          sortDesc: options.sortBy.map(x => x.order === "desc"),
          filter: serversFilterStore.filter
        }
      })

    servers.value = data.items
    total.value = data.total
  }
  catch (err) {
    error.value = true
    errorMsg.value = $t("snackbar.loadServersFailed")
  }

  loading.value = false
}

async function isArchive() {
  serversFilterStore.toggleArchived()

  if (tableOptions.value) {
    await loadServers(tableOptions.value)
  }

  success.value = true
  successMsg.value = serversFilterStore.isArchived
    ? $t("snackbar.switchedToArchived")
    : $t("snackbar.switchedToActive")
}

async function search() {
  success.value = true
  successMsg.value = $t("snackbar.searchApplied")

  if (tableOptions.value) {
    await loadServers(tableOptions.value)
  }
}

async function capacityFilter() {
  success.value = true
  successMsg.value = $t("snackbar.capacityFilterApplied")
  serversFilterStore.applyCapacity()

  if (tableOptions.value) {
    await loadServers(tableOptions.value)
  }
}

async function dateSelect() {
  if (date.value.length > 2) {
    error.value = true
    errorMsg.value = $t("snackbar.invalidDateRange")
  }
  else {
    success.value = true
    successMsg.value = $t("snackbar.dateFilterApplied")
    serversFilterStore.applyDateRange()

    if (tableOptions.value) {
      await loadServers(tableOptions.value)
    }
  }
}

async function AddServer() {
  const { valid } = await addServerForm.value.validate()
  if (!valid) return

  saving.value = true

  try {
    await $fetch(
      "http://localhost:5177/api/servers",
      {
        method: "POST",
        body: {
          name: newName.value,
          description: newDescription.value,
          ipAddress: newIpAddress.value,
          capacity: newCapacity.value
        }
      }
    )

    success.value = true
    successMsg.value = $t("snackbar.serverCreated")

    newName.value = ""
    newDescription.value = ""
    newIpAddress.value = ""
    newCapacity.value = 0
    addServerForm.value.resetValidation()

    if (tableOptions.value) {
      await loadServers(tableOptions.value)
    }
  }
  catch (err) {
    console.error(err)
    error.value = true
    errorMsg.value = $t("snackbar.addServerFailed")
  }
  finally {
    saving.value = false
  }
}

onMounted(() => {
  if (route.query.success) {
    success.value = true
    successMsg.value = route.query.success

    router.replace({ query: {} })
  }
})
</script>