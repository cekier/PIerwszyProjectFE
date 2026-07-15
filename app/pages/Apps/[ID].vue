<template>
  <div v-if="details">

    <v-card class="pa-6 mb-6">

      <div class="d-flex justify-space-between align-center flex-wrap">

        <div>
          <h1 class="text-h4">
            {{ details.name }}
          </h1>

          <p class="text-medium-emphasis">
            {{ details.description }}
          </p>
        </div>

        <div class="d-flex ga-4">

          <v-card
            width="150"
            color="success"
            variant="tonal"
          >
            <v-card-text class="text-center">

              <div class="text-h3">
                {{ details.tasksCount }}
              </div>

              {{ $t("common.tasks") }}

            </v-card-text>
          </v-card>
          <v-card
            width="150"
            color="red"
            variant="tonal"
            @click="confirmDialog = true"
          >
            <v-card-text class="text-center">
              {{ $t("common.delete") }}
            </v-card-text>
          </v-card>

        </div>

      </div>

      <v-divider class="my-5" />

      <v-list>

        <v-list-item>
          <v-list-item-title>{{ $t("common.serverId") }}</v-list-item-title>
          <v-list-item-subtitle>
            {{ details.serverId }}
          </v-list-item-subtitle>
        </v-list-item>

        <v-list-item>
          <v-list-item-title>{{ $t("common.created") }}</v-list-item-title>
          <v-list-item-subtitle>
            {{ details.createdAt }}
          </v-list-item-subtitle>
        </v-list-item>

        <v-list-item>
          <v-list-item-title>{{ $t("common.updated") }}</v-list-item-title>
          <v-list-item-subtitle>
            {{ details.updatedAt }}
          </v-list-item-subtitle>
        </v-list-item>

      </v-list>

    </v-card>


    <div class="d-flex ga-6 flex-wrap">

      <v-card class="flex-grow-1">

        <v-card-title>
          {{ $t("common.tasks") }}
        </v-card-title>

        <v-divider />

        <v-list>

          <v-list-item
            v-for="task in details.tasks"
            :key="task.id"
          >
            <v-list-item-title>
              {{ task.name }}
            </v-list-item-title>

            <v-list-item-subtitle>
              {{ task.id }}
            </v-list-item-subtitle>

          </v-list-item>

        </v-list>

      </v-card>

    </div>

    <v-card class="pa-6 mb-6 mt-6">

      <div class="d-flex justify-space-between align-center flex-wrap">

        <div>
          <h1 class="text-h4">
            {{ $t("common.update") }}
          </h1>
        </div>

      </div>

      <v-divider class="my-5" />

      <v-form ref="updateForm" v-model="updateFormValid">
        <v-list>
          <v-list-item>
            <v-list-item-title>{{ $t("common.name") }}</v-list-item-title>
            <v-text-field
              v-model="newName"
              :placeholder="details.name"
              :rules="[required, maxLength(100)]"
            />
          </v-list-item>
          <v-list-item>
            <v-list-item-title>{{ $t("common.serverId") }}</v-list-item-title>
            <v-text-field
              v-model="newServerId"
              :placeholder="details.serverId"
              :rules="[required]"
            />
          </v-list-item>

          <v-list-item>
            <v-list-item-title>{{ $t("common.description") }}</v-list-item-title>
            <v-text-field
              v-model="newDescription"
              :placeholder="details.description"
              :rules="[maxLength(500)]"
            />
          </v-list-item>
        </v-list>
        <v-btn :loading="saving" :disabled="saving" @click="updateApp">
          {{ $t("common.sendUpdate") }}
        </v-btn>
      </v-form>

    </v-card>
  </div>

  <div v-else-if="fetchError">
    <v-card class="pa-6 mb-6 text-center">
      <v-card-title class="justify-center text-h4">
        {{ $t("errors.notFoundTitle") }}
      </v-card-title>
      <v-card-text>
        {{ $t("errors.appNotFound") }}
      </v-card-text>
      <v-btn to="/Apps" color="primary">
        {{ $t("errors.backToList") }}
      </v-btn>
    </v-card>
  </div>

  <v-dialog v-model="confirmDialog" max-width="420">
    <v-card>
      <v-card-title>{{ $t("common.confirmDeleteTitle") }}</v-card-title>
      <v-card-text>{{ $t("common.confirmDeleteAppText") }}</v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn @click="confirmDialog = false">{{ $t("common.cancel") }}</v-btn>
        <v-btn color="red" :loading="archiving" :disabled="archiving" @click="archive">
          {{ $t("common.delete") }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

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
</template>

<script setup>
const { t } = useI18n()
const { required, maxLength } = useValidationRules()

const route = useRoute()
const id = route.params.ID

const {
  data: details,
  error: fetchError,
  refresh
} = await useFetch(`http://localhost:5177/api/apps/${id}/details`)

const newName = ref("")
const newDescription = ref("")
const newServerId = ref("")

const errorMsg = ref("")
const error = ref(false)
const timeout = ref(2000)

const successMsg = ref("")
const success = ref(false)

const updateForm = ref(null)
const updateFormValid = ref(false)
const saving = ref(false)

const confirmDialog = ref(false)
const archiving = ref(false)

watch(details, (app) => {
  if (!app) return

  newName.value = app.name
  newDescription.value = app.description
  newServerId.value = app.serverId
}, { immediate: true })

async function updateApp() {
  const { valid } = await updateForm.value.validate()
  if (!valid) return

  saving.value = true

  try {
    await $fetch(
      `http://localhost:5177/api/apps/${id}`,
      {
        method: "PUT",
        body: {
          name: newName.value,
          description: newDescription.value,
          serverId: newServerId.value
        }
      }
    )

    await refresh()

    success.value = true
    successMsg.value = t("messages.appUpdated")
  }
  catch (err) {
    console.error(err)
    error.value = true
    errorMsg.value = t("messages.updateFailed")
  }
  finally {
    saving.value = false
  }
}

async function archive() {
  archiving.value = true

  try {
    await $fetch(
      `http://localhost:5177/api/apps/${id}`,
      { method: "DELETE" }
    )

    navigateTo({
      path: "/Apps",
      query: {
        success: t("messages.appArchived")
      }
    })
  }
  catch (err) {
    console.error(err)
    error.value = true
    errorMsg.value = t("messages.archiveFailed")
  }
  finally {
    archiving.value = false
    confirmDialog.value = false
  }
}
</script>

<style lang="scss" scoped>
</style>
