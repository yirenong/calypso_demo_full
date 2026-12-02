<template>
  <main class="page">
    <header><h2>Landscape Management</h2><nav>Cavill　›　Management　›　Landscape Management</nav></header>
    <div class="toolbar">
      <button class="pill blue">Schedule</button>
      <div><button class="icon" title="Reset demo" @click="reset"><i class="fas fa-rotate" /></button><button class="icon" disabled><i class="fas fa-file-excel" /></button></div>
    </div>

    <section class="intro">
      <div><span class="badge">Schedule</span><h1>Irrigation Schedule</h1><p>Set block mode first, then send an irrigation program schedule.</p></div>
      <span class="plc"><i /> PLC Connected</span>
    </section>

    <div class="blocks">
      <button v-for="block in blocks" :key="block" :class="{ blue: selectedBlock === block }" @click="chooseBlock(block)">{{ block }}</button>
    </div>

    <div class="steps" :class="{ open: showStepTwo }">
      <section class="card step-one">
        <div class="heading"><div><h3>Step 1: Block Mode</h3><small>{{ selectedBlock }} | Schedule</small></div><span class="state" :class="mode.toLowerCase()">{{ titleCase(mode) }}</span></div>
        <div class="mode-buttons">
          <button :class="{ selected: pendingMode === 'ON' }" @click="pendingMode = 'ON'"><i class="fas fa-toggle-on" /> On</button>
          <button :class="{ selected: pendingMode === 'OFF' }" @click="pendingMode = 'OFF'"><i class="fas fa-toggle-off" /> Off</button>
        </div>
        <div class="footer"><small>Choose On or Off, then press Continue.</small><button class="primary" @click="applyMode"><i class="fas fa-arrow-right" /> Continue</button></div>
      </section>

      <section v-if="showStepTwo" class="card schedule">
        <div class="heading"><div><h3>Step 2: Program Schedule</h3><small>{{ selectedBlock }} | Schedule has 1 zone</small></div><span class="state">{{ saved ? 'Saved' : 'Idle' }}</span></div>

        <fieldset><legend>Program</legend><div class="programs"><button v-for="program in programs" :key="program" :class="{ selected: selectedProgram === program }" @click="selectedProgram = program">{{ program }}</button></div></fieldset>
        <fieldset><legend>Days</legend><div class="days"><label v-for="day in days" :key="day"><input v-model="selectedDays" type="checkbox" :value="day"> {{ day }}</label></div></fieldset>
        <fieldset>
          <div class="field-heading"><legend>Zones</legend><button class="minor" @click="zoneSelected = false"><i class="fas fa-check-double" /> Clear All</button></div>
          <label class="zone" :class="{ selected: zoneSelected }"><input v-model="zoneSelected" type="checkbox"> Zone 1</label>
        </fieldset>
        <fieldset>
          <div class="field-heading"><legend>Slots</legend><span class="state">{{ activeCount }} active</span></div>
          <div class="slots"><div v-for="slot in slots" :key="slot.id" class="slot"><strong>Slot {{ slot.id }}</strong><div><b>{{ slot.active ? 'Active' : 'Not Active' }}</b><label class="switch"><input v-model="slot.active" type="checkbox"><span /></label><select v-model="slot.hour" :disabled="!slot.active"><option v-for="hour in hours" :key="hour">{{ hour }}</option></select><em>:</em><select v-model="slot.minute" :disabled="!slot.active"><option v-for="minute in minutes" :key="minute">{{ minute }}</option></select></div></div></div>
        </fieldset>
        <fieldset><legend>Activation Time</legend><input class="duration" v-model.number="activation" type="number" min="1"> <small>min</small></fieldset>
        <div class="footer"><small>{{ saved ? `Demo schedule saved for ${selectedBlock}.` : 'Select program details, then finish.' }}</small><button class="primary" @click="saveSchedule"><i class="fas fa-paper-plane" /> Finish</button></div>
      </section>
    </div>
  </main>
