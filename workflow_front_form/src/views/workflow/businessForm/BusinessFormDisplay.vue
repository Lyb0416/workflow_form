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
      dataReceived: false
    }
  },
  created() {
    this.startTimeoutCheck()
    window.addEventListener('message', this.handleParentMessage)

    // 立即通知父页面已准备好（兼容父页面等待 ready 的情况）
    this.notifyParentReady()
  },
  beforeDestroy() {
    window.removeEventListener('message', this.handleParentMessage)
    if (this.timeoutTimer) clearTimeout(this.timeoutTimer)
  },
  methods: {
    // 通知父页面：子页面已准备好
    notifyParentReady() {
      console.log('子页面发送 ready 信号')
      window.parent.postMessage({
        type: 'formDisplayReady'
      }, '*')
    },

    // 通知父页面：已收到数据
    notifyDataReceived() {
      console.log('子页面确认收到数据')
      window.parent.postMessage({
        type: 'formDataReceived'
      }, '*')
    },

    // 消息监听器
    handleParentMessage(event) {
      console.log('📨 BusinessFormDisplay 收到消息:', event.origin, event.data)

      // 验证来源（可选）
      // if (!event.origin.includes('localhost:6633')) return

      const { type, data } = event.data

      switch (type) {
        case 'initFormData':  // 父页面初始化表单数据
          console.log('收到表单数据:', data)

          // 防止重复处理
          if (this.dataReceived) {
            console.log('数据已接收过，忽略重复消息')
            // 但仍然发送确认，让父页面知道可以停止发送
            this.notifyDataReceived()
            return
          }

          if (data) {
            this.formDesignerText = data.formDesignerText || ''
            this.formValue = data.formValue || ''

            if (!this.formDesignerText.trim()) {
              this.$message.error('当前表单未初始化，请联系管理员')
              window.parent.postMessage({ type: 'close' }, '*')
              return
            }

            // 标记已收到数据
            this.dataReceived = true

            // 清除超时计时器
            if (this.timeoutTimer) {
              clearTimeout(this.timeoutTimer)
              this.timeoutTimer = null
            }

            // 显示表单
            this.isReady = true

            // 通知父页面已收到数据
            this.notifyDataReceived()
          }
          break

        case 'updateFormData':  // 父页面更新表单数据
          console.log('更新表单数据:', data)
          if (data) {
            this.formDesignerText = data.formDesignerText || this.formDesignerText
            this.formValue = data.formValue || this.formValue
          }
          break
      }
    },

    // 超时检测
    startTimeoutCheck() {
      this.timeoutTimer = setTimeout(() => {
        if (!this.isReady) {
          console.error('加载超时，未收到父页面数据')
          this.$message.error('页面加载超时，请通过正确入口访问')
          window.parent.postMessage({ type: 'close' }, '*')
        }
      }, 10000)  // 10秒超时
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