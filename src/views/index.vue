<template>
  <div class="home-container">
    <h1 class="home-title">基于Activiti的工作流引擎可视化审批系统</h1>
    <p class="home-intro">
      欢迎使用 <strong>工作流引擎可视化审批系统</strong>，
      本系统旨在为企业提供高效、可视化的流程管理与审批解决方案。
      通过系统，用户可以便捷地管理各类业务流程，实现审批的自动化与透明化，
      提高企业办公效率。
    </p>

    <section class="home-section">
      <h2>系统功能概览</h2>
      <ul>
        <li><strong>流程管理：</strong>支持流程建模、流程定义和业务规则配置，快速创建和调整流程。</li>
        <li><strong>表单管理：</strong>支持在线表单设计及业务表单管理，满足不同业务场景的数据收集与审批需求。</li>
        <li><strong>审批与任务管理：</strong>个人待办、已办任务实时展示，流程全程可追溯，提高效率。</li>
        <li><strong>系统管理：</strong>用户、角色、部门、岗位管理，以及操作日志和登录日志，保障系统安全与可审计性。</li>
        <li><strong>可视化与智能化：</strong>动态标签页管理、多级菜单导航，操作便捷，支持企业数字化转型。</li>
      </ul>
    </section>

    <section class="home-section">
      <h2>技术亮点</h2>
      <ul>
        <li>前端基于 <strong>Vue3 + Element Plus</strong>，界面简洁、交互流畅。</li>
        <li>后端基于 <strong>Spring Boot</strong>，提供模块化服务。</li>
        <li>流程引擎采用 <strong>Activiti</strong>，支持复杂审批逻辑及可视化监控。</li>
        <li>数据库使用 <strong>MySQL</strong>，结合 <strong>MyBatis-Plus</strong> 提升开发效率。</li>
        <li>动态标签页管理，提高多任务操作的便捷性。</li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
// 首页纯文字介绍，不需要复杂逻辑
</script>

<style scoped>
.home-container {
  padding: 40px;
  max-width: 900px;
  margin: 0 auto;
  font-family: "Microsoft YaHei", Arial, sans-serif;
}

.home-title {
  font-size: 32px;
  font-weight: bold;
  margin-bottom: 24px;
  color: #409EFF;
  text-align: center;
}

.home-intro {
  font-size: 16px;
  line-height: 1.8;
  margin-bottom: 32px;
  text-align: center;
}

.home-section {
  margin-bottom: 32px;
}

.home-section h2 {
  font-size: 22px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #333;
}

.home-section ul {
  list-style: disc;
  padding-left: 20px;
}

.home-section li {
  margin-bottom: 12px;
  font-size: 16px;
  line-height: 1.6;
}
</style>
