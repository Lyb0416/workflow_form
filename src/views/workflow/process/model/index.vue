<template>
  <div class="user-model-list" ref="containerRef">
    <el-form :inline="true" :model="searchForm" ref="searchFormRef" v-show="isShow" style="padding-top: 10px;">
      <el-form-item label="模型名称" prop="name">
        <el-input v-model="searchForm.name" placeholder="请输入模型名称" clearable />
      </el-form-item>
      <el-form-item label="标识Key" prop="model_key">
        <el-input v-model="searchForm.model_key" placeholder="请输入标识Key" clearable />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :icon="Search" @click="handleSearch" class="form-btn" style="--el-button-bg-color:rgba(24,144,255,0.95);">
          <span class="form-font">搜索</span>
        </el-button>
        <el-button class="form-btn" @click="handleReset" style="background-color: rgba(231,243,255,0.32)" border="1px solid #bedeff">
          <div class="btm-context">
            <refresh class="form-icon" />
            <span class="form-font">重置</span>
          </div>
        </el-button>
      </el-form-item>
    </el-form>

    <div class="table-header">
      <div style="margin-left: 5px">
        <el-button type="primary" @click="handleAdd" class="form-btn" plain :icon="Plus">
          <div class="btm-context">
            <span class="form-font">新增</span>
          </div>
        </el-button>
        <el-button type="danger" :disabled="selectedRows.length === 0" @click="handleBatchDelete" class="form-btn" plain :icon="Delete">
          <div class="btm-context">
            <span class="form-font">删除</span>
          </div>
        </el-button>
      </div>

<!--新增模型对话框-->
      <ModelCreateDialog @refreshModelList="handleRefresh" ref="dialogRef" />

      <div style="padding-right: 15px;">
        <el-tooltip :content="isShow ? '隐藏搜索' : '显示搜索'" placement="top">
          <el-button :icon="Search" circle style="width: 28px;height: 28px"  @click="isShow = !isShow"/>
        </el-tooltip>
        <el-tooltip content="刷新" placement="top">
          <el-button :icon="Refresh" circle style="width: 28px;height: 28px" @click="handleRefresh"/>
        </el-tooltip>
      </div>
    </div>
    <el-table
        :data="tableData"
        :header-row-style="{height: '50px',  }"
        :row-style="{ height: '100px' }"
        v-loading="loading"
        @selection-change="handleSelectionChange"
        :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 'bold' }"
        :height="tableHeight"
    >
      <el-table-column type="selection" width="55" align="right"/>
      <el-table-column prop="id" label="ID" align="center" />
      <el-table-column prop="name" label="模型名称" align="center" />
      <el-table-column prop="model_key" label="标识Key" align="center" />
      <el-table-column prop="version" label="版本" align="center" />
      <el-table-column prop="remark" label="备注" show-overflow-tooltip align="center" />
      <el-table-column prop="created_at" label="创建时间" align="center" :formatter="formatDate" />
      <el-table-column prop="updated_at" label="更新时间" align="center" :formatter="formatDate" />

      <el-table-column label="操作" fixed="right" align="center">
        <template #default="scope">
          <div style="container-type: inline-size">
            <div class="operation-grid">
              <div><el-button size="small" link type="primary" @click="handleDesign(scope.row)" :icon="Pointer" style="width: 73px">设计流程</el-button></div>
              <div><el-button size="small" link type="primary" @click="handleImport(scope.row)" :icon="Upload" style="width: 73px">导入流程</el-button></div>
              <div><el-button size="small" link type="primary" @click="handleDeploy(scope.row)" :icon="Memo" style="width: 73px">流程部署</el-button></div>
              <div><el-button size="small" link type="primary" @click="handleExport(scope.row)" :icon="Download" style="width: 73px">导出流程</el-button></div>
            </div>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <div style="display: flex;justify-content: right;margin-right: 20px">
      <div class="pagination-wrapper">
        <el-pagination
            v-model:current-page="pagination.currentPage"
            v-model:page-size="pagination.pageSize"
            v-show="pagination.total > 0"
            :total="pagination.total"
            layout="slot,prev, pager, next,jumper"
            background
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :pager-count="7"
        >
          <template #default>
            <span style="font-size: 14px;margin-right: 8px">共 {{ pagination.total }} 条</span>
            <el-select v-model="pagination.pageSize" size="default" style="width: 110px; margin: 0 6px;" @change="handleSizeChange">
              <el-option v-for="size in [5,10, 20, 50, 100]" :key="size" :label="`${size} 条/页`" :value="size" />
            </el-select>
          </template>
        </el-pagination>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {ref, reactive, onMounted, onUnmounted, computed} from 'vue'
import {dayjs, ElMessage, ElMessageBox} from 'element-plus'
import type { FormInstance } from 'element-plus'
import {Search, Refresh, Plus, Delete, Pointer, Memo, Download, Upload} from '@element-plus/icons-vue'
import router from "@/router";
import {workflowApi} from "@/api/workflow.ts";
import ModelCreateDialog from "@/components/workflow/model/createModel/index.vue";

const formatDate = computed(() => {
  return (row: any, column: any, cellValue: any) => {
    return dayjs(cellValue).format('YYYY-MM-DD HH:mm:ss')
  }
})

/**
 * 绑定子组件
 */
const dialogRef = ref<InstanceType<typeof ModelCreateDialog> | null>(null)


const containerRef = ref<HTMLDivElement>()
const tableHeight = ref(0)

