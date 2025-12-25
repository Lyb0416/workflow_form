import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import { createI18n } from 'vue-i18n'
import { createPinia } from 'pinia'

const messages = {
    zh: {
        'workflow.index': '首页',
        'workflow.user': '用户管理'
    },
    en: {
        'workflow.index': 'Home',
        'workflow.user': 'Users'
    }
}

const i18n = createI18n({
    legacy: false,           // 使用 Composition API 模式
    locale: 'zh',
    messages
})

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
// 设置 Element Plus
app.use(ElementPlus)
app.use(router)
app.use(i18n)


app.mount('#app')
