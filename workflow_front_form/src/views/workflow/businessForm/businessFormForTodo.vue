<template>
  <div>
    <div class="btn" v-show="parentTaskId===null || parentTaskId === ''">
      <div class="btn-content" style="display: flex; justify-content: flex-end;">
          <span>
            <el-button type="primary" @click="submitForm" size="small">办理</el-button>
          </span>
      </div>
    </div>

    <!-- ✅ 表单区域 + 蒙层包装器 -->
    <div class="form-wrapper">
      <el-row  :gutter="formConf.gutter" class="form-builder">
        <el-form
            :ref="formConf.formModel"
            :size="formConf.size"
            :model="form"
            :label-position="formConf.labelPosition"
            :disabled="formConf.disabled"
            :label-width="formConf.labelWidth + 'px'"
        >
          <!-- 第一层循环：使用 div 包裹，key 放在 div 上 -->
          <div
              v-for="(element, index) in itemList"
              :key="'wrapper-' + index"
          >
            <!-- 行布局 -->
            <preview-row-item
                v-if="element.compType === 'row'"
                :model="element"
            >
              <el-col
                  v-for="(column, colIndex) in element.columns"
                  :key="'col-' + colIndex"
                  :span="column.span"
              >
                <!-- 内部 template 循环，key 放在真实元素上 -->
                <template v-for="(col, itemIndex) in column.list">
                  <!-- 普通组件 -->
                  <preview-item
                      v-if="col.compType !== 'dynamicTable'"
                      :key="'item-' + col.id + '-' + itemIndex"
                      :model="col"
                      v-model="form[col.id]"
                      @valChange="handlerValChange"
                  />
                  <!-- 动态表格 -->
                  <fancy-dynamic-table
                      v-else-if="col.compType === 'dynamicTable'"
                      :key="'dynamic-' + col.id + '-' + itemIndex"
                      ref="dynamicTable"
                      :data="form[col.id]"
                      :conf="col"
                      @addRow="handlerAddRow"
                      @deleteRow="handlerDeleteRow"
                  >
                    <template v-slot:item="{ rowScope, item }">
                      <fancy-dynamic-table-item
                          :model="item"
                          :parent="col"
                          :key="'tableIndex-' + rowScope.$index + '-' + item.id"
                          :index="rowScope.$index"
                          v-model="rowScope.row[item.id]"
                          @valChange="handlerDynamicValChange"
                      />
                    </template>
                  </fancy-dynamic-table>
                </template>
              </el-col>
            </preview-row-item>

            <!-- 独立动态表格 -->
            <fancy-dynamic-table
                v-else-if="element.compType === 'dynamicTable'"
                :key="'dynamic-main-' + element.id + '-' + index"
                :data="form[element.id]"
                :ref="element.id"
                :conf="element"
                @addRow="handlerAddRow"
                @deleteRow="handlerDeleteRow"
            >
              <template v-slot:item="{ rowScope, item }">
                <fancy-dynamic-table-item
                    :model="item"
                    :ref="item.id + rowScope.$index"
                    :parent="element"
                    :key="'table-item-' + rowScope.$index + '-' + item.id"
                    :index="rowScope.$index"
                    v-model="rowScope.row[item.id]"
                    @valChange="handlerDynamicValChange"
                />
              </template>
            </fancy-dynamic-table>

            <!-- 编辑表格 -->
            <fancy-edit-table
                v-else-if="element.compType === 'table'"
                :key="'table-' + element.id + '-' + index"
                :layoutArray="element.layoutArray"
                :tdStyle="element.tdStyle"
                :width="element.width"
                :height="element.height"
            >
              <template v-slot="{ td }">
                <!-- 内部 template 循环，key 放在 preview-item 上 -->
                <template v-for="(col, tdIndex) in td.columns">
                  <preview-item
                      v-if="col.compType !== 'dynamicTable'"
                      :key="'preview-' + col.id + '-' + tdIndex"
                      :model="col"
                      v-model="form[col.id]"
                      @valChange="handlerValChange"
                  />
                </template>
              </template>
            </fancy-edit-table>

            <!-- 普通表单项 -->
            <el-col
                v-else
                class="drag-col-wrapper"
                :key="'col-item-' + element.id + '-' + index"
                :span="element.span"
            >
              <preview-item
                  :model="element"
                  v-model="form[element.id]"
                  @valChange="handlerValChange"
              />
            </el-col>
          </div>

        </el-form>
      </el-row>

      <!-- ✅ 只读蒙层：覆盖整个表单区域，阻止操作 -->
      <div class="readonly-mask" v-if="isReadonly"></div>
    </div>

    <!-- ✅ 移除 verify 组件，由父页面控制 -->
  </div>
</template>

<script>
import previewItem from "@/components/FormDesigner/previewItem";
import previewRowItem from "@/components/FormDesigner/previewRowItem";
import fancyDynamicTable from "@/components/FormDesigner/dynamic/fancyDynamicTable";
import fancyDynamicTableItem from "@/components/FormDesigner/dynamic/fancyDynamicTableItem";
import {datas,addRow,deleteRow,fillDatas} from "@/components/FormDesigner/custom/formDraw";
import fancyEditTable from "@/components/FormDesigner/table/fancyEditTable";
// ✅ 移除 verify 导入
// import verify from "@/components/Process/Verify";

