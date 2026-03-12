<template>
  <el-dialog
      v-model="visible"
      title="新增模型"
      width="500px"
      style="padding-right: 20px"
  >
    <el-form :model="form" label-width="100px">
      <el-form-item label="模型名称" required>
        <el-input v-model="form.name" placeholder="请输入模型名称" />
      </el-form-item>

      <el-form-item label="标识Key" required>
        <el-input v-model="form.modelKey" placeholder="请输入唯一标识Key" />
      </el-form-item>

      <el-form-item label="描述">
        <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入模型描述"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="onCancel">取消</el-button>
      <el-button type="primary" @click="onConfirm">确认</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import {ElMessage} from "element-plus";
import {workflowApi} from "@/api/workflow.js";

/**
 * =========================
 * 1️⃣ 控制弹窗显示状态
 * =========================
 */
const visible = ref(false)

/**
 * =========================
 * 2️⃣ 表单数据
 * =========================
 */
const form = ref({
  name: '',
  modelKey: '',
  description: ''
})

/**
 * =========================
 * 3️⃣ 打开弹窗方法
 *    ❗ 暴露给父组件调用
 * =========================
 */
const openDialog = () => {
  form.value = {name: '', modelKey: '', description: ''} // 重置
  visible.value = true
}

/**
 * =========================
 * 4️⃣ 点击确认提交
 * =========================
 */
const emit = defineEmits<{
  (e: 'refreshModelList'): void
}>()

const onConfirm = async () => {
  if (!form.value.name) {
    return ElMessage.warning('模型名称不能为空')
  }
  if (!form.value.modelKey) {
    return ElMessage.warning('标识Key不能为空')
  }

  try {
    const res = await workflowApi.createModel(form.value)
    if(res.code !== 200){
      ElMessage.error("新增模型失败：" + res.message)
      return
    }
    ElMessage.success('新增成功')
    emit('refreshModelList')
  } finally {
    visible.value = false
  }
}

/**
 * =========================
 * 5️⃣ 取消
 * =========================
 */
const onCancel = () => {
  visible.value = false
}

/**
 * =========================
 * 6️⃣ 关键：暴露方法给父组件使用
 * =========================
 */
defineExpose({
  openDialog   // ★★★ 重点
})
</script>
