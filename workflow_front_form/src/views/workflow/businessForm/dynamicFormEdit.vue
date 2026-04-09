<template>
  <div>
    <div class="btn">
      <div class="btn-content" style="display: flex; justify-content: flex-end;">
        <span>
          <el-button type="info" @click="draftForm" size="small" disabled>暂存</el-button>
          <el-button type="primary" @click="submitForm" size="small">填写完毕</el-button>
        </span>
      </div>
    </div>
    <div>
      <el-row :gutter="formConf.gutter" class="form-builder">
        <el-form
            :rules="rules"
            :ref="formConf.formModel"
            :size="formConf.size"
            :model="form"
            :label-position="formConf.labelPosition"
            :disabled="formConf.disabled"
            :validate-on-rule-change="false"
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
    </div>
  </div>
</template>
<script>
import previewItem from "@/components/FormDesigner/previewItem";
import previewRowItem from "@/components/FormDesigner/previewRowItem";
import fancyDynamicTable from "@/components/FormDesigner/dynamic/fancyDynamicTable";
import fancyDynamicTableItem from "@/components/FormDesigner/dynamic/fancyDynamicTableItem";
import {datas,addRow,deleteRow,fillDatas} from "@/components/FormDesigner/custom/formDraw";
import fancyEditTable from "@/components/FormDesigner/table/fancyEditTable";
export default {
  name:'dynamicFormEdit',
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
    }
  },
  components:{
    previewItem,
    previewRowItem,
    fancyDynamicTable,
    fancyDynamicTableItem,
    fancyEditTable
  },
  data(){
    return{
      form:{},
      rules:{},
      currentIndex:-1,
      formVal: ''
    }
  },
  mounted() {
    this.$nextTick(()=> {
      if(this.value !=='' && this.value !==null){
        const jsonValue = JSON.parse(this.value)
        this.handlerFillDatas(jsonValue);
      }
    })
  },
  methods:{
    //暂存
    draftForm(){
      this.validate()
      this.$emit('draftForm',this.buildData,this.formVal);
    },
    //提交
    submitForm(){
      this.validate()
      this.$refs[this.formConf.formModel].validate((valid) => {
        if (valid) {
          this.$emit('submitForm',this.buildData,this.formVal);
        }
      });
    },
    handlerValChange(key,origin){
      this.$set(this.form,key,origin);
    },
    handlerDynamicValChange(parentId,index,key,origin){
      this.$set(this.form[parentId][index],key,origin);
      this.currentIndex = index;
    },
    validate(){
      this.$refs[this.formConf.formModel].validate((valid) => {
        if (valid) {
          this.formVal = JSON.stringify(this.form,null,4)
          this.$emit('input',JSON.stringify(this.form,null,4));
        }else{
          this.$emit('input','');
        }
      });
    },
    handlerAddRow:addRow,
    handlerDeleteRow:deleteRow,
    handlerInitDatas:datas,
    handlerFillDatas:fillDatas
  },
  created(){
    this.handlerInitDatas();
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
</style>