<template>
  <div class="palette">
    <div class="title">流程元素</div>

    <el-button @click="createTask">审批节点</el-button>
    <el-button @click="createGateway">网关</el-button>
    <el-button @click="createEnd">结束</el-button>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  modeler: any
}>()

function createTask() {
  const modeling = props.modeler.get('modeling')
  const elementFactory = props.modeler.get('elementFactory')

  const shape = elementFactory.createShape({
    type: 'bpmn:UserTask'
  })

  modeling.createShape(shape, { x: 300, y: 200 })
}

function createGateway() {
  const modeling = props.modeler.get('modeling')
  const elementFactory = props.modeler.get('elementFactory')

  const shape = elementFactory.createShape({
    type: 'bpmn:ExclusiveGateway'
  })

  modeling.createShape(shape, { x: 350, y: 200 })
}

function createEnd() {
  const modeling = props.modeler.get('modeling')
  const elementFactory = props.modeler.get('elementFactory')

  const shape = elementFactory.createShape({
    type: 'bpmn:EndEvent'
  })

  modeling.createShape(shape, { x: 400, y: 200 })
}
</script>

<style scoped>
.palette {
  width: 120px;
  border-right: 1px solid #eee;
  padding: 10px;
}
.title {
  margin-bottom: 10px;
  font-weight: bold;
}
</style>
