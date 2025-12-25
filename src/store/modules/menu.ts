import { defineStore } from "pinia";
import type {RouteRecordRaw} from "vue-router";

export const useMenuStore = defineStore('menu', {
    state: () => ({
        menus: [] as any[],
        routes: [] as RouteRecordRaw[],
        isRoutesAdded: false
    }),
    actions: {
        setMenus(data: any[]) { this.menus = data; },
        setRoutes(routes: RouteRecordRaw[]) { this.routes = routes; },
        setRoutesAdded(flag: boolean) { this.isRoutesAdded = flag; }
    }
});

