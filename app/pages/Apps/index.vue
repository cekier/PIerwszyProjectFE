<template>

  <v-data-table-server :headers="headers" :items="apps" :items-length="total" :loading="loading"
    @update:options="loadApps">
    <template #item.name="{ item }">
      <NuxtLink
        :to="`/Apps/${item.id}`"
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
  width="30%"
  min-width="300"
>

  <div class="d-flex align-center ga-2">

    <v-select
      v-model="serverIds"
      :items="servers"
      item-title="name"
      item-value="id"
      :label="$t('common.filterByServer')"
      multiple
      chips
      closable-chips
      density="compact"
      hide-details
    />

    <v-btn
      @click="serverFilter"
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
            {{ $t("common.addApp") }}
          </h1>
        </div>
      </div>

      <v-divider class="my-5" />

      <v-form ref="addAppForm" v-model="addAppFormValid">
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
            <v-list-item-title>{{ $t("common.selectServer") }}</v-list-item-title>
            <v-select
              v-model="newServerId"
              :items="servers"
              item-title="name"
              item-value="id"
              :placeholder="$t('common.selectServer')"
              :rules="[required]"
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

        <v-btn :loading="saving" :disabled="saving" @click="AddApp">
          {{ $t("common.addApp") }}
        </v-btn>
      </v-form>
    </v-card>
  </div>
</template>


<script setup>

const { required, maxLength } = useValidationRules()
const { t } = useI18n()

const appsFilterStore = useAppsFilterStore()
const { phrase, date, isArchived, serverIds } = storeToRefs(appsFilterStore)


const newName = ref("")
const newDescription = ref("")
const newServerId = ref(null)

const addAppForm = ref(null)
const addAppFormValid = ref(false)
const saving = ref(false)

const apps = ref([])
const servers = ref([])
const total = ref(0)
const loading = ref(false)

const errorMsg = ref("")
const error = ref(false)
const timeout = ref(2000)

const successMsg = ref("")
const success = ref(false)

const headers = computed(() => [
  { title: t("common.name"), key: "name" },
  { title: "ID", key: "id" },
  { title: t("common.created"), key: "createdAt" },
  { title: t("common.updated"), key: "updatedAt" },
  { title: t("common.server"), key: "serverName", sortable: false },
  { title: t("common.tasks"), key: "tasksCount", sortable: false }
])

const tableOptions = ref(null)

async function loadApps(options) {
  tableOptions.value = options
  loading.value = true

  try {
    const data = await $fetch(
      "http://localhost:5177/api/apps/list",
      {
        method: "POST",
        body: {
          page: options.page - 1,
          itemsPerPage: options.itemsPerPage,
          sortBy: options.sortBy.map(x => x.key),
          sortDesc: options.sortBy.map(x => x.order === "desc"),
          filter: appsFilterStore.filter 
        }
      })

    apps.value = data.items
    total.value = data.total
  }
  catch (err) {
    error.value = true
    errorMsg.value = $t("snackbar.loadAppsFailed")
  }

  loading.value = false
}

async function loadServers() {
  try {
    const data = await $fetch(
      "http://localhost:5177/api/servers/list",
      {
        method: "POST",
        body: {
          page: 0,
          itemsPerPage: 1000,
          sortBy: ["name"],
          sortDesc: [false],
          filter: {
            isArchived: false
          }
        }
      })

    servers.value = data.items
  }
  catch (err) {
    error.value = true
    errorMsg.value = $t("snackbar.loadServersFailed")
  }
}

async function isArchive() {
  appsFilterStore.toggleArchived()

  if (tableOptions.value) {
    await loadApps(tableOptions.value)
  }

  success.value = true
  successMsg.value = appsFilterStore.isArchived
    ? $t("snackbar.switchedToArchived")
    : $t("snackbar.switchedToActive")
}

async function search() {
  success.value = true
  successMsg.value = $t("snackbar.searchApplied")

  if (tableOptions.value) {
    await loadApps(tableOptions.value)
  }
}
async function serverFilter() {
  success.value = true
  successMsg.value = $t("snackbar.ownerFilterApplied")

  if (tableOptions.value) {
    await loadApps(tableOptions.value)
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
    appsFilterStore.applyDateRange()

    if (tableOptions.value) {
      await loadApps(tableOptions.value)
    }
  }
}

async function AddApp() {
  const { valid } = await addAppForm.value.validate()
  if (!valid) return

  saving.value = true

  try {
    await $fetch(
      "http://localhost:5177/api/apps",
      {
        method: "POST",
        body: {
          name: newName.value,
          description: newDescription.value,
          serverId: newServerId.value
        }
      }
    )

    success.value = true
    successMsg.value = $t("snackbar.appCreated")

    newName.value = ""
    newDescription.value = ""
    newServerId.value = null
    addAppForm.value.resetValidation()

    if (tableOptions.value) {
      await loadApps(tableOptions.value)
    }
  }
  catch (err) {
    console.error(err)
    error.value = true
    errorMsg.value = $t("snackbar.addAppFailed")
  }
  finally {
    saving.value = false
  }
}

onMounted(() => {
  loadServers()
})
</script>