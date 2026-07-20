<template>

  <v-data-table-server
    :headers="headers"
    :items="apps"
    :items-length="total"
    :loading="loading"
    @update:options="loadApps"
  >

    <template #item.name="{ item }">
      <NuxtLink
        :to="`/Apps/${item.id}`"
        class="font-weight-bold text-primary text-decoration-none"
      >
        {{ item.name }}
      </NuxtLink>
    </template>

  </v-data-table-server>

  <v-card class="pa-6 mb-6 mt-6">

    <h2 class="text-h6 mb-4">
      {{ $t("common.filters") }}
    </h2>

    <v-row>

      <v-col cols="12" md="4">

        <v-text-field
          v-model="phrase"
          :label="$t('common.searchByNameOrId')"
          density="compact"
          hide-details
        />

      </v-col>

      <v-col cols="12" md="4">

       <v-select
  v-model="ServerId"
  :items="servers"
  item-title="name"
  item-value="id"
  :label="$t('common.filterByServer')"
  clearable
  density="compact"
  hide-details
/>
      </v-col>

      <v-col cols="12" md="4">

        <v-date-input
          v-model="date"
          multiple="range"
          :label="$t('common.selectRange')"
          density="compact"
          hide-details
        />

      </v-col>

    </v-row>

    <div class="d-flex justify-space-between flex-wrap mt-4 ga-2">

      <v-btn
        variant="outlined"
        @click="toggleArchive"
      >

        <span v-if="!isArchived">
          {{ $t("common.showArchived") }}
        </span>

        <span v-else>
          {{ $t("common.showActive") }}
        </span>

      </v-btn>

      <v-btn
        color="primary"
        @click="applyFilters"
      >
        {{ $t("common.filter") }}
      </v-btn>

    </div>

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

  <v-card class="pa-6 mb-6">

    <h1 class="text-h4">
      {{ $t("common.addApp") }}
    </h1>

    <v-divider class="my-5" />

    <v-form
      ref="addAppForm"
      v-model="addAppFormValid"
    >

      <v-list>

        <v-list-item>

          <v-list-item-title>
            {{ $t("common.name") }}
          </v-list-item-title>

          <v-text-field
            v-model="newName"
            :placeholder="$t('common.name')"
            :rules="[required, maxLength(100)]"
          />

        </v-list-item>

        <v-list-item>

          <v-list-item-title>
            {{ $t("common.selectServer") }}
          </v-list-item-title>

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

          <v-list-item-title>
            {{ $t("common.description") }}
          </v-list-item-title>

          <v-text-field
            v-model="newDescription"
            :placeholder="$t('common.description')"
            :rules="[maxLength(500)]"
          />

        </v-list-item>

      </v-list>

      <v-btn
        :loading="saving"
        :disabled="saving"
        @click="addApp"
      >
        {{ $t("common.addApp") }}
      </v-btn>

    </v-form>

  </v-card>

</template>
<script setup>

const { required, maxLength } = useValidationRules()
const { t } = useI18n()

const appsFilterStore = useAppsFilterStore()

const {
  phrase,
  date,
  isArchived,
  ServerId
} = storeToRefs(appsFilterStore)

function formatDate(value) {
  if (!value) return "-"

  return new Intl.DateTimeFormat(
    "pl-PL",
    {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    }
  ).format(new Date(value))
}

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

const tableOptions = ref(null)

const headers = computed(() => [

  {
    title: t("common.name"),
    key: "name"
  },

  {
    title: t("common.id"),
    key: "id"
  },

  {
    title: t("common.created"),
    key: "createdAt"
  },

  {
    title: t("common.updated"),
    key: "updatedAt"
  },

  {
    title: t("common.server"),
    key: "serverName",
    sortable: false
  },

  {
    title: t("common.tasks"),
    key: "tasksCount",
    sortable: false
  }

])

const errorMsg = ref("")
const error = ref(false)

const successMsg = ref("")
const success = ref(false)

const timeout = ref(2000)

async function loadApps(options) {

  tableOptions.value = options

  loading.value = true

  try {

    const data = await $fetch(
      "http://localhost:5177/api/apps/list",
      {
        method: "POST",
        body: {
          page: options.page,
          itemsPerPage: options.itemsPerPage,
          sortBy: options.sortBy.map(x => x.key),
          sortDesc: options.sortBy.map(x => x.order === "desc"),
          filter: appsFilterStore.filter
        }
      }
    )

    apps.value = data.items.map(app => ({
      ...app,
      createdAt: formatDate(app.createdAt),
      updatedAt: formatDate(app.updatedAt)
    }))

    total.value = data.total

  }
  catch (err) {

    error.value = true
    errorMsg.value = t("snackbar.loadAppsFailed")

  }
  finally {

    loading.value = false

  }

}

async function loadServers() {

  try {

    const data = await $fetch(
      "http://localhost:5177/api/servers/list",
      {
        method: "POST",
        body: {
          page: 1,
          itemsPerPage: 1000,
          sortBy: ["name"],
          sortDesc: [false],
          filter: {
            isArchived: false
          }
        }
      }
    )

    servers.value = data.items

  }
  catch {

    error.value = true
    errorMsg.value = t("snackbar.loadServersFailed")

  }

}

async function toggleArchive() {

  appsFilterStore.toggleArchived()

  if (tableOptions.value) {
    await loadApps(tableOptions.value)
  }

  success.value = true

  successMsg.value = appsFilterStore.isArchived
    ? t("snackbar.switchedToArchived")
    : t("snackbar.switchedToActive")

}
async function applyFilters() {

  appsFilterStore.applyDateRange()

  if (tableOptions.value) {
    await loadApps(tableOptions.value)
  }

  success.value = true
  successMsg.value = t("messages.searchApplied")
  

}

async function addApp() {

  newName.value = newName.value.trim()
  newDescription.value = newDescription.value?.trim() ?? ""

  const { valid } = await addAppForm.value.validate()

  if (!valid) {
    return
  }

  saving.value = true

  try {

    await $fetch(
      "http://localhost:5177/api/apps",
      {
        method: "POST",
        body: {
          name: newName.value,
          description: newDescription.value || null,
          ServerId: newServerId.value
        }
      }
    )

    success.value = true
    successMsg.value = t("snackbar.appCreated")

    resetForm()

    if (tableOptions.value) {
      await loadApps(tableOptions.value)
    }

  }
  catch (err) {

    error.value = true

    if (err.data?.errors) {

      errorMsg.value = Object.values(err.data.errors)
        .flat()
        .join(", ")

    }
    else {

      errorMsg.value = t("snackbar.addAppFailed")

    }

  }
  finally {

    saving.value = false

  }

}

function resetForm() {

  newName.value = ""
  newDescription.value = ""
  newServerId.value = null

  addAppForm.value.resetValidation()

}

onMounted(async () => {

  await loadServers()

})

</script>