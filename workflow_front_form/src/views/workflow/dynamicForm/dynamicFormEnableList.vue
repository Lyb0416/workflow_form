<template>
  <div class="app-container">
    <dynamicFormEdit
        :buildData="formDesignerText"
        @draftForm="draftProcessForm"
        @submitForm="submitProcessForm"
        ref="dynamicFormEditRef"
    />
  </div>
</template>

<script>
import dynamicFormEdit from '@/views/workflow/businessForm/dynamicFormEdit'
import { addBusinessForm } from "@/api/workflow/businessForm"
import processApi from "@/api/workflow/processInst"

export default {
  name: "ProcessForm",
  components: {
    dynamicFormEdit
  },
  props: {
    // 接收父组件传入的表单配置数据
    formData: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      // 表单设计器配置
      formDesignerText: '',
      // 流程变量
      taskVariables: {}
    }
  },
  created() {
    // 初始化表单设计器数据
    this.formDesignerText = this.formData?.formDesignerText || ''
  },
  watch: {
    // 监听 formData 变化，更新表单配置
    formData: {
      handler(newVal) {
        this.formDesignerText = newVal?.formDesignerText || ''
      },
      deep: true
    }
  },
  methods: {
    // ================================================================ 暂存草稿
    draftProcessForm(formText, formValue) {
      const data = {
        formId: this.formData?.id,
        formKey: this.formData?.formKey,
        formName: this.formData?.formName,
        formText: formText,
        formValue: formValue,
        status: 'draft'
      }

      addBusinessForm(data).then(() => {
        this.$message.success("保存成功")
        this.$router.push('/workflow/from/businessForm')
      })
    },

    // ================================================================ 提交表单
    submitProcessForm(formText, formValue) {
      const data = {
        formId: this.formData?.id,
        formKey: this.formData?.formKey,
        formName: this.formData?.formName,
        formText: formText,
        formValue: formValue,
        status: 'waiting'
      }

      addBusinessForm(data).then(response => {
        this.submitFormApply(response.data)
      })
    },

    // ================================================================ 提交流程申请
    submitFormApply(entity) {
      // 流程变量
      this.taskVariables = {
        entity: entity.variableMap
      }

      const data = {
        processKey: entity.actProcessDefSetting?.processDefinitionKey,
        businessKey: entity.id,
        variables: this.taskVariables,
        classFullName: entity.formKey
      }

      // 启动流程
      processApi.startProcessApply(data).then(() => {
        this.$message.success("流程启动成功")
        this.$router.push('/workflow/from/businessForm')
      })
    }
  }
}
</script>

<style scoped>
.app-container {
  height: 100%;
  padding: 20px;
}
</style>