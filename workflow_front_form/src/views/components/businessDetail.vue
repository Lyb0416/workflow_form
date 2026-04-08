<template>
  <div class="form-display-wrapper">
    <el-row :gutter="formConf.gutter" class="form-builder">
      <el-form
          :ref="formConf.formModel"
          :size="formConf.size"
          :model="form"
          :label-position="formConf.labelPosition"
          :disabled="true"
          :label-width="formConf.labelWidth + 'px'"
      >
        <!-- 第一层循环：使用 div 包裹 -->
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
              <!-- 内部 template 循环 -->
              <template v-for="(col, itemIndex) in column.list">
                <!-- 普通组件 -->
                <preview-item
                    v-if="col.compType !== 'dynamicTable'"
                    :key="'item-' + col.id + '-' + itemIndex"
                    :model="col"
                    v-model="form[col.id]"
                />
                <!-- 动态表格 -->
                <fancy-dynamic-table
                    v-else-if="col.compType === 'dynamicTable'"
                    :key="'dynamic-' + col.id + '-' + itemIndex"
                    :data="form[col.id]"
                    :conf="col"
                    :disabled="true"
                >
                  <template v-slot:item="{ rowScope, item }">
                    <fancy-dynamic-table-item
                        :model="item"
                        :parent="col"
                        :key="'tableIndex-' + rowScope.$index + '-' + item.id"
                        :index="rowScope.$index"
                        v-model="rowScope.row[item.id]"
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
              :conf="element"
              :disabled="true"
          >
            <template v-slot:item="{ rowScope, item }">
              <fancy-dynamic-table-item
                  :model="item"
                  :parent="element"
                  :key="'table-item-' + rowScope.$index + '-' + item.id"
                  :index="rowScope.$index"
                  v-model="rowScope.row[item.id]"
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
              <template v-for="(col, tdIndex) in td.columns">
                <preview-item
                    v-if="col.compType !== 'dynamicTable'"
                    :key="'preview-' + col.id + '-' + tdIndex"
                    :model="col"
                    v-model="form[col.id]"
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
            />
          </el-col>
        </div>
      </el-form>
    </el-row>
  </div>
</template>

<script>
import previewItem from "@/components/FormDesigner/previewItem";
import previewRowItem from "@/components/FormDesigner/previewRowItem";
import fancyDynamicTable from "@/components/FormDesigner/dynamic/fancyDynamicTable";
import fancyDynamicTableItem from "@/components/FormDesigner/dynamic/fancyDynamicTableItem";
import fancyEditTable from "@/components/FormDesigner/table/fancyEditTable";

export default {
  name: 'BusinessFormDetail',
  components: {
    previewItem,
    previewRowItem,
    fancyDynamicTable,
    fancyDynamicTableItem,
    fancyEditTable
  },
  props: {
    // 表单设计器JSON配置
    buildData: {
      type: String,
      required: true,
      default: ''
    },
    // 表单数据JSON字符串
    formData: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      form: {}
    }
  },
  watch: {
    // 监听表单数据变化，自动回填
    formData: {
      immediate: true,
      handler(newVal) {
        if (newVal && newVal !== '') {
          try {
            const jsonValue = JSON.parse(newVal)
            this.$nextTick(() => {
              Object.keys(jsonValue).forEach(key => {
                this.$set(this.form, key, jsonValue[key])
              })
            })
          } catch (e) {
            console.error('表单数据回填失败:', e)
          }
        }
      }
    }
  },
  computed: {
    // 解析表单字段列表
    itemList() {
      if (this.buildData) {
        const buildData = JSON.parse(this.buildData)
        return buildData.list || []
      }
      return []
    },
    // 解析表单配置
    formConf() {
      if (this.buildData) {
        const buildData = JSON.parse(this.buildData)
        // 强制设置为禁用状态（只读）
        buildData.config.disabled = true
        return buildData.config
      }
      return {
        formModel: 'form',
        size: 'small',
        labelPosition: 'right',
        labelWidth: 100,
        disabled: true,
        gutter: 15
      }
    }
  }
}
</script>

<style scoped>
.form-display-wrapper {
  padding: 20px;
  background: #fff;
}

.form-builder {
  border: 1px solid #dcdfe6;
  padding: 20px;
}

.el-form-item {
  margin-left: 10px;
  margin-right: 10px;
}

/* 禁用状态下的样式优化 */
.form-builder >>> .el-input.is-disabled .el-input__inner,
.form-builder >>> .el-textarea.is-disabled .el-textarea__inner {
  background-color: #f5f7fa;
  color: #606266;
}

.form-builder >>> .el-radio.is-disabled,
.form-builder >>> .el-checkbox.is-disabled {
  color: #606266;
}

.form-builder >>> .el-radio.is-bordered + .el-radio.is-bordered {
  margin-left: 0;
}

.form-builder >>> .el-checkbox.is-bordered + .el-checkbox.is-bordered {
  margin-left: 0;
}
</style>