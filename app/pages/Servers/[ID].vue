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


        <div class="d-flex ga-4 flex-wrap">


          <v-card
            width="150"
            color="primary"
            variant="tonal"
          >

            <v-card-text class="text-center">

              <div class="text-h3">
                {{ details.appsCount }}
              </div>

              {{ $t("common.applications") }}

            </v-card-text>

          </v-card>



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
            class="cursor-pointer"
            @click="confirmDialog = true"
          >

            <v-card-text class="text-center">

              {{ $t("common.delete") }}

            </v-card-text>

          </v-card>


        </div>


      </div>


      <v-divider class="my-5"/>


      <v-list>


        <v-list-item>

          <v-list-item-title>
            {{ $t("common.ipAddress") }}
          </v-list-item-title>

          <v-list-item-subtitle>
            {{ details.ipAddress }}
          </v-list-item-subtitle>

        </v-list-item>



        <v-list-item>

          <v-list-item-title>
            {{ $t("common.capacity") }}
          </v-list-item-title>

          <v-list-item-subtitle>
            {{ details.capacity }}
          </v-list-item-subtitle>

        </v-list-item>



        <v-list-item>

          <v-list-item-title>
            {{ $t("common.created") }}
          </v-list-item-title>

          <v-list-item-subtitle>
            {{ formatDate(details.createdAt) }}
          </v-list-item-subtitle>

        </v-list-item>



        <v-list-item>

          <v-list-item-title>
            {{ $t("common.updated") }}
          </v-list-item-title>

          <v-list-item-subtitle>
            {{ formatDate(details.updatedAt) }}
          </v-list-item-subtitle>

        </v-list-item>


      </v-list>


    </v-card>



    <div class="d-flex ga-6 flex-wrap">


      <v-card class="flex-grow-1">


        <v-card-title>

          {{ $t("common.applications") }}

        </v-card-title>


        <v-divider/>


        <v-list>


          <v-list-item
            v-for="app in details.apps"
            :key="app.id"
          >

            <v-list-item-title>

              {{ app.name }}

            </v-list-item-title>


            <v-list-item-subtitle>

              {{ $t("common.tasks") }}:
              {{ app.tasksCount ?? 0 }}

            </v-list-item-subtitle>


          </v-list-item>


        </v-list>


      </v-card>
            <v-card class="flex-grow-1">


        <v-card-title>

          {{ $t("common.tasks") }}

        </v-card-title>


        <v-divider/>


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





    <v-card class="pa-6 mt-6 mb-6">


      <h1 class="text-h4">

        {{ $t("common.update") }}

      </h1>


      <v-divider class="my-5"/>


      <v-form
        ref="updateForm"
        v-model="updateFormValid"
      >


        <v-list>


          <v-list-item>


            <v-list-item-title>

              {{ $t("common.name") }}

            </v-list-item-title>



            <v-text-field

              v-model="newName"

              :rules="[required,maxLength(100)]"

            />


          </v-list-item>





          <v-list-item>


            <v-list-item-title>

              {{ $t("common.ipAddress") }}

            </v-list-item-title>



            <v-text-field

              v-model="newIpAddress"

              :rules="[ipAddress]"

            />


          </v-list-item>





          <v-list-item>


            <v-list-item-title>

              {{ $t("common.capacity") }}

            </v-list-item-title>



            <v-number-input

              v-model="newCapacity"

              :rules="[positiveNumber]"

            />


          </v-list-item>





          <v-list-item>


            <v-list-item-title>

              {{ $t("common.description") }}

            </v-list-item-title>



            <v-text-field

              v-model="newDescription"

              :rules="[maxLength(500)]"

            />


          </v-list-item>


        </v-list>




        <v-btn

          :loading="saving"

          :disabled="saving"

          @click="updateServer"

        >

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

        {{ $t("errors.serverNotFound") }}

      </v-card-text>



      <v-btn

        to="/Servers"

        color="primary"

      >

        {{ $t("errors.backToList") }}

      </v-btn>



    </v-card>


  </div>





  <v-dialog

    v-model="confirmDialog"

    max-width="420"

  >


    <v-card>


      <v-card-title>

        {{ $t("common.confirmDeleteTitle") }}

      </v-card-title>



      <v-card-text>

        {{ $t("common.confirmDeleteServerText") }}

      </v-card-text>



      <v-card-actions>


        <v-spacer />



        <v-btn

          @click="confirmDialog=false"

        >

          {{ $t("common.cancel") }}

        </v-btn>




        <v-btn

          color="red"

          :loading="archiving"

          :disabled="archiving"

          @click="archive"

        >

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

const {
  required,
  maxLength,
  positiveNumber,
  ipAddress
} = useValidationRules()



const route = useRoute()

const id = route.params.ID





function formatDate(value) {

  if (!value) {
    return "-"
  }


  return new Intl.DateTimeFormat(
    "pl-PL",
    {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    }
  ).format(
    new Date(value)
  )

}





const {
  data: details,
  error: fetchError,
  refresh
} = await useFetch(
  `http://localhost:5177/api/servers/${id}/details`
)






const newName = ref("")

const newDescription = ref("")

const newIpAddress = ref("")

const newCapacity = ref(null)






const updateForm = ref(null)

const updateFormValid = ref(false)

const saving = ref(false)





const confirmDialog = ref(false)

const archiving = ref(false)






const error = ref(false)

const errorMsg = ref("")

const success = ref(false)

const successMsg = ref("")

const timeout = ref(2000)







watch(
  details,
  (server) => {

    if (!server) {
      return
    }

    if (!newName.value) {
      newName.value = server.name ?? ""
    }

    if (!newDescription.value) {
      newDescription.value = server.description ?? ""
    }

    if (!newIpAddress.value) {
      newIpAddress.value = server.ipAddress ?? ""
    }

    if (newCapacity.value === null) {
      newCapacity.value = server.capacity ?? null
    }

  },
  {
    immediate: true
  }
)





async function updateServer(){


  newName.value =
    newName.value.trim()



  newDescription.value =
    newDescription.value?.trim() ?? ""



  newIpAddress.value =
    newIpAddress.value.trim()





  const {
    valid
  } =
    await updateForm.value.validate()



  if(!valid){
    return
  }





  saving.value=true




  try{


    await $fetch(

      `http://localhost:5177/api/servers/${id}`,

      {

        method:"PUT",

        body:{

          name:newName.value,

          description:newDescription.value,

          ipAddress:newIpAddress.value,

          capacity:newCapacity.value

        }

      }

    )



    await refresh()



    success.value=true

    successMsg.value =
      t("messages.serverUpdated")



  }
  catch(err){



    error.value=true



    if(err.data?.errors){


      errorMsg.value =
        Object.values(
          err.data.errors
        )
        .flat()
        .join(", ")



    }
    else{


      errorMsg.value =
        t("messages.updateFailed")



    }



  }
  finally{


    saving.value=false



  }


}
async function archive(){


  archiving.value = true


  try{


    await $fetch(

      `http://localhost:5177/api/servers/${id}`,

      {

        method:"DELETE"

      }

    )



    navigateTo({

      path:"/Servers",

      query:{

        success:
          t("messages.serverArchived")

      }

    })


  }
  catch(err){


    error.value=true


    errorMsg.value =
      t("messages.archiveFailed")



  }
  finally{


    archiving.value=false

    confirmDialog.value=false


  }


}



</script>



<style lang="css" scoped>

.cursor-pointer {
  cursor: pointer;
}

</style>