<template>
    <div>
        <el-page-header icon="" title="健康专题管理">
            <template #content>
                <span class="text-large font-600 mr-3"> 编辑健康专题 </span>
            </template>
        </el-page-header>

        <el-row style="margin-top: 20px">
            <el-col :span="24">
                <el-card class="full-card">
                    <template #header>
                        <div class="card-header">编辑专题信息</div>
                    </template>

                    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="auto">
                        <el-form-item label="专题标题" prop="title">
                            <el-input v-model="formData.title" placeholder="请输入标题" />
                        </el-form-item>

                        <el-form-item label="专题类型" prop="type">
                            <el-select v-model="formData.type" placeholder="请选择专题类型">
                                <el-option v-for="item in options" :key="item.value" :label="item.label"
                                    :value="item.value" />
                            </el-select>
                        </el-form-item>

                        <el-form-item label="状态" prop="status">
                            <el-switch v-model="formData.status" active-text="启用" inactive-text="禁用" :active-value="1"
                                :inactive-value="0" />
                        </el-form-item>

                        <el-form-item label="封面图片">
                            <Upload @avatarChange="handleImgChange" :avatar="formData.cover_img" />
                        </el-form-item>

                        <el-form-item label="专题内容" prop="content">
                            <div class="editor-container">
                                <Toolbar :editor="editorRef" :defaultConfig="toolbarConfig" :mode="mode" />
                                <Editor v-model="formData.content" :defaultConfig="editorConfig" :mode="mode"
                                    @onCreated="handleCreated" />
                            </div>
                        </el-form-item>

                        <el-form-item class="btn-group">
                            <el-button type="primary" @click="submitForm">保存修改</el-button>
                            <el-button @click="resetForm">重置</el-button>
                        </el-form-item>
                    </el-form>
                </el-card>
            </el-col>
        </el-row>
    </div>
</template>

<script setup>
import { ref, onMounted, shallowRef, onBeforeUnmount } from 'vue'
import { ElMessage } from 'element-plus'
import axios from '../../util/request'
import { useRoute, useRouter } from 'vue-router'
import '@wangeditor/editor/dist/css/style.css'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import Upload from '../../components/upload/Upload.vue'

const route = useRoute()
const router = useRouter()
const formRef = ref()

// 专题类型选项
const options = [
    { label: '养生知识', value: 0 },
    { label: '饮食营养', value: 1 },
    { label: '运动健身', value: 2 },
    { label: '疾病预防', value: 3 },
    { label: '心理健康', value: 4 },
    { label: '母婴健康', value: 5 },
    { label: '老年健康', value: 6 },
]

// 表单数据
const formData = ref({
    title: '',
    type: '',
    cover_img: '',
    content: '',
    file: null,
    status: 1,
})

// 验证规则
const formRules = ref({
    title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
    type: [{ required: true, message: '请选择类型', trigger: 'change' }],
    content: [{ required: true, message: '请输入内容', trigger: 'blur' }],
})

// 富文本配置
const editorRef = shallowRef()
const mode = ref('default')
const toolbarConfig = ref({})
const editorConfig = ref({
    placeholder: '请输入专题内容...',
})

const handleCreated = (editor) => {
    editorRef.value = editor
}

const getDetail = async () => {
    try {
        const id = route.params.id
        const res = await axios.get(`/adminapi/topic/detail/${id}`)
        let data = res.data.data

        if (Array.isArray(data)) {
            data = data[0] || {}
        }

        formData.value = {
            title: data.title || '',
            type: Number(data.type) || 0,
            cover_img: data.cover_img || '',
            content: data.content || '',
            status: Number(data.status) || 1,
            file: null
        }

        ElMessage.success("数据加载成功")
    } catch (err) {
        ElMessage.error("加载失败")
        console.error(err)
    }
}

// 图片更换
const handleImgChange = (file) => {
    formData.value.file = file
    formData.value.cover_img = URL.createObjectURL(file)
}

// 提交修改
const submitForm = async () => {
    await formRef.value.validate()
    const id = route.params.id

    const fd = new FormData()
    fd.append('title', formData.value.title)
    fd.append('type', formData.value.type)
    fd.append('content', formData.value.content)
    fd.append('status', formData.value.status)

    if (formData.value.file) {
        fd.append('file', formData.value.file)
    }

    try {
        const res = await axios.put(`/adminapi/topic/list/${id}`, fd)
        if (res.data.ActionType === 'OK') {
            ElMessage.success('修改成功')
            router.push('/topics-manage/topicslist')
        }
    } catch (err) {
        ElMessage.error('修改失败')
        console.error(err)
    }
}

// 重置
const resetForm = () => {
    getDetail()
}

onMounted(() => {
    getDetail()
})

onBeforeUnmount(() => {
    const editor = editorRef.value
    if (editor) editor.destroy()
})
</script>

<style lang="scss" scoped>
.full-card {
    border-radius: 12px;
    overflow: hidden;
}

.card-header {
    font-size: 18px;
    font-weight: 600;
}

:deep(.el-form-item) {
    margin-bottom: 22px;
}

.editor-container {
    width: 100%;
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    overflow: hidden;
}

/* 富文本高度 */
:deep(.w-e-box) {
    height: 450px !important;
}

:deep(.w-e-scroll) {
    height: 380px !important;
}

/* 按钮左对齐，和富文本对齐 */
.btn-group {
    padding-left: 80px;
    text-align: left;

    :deep(.el-button) {
        margin-right: 10px;
    }
}
</style>