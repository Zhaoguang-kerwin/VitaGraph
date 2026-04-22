<template>
    <div>
        <el-page-header icon="" title="食品管理">
            <template #content>
                <span class="text-large font-600 mr-3"> 添加食品 </span>
            </template>
        </el-page-header>

        <el-row :gutter="20" style="margin-top:20px;" class="equal-height-row">
            <!-- 左侧：添加食品表单 -->
            <el-col :span="10" class="equal-height-col">
                <el-card class="left-card">
                    <template #header>
                        <div class="card-header">
                            <span>新增食品信息</span>
                        </div>
                    </template>

                    <el-form ref="foodFormRef" :model="foodForm" :rules="foodFormRules" label-width="auto">
                        <el-form-item label="食品名称" prop="name">
                            <el-input v-model="foodForm.name" placeholder="请输入食品名称" />
                        </el-form-item>

                        <el-form-item label="食品分类" prop="category">
                            <el-select v-model="foodForm.category" placeholder="请选择分类">
                                <el-option v-for="item in options" :label="item.label" :value="item.value"
                                    :key="item.value" />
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
                            <el-col :span="12">
                                <!-- 占位，保持布局对齐 -->
                            </el-col>
                        </el-row>

                        <el-form-item label="营养建议" prop="suggest">
                            <el-input v-model="foodForm.suggest" type="textarea" rows="3" placeholder="食用建议/营养提示" />
                        </el-form-item>

                        <el-form-item label="食品图片">
                            <Upload @avatarChange="handleImgChange" :avatar="foodForm.img" />
                        </el-form-item>

                        <el-form-item>
                            <el-button type="primary" @click="submitForm">
                                添加食品
                            </el-button>
                        </el-form-item>
                    </el-form>
                </el-card>
            </el-col>

            <!-- 右侧：食品数据概览（真数据） -->
            <el-col :span="14" class="equal-height-col">
                <el-card class="right-card">

                    <div class="tips-section">
                        <div class="section-title">
                            <i class="el-icon-info"></i>
                            填写说明
                        </div>
                        <div class="tips-text">
                            <p>• 食品名称请填写标准名称，如：西兰花、鸡胸肉、燕麦</p>
                            <p>• 营养成分单位均为【每100g】，无需重复填写单位</p>
                            <p>• 图片支持 JPG、PNG 格式，建议比例 9:16</p>
                            <p>• 营养建议可填写适用人群、食用方式、注意事项</p>
                        </div>
                    </div>

                    <div class="overview-header">
                        <h2 style="margin-top: 15px;">食品数据概览</h2>
                    </div>

                    <div class="stat-grid">
                        <div class="stat-item">
                            <div class="icon-box user-icon">
                                <i class="el-icon-menu"></i>
                            </div>
                            <div class="text-group">
                                <div class="label">总食品数</div>
                                <div class="value">{{ totalFood }}</div>
                            </div>
                        </div>

                        <div class="stat-item">
                            <div class="icon-box admin-icon">
                                <i class="el-icon-s-data"></i>
                            </div>
                            <div class="text-group">
                                <div class="label">深色蔬菜</div>
                                <div class="value">{{ categoryCount.vegetable }}</div>
                            </div>
                        </div>

                        <div class="stat-item">
                            <div class="icon-box diet-icon">
                                <i class="el-icon-s-data"></i>
                            </div>
                            <div class="text-group">
                                <div class="label">水果类</div>
                                <div class="value">{{ categoryCount.fruit }}</div>
                            </div>
                        </div>

                        <div class="stat-item">
                            <div class="icon-box add-icon">
                                <i class="el-icon-s-data"></i>
                            </div>
                            <div class="text-group">
                                <div class="label">优质蛋白</div>
                                <div class="value">{{ categoryCount.protein }}</div>
                            </div>
                        </div>
                    </div>

                    <div class="gender-section">
                        <div class="section-title">
                            <i class="el-icon-pie-chart"></i>
                            分类占比
                        </div>
                        <!-- 核心修改：添加滚动容器 -->
                        <div class="progress-scroll-container">
                            <div class="progress-list">
                                <div class="progress-item">
                                    <span class="key">深色蔬菜</span>
                                    <el-progress :percentage="percent.vegetable" stroke-width="14" />
                                </div>
                                <div class="progress-item">
                                    <span class="key">全谷物</span>
                                    <el-progress :percentage="percent.grain" stroke-width="14" />
                                </div>
                                <div class="progress-item">
                                    <span class="key">坚果种子</span>
                                    <el-progress :percentage="percent.nut" stroke-width="14" />
                                </div>
                                <div class="progress-item">
                                    <span class="key">水果</span>
                                    <el-progress :percentage="percent.fruit" stroke-width="14" />
                                </div>
                                <div class="progress-item">
                                    <span class="key">优质蛋白</span>
                                    <el-progress :percentage="percent.protein" stroke-width="14" />
                                </div>
                                <div class="progress-item">
                                    <span class="key">健康油脂</span>
                                    <el-progress :percentage="percent.oil" stroke-width="14" />
                                </div>
                                <div class="progress-item">
                                    <span class="key">调味料</span>
                                    <el-progress :percentage="percent.seasoning" stroke-width="14" />
                                </div>
                                <div class="progress-item">
                                    <span class="key">菌类</span>
                                    <el-progress :percentage="percent.mushroom" stroke-width="14" />
                                </div>
                                <div class="progress-item">
                                    <span class="key">香辛料</span>
                                    <el-progress :percentage="percent.spice" stroke-width="14" />
                                </div>
                                <div class="progress-item">
                                    <span class="key">肉类</span>
                                    <el-progress :percentage="percent.meat" stroke-width="14" />
                                </div>
                                <div class="progress-item">
                                    <span class="key">水产类</span>
                                    <el-progress :percentage="percent.aquatic" stroke-width="14" />
                                </div>
                            </div>
                        </div>
                    </div>

                </el-card>
            </el-col>
        </el-row>
    </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import Upload from '../../components/upload/Upload.vue'
