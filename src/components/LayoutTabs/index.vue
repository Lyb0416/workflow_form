<template>
  <el-tabs
      v-model="active"
      type="card"
      closable
      @tab-remove="remove"
      @tab-click="click"
      class="layout-tabs"
  >
    <el-tab-pane
        v-for="tab in tabs"
        :key="tab.path"
        :label="tab.title"
        :name="tab.path"
        :closable="tab.path !== '/index'"
    />
  </el-tabs>
</template>

<script setup lang="ts">
import { computed , onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useTabsStore } from '@/store/modules/tabs.ts'

const router = useRouter()
const tabsStore = useTabsStore()

const tabs = computed(() => tabsStore.tabs)
const active = computed({
  get: () => tabsStore.activePath,
  set: (val) => router.push(val)
})

const remove = (path: string) => {
  tabsStore.removeTab(path)
  router.push(tabsStore.activePath)
}

const click = (tab: any) => {
  router.push(tab.paneName)
}

onMounted(() => {
  if (tabs.value.length === 1) {
    tabsStore.addTabItem({
      title: '首页',
      path: '/index'
    },true,false)
  }
})
</script>

<style scoped>
.layout-tabs >>> .el-tabs__header {
  height: 30px;
}

.layout-tabs >>> .el-tabs__item {
  height: 30px;
  color: #606266;
  font-size: 11px;
}

.layout-tabs >>> .el-tabs__item.is-active {
  color: #ffffff;
  background-color: #409eff;
}

</style>