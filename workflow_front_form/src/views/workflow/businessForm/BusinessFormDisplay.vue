<template>
  <div class="app-container">
    <!-- 加载动画 -->
    <div v-if="!isReady" class="loading-mask" style="margin-top: 21%">
      <i class="el-icon-loading loading-icon"></i>
      <span>加载中...</span>
    </div>

    <!-- 表单展示组件 -->
    <business-form-detail
        v-show="isReady"
        :build-data="formDesignerText"
        :form-data="formValue"
    />
  </div>
</template>

<script>
import businessFormDetail from "@/views/components/businessDetail.vue";

export default {
  name: "BusinessFormDisplay",
  components: {
    businessFormDetail
  },
  data() {
    return {
      formDesignerText: '',
      formValue: '',
      isReady: false,
      timeoutTimer: null,
      dataReceived: false,
      instanceId: Math.random().toString(36).substring(2, 9),
      isDestroyedFlag: false  // 修复：去掉下划线前缀
    }
  },
  created() {
    console.log('【创建】BusinessFormDisplay, instanceId:', this.instanceId)
    this.startTimeoutCheck()
    window.addEventListener('message', this.handleParentMessage)

    // 延迟发送 ready
    setTimeout(() => {
      if (!this.isDestroyedFlag) {
        this.notifyParentReady()
      }
    }, 100)
  },
  beforeDestroy() {
    console.log('【销毁】BusinessFormDisplay, instanceId:', this.instanceId)
    this.isDestroyedFlag = true
    window.removeEventListener('message', this.handleParentMessage)
    if (this.timeoutTimer) clearTimeout(this.timeoutTimer)
  },
  methods: {
    notifyParentReady() {
      if (this.isDestroyedFlag) return
      console.log('【发送】formDisplayReady, instanceId:', this.instanceId)
      window.parent.postMessage({
        type: 'formDisplayReady',
        instanceId: this.instanceId
      }, '*')
    },

    notifyDataReceived() {
      if (this.isDestroyedFlag) return
      console.log('【发送】formDataReceived, instanceId:', this.instanceId)
      window.parent.postMessage({
        type: 'formDataReceived',
        instanceId: this.instanceId
      }, '*')
    },

    handleParentMessage(event) {
      if (this.isDestroyedFlag) return

      const { type, data, targetInstanceId } = event.data
      console.log('【收到】消息:', type, '目标:', targetInstanceId, '我的ID:', this.instanceId)

      // 严格过滤
      if (targetInstanceId && targetInstanceId !== this.instanceId) {
        console.log('【忽略】消息不是给我的')
        return
      }

      switch (type) {
        case 'initFormData': {
          // 修复：用 {} 包裹 case 块
          console.log('【处理】initFormData')

          if (this.dataReceived) {
            console.log('【忽略】已处理过数据')
            this.notifyDataReceived()
            return
          }

          if (!data) {
            console.error('【错误】收到空 data')
            return
          }

          const formText = data.formDesignerText
          const formVal = data.formValue || '{}'

          console.log('【验证】formDesignerText 类型:', typeof formText)
          console.log('【验证】formDesignerText 长度:', formText ? formText.length : 0)

          // 多重验证
          if (formText === undefined || formText === null) {
            console.error('【错误】formDesignerText 为 undefined/null')
            this.$message.error('当前表单未初始化，请联系管理员')
            window.parent.postMessage({
              type: 'close',
              instanceId: this.instanceId
            }, '*')
            return
          }

          if (typeof formText !== 'string') {
            console.error('【错误】formDesignerText 不是字符串:', typeof formText)
            this.$message.error('当前表单未初始化，请联系管理员')
            window.parent.postMessage({
              type: 'close',
              instanceId: this.instanceId
            }, '*')
            return
          }

          if (formText.trim().length === 0) {
            console.error('【错误】formDesignerText 为空字符串')
            this.$message.error('当前表单未初始化，请联系管理员')
            window.parent.postMessage({
              type: 'close',
              instanceId: this.instanceId
            }, '*')
            return
          }

          // 验证通过
          console.log('【通过】数据验证通过，长度:', formText.length)
          this.formDesignerText = formText
          this.formValue = formVal
          this.dataReceived = true

          if (this.timeoutTimer) {
            clearTimeout(this.timeoutTimer)
            this.timeoutTimer = null
          }

          this.isReady = true
          this.notifyDataReceived()
          break
        }

        case 'updateFormData': {
          // 修复：用 {} 包裹 case 块
          console.log('【处理】updateFormData')
          if (data && this.dataReceived) {
            this.formDesignerText = data.formDesignerText || this.formDesignerText
            this.formValue = data.formValue || this.formValue
          }
          break
        }

        default:
          break
      }
    },

    startTimeoutCheck() {
      this.timeoutTimer = setTimeout(() => {
        if (!this.isReady && !this.isDestroyedFlag) {
          console.error('【超时】未收到数据')
          this.$message.error('页面加载超时，请通过正确入口访问')
          window.parent.postMessage({
            type: 'close',
            instanceId: this.instanceId
          }, '*')
        }
      }, 10000)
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