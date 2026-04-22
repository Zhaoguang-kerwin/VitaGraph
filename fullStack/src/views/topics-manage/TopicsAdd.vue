<template>
    <div>
        <el-page-header icon="" title="健康专题管理">
            <template #content>
                <span class="text-large font-600 mr-3"> 添加健康专题 </span>
            </template>
        </el-page-header>

        <el-row style="margin-top:20px;">
            <el-col :span="24">
                <el-card class="full-card">
                    <template #header>
                        <div class="card-header">
                            <span>新增健康专题信息</span>
                        </div>
                    </template>

                    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="auto">

                        <el-form-item label="专题标题" prop="title">
                            <el-input v-model="formData.title" placeholder="请输入健康专题标题" />
                        </el-form-item>

                        <!-- 专题类型下拉框 -->
                        <el-form-item label="专题类型" prop="type">
                            <el-select v-model="formData.type" placeholder="请选择专题类型">
                                <el-option v-for="item in options" :label="item.label" :value="item.value"
                                    :key="item.value" />
                            </el-select>
                        </el-form-item>

                        <!--  启用状态（开关）-->
                        <el-form-item label="状态" prop="status">
                            <el-switch v-model="formData.status" active-text="启用" inactive-text="禁用" :active-value="1"
                                :inactive-value="0" />
                        </el-form-item>

                        <el-form-item label="封面图片">
                            <Upload @avatarChange="handleImgChange" :avatar="formData.coverImg" />
                        </el-form-item>

                        <el-form-item label="专题内容" prop="content">
                            <div class="editor-container">
                                <Toolbar :editor="editorRef" :defaultConfig="toolbarConfig" :mode="mode" />
                                <Editor v-model="formData.content" :defaultConfig="editorConfig" :mode="mode"
                                    @onCreated="handleCreated" />
                            </div>
                        </el-form-item>

                        <el-form-item>
                            <el-button type="primary" @click="submitForm"> 提交专题 </el-button>
                            <el-button @click="resetForm">重置</el-button>
                        </el-form-item>

                    </el-form>
                </el-card>
            </el-col>
        </el-row>
    </div>
</template>

<script setup>
import { ref, shallowRef, onBeforeUnmount } from 'vue'
import { ElMessage } from 'element-plus'
import '@wangeditor/editor/dist/css/style.css'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import Upload from '../../components/upload/Upload.vue'
import upload from '../../util/upload'
import { useRouter } from 'vue-router'
const router = useRouter()

// 专题类型下拉选项
const options = [
    { label: '养生知识', value: 0 },
    { label: '饮食营养', value: 1 },
    { label: '运动健身', value: 2 },
    { label: '疾病预防', value: 3 },
    { label: '心理健康', value: 4 },
    { label: '母婴健康', value: 5 },
    { label: '老年健康', value: 6 }
]

const formRef = ref()
const formData = ref({
    title: '',
    type: '',
    coverImg: '',
    content: '',
    file: null,
    status: 1 //  默认启用
})

const formRules = ref({
    title: [{ required: true, message: '请输入专题标题', trigger: 'blur' }],
    type: [{ required: true, message: '请选择专题类型', trigger: 'change' }],
    coverImg: [{ required: true, message: '请上传封面图片', trigger: 'change' }],
    content: [{ required: true, message: '请填写专题内容', trigger: 'blur' }]
})

// 图片上传
const handleImgChange = (file) => {
    formData.value.file = file
    formData.value.coverImg = URL.createObjectURL(file)
}

// 富文本
const editorRef = shallowRef()
const mode = ref('default')
const toolbarConfig = ref({})
const editorConfig = ref({
    placeholder: '请输入健康专题详细内容...',
    height: 450
})

const handleCreated = (editor) => {
    editorRef.value = editor
}

onBeforeUnmount(() => {
    const editor = editorRef.value
    if (editor) editor.destroy()
})

// 提交
const submitForm = () => {
    formRef.value.validate(async (valid) => {
        if (!valid) return
        let res = await upload('/adminapi/topic/add', formData.value)
        if (res.ActionType === 'OK') {
            ElMessage.success('添加成功！')
            router.push('/topics-manage/topicslist')
        } else {
            ElMessage.error(res.Message)
        }
    })
}

// 重置
const resetForm = () => {
    formRef.value.resetFields()
    formData.value.coverImg = ''
    formData.value.file = null
    formData.value.status = 1 // 重置恢复默认
}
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

    :deep(.w-e-toolbar) {
        border-bottom: 1px solid #dcdfe6 !important;
    }

    :deep(.w-e-text-container) {
        height: 450px !important;
        width: 100% !important;
    }
}

.el-button {
    margin-left: 79px;
}
</style>