<template>

  <v-data-table-server
    :headers="headers"
    :items="servers"
    :items-length="total"
    :loading="loading"
    @update:options="loadServers"
  >

    <template #item.name="{ item }">
      <NuxtLink
        :to="`/Servers/${item.id}`"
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

        <v-date-input
          v-model="date"
          multiple="range"
          :label="$t('common.selectRange')"
          density="compact"
          hide-details
        />

      </v-col>



      <v-col cols="6" md="2">

        <v-number-input
          v-model="capacityFromModel"
          :label="$t('common.from')"
          :min="0"
          :precision="2"
          density="compact"
          hide-details
        />

      </v-col>



      <v-col cols="6" md="2">

        <v-number-input
          v-model="capacityToModel"
          :label="$t('common.to')"
          :min="0"
          :precision="2"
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
      {{ $t("common.addServer") }}
    </h1>


    <v-divider class="my-5"/>



    <v-form
      ref="addServerForm"
      v-model="addServerFormValid"
    >


      <v-list>


        <v-list-item>


          <v-list-item-title>
            {{ $t("common.name") }}
          </v-list-item-title>



          <v-text-field
            v-model="newName"
            :rules="[required,maxLength(100)]"
            :placeholder="$t('common.name')"
          />


        </v-list-item>





        <v-list-item>


          <v-list-item-title>
            {{ $t("common.ipAddress") }}
          </v-list-item-title>



          <v-text-field
            v-model="newIpAddress"
            :rules="[ipAddress]"
            :placeholder="$t('common.ipAddress')"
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
            :placeholder="$t('common.description')"
          />


        </v-list-item>


      </v-list>



      <v-btn
        :loading="saving"
        :disabled="saving"
        @click="addServer"
      >

        {{ $t("common.addServer") }}

      </v-btn>


    </v-form>


  </v-card>


</template>
<script setup>

const { required, maxLength, positiveNumber, ipAddress } = useValidationRules()

const { t } = useI18n()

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
const newIpAddress = ref("")
const newCapacity = ref(null)


const addServerForm = ref(null)
const addServerFormValid = ref(false)

const saving = ref(false)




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
    title: t("common.capacity"),
    key: "capacity"
  },

  {
    title: t("common.applications"),
    key: "appsCount",
    sortable:false
  },

  {
    title: t("common.tasks"),
    key: "tasksCount",
    sortable:false
  }

])





const errorMsg = ref("")
const error = ref(false)

const successMsg = ref("")
const success = ref(false)

const timeout = ref(2000)






async function loadServers(options) {


  tableOptions.value = options

  loading.value = true


  try {


    const data = await $fetch(
      "http://localhost:5177/api/servers/list",
      {

        method:"POST",

        body:{

          page:options.page,

          itemsPerPage:options.itemsPerPage,


          sortBy:
            options.sortBy.map(x=>x.key),


          sortDesc:
            options.sortBy.map(
              x=>x.order==="desc"
            ),


          filter:
            serversFilterStore.filter

        }

      }
    )


    servers.value = data.items.map(server => ({
  ...server,
  createdAt: formatDate(server.createdAt),
  updatedAt: formatDate(server.updatedAt)
}))

    total.value = data.total


  }
  catch(err){


    error.value=true

    errorMsg.value =
      t("snackbar.loadServersFailed")


  }
  finally{


    loading.value=false


  }


}





async function toggleArchive(){


  serversFilterStore.toggleArchived()


  if(tableOptions.value){

    await loadServers(
      tableOptions.value
    )

  }


  success.value=true


  successMsg.value =
    serversFilterStore.isArchived
      ?
      t("snackbar.switchedToArchived")
      :
      t("snackbar.switchedToActive")


}






async function applyFilters(){



  serversFilterStore.applyCapacity()

  serversFilterStore.applyDateRange()



  if(tableOptions.value){

    await loadServers(
      tableOptions.value
    )

  }



  success.value=true

  successMsg.value =
    t("messages.searchApplied")


}








async function addServer(){





  newName.value =
    newName.value?.trim() ?? ""


  newDescription.value =
    newDescription.value?.trim() ?? ""


  newIpAddress.value =
    newIpAddress.value?.trim() ?? ""




  const {
    valid
  } =
    await addServerForm.value.validate()



  if(!valid){

    return

  }




  saving.value=true




  try{


    await $fetch(
      "http://localhost:5177/api/servers",
      {

        method:"POST",

        body:{


          name:newName.value,


          description:newDescription.value || null,


          ipAddress:newIpAddress.value,


          capacity:newCapacity.value


        }

      }

    )



    success.value=true

    successMsg.value =
      t("snackbar.serverCreated")



    resetForm()



    if(tableOptions.value){

      await loadServers(
        tableOptions.value
      )

    }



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
        t("snackbar.addServerFailed")


    }


  }
  finally{


    saving.value=false


  }


}




function resetForm(){


  newName.value=""

  newDescription.value=""

  newIpAddress.value=""

  newCapacity.value=null


  addServerForm.value.resetValidation()


}





onMounted(()=>{


  if(route.query.success){


    success.value=true

    successMsg.value =
      route.query.success



    router.replace({
      query:{}
    })


  }


})

</script>