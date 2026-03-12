<template>
<div class="workflow-login-page">
  <!-- 主体内容 -->
  <el-main class="main-content">
    <!-- 左侧装饰图案 -->
    <div class="decoration-left"></div>
    <!-- 右侧装饰图案 -->
    <div class="decoration-right"></div>
    <!--详细内容-->
    <el-row :gutter="20" class="login-grid">
      <!-- 左侧宣传语 -->
      <el-col
          :xs="24"
          :sm="24"
          :md="12"
          :lg="14"
          :xl="14"
      >
        <div class="slogan">
          <h1>企业工作流审批系统</h1>
          <p class="subtitle">基于Activiti引擎 · 智能化流程管理平台</p>
          <p class="description">
            集成BPMN标准流程引擎，支持请假、报销、采购等业务流程可视化配置
            动态表单绑定 · 会签或签模式 · 实时流程跟踪监控
          </p>

          <div class="features-showcase">
            <div class="feature-item">
              <div class="feature-icon">🔄</div>
              <span>可视化流程设计</span>
            </div>
            <div class="feature-item">
              <div class="feature-icon">📋</div>
              <span>动态表单配置</span>
            </div>
            <div class="feature-item">
              <div class="feature-icon">👥</div>
              <span>多人协同审批</span>
            </div>
            <div class="feature-item">
              <div class="feature-icon">📊</div>
              <span>流程数据分析</span>
            </div>
          </div>
        </div>
      </el-col>
      <!-- 右侧登录表单 -->
      <el-col
          :xs="24"
          :sm="24"
          :md="12"
          :lg="10"
          :xl="10"
          class="login-col"
      >
        <div class="login-form-wrapper">
          <el-form
              class="login-form"
              :model="form"
              :rules="rules"
              label-position="top"
              ref="formRef"
          >
            <el-row class="form-header">
              <el-col :span="24" class="form-header-item">
                <h3 style="font-size: 2.5vh">系统登录</h3>
              </el-col>
              <el-col :span="24" class="form-header-item">
                <p>欢迎使用工作流审批系统</p>
              </el-col>
            </el-row>

            <!-- 用户账号 -->
            <el-form-item label="用户账号" prop="username" required class="form-item-height">
              <el-input v-model="form.username" placeholder="请输入用户名或工号" size="large">
                <template #prefix>
                  <el-icon><User /></el-icon>
                </template>
              </el-input>
            </el-form-item>

            <!-- 登录密码 -->
            <el-form-item label="登录密码" prop="password" required class="form-item-height">
              <el-input
                  v-model="form.password"
                  type="password"
                  placeholder="请输入登录密码"
                  size="large"
                  show-password
              >
                <template #prefix>
                  <el-icon><Lock /></el-icon>
                </template>
              </el-input>
            </el-form-item>

            <!-- 验证码 -->
            <el-form-item label="验证码" prop="captcha" required class="form-item-height">
              <div class="captcha-container">
                <el-input
                    v-model="form.captcha"
                    placeholder="请输入验证码"
                    size="large"
                    style="flex: 1; margin-right: 10px;"
                />
                <div class="captcha-image" @click="refreshCaptcha">
                  <span>{{ captchaText }}</span>
                </div>
              </div>
            </el-form-item>

            <!-- 记住密码 -->
            <el-form-item class="remember-me">
              <el-checkbox v-model="form.remember">记住密码</el-checkbox>
              <el-link type="primary" class="forgot-password">忘记密码？</el-link>
            </el-form-item>

            <!-- 登录按钮 -->
            <el-form-item style="margin: 0;align-items: center;display: flex;height: 10%;width: 100%">
              <el-button
                  type="primary"
                  class="login-btn"
                  :loading="loading"
                  @click="onLogin"
                  size="large"
              >
                {{ loading ? '登录中...' : '立即登录' }}
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-col>
    </el-row>
    <!-- 底部内容 -->
    <el-row class="footer" align="middle" justify="center">
      <el-col :span="18">
        <!-- 第一行：标题 -->
        <el-row class="footer-table-row">
          <el-col :span="8" class="footer-cell"><h4>系统功能</h4></el-col>
          <el-col :span="8" class="footer-cell"><h4>技术支持</h4></el-col>
          <el-col :span="8" class="footer-cell"><h4>服务时间</h4></el-col>
        </el-row>

        <!-- 第二行 -->
        <el-row class="footer-table-row">
          <el-col :span="8" class="footer-cell"><el-link type="primary" class="footer-cell-link">流程设计器</el-link></el-col>
          <el-col :span="8" class="footer-cell"><p>基于：Spring Boot + Activiti</p></el-col>
          <el-col :span="8" class="footer-cell"><p>工作日：8:30-18:00</p></el-col>
        </el-row>

        <!-- 第三行 -->
        <el-row class="footer-table-row">
          <el-col :span="8" class="footer-cell"><el-link type="primary" class="footer-cell-link">表单配置</el-link></el-col>
          <el-col :span="8" class="footer-cell"><p>前端：Vue3 + Element Plus</p></el-col>
          <el-col :span="8" class="footer-cell"><p>在线客服：7x24小时</p></el-col>
        </el-row>

        <!-- 第四行 -->
        <el-row class="footer-table-row">
          <el-col :span="8" class="footer-cell"><el-link type="primary" class="footer-cell-link">任务中心</el-link></el-col>
          <el-col :span="8" class="footer-cell"><p>数据库：MySQL</p></el-col>
          <el-col :span="8" class="footer-cell"><p></p></el-col>
        </el-row>

        <!-- 第五行 -->
        <el-row class="footer-table-row" style="padding-bottom: 1%">
          <el-col :span="8" class="footer-cell"><el-link type="primary" class="footer-cell-link">数据报表</el-link></el-col>
          <el-col :span="8" class="footer-cell"><p>技术支持：400-888-9999</p></el-col>
          <el-col :span="8" class="footer-cell"><p></p></el-col>
        </el-row>
      </el-col>
      <el-col :span="24" class="copyright">
        <p>© 2025 企业工作流审批系统 版权所有 | 基于Activiti工作流引擎</p>
        <p>系统版本：V2.1.0 | 最后更新：2025年9月</p>
      </el-col>
    </el-row>
  </el-main>
