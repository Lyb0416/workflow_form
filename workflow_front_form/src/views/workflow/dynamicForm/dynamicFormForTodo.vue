<template>
  <div class="app-container">
    <!-- 加载动画 -->
    <div v-if="!isReady" class="loading-mask" style="margin-top: 21%">
      <i class="el-icon-loading loading-icon"></i>
      <span>加载中...</span>
    </div>

<!--    用于业务表单详情的展示-->

    <!-- 表单内容 -->
    <businessFormForTodo
        v-show="isReady"
        :buildData="formDesignerText"
        :value="formData?.formValue"
        :dynamicFormData="formData"
        :taskId="processInfo?.taskId"
        :parentTaskId="processInfo?.parentTaskId"
        @draftForm="draftProcessForm"
        @submitForm="submitProcessForm"
        @closeForm="closeForm"
        ref="dynamicFormEditRef"
        />
  </div>
</template>

<script>
import businessFormForTodo from '@/views/workflow/businessForm/businessFormForTodo'
import { addBusinessForm } from "@/api/workflow/businessForm"

export default {
  name: "dynamicFormForTodo",
  components: { businessFormForTodo },
  data() {
    return {
      formDesignerText: '',
      formData: {},
      processInfo: {},
      isReady: false,
      isProcessing: false,
      timeoutTimer: null
    }
  },
  created() {
    this.startTimeoutCheck()
    window.addEventListener('message', this.handleAllMessages)
  },
  beforeDestroy() {
    window.removeEventListener('message', this.handleAllMessages)
    if (this.timeoutTimer) clearTimeout(this.timeoutTimer)
  },
  methods: {
    // 消息监听器
    handleAllMessages(event) {
      console.log('📨 收到消息:', event.origin, event.data)

      if (event.origin !== 'http://localhost:6633') return

      const { type, data, token, formData, processInfo } = event.data

      switch (type) {
        case 'initProcess':
          if (token) localStorage.setItem('token', token)
          if (formData) {
            this.formData = formData
            this.formDesignerText = formData.formDesignerText || ''
            this.processInfo = processInfo || {}

            if (!this.formDesignerText.trim()) {
              this.$message.error('子-------当前表单未初始化，请联系管理员')
              window.parent.postMessage({ type: 'close' }, 'http://localhost:6633')
              return
            }

            if (this.timeoutTimer) {
              clearTimeout(this.timeoutTimer)
              this.timeoutTimer = null
            }
            this.isReady = true
          }
          break

          // ✅ 父页面通知办理提交失败，重置状态
        case 'processSubmitFailed':
          console.log('❌ 办理提交失败，重置状态')
          this.isProcessing = false
          this.$message.error(data?.error || '办理失败，请重试')
          break
      }
    },

    startTimeoutCheck() {
      this.timeoutTimer = setTimeout(() => {
        if (!this.isReady) {
          this.$message.error('页面加载超时，请通过正确入口访问')
          if (window.parent !== window) {
            window.parent.postMessage({ type: 'close' }, 'http://localhost:6633')
          }
        }
      }, 2000)
    },

    // 暂存草稿
    async draftProcessForm(formText, formValue) {
      if (this.isProcessing) return

      const data = {
        formId: this.formData?.id,
        formKey: this.formData?.formKey,
        formName: this.formData?.formName,
        formText: formText,
        formValue: formValue,
        status: 'draft'
      }

      try {
        const res = await addBusinessForm(data)
        if (res.code === 200) {
          this.$message.success("保存成功")
          window.parent.postMessage({ type: 'saveDraft' }, 'http://localhost:6633')
        }
      } catch (error) {
        this.$message.error(error.message || '暂存失败')
      }
    },

    // ✅ 提交表单（办理）- 发送给父页面处理
    async submitProcessForm(formText, formValue) {
      if (this.isProcessing) {
        this.$message.warning('正在处理中，请稍候...')
        return
      }

      this.isProcessing = true

      const data = {
        formId: this.formData?.id,
        formKey: this.formData?.formKey,
        formName: this.formData?.formName,
        formText: formText,
        formValue: formValue,
        status: 'waiting'
      }

      try {
        const res = await addBusinessForm(data)
        const entity = res.data?.data || res.data

        if (res.data?.code === 200 && entity?.id) {
          // ✅ 发送给父页面，通知办理（父页面显示 loading）
          window.parent.postMessage({
            type: 'submitTask',  // ✅ 改为 submitTask
            data: {
              entity: {
                ...entity,
                variableMap: this.formData?.variableMap,  // 传递流程变量
                formKey: this.formData?.formKey
              },
              processInfo: this.processInfo
            }
          }, 'http://localhost:6633')

          // 不显示 loading，等待父页面处理结果
        } else {
          throw new Error(res.message || '保存失败')
        }
      } catch (error) {
        this.isProcessing = false
        this.$message.error(error.message || '提交失败')
      }
    },

    // ✅ 关闭表单
    closeForm() {
      window.parent.postMessage({ type: 'close' }, 'http://localhost:6633')
    }
  }
}
</script>

<style scoped>
.app-container {
  height: 100%;
  padding: 20px;
  position: relative;
}
.loading-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  gap: 12px;
  color: #909399;
  z-index: 10;
}
.loading-icon {
  font-size: 32px;
  animation: rotate 1s linear infinite;
}
@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>