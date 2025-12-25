<template>
  <div class="canvas" ref="canvasRef"></div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import BpmnModeler from 'bpmn-js/lib/Modeler'
import activitiModdle from '@/bpmn/activiti-moddle.json'

const emits = defineEmits(['modelerReady'])

const canvasRef = ref<HTMLElement | null>(null)

onMounted(async () => {
  const modeler = new BpmnModeler({
    container: canvasRef.value!,
    moddleExtensions: {
      activiti: activitiModdle
    }
  })

  // 初始化空流程
  const xml = `
  <?xml version="1.0" encoding="UTF-8"?>
  <definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL"
               xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
               xmlns:activiti="http://activiti.org/bpmn"
               targetNamespace="http://activiti.org/test">
    <process id="process" name="流程">
      <startEvent id="start" />
    </process>
  </definitions>
  `

  await modeler.importXML(xml)

  emits('modelerReady', modeler)
})
</script>

<style scoped>
.canvas {
  flex: 1;
  border: 1px solid #eee;
}
</style>
