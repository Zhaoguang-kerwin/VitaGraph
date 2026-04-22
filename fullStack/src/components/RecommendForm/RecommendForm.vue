<template>
    <el-form ref="recommendFormRef" :model="recommendForm" :rules="recommendRules" label-width="auto"
        style="margin-top:10px;">
        <el-form-item label="推荐类型" prop="title">
            <el-select v-model="recommendForm.title" placeholder="请选择推荐类型">
                <el-option label="早餐" value="早餐" />
                <el-option label="午餐" value="午餐" />
                <el-option label="晚餐" value="晚餐" />
                <el-option label="水果" value="水果" />
                <el-option label="零食" value="零食" />
            </el-select>
        </el-form-item>

        <el-row :gutter="20">
            <el-col :span="12">
                <el-form-item label="推荐图片" prop="img">
                    <Upload @avatarChange="handleRecommendImg" :avatar="recommendForm.img" />
                </el-form-item>
            </el-col>
            <el-col :span="12">
                <el-form-item label="热量" prop="calorie">
                    <el-input v-model.number="recommendForm.calorie" placeholder="kcal" />
                </el-form-item>
            </el-col>
        </el-row>

        <el-form-item label="建议" prop="suggest">
            <el-input v-model="recommendForm.suggest" placeholder="食用/营养建议" type="textarea" rows="3" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
            <el-input type="textarea" rows="3" v-model="recommendForm.description" placeholder="推荐描述" />
        </el-form-item>
        <el-form-item label="是否显示">
            <el-switch v-model="recommendForm.isShow" :active-value="1" :inactive-value="0" />
        </el-form-item>
        <el-form-item>
            <el-button type="primary" @click="submitRecommend">提交推荐</el-button>
        </el-form-item>
    </el-form>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import Upload from '../../components/upload/Upload.vue'
import upload from '../../util/upload'
import axios from '../../util/request'
const props = defineProps({
    activeTab: String,
    tabOrder: Array
})

const emit = defineEmits(['updateChart', 'changeTab'])
const router = useRouter()

const recommendFormRef = ref()
const recommendForm = reactive({
    title: '',
    img: '',
    calorie: '',
    suggest: '',
    description: '',
    isShow: 1,
    file: null
})

const recommendRules = {
    title: [{ required: true, message: '请选择推荐类型', trigger: 'change' }],
    img: [{ required: true, message: '请上传推荐图片', trigger: 'change' }],
    calorie: [{ required: true, message: '请输入热量', trigger: 'blur' }]
}

const handleRecommendImg = (file) => {
    recommendForm.img = URL.createObjectURL(file)
    recommendForm.file = file
}

const submitRecommend = async () => {
    recommendFormRef.value.validate(async (valid) => {
        if (!valid) return

        let res = await upload('/adminapi/recommend/add', recommendForm)

        if (res.ActionType === 'OK') {
            ElMessage.success('推荐添加成功')
            emit('updateChart')

            // 在这里加跳转确认
            ElMessageBox.confirm('添加成功，是否立即前往元素列表查看？', '提示', {
                confirmButtonText: '前往',
                cancelButtonText: '留在当前页',
                type: 'success'
            }).then(() => {
                // 用户点确定 → 跳转
                router.push('/element-manage/elementlist')
            }).catch(() => {
                // 用户点取消 → 清空表单
                recommendForm.title = ''
                recommendForm.img = ''
                recommendForm.calorie = ''
                recommendForm.suggest = ''
                recommendForm.description = ''
                recommendForm.isShow = 1
            })

        } else {
            ElMessage.error(res.Message || '添加失败')
        }
    })
}
</script>