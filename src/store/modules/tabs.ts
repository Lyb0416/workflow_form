import { defineStore } from 'pinia'
import type { RouteLocationNormalizedLoaded } from 'vue-router'

export interface TabItem {
    title: string
    path: string
    name?: string
}

export const useTabsStore = defineStore('tabs', {
    state: () => ({
        tabs: [] as TabItem[],
        activePath: ''
    }),

    actions: {

        addTabItem(tab: TabItem, insertAtStart = false, setActive = true) {
            if (this.tabs.find(t => t.path === tab.path)) {
                if (setActive) this.activePath = tab.path
                return
            }

            if (insertAtStart) {
                this.tabs.unshift(tab)
            } else {
                this.tabs.push(tab)
            }

            if (setActive) this.activePath = tab.path
        },


        addTab(route: RouteLocationNormalizedLoaded) {
            if (this.tabs.find(tab => tab.path === route.path)) {
                this.activePath = route.path
                return
            }

            this.tabs.push({
                title: route.meta.title as string || '未命名',
                path: route.path,
                name: route.name as string
            })

            this.activePath = route.path
        },

        removeTab(path: string) {
            const index = this.tabs.findIndex(tab => tab.path === path)
            this.tabs.splice(index, 1)

            if (this.activePath === path) {
                const next = this.tabs[index - 1] || this.tabs[index] || this.tabs[0]
                this.activePath = next?.path || '/index'
            }
        },

        setActive(path: string) {
            this.activePath = path
        }
    }
})