import { ElMessage } from 'element-plus'
import upload from '../../util/upload'
import axios from '../../util/request'
import { useRouter } from 'vue-router'
const router = useRouter()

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

const foodFormRef = ref()
const foodForm = reactive({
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
    img: '',
    file: null,
    status: 1
})

const foodFormRules = reactive({
    name: [{ required: true, message: '请输入食品名称', trigger: 'blur' }],
    category: [{ required: true, message: '请选择食品分类', trigger: 'change' }],
    calorie: [{ required: true, message: '请输入热量', trigger: 'blur' }]
})

const handleImgChange = (file) => {
    foodForm.file = file
    foodForm.img = URL.createObjectURL(file)
}

const submitForm = () => {
    foodFormRef.value.validate(async (valid) => {
        if (valid) {
            let res = await upload('/adminapi/food/add', foodForm)
            if (res.ActionType === 'OK') {
                router.push('/food-manage/foodlist')
            } else {
                ElMessage.error(res.Message)
            }
        }
    })
}

// ==============================================
// 右侧真数据逻辑（已更新）
// ==============================================
const foodList = ref([])
const totalFood = ref(0)
const categoryCount = ref({
    vegetable: 0,
    grain: 0,
    nut: 0,
    fruit: 0,
    protein: 0,
    oil: 0,
    seasoning: 0,
    mushroom: 0,
    spice: 0,
    meat: 0,
    aquatic: 0
})
const percent = ref({
    vegetable: 0,
    grain: 0,
    nut: 0,
    fruit: 0,
    protein: 0,
    oil: 0,
    seasoning: 0,
    mushroom: 0,
    spice: 0,
    meat: 0,
    aquatic: 0
})

// 获取食品列表
const getFoodList = async () => {
    const res = await axios.get('/adminapi/food/list')
    foodList.value = res.data.data || []
    calcStat()
}

