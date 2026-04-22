<template>
    <el-form ref="noticeFormRef" :model="noticeForm" :rules="noticeRules" label-width="auto" style="margin-top:10px;">
        <el-form-item label="公告标题" prop="title">
            <el-input v-model="noticeForm.title" placeholder="请输入公告标题" />
        </el-form-item>
        <el-form-item label="副标题">
            <el-input v-model="noticeForm.subTitle" placeholder="请输入副标题" />
        </el-form-item>
        <el-form-item label="公告图片" prop="img">
            <Upload @avatarChange="handleNoticeImg" :avatar="noticeForm.img" />
        </el-form-item>
        <el-form-item label="公告内容" prop="content">
            <el-input type="textarea" rows="3" v-model="noticeForm.content" placeholder="请输入内容" />
        </el-form-item>
        <el-form-item label="是否显示">
            <el-switch v-model="noticeForm.isShow" :active-value="1" :inactive-value="0" />
        </el-form-item>
        <el-form-item>
            <el-button type="primary" @click="submitNotice">提交公告</el-button>
        </el-form-item>
    </el-form>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import Upload from '../../components/upload/Upload.vue'
import upload from '../../util/upload'
import { useRouter } from 'vue-router'

const props = defineProps({
    activeTab: String,
    tabOrder: Array
})
import axios from '../../util/request'
const emit = defineEmits(['updateChart', 'changeTab'])
const router = useRouter()

const noticeFormRef = ref()
const noticeForm = reactive({
    title: '',
    subTitle: '',
    img: '',
    content: '',
    isShow: 1,
    file: null
})

const noticeRules = {
    title: [{ required: true, message: '请输入公告标题', trigger: 'blur' }],
    img: [{ required: true, message: '请上传公告图片', trigger: 'change' }],
    content: [{ required: true, message: '请输入内容', trigger: 'blur' }]
}

const handleNoticeImg = (file) => {
    noticeForm.img = URL.createObjectURL(file)
    noticeForm.file = file
}

const submitNotice = async () => {
    noticeFormRef.value.validate(async (valid) => {
        if (!valid) return

        let res = await upload('/adminapi/notice/add', noticeForm)

        if (res.ActionType === 'OK') {
            ElMessage.success('公告添加成功')
            emit('updateChart')

            noticeForm.title = ''
            noticeForm.subTitle = ''
            noticeForm.img = ''
            noticeForm.content = ''
            noticeForm.isShow = 1
            noticeForm.file = null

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