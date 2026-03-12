<template>
  <div class="designer-container">
    <div id="container" class="containerBox"></div>
    <div id="js-properties-panel" class="panel"></div>
  </div>
</template>

<script setup>
import { markRaw, onMounted, ref } from "vue";
import BpmnModeler from "bpmn-js/lib/Modeler";
import {
  BpmnPropertiesPanelModule,
  BpmnPropertiesProviderModule
  // CamundaPlatformPropertiesProviderModule // 右边多余的属性
} from "bpmn-js-properties-panel";
import camundaModdleDescriptor from "camunda-bpmn-moddle/resources/camunda";
import translate from'@/bpmn/i18n'

let containerEl = ref(null);
let bpmnModeler = ref(null);
onMounted(async () => {
  init();
  console.log(translate('zh'))
});

/**
 * 初始化流程图
 */
let init = () => {
  containerEl.value = document.getElementById("container");
  // 加markRaw去除双向绑定作用域
  bpmnModeler.value = markRaw(
      new BpmnModeler({
        container: containerEl.value,
        //添加控制板
        propertiesPanel: {
          parent: "#js-properties-panel"
        },
        additionalModules: [
          // 右边的属性栏
          BpmnPropertiesPanelModule,
          BpmnPropertiesProviderModule,
          // ★★★ 在这里注入
          {
            translate: ['value', translate('zh')]
          }
        ],
        moddleExtensions: {
          camunda: camundaModdleDescriptor
        }
      })
  );
  bpmnModeler.value.createDiagram(() => { // 自适应大小
    bpmnModeler.value.get("canvas").zoom("fit-viewport");
  });
};
</script>

<style lang="scss">
/* ========== BPMN 依赖样式 ========== */
@import "bpmn-js/dist/assets/diagram-js.css";
@import "bpmn-js/dist/assets/bpmn-font/css/bpmn-embedded.css";


/* ================== 关键：根节点必须 100% 高 ================== */
html, body, #app {
  height: 100%;   /* ★ 必须：根元素撑满 */
  margin: 0;      /* ★ 去除默认边距 */
  padding: 0;
}


/* ================== 页面根容器 ================== */
.designer-container {
  display: flex;          /* ★ 左右布局 */
  flex-direction: row;
  width: 100%;
  height: 100%;           /* ★ 关键：整页撑满 */
  box-sizing: border-box;
  overflow: hidden;       /* ★ 防止页面外滚 */
  background-color: #f5f7fa;  /* ★ 背景更好看 */
}


/* ================== 画布区域容器 ================== */
.containerBox {
  flex: 1;                 /* ★ 自动占满剩余宽度 */
  display: flex;
  justify-content: center; /* ★ 居中画布 */
  align-items: center;
  padding: 10px;           /* ★ 留点间距，看起来不挤 */
  box-sizing: border-box;
}


/* ================== BPMN 画布 ================== */
#container {
  width: 100%;
  height: 100%;          /* ★ 自适应高度 */
  border: 1px solid #dcdfe6;  /* ★ 淡灰色边框 */
  border-radius: 6px;         /* ★ 圆角 */
  background-color: #fff;     /* ★ 白底 */
  box-shadow: 0 2px 8px rgba(0,0,0,.05); /* ★ 轻微阴影 */
}


/* ================== 属性面板 ================== */
.panel {
  width: 360px;             /* ★ 固定宽度 */
  height: 100%;
  background-color: #fff;   /* ★ 白底 */
  border-left: 1px solid #e4e7ed; /* ★ 分割线 */
  box-sizing: border-box;
  overflow-y: auto;         /* ★ 垂直滚动 */
  padding: 10px;            /* ★ 内容内边距 */
}


/* ================== 隐藏右下角logo ================== */
.bjs-powered-by {
  display: none !important;
}
/* ================= 网格背景 START ================= */

/* 作用在 bpmn-js 真实画布容器上 */
.djs-container {
  background-color: #fff;

  /* ★ 设置网格线 */
  background-image:
      linear-gradient(90deg, rgba(0,0,0,.08) 1px, transparent 0),
      linear-gradient(180deg, rgba(0,0,0,.08) 1px, transparent 0);

  /* ★ 网格大小（自己调） */
  background-size: 10px 10px;
}

/* ================= 网格背景 END ================= */

</style>