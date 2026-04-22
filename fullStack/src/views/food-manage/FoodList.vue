<template>
    <div>
        <el-page-header icon="" title="食品管理">
            <template #content>
                <span class="text-large font-600 mr-3"> 食品列表 </span>
            </template>
        </el-page-header>

        <el-card style="margin-top:20px;">
            <el-table :data="tableDataPage" style="width: 100%">
                <el-table-column prop="name" label="食品名称" />
                <el-table-column label="食品分类">
                    <template #default="scope">
                        <el-tag size="large" effect="dark">
                            {{ categoryFormat(scope.row.category) }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column label="热量(每100g)">
                    <template #default="scope">
                        <el-tag size="large" type="danger">
                            <el-icon>
                                <Fries />
                            </el-icon>
                            {{ scope.row.calorie }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column label="启用状态">
                    <template #default="scope">
                        <el-switch v-model="scope.row.status" :active-value="1" :inactive-value="0"
                            style="--el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949"
                            @change="handleSwitchChange(scope.row)" />
                    </template>
                </el-table-column>
                <el-table-column label="图片">
                    <template #default="scope">
                        <img :src="'http://192.168.3.33:3000/' + scope.row.img"
                            style="object-fit:contain; aspect-ratio:9/16; width:50px;" />
                    </template>
                </el-table-column>
                <el-table-column label="操作" align="center">
                    <template #default="scope">
                        <el-button circle :icon="View" type="success" @click="handlePreview(scope.row)" />
                        <el-button circle :icon="Edit" @click="handleEdit(scope.row)" />
                        <el-popconfirm title="确定删除吗？" @confirm="handleDelete(scope.row)">
                            <template #reference>
                                <el-button circle :icon="Delete" type="danger" />
                            </template>
                        </el-popconfirm>
                    </template>
                </el-table-column>
            </el-table>

            <el-pagination background layout="prev, pager, next" :total="total" style="margin-top:20px;"
                :default-page-size="pageSize" @current-change="handleChange" />
        </el-card>
        <el-dialog v-model="dialogVisible" title="编辑食品信息" width="700px">
            <el-form ref="foodFormRef" :model="foodForm" :rules="foodFormRules" label-width="auto">
                <el-form-item label="食品名称" prop="name">
                    <el-input v-model="foodForm.name" placeholder="请输入食品名称" />
                </el-form-item>

                <el-form-item label="食品分类" prop="category">
                    <el-select v-model="foodForm.category" placeholder="请选择分类">
                        <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
                    </el-select>
                </el-form-item>

                <!-- 营养成分 两两一行 -->
                <el-row :gutter="20">
                    <el-col :span="12">
                        <el-form-item label="热量(每100g)" prop="calorie">
                            <el-input v-model.number="foodForm.calorie" placeholder="kcal" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="蛋白质(g)" prop="protein">
                            <el-input v-model.number="foodForm.protein" placeholder="g/100g" />
                        </el-form-item>
                    </el-col>
                </el-row>

                <el-row :gutter="20">
                    <el-col :span="12">
                        <el-form-item label="碳水化合物(g)" prop="carb">
                            <el-input v-model.number="foodForm.carb" placeholder="g/100g" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="脂肪(g)" prop="fat">
                            <el-input v-model.number="foodForm.fat" placeholder="g/100g" />
                        </el-form-item>
                    </el-col>
                </el-row>

                <el-row :gutter="20">
                    <el-col :span="12">
                        <el-form-item label="膳食纤维(g)" prop="fiber">
                            <el-input v-model.number="foodForm.fiber" placeholder="g/100g" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="维生素C(mg)" prop="vitamin_c">
                            <el-input v-model.number="foodForm.vitamin_c" placeholder="mg/100g" />
                        </el-form-item>
                    </el-col>
                </el-row>

                <el-row :gutter="20">
                    <el-col :span="12">
                        <el-form-item label="钙(mg)" prop="calcium">
                            <el-input v-model.number="foodForm.calcium" placeholder="mg/100g" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="铁(mg)" prop="iron">
                            <el-input v-model.number="foodForm.iron" placeholder="mg/100g" />
                        </el-form-item>
                    </el-col>
                </el-row>

                <el-row :gutter="20">
                    <el-col :span="12">
                        <el-form-item label="钾(mg)" prop="potassium">
                            <el-input v-model.number="foodForm.potassium" placeholder="mg/100g" />
                        </el-form-item>
                    </el-col>
                </el-row>

                <el-form-item label="营养建议" prop="suggest">
                    <el-input v-model="foodForm.suggest" type="textarea" rows="3" placeholder="食用建议/营养提示" />
                </el-form-item>
            </el-form>

            <template #footer>
                <div class="dialog-footer">
                    <el-button @click="dialogVisible = false">取消</el-button>
                    <el-button type="primary" @click="handleEditConfirm">确认修改</el-button>
                </div>
            </template>
        </el-dialog>
        <!-- 预览弹窗 -->
        <el-dialog v-model="previewDialogVisible" title="食品详情预览" width="700px">
            <el-descriptions :column="2" border>
                <el-descriptions-item label="食品名称">{{ previewData.name }}</el-descriptions-item>
                <el-descriptions-item label="食品分类">{{ categoryFormat(previewData.category) }}</el-descriptions-item>
                <el-descriptions-item label="热量(每100g)">{{ previewData.calorie }} kcal</el-descriptions-item>
                <el-descriptions-item label="蛋白质">{{ previewData.protein }} g</el-descriptions-item>
                <el-descriptions-item label="碳水化合物">{{ previewData.carb }} g</el-descriptions-item>
                <el-descriptions-item label="脂肪">{{ previewData.fat }} g</el-descriptions-item>
                <el-descriptions-item label="膳食纤维">{{ previewData.fiber }} g</el-descriptions-item>
                <el-descriptions-item label="维生素C">{{ previewData.vitamin_c }} mg</el-descriptions-item>
                <el-descriptions-item label="钙">{{ previewData.calcium }} mg</el-descriptions-item>
                <el-descriptions-item label="铁">{{ previewData.iron }} mg</el-descriptions-item>
                <el-descriptions-item label="钾">{{ previewData.potassium }} mg</el-descriptions-item>
                <el-descriptions-item label="启用状态">
                    <el-tag :type="previewData.status === 1 ? 'success' : 'danger'">
                        {{ previewData.status === 1 ? '启用' : '禁用' }}
                    </el-tag>
                </el-descriptions-item>
                <el-descriptions-item label="创建人">{{ previewData.author }}</el-descriptions-item>
                <el-descriptions-item label="食品图片">
                    <img :src="'http://192.168.3.33:3000/' + previewData.img"
                        style="width: 100px; height: auto; object-fit: contain;" />
                </el-descriptions-item>
                <el-descriptions-item label="营养建议" :span="2">
                    {{ previewData.suggest || '暂无' }}
                </el-descriptions-item>
            </el-descriptions>
            <template #footer>
                <el-button @click="previewDialogVisible = false">关闭</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script setup>
import { ref, onMounted, computed, reactive } from 'vue'
import { View, Edit, Delete, Fries } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import axios from '../../util/request'
import userStore from '../../store/userStore'
const store = userStore()
const previewDialogVisible = ref(false)
const previewData = ref({})
// 分类
const options = [
    { label: '深色蔬菜', value: 0 },
    { label: '全谷物', value: 1 },
    { label: '坚果与种子', value: 2 },
    { label: '水果', value: 3 },
    { label: '优质蛋白', value: 4 },
    { label: '健康油脂', value: 5 },
    { label: '调味料', value: 6 },
    { label: '菌类', value: 7 },
    { label: '香辛料', value: 8 },
    { label: '肉类', value: 9 },
    { label: '水产类', value: 10 }
]

// 表格
const tableData = ref([])
const pageSize = ref(6)
const total = ref(0)
const page = ref(1)

// 弹窗
const dialogVisible = ref(false)
const foodFormRef = ref()
const foodForm = reactive({
    id: '',
    name: '',
    category: '',
    calorie: 0,
    protein: 0,
    carb: 0,
    fat: 0,
    fiber: 0,
    vitamin_c: 0,
    calcium: 0,
    iron: 0,
    potassium: 0,
    suggest: '',
    status: 1
})

// 校验规则
const foodFormRules = reactive({
    name: [{ required: true, message: '请输入食品名称', trigger: 'blur' }],
    category: [{ required: true, message: '请选择食品分类', trigger: 'change' }],
    calorie: [{ required: true, message: '请输入热量', trigger: 'blur' }]
})

// 格式化分类
const categoryFormat = (category) => {
    const arr = [
        '深色蔬菜',
        '全谷物',
        '坚果与种子',
        '水果',
        '优质蛋白',
        '健康油脂',
        '调味料',
        '菌类',
        '香辛料',
        '肉类',
        '水产类'
    ]
    return arr[category] || '未知分类'
}

// 获取列表
// 获取列表
const getTableData = async () => {
    const res = await axios.get('/adminapi/food/list')
    let data = res.data.data
    const currentUser = store.userInfo.username
    if (currentUser !== 'admin') {
        data = data.filter(item => item.author === currentUser)
    }

    tableData.value = data
    total.value = tableData.value.length
}

// 分页
const handleChange = (val) => {
    page.value = val
}
const tableDataPage = computed(() => {
    const start = (page.value - 1) * pageSize.value
    const end = start + pageSize.value
    return tableData.value.slice(start, end)
})

// 切换状态
const handleSwitchChange = async (row) => {
    await axios.put('/adminapi/food/switch', {
        id: row.id,
        status: row.status
    })
    ElMessage.success('状态修改成功')
}

// 编辑
const handleEdit = async (data) => {
    // 把当前行数据赋值给表单
    Object.assign(foodForm, data)
    dialogVisible.value = true
}

// 确认编辑
const handleEditConfirm = () => {
    foodFormRef.value.validate(async (valid) => {
        if (valid) {
            await axios.put(`/adminapi/food/list/${foodForm.id}`, foodForm)
            dialogVisible.value = false
            getTableData()
            ElMessage.success('修改成功')
        }
    })
}

// 删除
const handleDelete = async (data) => {
    await axios.delete(`/adminapi/food/list/${data.id}`)
    getTableData()
    ElMessage.success('删除成功')
}

// 预览（你可以自己扩展）
const handlePreview = (row) => {
    previewData.value = row
    previewDialogVisible.value = true
}
onMounted(() => {
    getTableData()
})
</script>

<style lang="scss" scoped>
.dialog-footer {
    text-align: right;
}
</style>