// 计算统计
const calcStat = () => {
    const list = foodList.value
    totalFood.value = list.length

    // 按分类统计
    categoryCount.value.vegetable = list.filter(i => i.category === 0).length
    categoryCount.value.grain = list.filter(i => i.category === 1).length
    categoryCount.value.nut = list.filter(i => i.category === 2).length
    categoryCount.value.fruit = list.filter(i => i.category === 3).length
    categoryCount.value.protein = list.filter(i => i.category === 4).length
    categoryCount.value.oil = list.filter(i => i.category === 5).length
    categoryCount.value.seasoning = list.filter(i => i.category === 6).length
    categoryCount.value.mushroom = list.filter(i => i.category === 7).length
    categoryCount.value.spice = list.filter(i => i.category === 8).length
    categoryCount.value.meat = list.filter(i => i.category === 9).length
    categoryCount.value.aquatic = list.filter(i => i.category === 10).length

    // 计算百分比
    const total = totalFood.value || 1
    percent.value.vegetable = Math.round((categoryCount.value.vegetable / total) * 100)
    percent.value.grain = Math.round((categoryCount.value.grain / total) * 100)
    percent.value.nut = Math.round((categoryCount.value.nut / total) * 100)
    percent.value.fruit = Math.round((categoryCount.value.fruit / total) * 100)
    percent.value.protein = Math.round((categoryCount.value.protein / total) * 100)
    percent.value.oil = Math.round((categoryCount.value.oil / total) * 100)
    percent.value.seasoning = Math.round((categoryCount.value.seasoning / total) * 100)
    percent.value.mushroom = Math.round((categoryCount.value.mushroom / total) * 100)
    percent.value.spice = Math.round((categoryCount.value.spice / total) * 100)
    percent.value.meat = Math.round((categoryCount.value.meat / total) * 100)
    percent.value.aquatic = Math.round((categoryCount.value.aquatic / total) * 100)
}

onMounted(() => {
    getFoodList()
})
</script>

<style lang="scss" scoped>
.equal-height-row {
    display: flex;
    flex-wrap: wrap;
    width: 100%;
}

.equal-height-col {
    display: flex;
    flex-direction: column;
    min-width: 0;
}

.left-card,
.right-card {
    flex: 1;
    display: flex;
    flex-direction: column;
    width: 100%;
    min-height: 580px;
    margin-top: -14px;
}

.left-card :deep(.el-card__body) {
    padding: 24px !important;
}

.right-card :deep(.el-card__body) {
    padding: 28px !important;
}

.el-button {
    margin-left: 79px;
}

.left-card {
    border-radius: 12px;
    overflow-y: hidden;
}

.right-card {
    display: flex;
    flex-direction: column;
    padding: 0 10px;
    border-radius: 12px;
    gap: 36px;
    overflow-y: hidden;
}

.card-header {
    font-size: 18px;
    font-weight: 600;
}

.overview-header {
    text-align: center;
    margin-bottom: 28px;
}

.overview-header h2 {
    font-size: 22px;
    font-weight: bold;
}

.stat-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    margin-bottom: 20px;
}

.stat-item {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 20px;
    background: #f8f9fa;
    border-radius: 10px;
}

.icon-box {
    width: 42px;
    height: 42px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    color: #fff;
}

.user-icon {
    background: #409eff;
}

.admin-icon {
    background: #f56c6c;
}

.diet-icon {
    background: #67c23a;
}

.add-icon {
    background: #e6a23c;
}

.text-group {
    flex: 1;
}

.label {
    font-size: 13px;
    color: #666;
}

.value {
    font-size: 20px;
    font-weight: bold;
    color: #333;
}

.tips-section {
    width: 100%;
}

.tips-text {
    background: #f8f9fa;
    padding: 20px;
    border-radius: 10px;
    margin-top: 12px;
}

.tips-text p {
    margin: 0 0 8px 0;
    font-size: 14px;
    color: #333;
    line-height: 1.7;
}

.tips-text p:last-child {
    margin-bottom: 0;
}

.gender-section {
    width: 100%;
    margin-top: 32px;
}

.section-title {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 24px;
    display: flex;
    align-items: center;
    gap: 6px;
}

// 核心新增：滚动容器样式
.progress-scroll-container {
    max-height: 300px; /* 固定最大高度，超出滚动 */
    overflow-y: auto;   /* 垂直滚动 */
    padding-right: 8px; /* 避免滚动条遮挡内容 */
    
    // 美化滚动条（可选）
    &::-webkit-scrollbar {
        width: 6px;
    }
    &::-webkit-scrollbar-track {
        background: #f1f1f1;
        border-radius: 3px;
    }
    &::-webkit-scrollbar-thumb {
        background: #ccc;
        border-radius: 3px;
        &:hover {
            background: #999;
        }
    }
}

.progress-list {
    display: flex;
    flex-direction: column;
    gap: 24px;
}

.progress-item {
    display: grid;
    grid-template-columns: 85px 1fr;
    align-items: center;
    font-size: 14px;
    gap: 16px;
}

.key {
    font-weight: 500;
    color: #333;
}

.left-card :deep(.el-form-item) {
    margin-bottom: 22px;
}

.left-card :deep(.el-textarea__inner) {
    min-height: 80px;
}
</style>