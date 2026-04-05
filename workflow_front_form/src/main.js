import Vue from 'vue'
import App from './App.vue'
import router from './router'

// 引入 Element UI
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'

// 引入自定义插件（包含 $modal）
import plugins from './plugins'

Vue.use(ElementUI)
Vue.use(plugins)  // 添加这行

Vue.config.productionTip = false

new Vue({
  router,
  render: h => h(App)
}).$mount('#app')