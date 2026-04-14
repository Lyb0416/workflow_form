<template>
  <div>
<!--    动态表单设计器 -->
    <form-designer ref="formDesigner" v-model="designerForm"/>
  </div>
</template>

<script>
import formDesigner from "@/components/FormDesigner/formDesigner.vue";
import { getDynamicForm } from "@/api/workflow/dynamicForm";

export default {
  name: "dynamicFormDesigner",
  components: { formDesigner },
  data() {
    return {
      designerForm: ''
    }
  },
  mounted() {
    const id = this.$route.params.id
    if (id && id !== 'undefined') {
      getDynamicForm(id).then(response => {
        console.log('API返回:', response)  // 加调试
        console.log('formDesignerText:', response.data?.formDesignerText)  // 加调试

        // 确保是字符串
        const formText = response.data?.data?.formDesignerText
        console.log('formDesignerText:', formText)
        this.designerForm = typeof formText === 'string' ? formText : JSON.stringify(formText)
      }).catch(err => {
        console.error('加载表单失败:', err)
      })
    }
  }
}
</script>