const calcHeight = () => {
  if (!containerRef.value) return

  const containerRect = containerRef.value.getBoundingClientRect()
  const containerHeight = containerRect.height

  // 计算剩余可用高度（减去顶部距离和底部留白）
  const availableHeight = containerHeight - 60 -33 -80

  tableHeight.value = Math.max(250, availableHeight)

  if(availableHeight<250){
    alert("请调整浏览器窗口大小，以确保表格高度足够")
  }
}

const isShow = ref(true)

const searchFormRef = ref<FormInstance>()
const searchForm = reactive({
  name: '',
  model_key: ''
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 5,
  total: 0
})

const tableData = ref<any[]>([])
const loading = ref(false)
const selectedRows = ref<any[]>([])

// 选中行变化
const handleSelectionChange = (val: any[]) => {
  selectedRows.value = val
}

// 新增
const handleAdd = () => {
  dialogRef.value!.openDialog()   // ★★★ 调用子组件方法
}

// 批量删除
const handleBatchDelete = () => {
  ElMessageBox.confirm(`确定删除选中的 ${selectedRows.value.length} 条记录？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const ids = selectedRows.value.map(row => row.id)
    // 调用后端批量删除接口
    ElMessage.success('批量删除成功（模拟）')
    fetchData()
  })
}

const handleRefresh = async () => {
  loading.value = true
  try {
    await fetchData()
    ElMessage.success('刷新数据成功')
  } finally {
    loading.value = false
  }
}

// 操作按钮
const handleDesign = (row: any) => {
  localStorage.setItem('modelId', row.id)
  router.push(`/workflow/process/model/design`)
}
const handleDeploy = (row: any) => {
  ElMessage.info(`部署流程：${row.name}`)
}
const handleImport = (row: any) => {
  ElMessage.info(`导入流程：${row.name}`)
}
const handleExport = (row: any) => {
  ElMessage.info(`导出流程：${row.name}`)
}

// =====================================================================获取数据
const fetchData = async () => {
  loading.value = true
  try {
    // 模拟数据
    const res = await workflowApi.getModelList()
    if(res.code !== 200){
      ElMessage.error("获取模型列表失败：" + res.message)
      return
    }
    const mockTotal = res.data.length
    pagination.total = mockTotal
    const start = (pagination.currentPage - 1) * pagination.pageSize
    const end = start + pagination.pageSize
    const mockList = []
    for (let i = start + 1; i <= Math.min(end, mockTotal); i++) {
      mockList.push({
        id: res.data[i-1].id,
        name: res.data[i-1].name,
        model_key: res.data[i-1].modelKey,
        version: res.data[i-1].version,
        remark: res.data[i-1].remark,
        created_at: res.data[i-1].createTime,
        updated_at: res.data[i-1].updateTime
      })
    }
    tableData.value = mockList
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.currentPage = 1
  applyFilterAndPagination()
}

// 过滤 + 分页
const applyFilterAndPagination = async () => {
  loading.value = true
  try {
    const res = await workflowApi.getModelList()

    if (res.code !== 200) {
      ElMessage.error("搜索模型列表失败：" + res.message)
      return
    }

    // ================== 关键修正：避免 undefined ==================
    const name = searchForm.name?.trim() || ""
    const key = searchForm.model_key?.trim() || ""

    // ================== 过滤 ==================
    const filteredList = res.data.filter((item:any) => {
      return (
          (!name || item.name.includes(name)) &&
          (!key || item.modelKey.includes(key))
      )
    })

    // ================== 分页 ==================
    pagination.total = filteredList.length

    const start = (pagination.currentPage - 1) * pagination.pageSize
    const end = start + pagination.pageSize

    tableData.value = filteredList.slice(start, end).map((x:any) => ({
      id: x.id,
      name: x.name,
      model_key: x.modelKey,
      version: x.version,
      remark: x.remark,
      created_at: x.createTime,
      updated_at: x.updateTime
    }))

    if (filteredList.length === 0) {
      ElMessage.warning('没有符合条件的模型')
      return
    }
    ElMessage.success(`搜索到 ${filteredList.length} 条模型`)
  } finally {
    loading.value = false
  }
}

  const handleReset = () => {
  searchFormRef.value?.resetFields()
  pagination.currentPage = 1
  fetchData()
}

const handleCurrentChange = () => {
  fetchData()
}

const handleSizeChange = () => {
  pagination.currentPage = 1
  fetchData()
}

onMounted(() => {
  fetchData()
  calcHeight()
  window.addEventListener('resize', calcHeight)
})

onUnmounted(() => {
  window.removeEventListener('resize', calcHeight)
})
</script>

<style scoped>
.user-model-list {
  height: 100%;
}

.form-btn{
  width: 73px;
  height: 28px;
}

.btm-context{
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.form-font{
  font-size: 0.8rem;
}

.form-icon{
  width: 0.9rem;
}

.table-header {
  padding-top: 5px;
  margin-bottom: 16px;
  text-align: left;
  display: flex;
  justify-content: space-between;
}

.operation-grid {
  display: grid;
  grid-template-columns: repeat(2,1fr);
  gap: 8px;
  align-items: center;
  justify-items: center;
  width: 100%;
}

@container (max-width: 154px) {
  .operation-grid {
    grid-template-columns: 1fr;
  }
}

.pagination-wrapper {
  height: 80px;
  display: flex;
}

:deep(.el-pagination__goto)::before {
  content: '前往';
  margin-bottom: 0;
  font-size: 14px;
  margin-right: 8px;
}

:deep(.el-pagination__goto){
  font-size: 0;
}

:deep(.el-pagination__jump)::after {
  margin-bottom: 2px;
  margin-left: 8px;
  content: '页';
  font-size: 14px;
}

:deep(.el-select__selection .el-select__placeholder){
  text-align: center;
}

</style>