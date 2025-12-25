import { createRouter, createWebHistory } from 'vue-router'
import {ElMessage} from "element-plus";
import {useMenuStore} from "@/store/modules/menu.ts";
import {userApi} from "@/api/user.ts";
import {generateRoutes} from "@/utils/route.ts";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/login'
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/login.vue'),
      meta: { title: '登录' }
    },
    {
      path: '/',
      name: 'layout',
      component: () => import('@/views/layout/layout.vue'),
      // ⚠️ children 一开始是空的
      children: []
    },
    {
      path:'/workflow/process/model/design',
      name:'modelDesign',
      component: () => import('@/views/workflow/process/model/design/index.vue'),
      meta: { title: '模型设计' }
    },
    {
      path: '/404',
      name: '404',
      component: () => import('@/views/error/404.vue'),
      meta: { title: '404 未找到' }
    },
  ]
})

// 全局前置守卫，设置页面标题
router.beforeEach(async (to, from, next) => {
  /* 1. 页面标题 */
  if (to.meta?.title) {
    document.title = to.meta.title as string
  }

  const token = localStorage.getItem('token')
  const menuStore = useMenuStore()

  /* 2. 访问登录页 */
  if (to.path === '/login' || to.path === '/') {
    return next()
  }

  /* 3. 未登录，拦截 */
  if (!token) {
    ElMessage.warning('请先登录')
    return next('/login')
  }

  /* 4. 已登录，但动态路由未初始化 */
  if (!menuStore.isRoutesAdded) {
    try {
      let menus = menuStore.menus

      if (!menus.length) {
        const res = await userApi.getMenu()
        if (res.code !== 200) {
          localStorage.removeItem('token')
          return next('/login')
        }
        menus = res.data
        menuStore.setMenus(menus)
      }

      const dynamicRoutes = generateRoutes(menus)
      dynamicRoutes.forEach(route => {
        router.addRoute('layout', route)
      })

      menuStore.setRoutesAdded(true)

      /**
       * ⭐ 核心：一定要 replace
       * 否则首次进来时 router 还没匹配到
       */
      return next({ ...to, replace: true })
    } catch (e) {
      localStorage.removeItem('token')
      return next('/login')
    }
  }

  /* 5. 正常放行 */
  next()
})


export default router
