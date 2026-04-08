import Vue from 'vue'
import VueRouter from 'vue-router'
import dynamicFormDesigner from "@/views/workflow/dynamicForm/dynamicFormDesigner.vue";  // 你的表单设计器组件
import ProcessForm from "@/views/workflow/dynamicForm/dynamicFormEnableList.vue";
import dynamicFormForTodo from "@/views/workflow/dynamicForm/dynamicFormForTodo.vue";
import businessFormDisplay from "@/views/workflow/businessForm/BusinessFormDisplay.vue";  // 你的流程表单组件

Vue.use(VueRouter)

const routes = [
  {
    path: '/dynamicFormDesigner/:id',
    name: 'dynamicFormDesigner',
    component: dynamicFormDesigner
  },
  {
    path: '/businessForm',
    name: 'businessForm',
    component: ProcessForm
  },
  {
    path: '/dynamicFormForTodo',
    name: 'dynamicFormForTodo',
    component: dynamicFormForTodo
  },
  {
    path: '/businessFormDisplay',
    name: 'businessFormDisplay',
    component: businessFormDisplay
  }
]

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
})

export default router