export default {
  name:'businessFormForTodo',
  props:{
    value:{
      type:String,
      default:''
    },
    buildData:{
      type:String,
      default:''
    },
    disabled:{
      type:Boolean,
      default:false
    },
    // 动态表单数据（从父页面传递）
    dynamicFormData: {
      type:Object,
      default:()=>{}
    },
    // 任务id
    taskId: {
      type:String,
      default:''
    },
    // 父级任务id
    parentTaskId: {
      type:String,
      default:''
    },
  },
  components:{
    previewItem,
    previewRowItem,
    fancyDynamicTable,
    fancyDynamicTableItem,
    fancyEditTable,
    // ✅ 移除 verify 注册
    // verify
  },
  data(){
    return{
      form:{},
      currentIndex:-1,
      formVal: ''
    }
  },
  // 监听 value 变化，数据来了再回填
  watch: {
    value: {
      immediate: true,
      handler(newVal) {
        console.log('value 变化:', newVal)
        if (newVal && newVal !== '' && newVal !== null) {
          try {
            const jsonValue = JSON.parse(newVal)
            this.$nextTick(() => {
              // 用 $set 逐个赋值，确保响应式
              Object.keys(jsonValue).forEach(key => {
                this.$set(this.form, key, jsonValue[key])
              })
              console.log('回填后的 form:', this.form)
            })
          } catch(e) {
            console.error('回填失败:', e)
          }
        }
      }
    }
  },
  mounted() {
    console.log('mounted, value:', this.value)
  },
  methods:{
    // ✅ 移除 submitCallback 方法（由父页面处理）

    // ✅ 办理按钮点击 - 发送消息给父页面，由父页面打开 verify
    submitForm(){
      // 先收集表单数据
      this.validate()

      console.log('子页面：点击办理，准备发送消息给父页面')
      console.log('当前表单数据:', this.form)
      console.log('dynamicFormData:', this.dynamicFormData)

      // ✅ 发送 postMessage 给父页面，请求打开审批对话框
      window.parent.postMessage({
        type: 'submitTask',
        data: {
          entity: {
            id: this.dynamicFormData.id,
            formKey: this.dynamicFormData.formKey,
            formName: this.dynamicFormData.formName,
            applyCode: this.dynamicFormData.applyCode,
            // ✅ 合并变量：原有变量 + 当前表单值
            variableMap: {
              ...(this.dynamicFormData.variableMap || {}),
              ...this.form
            }
          },
          processInfo: {
            taskId: this.taskId,
            parentTaskId: this.parentTaskId
          }
        }
      }, '*')  // ✅ 使用 '*' 允许任何源，或指定具体域名如 'http://localhost:6634'
    },

    handlerValChange(key,origin){
      this.$set(this.form,key,origin);
    },
    handlerDynamicValChange(parentId,index,key,origin){
      this.$set(this.form[parentId][index],key,origin);
      this.currentIndex = index;
    },
    validate(){
      // 收集表单值并触发 input 事件
      this.formVal = JSON.stringify(this.form,null,4)
      this.$emit('input',JSON.stringify(this.form,null,4));
    },
    handlerAddRow:addRow,
    handlerDeleteRow:deleteRow,
    handlerInitDatas:datas,
    handlerFillDatas:fillDatas,

    // ✅ 新增：处理父页面发来的消息
    handleParentMessage(event) {
      console.log('子页面收到消息:', event.origin, event.data)

      // 验证来源（可选，根据实际部署情况调整）
      // if (event.origin !== 'http://localhost:6634') return

      const { type, error } = event.data

      switch(type) {
        case 'processFinished':  // 审批完成或取消
          console.log('审批流程结束，关闭表单')
          this.$emit("closeForm")
          break

        case 'processSubmitFailed':  // 审批提交失败
          console.error('审批提交失败:', error)
          // 可以在这里显示错误提示或恢复按钮状态
          break
      }
    }
  },
  created(){
    this.handlerInitDatas();
    // ✅ 监听父页面发来的消息
    window.addEventListener('message', this.handleParentMessage)
  },
  beforeDestroy() {
    // ✅ 移除监听，防止内存泄漏
    window.removeEventListener('message', this.handleParentMessage)
  },
  computed:{
    itemList(){
      if(this.buildData!==''){
        const buildData = JSON.parse(this.buildData);
        return buildData.list;
      }else{
        return [];
      }
    },
    formConf(){
      if(this.buildData!==''){
        const buildData = JSON.parse(this.buildData);
        buildData.config.disabled = this.disabled;
        return buildData.config;
      }else{
        return {};
      }
    },
    // ✅ 判断是否为只读模式（有回填数据说明是办理环节，需要只读）
    isReadonly() {
      return this.value && this.value !== ''
    }
  }
}
</script>

<style scoped>
.preview-board{
  border: 1px dashed #ccc
}
.form-builder{
  padding: 20px;
  border:1px solid #dcdfe6;
}
.el-form-item{
  margin-left:10px;
  margin-right:10px;
}
.form-builder >>> .el-radio.is-bordered+.el-radio.is-bordered{
  margin-left:0px;
}
.form-builder >>> .el-checkbox.is-bordered+.el-checkbox.is-bordered{
  margin-left:0px;
}
.btn{
  position: relative;
  height: 50px;
  background: #fff;
}
.btn .btn-content{
  z-index: 10;
  height: 50px;
  background: #fff;
}
.btn .btn-content span{
  float: left;
}

/* ✅ 表单包装器：相对定位，为蒙层提供定位上下文 */
.form-wrapper {
  position: relative;
}

/* ✅ 只读蒙层：透明覆盖层，阻止所有鼠标操作 */
.readonly-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: transparent;
  z-index: 100;
  cursor: not-allowed;
  pointer-events: auto;
  margin: 0 -7.5px;
}

/* ✅ 可选：固定位置显示提示（不依赖 title） */
.readonly-mask::after {
  content: '当前环节仅可查看，不可编辑';
  position: absolute;
  top: 10px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 13px;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;  /* 默认隐藏 */
  transition: opacity 0.2s;
}

/* 悬停时显示提示 */
.readonly-mask:hover::after {
  opacity: 1;
}
</style>