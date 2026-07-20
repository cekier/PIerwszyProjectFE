<template>

  <v-data-table-server
    :headers="headers"
    :items="tasks"
    :items-length="total"
    :loading="loading"
    @update:options="loadTasks"
  >

    <template #item.name="{ item }">
      <NuxtLink
        :to="`/Tasks/${item.id}`"
        class="font-weight-bold text-primary text-decoration-none"
      >
        {{ item.name }}
      </NuxtLink>
    </template>


    <template #item.serverName="{ item }">
      {{ serverNameById[item.serverId] ?? "-" }}
    </template>


    <template #item.appName="{ item }">
      {{ appNameById[item.appId] ?? "-" }}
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

          v-model="serverId"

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


        <v-select

          v-model="appId"

          :items="apps"

          item-title="name"

          item-value="id"

          :label="$t('common.filterByApp')"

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



    <div class="d-flex justify-space-between mt-4">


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
      {{ $t("common.addTask") }}
    </h1>


    <v-divider class="my-5"/>



    <v-form
      ref="addTaskForm"
      v-model="addTaskFormValid"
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
            {{ $t("common.server") }}
          </v-list-item-title>


          <v-select

            v-model="newServerId"

            :items="servers"

            item-title="name"

            item-value="id"

            clearable

            :rules="newAppId ? [] : [required]"

          />


        </v-list-item>





        <v-list-item>


          <v-list-item-title>
            {{ $t("common.application") }}
          </v-list-item-title>



          <v-select

            v-model="newAppId"

            :items="apps"

            item-title="name"

            item-value="id"

            clearable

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

        @click="addTask"

      >

        {{ $t("common.addTask") }}

      </v-btn>



    </v-form>


  </v-card>


</template>





<script setup>


const { t } = useI18n()


const {
  required,
  maxLength
} = useValidationRules()



const tasksFilterStore = useTasksFilterStore()



const {
  phrase,
  date,
  isArchived,
  serverId,
  appId

} = storeToRefs(tasksFilterStore)





const tasks = ref([])

const servers = ref([])

const apps = ref([])


const total = ref(0)

const loading = ref(false)


const tableOptions = ref(null)





const newName = ref("")

const newDescription = ref("")

const newServerId = ref(null)

const newAppId = ref(null)



const addTaskForm = ref(null)

const addTaskFormValid = ref(false)

const saving = ref(false)





const error = ref(false)

const errorMsg = ref("")


const success = ref(false)

const successMsg = ref("")


const timeout = ref(2000)





const headers = computed(()=>[


{
 title:t("common.name"),
 key:"name"
},


{
 title:"ID",
 key:"id"
},


{
 title:t("common.created"),
 key:"createdAt"
},


{
 title:t("common.updated"),
 key:"updatedAt"
},


{
 title:t("common.application"),
 key:"appName",
 sortable:false
},


{
 title:t("common.server"),
 key:"serverName",
 sortable:false
},


{
 title:t("common.description"),
 key:"description",
 sortable:false
}


])







const serverNameById = computed(()=>{

 const map={}


 servers.value.forEach(x=>{

  map[x.id]=x.name

 })


 return map

})





const appNameById = computed(()=>{


 const map={}


 apps.value.forEach(x=>{

  map[x.id]=x.name

 })


 return map

})








async function loadTasks(options){


 tableOptions.value = options

 loading.value=true


 try{


 const data = await $fetch(

 "http://localhost:5177/api/tasks/list",

 {

 method:"POST",

 body:{

 page:options.page,

 itemsPerPage:options.itemsPerPage,

 sortBy:options.sortBy.map(x=>x.key),

 sortDesc:options.sortBy.map(x=>x.order==="desc"),

 filter:tasksFilterStore.filter

 }


 }


 )


 tasks.value=data.items

 total.value=data.total


 }

 catch(err){


 error.value=true

 errorMsg.value=t("snackbar.loadTasksFailed")


 }


 finally{


 loading.value=false


 }


}







async function loadServers(){


 const data = await $fetch(

 "http://localhost:5177/api/servers/list",

 {

 method:"POST",

 body:{


 page:1,

 itemsPerPage:1000,

 sortBy:["name"],

 sortDesc:[false],

 filter:{
 isArchived:false
 }


 }


 }


 )


 servers.value=data.items


}







async function loadApps(){


 const data = await $fetch(

 "http://localhost:5177/api/apps/list",

 {

 method:"POST",

 body:{


 page:1,

 itemsPerPage:1000,

 sortBy:["name"],

 sortDesc:[false],

 filter:{
 isArchived:false
 }


 }


 }


 )


 apps.value=data.items


}







async function toggleArchive(){


 tasksFilterStore.toggleArchived()


 if(tableOptions.value)

 await loadTasks(tableOptions.value)


}






async function applyFilters(){


 tasksFilterStore.applyDateRange()


 if(tableOptions.value)

 await loadTasks(tableOptions.value)


}








async function addTask(){


 const {valid}=await addTaskForm.value.validate()


 if(!valid)
 return



 saving.value=true



 try{


 await $fetch(

 "http://localhost:5177/api/tasks",

 {


 method:"POST",


 body:{


 name:newName.value,

 description:newDescription.value || null,

 serverId:newServerId.value,

 appId:newAppId.value


 }


 }


 )



 success.value=true

 successMsg.value=t("snackbar.taskCreated")



 newName.value=""

 newDescription.value=""

 newServerId.value=null

 newAppId.value=null



 addTaskForm.value.resetValidation()



 if(tableOptions.value)

 await loadTasks(tableOptions.value)



 }


 catch(err){


 error.value=true

 errorMsg.value=t("snackbar.addTaskFailed")


 }


 finally{


 saving.value=false


 }


}






onMounted(async()=>{


 await loadServers()

 await loadApps()


})


</script>