</div>
</template>

<script setup lang="ts">
import {onMounted, reactive, ref} from "vue";
import { ElMessage, type FormInstance } from "element-plus";
import { userApi } from "@/api/user.ts";
import { User, Lock } from "@element-plus/icons-vue";
import router from "@/router";
import { useMenuStore } from "@/store/modules/menu.ts";
import { generateRoutes } from "@/utils/route.ts";



// ================== form 数据 ==================
const form = reactive({
  username: "testuser",
  password: "123456",
  captcha: "",
  remember: false,
});

// ================== 校验规则 ==================
const rules = {
  username: [{ required: true, message: "请输入用户名", trigger: "blur" }],
  password: [{ required: true, message: "请输入密码", trigger: "blur" }],
  captcha: [{ required: true, message: "请输入验证码", trigger: "blur" }],
};


const formRef = ref<FormInstance>();

const captchaText = ref("");
const loading = ref(false);

// ================== 生成验证码 ==================
const refreshCaptcha = () => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  captchaText.value = Array.from({ length: 4 }, () =>
      chars.charAt(Math.floor(Math.random() * chars.length))
  ).join("");
};

// ================== 登录事件 ==================
const onLogin = async () => {
  if (!formRef.value) return;

  if(!form.captcha){
    ElMessage.error("请输入验证码");
    refreshCaptcha();
// 验证码错误时，将输入框的值设置为验证码，方便用户重新输入================================================
    form.captcha = captchaText.value;
    return;
  }

  if (form.captcha.toUpperCase() !== captchaText.value) {
    ElMessage.error("验证码错误");
    refreshCaptcha();
    form.captcha = "";
    return;
  }

  try {
    await formRef.value.validate();

    loading.value = true;

    const result = await userApi.login({
      username: form.username,
      password: form.password
    });

    ElMessage({
      message: result.message,
      type: result.code === 200 ? "success" : "error",
    });

    if (result.code === 200) {
      localStorage.setItem("token", result.data.token);
      localStorage.setItem("roles", JSON.stringify(result.data.roles));

      const menuResult = await userApi.getMenu();
      if (menuResult.code === 200) {
        const menuStore = useMenuStore();
        menuStore.setMenus(menuResult.data);
        menuStore.setRoutesAdded(true);

        const dynamicRoutes = generateRoutes(menuResult.data);
        dynamicRoutes.forEach(route => {
          router.addRoute("layout", route);
        });
        await router.push("/index");
      }else {
        ElMessage.error("获取菜单失败");
      }
    }else {
      ElMessage.error("登录失败"+result.message);
    }
  } catch (err:any) {
    ElMessage.error(err?.message || "网络异常");
  } finally {
    loading.value = false;
    refreshCaptcha();
  }
};


onMounted(() => {
  refreshCaptcha();
});
</script>

<style scoped>
/*
      ---背景内容---
 */
.workflow-login-page {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  overflow: hidden;
}
/*
      ---主体内容---
 */
.main-content {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: stretch;
  padding: 0;
  position: relative;
  height: 100vh;
}
/*
      ---左侧装饰图案---
 */