</template>

<script setup>
import { getPageData } from "../../calypso-project-data.js"

import { computed, reactive, ref } from 'vue'
import Swal from 'sweetalert2'

const blocks = Array.from({ length: 11 }, (_, i) => `Blk ${String.fromCharCode(65 + i)}`)
const programs = getPageData("src/views/LandscapeManagement.vue", "programs")
const days = getPageData("src/views/LandscapeManagement.vue", "days")
const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))
const minutes = getPageData("src/views/LandscapeManagement.vue", "minutes")
const storageKey = getPageData("src/views/LandscapeManagement.vue", "storageKey")
const selectedBlock = ref(getPageData("src/views/LandscapeManagement.vue", "selectedBlock"))
const mode = ref(getPageData("src/views/LandscapeManagement.vue", "mode"))
const pendingMode = ref(getPageData("src/views/LandscapeManagement.vue", "pendingMode"))
const showStepTwo = ref(getPageData("src/views/LandscapeManagement.vue", "showStepTwo"))
const selectedProgram = ref(getPageData("src/views/LandscapeManagement.vue", "selectedProgram"))
const selectedDays = ref([...days])
const zoneSelected = ref(getPageData("src/views/LandscapeManagement.vue", "zoneSelected"))
const activation = ref(getPageData("src/views/LandscapeManagement.vue", "activation"))
const saved = ref(getPageData("src/views/LandscapeManagement.vue", "saved"))
const slots = reactive(getPageData("src/views/LandscapeManagement.vue", "slots"))
const activeCount = computed(() => slots.filter(s => s.active).length)
const titleCase = value => value.charAt(0) + value.slice(1).toLowerCase()
const defaultSlots = slots.map(slot => ({ ...slot }))

function readStore() {
  try { return JSON.parse(localStorage.getItem(storageKey) || '{}') }
  catch { return {} }
}
function writeBlock(changes) {
  const store = readStore()
  store[selectedBlock.value] = { ...(store[selectedBlock.value] || {}), ...changes }
  localStorage.setItem(storageKey, JSON.stringify(store))
}
function loadBlock() {
  const data = readStore()[selectedBlock.value] || {}
  mode.value = data.mode === 'ON' ? 'ON' : 'OFF'
  pendingMode.value = mode.value
  selectedProgram.value = programs.includes(data.schedule?.program) ? data.schedule.program : 'Program A'
  selectedDays.value = Array.isArray(data.schedule?.days) ? [...data.schedule.days] : [...days]
  zoneSelected.value = data.schedule?.zoneSelected ?? true
  activation.value = Number(data.schedule?.activation) || 10
  slots.forEach((slot, index) => Object.assign(slot, data.schedule?.slots?.[index] || defaultSlots[index]))
  saved.value = Boolean(data.schedule)
  showStepTwo.value = mode.value === 'ON'
}
function chooseBlock(block) { selectedBlock.value = block; loadBlock() }
function applyMode() {
  mode.value = pendingMode.value
  writeBlock({ mode: mode.value })
  showStepTwo.value = mode.value === 'ON'
}
function saveSchedule() {
  writeBlock({ mode: mode.value, schedule: { program: selectedProgram.value, days: [...selectedDays.value], zoneSelected: zoneSelected.value, activation: activation.value, slots: slots.map(slot => ({ ...slot })) } })
  saved.value = true
  Swal.fire({
    icon: 'success',
    title: 'Schedule Saved!',
    text: `The irrigation schedule for ${selectedBlock.value} was saved successfully.`,
    confirmButtonText: 'Done',
    confirmButtonColor: '#1682e8',
    background: '#0f192d',
    color: '#f8fafc'
  })
}
function reset() {
  const store = readStore()
  delete store[selectedBlock.value]
  localStorage.setItem(storageKey, JSON.stringify(store))
  loadBlock()
}
loadBlock()
</script>

