<template>
  <div class="panel">
    <template v-if="isUserTask">
      <h3>审批节点配置</h3>

      <el-form label-width="100px">
        <el-form-item label="Assignee">
          <el-input v-model="form.assignee" @change="update" />
        </el-form-item>

        <el-form-item label="角色组">
          <el-input v-model="form.candidateGroups" @change="update" />
        </el-form-item>

        <el-form-item label="FormKey">
          <el-input v-model="form.formKey" @change="update" />
        </el-form-item>
      </el-form>
    </template>

    <template v-else>
      <div class="empty">请选择 UserTask 节点</div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue'

const props = defineProps<{
  selectedElement: any
}>()

const form = reactive({
  assignee: '',
  candidateGroups: '',
  formKey: ''
})

const isUserTask = computed(() =>
    props.selectedElement?.type === 'bpmn:UserTask'
)

watch(
    () => props.selectedElement,
    () => {
      if (isUserTask.value) {
        const bo = props.selectedElement.businessObject
        form.assignee = bo.assignee || ''
        form.candidateGroups = bo.candidateGroups || ''
        form.formKey = bo.formKey || ''
      }
    }
)

function update() {
  if (!isUserTask.value) return

  const bo = props.selectedElement.businessObject
  bo.assignee = form.assignee
  bo.candidateGroups = form.candidateGroups
  bo.formKey = form.formKey
}
</script>

<style scoped>
.panel {
  width: 300px;
  border-left: 1px solid #eee;
  padding: 10px;
}
.empty {
  color: #999;
}
</style>
