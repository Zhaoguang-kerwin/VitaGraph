<template>
    <el-form ref="categoryFormRef" :model="categoryForm" :rules="categoryRules" label-width="auto"
        style="margin-top:10px;">
        <el-form-item label="分类名称" prop="name">
            <el-select v-model="categoryForm.name" placeholder="请选择分类名称" style="width: 100%">
                <el-option v-for="item in categoryOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
        </el-form-item>

        <el-form-item label="分类图片" prop="img">
            <Upload @avatarChange="handleCategoryImg" :avatar="categoryForm.img" />
        </el-form-item>

        <el-form-item label="排序序号" prop="sort">
            <el-input-number v-model="categoryForm.sort" :min="0" :step="1" placeholder="请输入排序数字" style="width: 100%" />
        </el-form-item>

        <el-form-item label="是否显示">
            <el-switch v-model="categoryForm.isShow" :active-value="1" :inactive-value="0" />
        </el-form-item>

        <el-form-item>
            <el-button type="primary" @click="submitCategory">提交分类</el-button>
        </el-form-item>
    </el-form>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import Upload from '../../components/upload/Upload.vue'
import upload from '../../util/upload'
import { useRouter } from 'vue-router'
import axios from '../../util/request'
const props = defineProps({
    activeTab: String,
    tabOrder: Array
})

const emit = defineEmits(['updateChart', 'changeTab'])

const router = useRouter()
const categoryFormRef = ref()

// 分类下拉选项（和你截图完全一致）
const categoryOptions = ref([
    { label: '深色蔬菜', value: '深色蔬菜' },
    { label: '全谷物', value: '全谷物' },
    { label: '坚果与种子', value: '坚果与种子' },
    { label: '水果', value: '水果' },
    { label: '优质蛋白', value: '优质蛋白' },
    { label: '健康油脂', value: '健康油脂' },
    { label: '调味料', value: '调味料' },
    { label: '菌类', value: '菌类' },
    { label: '香辛料', value: '香辛料' },
    { label: '肉类', value: '肉类' },
    { label: '水产类', value: '水产类' }
])


// 分类表单
const categoryForm = reactive({
    name: '',
    img: '',
    sort: 0,
    isShow: 1,
    file: null
})

// 校验规则
const categoryRules = {
    name: [{ required: true, message: '请选择分类名称', trigger: 'change' }],
    img: [{ required: true, message: '请上传分类图片', trigger: 'change' }],
    sort: [{ required: true, message: '请输入排序序号', trigger: 'blur' }]
}

// 图片上传
const handleCategoryImg = (file) => {
    categoryForm.img = URL.createObjectURL(file)
    categoryForm.file = file
}

// 提交
const submitCategory = async () => {
    categoryFormRef.value.validate(async (valid) => {
        if (!valid) return

        let res = await upload('/adminapi/category/add', categoryForm)

        if (res.ActionType === 'OK') {
            ElMessage.success('分类添加成功')

            emit('updateChart')

            // 清空表单
            categoryForm.name = ''
            categoryForm.img = ''
            categoryForm.sort = 0
            categoryForm.isShow = 1
            categoryForm.file = null

            // 切换标签
            const currentIndex = props.tabOrder.indexOf(props.activeTab)
            if (currentIndex < props.tabOrder.length - 1) {
                emit('changeTab', props.tabOrder[currentIndex + 1])
            } else {
                router.push('/element-manage/elementlist')
            }
        } else {
            ElMessage.error(res.Message || '添加失败')
        }
    })
}
</script>

<style lang="scss" scoped></style>