<style scoped>
*{box-sizing:border-box}.page{min-height:100vh;padding:22px 20px;background:#09111f;color:#f8fafc;font-family:ui-sans-serif,system-ui,sans-serif}button,input,select{font:inherit}button{cursor:pointer}header,.toolbar,.intro,.heading,.footer,.field-heading{display:flex;justify-content:space-between;align-items:center;gap:14px}header h2{margin:0;font-size:20px}nav,.intro p,small{color:#9fb0ff;font-size:12px}.toolbar{margin:16px 0 10px}.toolbar>div{display:flex;gap:8px}.pill,.primary{border:0;border-radius:10px;background:#1682e8;color:#fff;padding:7px 14px;font-weight:800}.pill{border-radius:999px;font-size:12px}.icon{width:32px;height:32px;margin-left:7px;border:1px solid #354055;border-radius:10px;background:#182131;color:#fff}.icon:disabled{opacity:.5}.intro{align-items:flex-start}.badge{padding:4px 8px;border-radius:999px;background:#08362d;color:#75e6ae;font-size:11px}.intro h1{font-size:16px;margin:8px 0 2px}.intro p{margin:0}.plc,.state{padding:5px 10px;border:1px solid #384358;border-radius:999px;background:#1c2433;font-size:11px;font-weight:800}.plc i{display:inline-block;width:9px;height:9px;margin-right:6px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 4px #174a39}.blocks{display:flex;flex-wrap:wrap;gap:9px;margin:12px 0 14px}.blocks button,.mode-buttons button,.programs button,.minor{padding:7px 13px;border:1px solid #364154;border-radius:999px;background:#1b2331;color:#f8fafc;font-weight:800}.blue,.selected,.zone.selected{background:#173f6e!important;border-color:#3b9df4!important}.steps{display:grid;grid-template-columns:minmax(300px,415px);gap:14px;align-items:start}.steps.open{grid-template-columns:minmax(300px,415px) minmax(0,1fr)}.card{padding:12px;border:1px solid #26344d;border-radius:15px;background:#0f192d}.heading h3{margin:0 0 3px;font-size:13px}.state.on{color:#86efac;background:#07412f;border-color:#08764e}.state.off{color:#fca5a5}.mode-buttons{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:18px 0}.mode-buttons button,.programs button{border-radius:9px}.footer{align-items:flex-end}.primary{padding:10px 14px}fieldset{margin:18px 0;padding:0;border:0}legend{margin-bottom:7px;padding:0;font-size:12px;font-weight:800}.programs{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}.days{display:flex;flex-wrap:wrap;gap:7px}.days label,.zone{padding:7px 10px;border:1px solid #3f8bd3;border-radius:999px;background:#173f6e;font-size:12px;font-weight:800}.minor{padding:6px 9px;border-radius:9px}.zone{display:inline-block;min-width:210px;text-align:center;background:#1b2331;border-color:#364154}.slots{display:grid;grid-template-columns:1fr 1fr;gap:8px}.slot{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px;border:1px solid #313e55;border-radius:10px;background:#182135;font-size:11px}.slot>div{display:flex;align-items:center;gap:7px}.slot select,.duration{padding:6px 10px;border:1px solid #3b465c;border-radius:9px;background:#222c40;color:#fff}.slot select:disabled{opacity:.5}.slot em{font-style:normal;font-weight:bold}.switch{position:relative;width:37px;height:21px}.switch input{width:0;opacity:0}.switch span{position:absolute;inset:0;border-radius:999px;background:#5b6475}.switch span:before{position:absolute;content:'';left:3px;top:3px;width:15px;height:15px;border-radius:50%;background:#fff;transition:.2s}.switch input:checked+span{background:#159466}.switch input:checked+span:before{transform:translateX(16px)}.duration{width:240px}@media(max-width:1000px){.steps.open{grid-template-columns:1fr}}@media(max-width:650px){header{align-items:flex-start;flex-direction:column}.slots,.programs{grid-template-columns:1fr}.slot{align-items:flex-start;flex-direction:column}}
</style>
