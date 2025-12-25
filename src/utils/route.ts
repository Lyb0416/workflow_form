// src/utils/route.ts
import type { RouteRecordRaw } from 'vue-router'

const modules = import.meta.glob('/src/views/**/*.vue')

export function generateRoutes(menuList: any[]): RouteRecordRaw[] {
    const routes: RouteRecordRaw[] = []

    menuList.forEach(menu => {
        const route: any = {
            path: menu.path,
            name: menu.path.replaceAll('/', '_'),
            meta: {
                title: menu.name,
                icon: menu.icon
            }
        }

        // 页面组件
        if (menu.component) {
            const componentPath = `/src/views/${menu.component}.vue`
            route.component = modules[componentPath]
        }

        // 子路由
        if (menu.children?.length) {
            route.children = generateRoutes(menu.children)
        }

        routes.push(route as RouteRecordRaw)
    })

    return routes
}
