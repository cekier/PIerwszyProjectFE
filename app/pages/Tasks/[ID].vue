<template>
  <div v-if="details">
    <v-card class="pa-6 mb-6">
      <div class="d-flex justify-space-between align-center flex-wrap">
        <div>
          <h1 class="text-h4">{{ details.name }}</h1>
          <p class="text-medium-emphasis">{{ details.description }}</p>
        </div>

        <div class="d-flex ga-4">

          <v-card width="150" color="primary" variant="tonal">
            <v-card-text class="text-center">
              {{ details.appName }}
              <br>
              {{ $t("common.application") }}
            </v-card-text>
          </v-card>

          <v-card width="150" color="success" variant="tonal">
            <v-card-text class="text-center">
              {{ details.serverName }}
              <br>
              {{ $t("common.server") }}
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
          <v-list-item-title>{{ $t("common.applicationId") }}</v-list-item-title>
          <v-list-item-subtitle>{{ details.appId }}</v-list-item-subtitle>
        </v-list-item>

        <v-list-item>
          <v-list-item-title>{{ $t("common.serverId") }}</v-list-item-title>
          <v-list-item-subtitle>{{ details.serverId }}</v-list-item-subtitle>
        </v-list-item>

        <v-list-item>
          <v-list-item-title>{{ $t("common.created") }}</v-list-item-title>
          <v-list-item-subtitle>{{ details.createdAt }}</v-list-item-subtitle>
        </v-list-item>

        <v-list-item>
          <v-list-item-title>{{ $t("common.updated") }}</v-list-item-title>
          <v-list-item-subtitle>{{ details.updatedAt }}</v-list-item-subtitle>
        </v-list-item>

      </v-list>
    </v-card>

    <v-card class="pa-6 mb-6">

      <div class="d-flex justify-space-between align-center flex-wrap">
        <h1 class="text-h4">
          {{ $t("common.updateTask") }}
        </h1>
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
              :rules="newAppId ? [] : [required]"
            />
          </v-list-item>

          <v-list-item>
            <v-list-item-title>{{ $t("common.applicationId") }}</v-list-item-title>
            <v-text-field
              v-model="newAppId"
              :placeholder="details.appId"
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

        <v-btn :loading="saving" :disabled="saving" @click="updateTask">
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
        {{ $t("errors.taskNotFound") }}
      </v-card-text>
      <v-btn to="/Tasks" color="primary">
        {{ $t("errors.backToList") }}
      </v-btn>
    </v-card>
  </div>

  <v-dialog v-model="confirmDialog" max-width="420">
    <v-card>
      <v-card-title>{{ $t("common.confirmDeleteTitle") }}</v-card-title>
      <v-card-text>{{ $t("common.confirmDeleteTaskText") }}</v-card-text>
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
} = await useFetch(`http://localhost:5177/api/tasks/${id}/details`)

const newName = ref("")
const newDescription = ref("")
const newServerId = ref("")
const newAppId = ref("")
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

watch(details, (task) => {
  if (!task) return
  newName.value = task.name
  newDescription.value = task.description
  newServerId.value = task.serverId
  newAppId.value = task.appId
}, { immediate: true })

async function updateTask() {
  const { valid } = await updateForm.value.validate()
  if (!valid) return

  saving.value = true

  try {
    await $fetch(`http://localhost:5177/api/tasks/${id}`, {
      method: "PUT",
      body: {
        name: newName.value,
        description: newDescription.value,
        serverId: newServerId.value,
        appId: newAppId.value
      }
    })
    await refresh()
    success.value = true
    successMsg.value = t("messages.taskUpdated")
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
    await $fetch(`http://localhost:5177/api/tasks/${id}`, { method: "DELETE" })
    navigateTo({ path: "/Tasks", query: { success: t("messages.taskArchived") } })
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

<style lang="scss" scoped></style>
