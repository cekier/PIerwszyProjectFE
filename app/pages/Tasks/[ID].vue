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

{{ details.appName ?? "-" }}

<br>

{{ $t("common.application") }}

</v-card-text>

</v-card>




<v-card
width="150"
color="success"
variant="tonal"
>

<v-card-text class="text-center">

{{ details.serverName ?? "-" }}

<br>

{{ $t("common.server") }}

</v-card-text>

</v-card>




<v-card
width="150"
color="red"
variant="tonal"
class="cursor-pointer"

@click="confirmDialog=true"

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
{{ $t("common.applicationId") }}
</v-list-item-title>

<v-list-item-subtitle>
{{ details.appId ?? "-" }}
</v-list-item-subtitle>

</v-list-item>




<v-list-item>

<v-list-item-title>
{{ $t("common.serverId") }}
</v-list-item-title>

<v-list-item-subtitle>
{{ details.serverId ?? "-" }}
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





<v-card class="pa-6 mb-6">


<h1 class="text-h4">
{{ $t("common.updateTask") }}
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






<v-list-item class="pa-0">

  <v-select
    v-model="newServerId"
    :items="servers"
    item-title="name"
    item-value="id"
    :label="$t('common.server')"
    :rules="newAppId ? [] : [required]"
    clearable
  />

</v-list-item>




<v-list-item class="pa-0">

  <v-select
    v-model="newAppId"
    :items="apps"
    item-title="name"
    item-value="id"
    :label="$t('common.application')"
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

@click="updateTask"

>

{{ $t("common.sendUpdate") }}

</v-btn>



</v-form>


</v-card>



</div>





<div v-else-if="fetchError">


<v-card class="pa-6 text-center">


<v-card-title class="text-h4">

{{ $t("errors.notFoundTitle") }}

</v-card-title>



<v-card-text>

{{ $t("errors.taskNotFound") }}

</v-card-text>



<v-btn
to="/Tasks"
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

{{ $t("common.confirmDeleteTaskText") }}

</v-card-text>



<v-card-actions>


<v-spacer/>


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

{{errorMsg}}

</v-snackbar>




<v-snackbar
v-model="success"
:timeout="timeout"
color="green"
>

{{successMsg}}

</v-snackbar>



</template>





<script setup>


const {t}=useI18n()


const {
required,
maxLength

}=useValidationRules()



const route=useRoute()

const id=route.params.ID






function formatDate(value){

if(!value)
return "-"


return new Intl.DateTimeFormat(
"pl-PL",
{
year:"numeric",
month:"2-digit",
day:"2-digit",
hour:"2-digit",
minute:"2-digit"
}

).format(new Date(value))


}







const {
data:details,
error:fetchError,
refresh

}=await useFetch(

`http://localhost:5177/api/tasks/${id}/details`

)






const servers=ref([])

const apps=ref([])





const newName=ref("")

const newDescription=ref("")

const newServerId=ref(null)

const newAppId=ref(null)






const updateForm=ref(null)

const updateFormValid=ref(false)


const saving=ref(false)


const confirmDialog=ref(false)

const archiving=ref(false)





const error=ref(false)

const errorMsg=ref("")


const success=ref(false)

const successMsg=ref("")


const timeout=ref(2000)







watch(

details,

(task)=>{


if(!task)
return



newName.value=task.name ?? ""

newDescription.value=task.description ?? ""

newServerId.value=task.serverId ?? null

newAppId.value=task.appId ?? null



},

{
immediate:true
}

)







async function loadServers(){


const data=await $fetch(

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


const data=await $fetch(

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








async function updateTask(){


const {valid}=await updateForm.value.validate()


if(!valid)
return



saving.value=true



try{


await $fetch(

`http://localhost:5177/api/tasks/${id}`,

{

method:"PUT",

body:{


name:newName.value,

description:newDescription.value || null,


serverId:newServerId.value || null,

appId:newAppId.value || null



}


}

)



await refresh()



success.value=true

successMsg.value=t("messages.taskUpdated")


}

catch(err){


console.error(err)

error.value=true

errorMsg.value=t("messages.updateFailed")


}

finally{


saving.value=false


}



}







async function archive(){


archiving.value=true



try{


await $fetch(

`http://localhost:5177/api/tasks/${id}`,

{
method:"DELETE"
}

)



navigateTo({

path:"/Tasks",

query:{
success:t("messages.taskArchived")
}

})


}

catch(err){


error.value=true

errorMsg.value=t("messages.archiveFailed")


}

finally{


archiving.value=false

confirmDialog.value=false


}



}






onMounted(async()=>{


await loadServers()

await loadApps()


})



</script>




<style scoped>

.cursor-pointer{
cursor:pointer;
}

</style>