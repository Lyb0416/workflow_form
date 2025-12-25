<!-- src/views/workflow/model/Design.vue -->
<template>
  <div class="design-container">

    <!-- 顶部工具栏 -->
    <div class="toolbar">
      <el-button type="primary" @click="handleSave">保存</el-button>
      <el-button type="success" @click="handleDeploy">发布</el-button>
      <el-button @click="goBack">返回</el-button>

      <div class="model-info">
        模型ID：{{ modelId }}
      </div>
    </div>

    <div class="main-body">

      <!-- 左侧工具栏 -->
      <Palette :modeler="modeler" />

      <!-- 中间画布 -->
      <Canvas @modelerReady="handleModelerReady" />

      <!-- 右侧属性 -->
      <PropertyPanel :selectedElement="selectedElement" />

    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter, onBeforeRouteLeave } from 'vue-router'
import { z } from 'zod'
import { ElMessage } from 'element-plus'

import Palette from '@/components/workflow/Palette/index.vue'
import Canvas from '@/components/workflow/Canvas/index.vue'
import PropertyPanel from '@/components/workflow/PropertyPanel/index.vue'

// -------------------------
// modelId 解析逻辑
// -------------------------

const route = useRoute()
const router = useRouter()

const modelId = ref<number>(0)

const idSchema = z.string()
    .regex(/^\d+$/, 'ID必须是数字')
    .transform(v => parseInt(v))
    .refine(v => v > 0, 'ID必须大于0')

// -------------------------
// modeler 实例
// -------------------------
const modeler = ref<any>(null)
const selectedElement = ref<any>(null)

function handleModelerReady(instance: any) {
  modeler.value = instance

  // ⭐ 注册节点点击事件
  instance.on('element.click', (e: any) => {
    selectedElement.value = e.element
  })
}

// -------------------------
// 保存
// -------------------------
async function handleSave() {
  if (!modeler.value) return

  const { xml } = await modeler.value.saveXML({ format: true })

  console.log('XML =>', xml)

  ElMessage.success('保存成功')
}

// -------------------------
// 发布
// -------------------------
async function handleDeploy() {
  await handleSave()
  ElMessage.success('发布成功')
}

// -------------------------
// 返回
// -------------------------
function goBack() {
  router.back()
}

// -------------------------
// 组件初始化
// -------------------------
onMounted(() => {

  const routeId = route.params.id || route.query.id

  if (routeId) {
    try {
      const validated = idSchema.parse(routeId)
      modelId.value = validated

      // ⭐ 缓存
      localStorage.setItem('modelId', String(validated))

    } catch (error) {
      if (error instanceof z.ZodError) {
        ElMessage.error(error.issues?.[0]?.message || '参数错误')
      }
      router.push('/workflow/process/model')
      return
    }
  } else {

    // ⭐ 兜底 localStorage
    const stored = localStorage.getItem('modelId')

    if (!stored) {
      ElMessage.error('请先选择模型')
      router.push('/workflow/process/model')
      return
    }

    try {
      modelId.value = idSchema.parse(stored)
    } catch {
      ElMessage.error('模型ID格式错误')
      localStorage.removeItem('modelId')
      router.push('/workflow/process/model')
      return
    }
  }

  fetchModelDetail()
})

// -------------------------
// 获取模型
// -------------------------
async function fetchModelDetail() {
  if (!modelId.value) return

  ElMessage.success('获取模型详情成功')
}

// -------------------------
// 离开页面清理
// -------------------------
onBeforeRouteLeave(() => {
  // ⭐ 离开清除
  localStorage.removeItem('modelId')
})
</script>

<style scoped>
.design-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
}
.toolbar {
  height: 56px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  border-bottom: 1px solid #eee;
}
.main-body {
  flex: 1;
  display: flex;
}
.model-info {
  margin-left: 20px;
}
</style>