.decoration-left {
  position: absolute;
  left: 5%;
  top: 15%;
  width: 200px;
  height: 200px;
  background: linear-gradient(135deg, #667eea 0%, #56228c 100%);
  opacity: 0.2;
  border-radius: 30% 70% 70% 30% / 30% 30% 70% 70%;
  animation: float 6s ease-in-out infinite;
  z-index: 1;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0px) rotate(0deg);
  }
  50% {
    transform: translateY(-20px) rotate(5deg);
  }
}
/*
      ---右侧装饰图案---
 */
.decoration-right {
  position: absolute;
  right: 5%;
  top: 35%;
  width: 150px;
  height: 150px;
  background: linear-gradient(135deg, #667eea 0%, #56228c 100%);
  opacity: 0.2;
  border-radius: 30% 70% 70% 30% / 30% 30% 70% 70%;
  animation: float 6s ease-in-out infinite reverse;
  z-index: 1;
}
/*
      ---中间宣传语---
 */
.login-grid {
  width: 100%;
  align-items: center;
  flex: 1;
  height: 80%;
}

.slogan{
  padding: 0 10% 0 30%;
}

.slogan h1 {
  font-size: 5vh;
  margin: 1% 0 0.5% 0;
  color: white;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
}

.subtitle {
  color: rgba(255, 255, 255, 0.9);
  font-size: 2vh;
  margin-bottom: 2vh;
  text-shadow: 1px 1px 2px rgba(0,0,0,0.3);
  justify-content: left;
}

.description {
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.8;
  font-size: 1.6vh;
  text-align: left;
}
/*
      ---系统特色功能展示---
 */
.features-showcase {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 2vh;
  margin-top: 4vh;
}

.feature-item {
  display: flex;
  align-items: center;
  padding: 15px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
  height: 3vh;
}

.feature-item:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-2px);
}

.feature-icon {
  font-size: 24px;
  margin-right: 12px;
}

.feature-item span {
  color: white;
  font-size: 14px;
  font-weight: 500;
}
/*
      ---登录表单---
 */
.login-col {
  height: 70%;

}

.login-form-wrapper {
  display: flex;
  flex-direction: column;   /* 垂直方向排列 */
  justify-content: center;  /* 垂直居中 */
  align-items: center;       /* 水平居中 */
  height: 100%;             /* 填满父容器 main-content 高度 */
}

.login-form {
  width: 50%;
  height: 100%;
  background-color: rgba(255, 255, 255, 0.95);
  padding: 20px 40px ;
  border-radius: 16px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  display: grid;
  place-items: center;
}

.form-header {
  height: 100%;
  width: 100%;
}

.form-header h3,p{
  text-align: center;
  padding: 0;
  margin: 0;
  display: flex;
  justify-content: center;
}

.form-header h3 {
  font-size: 2.5vh;
  color: #333;
}

.form-header p {
  color: #666;
  font-size: 1.3vh;
}

.form-item-height{
  height: 15%;
  width: 100%;
}
/*
      ---验证码---
 */
.captcha-container {
  display: flex;
  align-items: center;
  width: 100%;
}

.captcha-image {
  width: 27%;
  height: 40px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 16px;
  cursor: pointer;
  user-select: none;
  transition: all 0.3s ease;
}

.captcha-image:hover {
  transform: scale(1.05);
}

.remember-me {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.forgot-password {
  font-size: 14px;
  margin-left: 10%;
  color: #606266;
}

.forgot-password:hover{
  border: 0;
}
  /*
        ---登录按钮---
   */
.login-btn {
  width: 100%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border: none;
  height: 100%;
  font-size: 1.8vh;
  font-weight: 600;
}

/*
      ---底部内容---
 */
.footer {
  background-color: rgba(0, 0, 0, 0.1);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  height: 20%;
}
/* 底部表格行样式 */
.footer-table-row {
    padding: 0.3% 0;
}

.footer-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.footer-cell h4 {
  color: white;
  margin: 0;
  font-size: 1.8vh;
}

.footer-cell p {
  color: rgba(255, 255, 255, 0.8);
  margin: 0;
  font-size: 1.2vh;
}


.footer-cell-link {
  color: rgba(255, 255, 255, 0.8) !important;
  text-decoration: none !important;
  font-size: 1.2vh;
}

.footer-cell-link:hover {
  color: white !important;
  text-decoration: none !important;
}

.copyright {
  text-align: center;
  color: rgba(255, 255, 255, 0.6);
  font-size: 1vh;
  padding-top: 1vh;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

/* 页脚字体无间距 */
.copyright p {
  margin: 0;
  padding: 0;
}
@media screen and (max-height: 1000px) {
  .login-form {
    height: 80%;
  }
}
@media screen and (max-height: 768px) {
  .login-form {
    height: 90%;
    width: 60%;
  }
}

</style>