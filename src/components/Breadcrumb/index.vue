<template>
  <el-breadcrumb separator="/" class="app-breadcrumb">
    <el-breadcrumb-item
        v-for="(item, index) in breadcrumbs"
        :key="item.path"
    >
      {{ translate(item.meta?.title) }}
    </el-breadcrumb-item>
  </el-breadcrumb>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'   // 如果没用 i18n 直接 return title 即可

const route = useRoute()
const { t } = useI18n()

/* 去掉“重定向”伪路由，保留可显示节点 */
const breadcrumbs = computed(() =>
    route.matched
        .filter(item => item.meta && item.meta.title && item.path !== '')
        .map(item => ({
          path: item.path || '/',
          redirect: item.redirect,
          meta: item.meta
        }))
)

/* 没有 i18n 就直接 return title */
function translate(title) {
  return title.startsWith('workflow.') ? t(title) : title
}
</script>

<style scoped>
.app-breadcrumb {
  display: inline-block;
  font-size: 14px;
  line-height: 50px;
  margin-left: 8px;
}
</style>