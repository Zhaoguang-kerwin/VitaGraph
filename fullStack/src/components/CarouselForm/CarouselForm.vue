<template>
    <el-form ref="carouselFormRef" :model="carouselForm" :rules="carouselRules" label-width="auto"
        style="margin-top:10px;">
        <el-form-item label="轮播标题" prop="title">
            <el-input v-model="carouselForm.title" placeholder="请输入轮播标题" />
        </el-form-item>
        <el-form-item label="轮播图片" prop="img">
            <Upload @avatarChange="handleCarouselImg" :avatar="carouselForm.img" />
        </el-form-item>
        <el-form-item label="是否显示">
            <el-switch v-model="carouselForm.isShow" :active-value="1" :inactive-value="0" />
        </el-form-item>
        <el-form-item>
            <el-button type="primary" @click="submitCarousel">提交轮播</el-button>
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

// 只保留 2 个：刷新图表 + 切换标签
const emit = defineEmits(['updateChart', 'changeTab'])

const router = useRouter()
const carouselFormRef = ref()

const carouselForm = reactive({
    title: '',
    img: '',
    isShow: 1,
    file: null
})

const carouselRules = {
    title: [{ required: true, message: '请输入轮播标题', trigger: 'blur' }],
    img: [{ required: true, message: '请上传轮播图片', trigger: 'change' }]
}

// 图片上传
const handleCarouselImg = (file) => {
    carouselForm.img = URL.createObjectURL(file)
    carouselForm.file = file
}

// 提交
const submitCarousel = async () => {
    carouselFormRef.value.validate(async (valid) => {
        if (!valid) return

        let res = await upload('/adminapi/carousel/add', carouselForm)

        if (res.ActionType === 'OK') {
            ElMessage.success('轮播添加成功')

            //  只需要刷新图表（自动从数据库取最新数量）
            emit('updateChart')

            // 清空表单
            carouselForm.title = ''
            carouselForm.img = ''
            carouselForm.isShow = 1
            carouselForm.file = null

            // 切换标签
            const currentIndex = props.tabOrder.indexOf(props.activeTab)
            if (currentIndex < props.tabOrder.length - 1) {
                emit('changeTab', props.tabOrder[currentIndex + 1])
            } else {
                router.push('/admin/element-list')
            }
        } else {
            ElMessage.error(res.Message || '添加失败')
        }
    })
}
</script>