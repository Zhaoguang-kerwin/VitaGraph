<template>
    <div>
        <el-page-header icon="" title="前台管理">
            <template #content>
                <span class="text-large font-600 mr-3"> 元素列表 </span>
            </template>
        </el-page-header>

        <!-- 类型筛选栏 -->
        <el-card style="margin-top:20px; padding-bottom:0;">
            <div style="display:flex; gap:12px; margin-bottom:15px;">
                <el-radio-group v-model="typeFilter" size="default" @change="getTableData">
                    <el-radio label="all">全部</el-radio>
                    <el-radio label="carousel">轮播图</el-radio>
                    <el-radio label="notice">公告</el-radio>
                    <el-radio label="recommend">推荐食品</el-radio>
                    <!-- 👇 新增分类筛选 -->
                    <el-radio label="category">分类</el-radio>
                </el-radio-group>
            </div>
        </el-card>

        <el-card style="margin-top:20px;">
            <el-table :data="tableDataPage" style="width: 100%">
                <el-table-column prop="title" label="元素标题" />

                <el-table-column label="元素类型">
                    <template #default="scope">
                        <el-tag size="large" effect="dark" :type="scope.row.type === 'carousel' ? 'primary' :
                            scope.row.type === 'notice' ? 'success' :
                                scope.row.type === 'recommend' ? 'warning' : 'info'
                            ">
                            {{ typeFormat(scope.row.type) }}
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
                        <img :src="'http://http://192.168.3.33:3000/:3000' + scope.row.img"
                            style="object-fit:contain; width:50px; height:50px; border-radius:4px;" />
                    </template>
                </el-table-column>

                <el-table-column label="创建时间">
                    <template #default="scope">
                        {{ formatTime(scope.row.create_time) }}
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

        <!-- 预览弹窗 -->
        <el-dialog v-model="previewDialogVisible" title="元素详情预览" width="700px">
            <el-descriptions :column="2" border>
                <el-descriptions-item label="标题">{{ previewData.title }}</el-descriptions-item>
                <el-descriptions-item label="元素类型">{{ typeFormat(previewData.type) }}</el-descriptions-item>
                <el-descriptions-item label="启用状态">
                    <el-tag :type="previewData.status === 1 ? 'success' : 'danger'">
                        {{ previewData.status === 1 ? '启用' : '禁用' }}
                    </el-tag>
                </el-descriptions-item>
                <el-descriptions-item label="创建时间">{{ formatTime(previewData.create_time) }}</el-descriptions-item>
                <el-descriptions-item label="图片">
                    <img :src="'http://http://192.168.3.33:3000/:3000' + previewData.img" style="width:120px;" />
                </el-descriptions-item>

                <!-- 公告独有字段 -->
                <el-descriptions-item label="副标题" v-if="previewData.type === 'notice'">
                    {{ previewData.subTitle || '无' }}
                </el-descriptions-item>
                <el-descriptions-item label="公告内容" :span="2" v-if="previewData.type === 'notice'">
                    {{ previewData.content || '无' }}
                </el-descriptions-item>

                <!-- 推荐独有字段 -->
                <el-descriptions-item label="热量" v-if="previewData.type === 'recommend'">
                    {{ previewData.calorie }} kcal
                </el-descriptions-item>
                <el-descriptions-item label="营养建议" v-if="previewData.type === 'recommend'">
                    {{ previewData.suggest || '无' }}
                </el-descriptions-item>
                <el-descriptions-item label="描述" :span="2" v-if="previewData.type === 'recommend'">
                    {{ previewData.description || '无' }}
                </el-descriptions-item>

                <!-- 分类独有字段 -->
                <el-descriptions-item label="排序序号" v-if="previewData.type === 'category'">
                    {{ previewData.sort }}
                </el-descriptions-item>
            </el-descriptions>

            <template #footer>
                <el-button @click="previewDialogVisible = false">关闭</el-button>
            </template>
        </el-dialog>

        <!-- 编辑弹窗（支持更换图片） -->
        <el-dialog v-model="editDialogVisible" :title="editTitle" width="600px">
            <el-form ref="editFormRef" :model="editForm" label-width="auto" style="margin-top:10px;">

                <!-- 轮播编辑 -->
                <template v-if="editForm.type === 'carousel'">
                    <el-form-item label="轮播标题">
                        <el-input v-model="editForm.title" />
                    </el-form-item>
                    <el-form-item label="当前图片">
                        <img :src="'http://http://192.168.3.33:3000/:3000/' + editForm.img" style="max-height:150px;" />
                    </el-form-item>
                    <el-form-item label="更换图片">
                        <el-upload :auto-upload="false" :on-change="handleFileChange" accept="image/*">
                            <el-button type="primary">选择新图片</el-button>
                        </el-upload>
                    </el-form-item>
                </template>

                <!-- 公告编辑 -->
                <template v-else-if="editForm.type === 'notice'">
                    <el-form-item label="公告标题">
                        <el-input v-model="editForm.title" />
                    </el-form-item>
                    <el-form-item label="副标题">
                        <el-input v-model="editForm.subTitle" />
                    </el-form-item>
                    <el-form-item label="当前图片">
                        <img :src="'http://http://192.168.3.33:3000/:3000/' + editForm.img" style="max-height:150px;" />
                    </el-form-item>
                    <el-form-item label="更换图片">
                        <el-upload :auto-upload="false" :on-change="handleFileChange" accept="image/*">
                            <el-button type="primary">选择新图片</el-button>
                        </el-upload>
                    </el-form-item>
                    <el-form-item label="公告内容">
                        <el-input type="textarea" rows="4" v-model="editForm.content" />
                    </el-form-item>
                </template>

                <!-- 推荐编辑 -->
                <template v-else-if="editForm.type === 'recommend'">
                    <el-form-item label="推荐类型">
                        <el-select v-model="editForm.title">
                            <el-option label="早餐" value="早餐" />
                            <el-option label="午餐" value="午餐" />
                            <el-option label="晚餐" value="晚餐" />
                            <el-option label="水果" value="水果" />
                            <el-option label="零食" value="零食" />
                        </el-select>
                    </el-form-item>
                    <el-form-item label="当前图片">
                        <img :src="'http://192.168.3.33:3000/' + editForm.img" style="max-height:120px;" />
                    </el-form-item>
                    <el-form-item label="更换图片">
                        <el-upload :auto-upload="false" :on-change="handleFileChange" accept="image/*">
                            <el-button type="primary">选择新图片</el-button>
                        </el-upload>
                    </el-form-item>
                    <el-form-item label="热量">
                        <el-input v-model.number="editForm.calorie" placeholder="kcal" />
                    </el-form-item>
                    <el-form-item label="营养建议">
                        <el-input type="textarea" rows="3" v-model="editForm.suggest" />
                    </el-form-item>
                    <el-form-item label="描述">
                        <el-input type="textarea" rows="3" v-model="editForm.description" />
                    </el-form-item>
                </template>

                <!-- 分类编辑 -->
                <template v-else-if="editForm.type === 'category'">
                    <el-form-item label="分类名称">
                        <el-select v-model="editForm.title" style="width:100%">
                            <el-option label="深色蔬菜" value="深色蔬菜" />
                            <el-option label="全谷物" value="全谷物" />
                            <el-option label="坚果与种子" value="坚果与种子" />
                            <el-option label="水果" value="水果" />
                            <el-option label="优质蛋白" value="优质蛋白" />
                            <el-option label="健康油脂" value="健康油脂" />
                        </el-select>
                    </el-form-item>
                    <el-form-item label="排序序号">
                        <el-input-number v-model="editForm.sort" :min="0" style="width:100%" />
                    </el-form-item>
                    <el-form-item label="当前图片">
                        <img :src="'http://192.168.3.33:3000/' + editForm.img" style="max-height:150px;" />
                    </el-form-item>
                    <el-form-item label="更换图片">
                        <el-upload :auto-upload="false" :on-change="handleFileChange" accept="image/*">
                            <el-button type="primary">选择新图片</el-button>
                        </el-upload>
                    </el-form-item>
                </template>

                <el-form-item label="是否显示">
                    <el-switch v-model="editForm.status" :active-value="1" :inactive-value="0" />
                </el-form-item>
            </el-form>

            <template #footer>
                <el-button @click="editDialogVisible = false">取消</el-button>
                <el-button type="primary" @click="handleEditSubmit">保存修改</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { View, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import axios from '../../util/request'

const previewDialogVisible = ref(false)
const previewData = ref({})

const editDialogVisible = ref(false)
const editForm = ref({})
const editFormRef = ref(null)
const uploadFile = ref(null)

const editTitle = computed(() => {
    const t = {
        carousel: '编辑轮播',
        notice: '编辑公告',
        recommend: '编辑推荐',
        category: '编辑分类' // 新增
    }
    return t[editForm.value?.type] || '编辑'
})

// 选择图片
const handleFileChange = (file) => {
    uploadFile.value = file.raw
    ElMessage.success('已选择图片，保存时一起上传')
}

const typeFilter = ref('all')
const tableData = ref([])
const filteredData = ref([])
const pageSize = ref(8)
const total = ref(0)
const page = ref(1)

const typeFormat = (type) => {
    const map = {
        carousel: '轮播图',
        notice: '公告',
        recommend: '推荐食品',
        category: '营养分类' // 新增
    }
    return map[type] || type
}

const formatTime = (s) => {
    if (!s) return '暂无时间'
    const d = new Date(s)
    return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
}

const getTableData = async () => {
    try {
        const [carRes, noticeRes, recRes, cateRes] = await Promise.all([
            axios.get('/adminapi/carousel/list'),
            axios.get('/adminapi/notice/list'),
            axios.get('/adminapi/recommend/list'),
            axios.get('/adminapi/category/list') // 新增
        ])

        const carList = (carRes.data.data || []).map(item => ({
            ...item,
            type: 'carousel',
            status: item.is_show,
            title: item.title
        }))
        const noticeList = (noticeRes.data.data || []).map(item => ({
            ...item,
            type: 'notice',
            status: item.is_show,
            title: item.title
        }))
        const recList = (recRes.data.data || []).map(item => ({
            ...item,
            type: 'recommend',
            status: item.is_show,
            title: item.title
        }))
        // 👇 分类列表处理
        const cateList = (cateRes.data.data || []).map(item => ({
            ...item,
            type: 'category',
            status: item.is_show,
            title: item.name // 分类用 name 显示为标题
        }))

        let allData = [...carList, ...noticeList, ...recList, ...cateList]

        if (typeFilter.value !== 'all') {
            allData = allData.filter(item => item.type === typeFilter.value)
        }

        filteredData.value = allData
        total.value = filteredData.value.length
        page.value = 1
    } catch (err) {
        console.error(err)
    }
}

const handleChange = (val) => {
    page.value = val
}

const tableDataPage = computed(() => {
    const start = (page.value - 1) * pageSize.value
    return filteredData.value.slice(start, start + pageSize.value)
})

const handleSwitchChange = async (row) => {
    try {
        let url = ''
        if (row.type === 'carousel') url = '/adminapi/carousel/switch'
        if (row.type === 'notice') url = '/adminapi/notice/switch'
        if (row.type === 'recommend') url = '/adminapi/recommend/switch'
        if (row.type === 'category') url = '/adminapi/category/switch' // 新增

        await axios.put(url, { id: row.id, is_show: row.status })
        ElMessage.success('状态已更新')
    } catch (e) {
        ElMessage.error('操作失败')
    }
}

const handlePreview = (row) => {
    previewData.value = { ...row }
    previewDialogVisible.value = true
}

const handleEdit = (row) => {
    uploadFile.value = null
    editForm.value = { ...row }
    editDialogVisible.value = true
}

// 统一提交：文字 + 图片
const handleEditSubmit = async () => {
    try {
        const { id, type, status, ...data } = editForm.value
        let url = ''
        if (type === 'carousel') url = `/adminapi/carousel/list/${id}`
        if (type === 'notice') url = `/adminapi/notice/list/${id}`
        if (type === 'recommend') url = `/adminapi/recommend/list/${id}`
        if (type === 'category') url = `/adminapi/category/list/${id}` // 新增

        const formData = new FormData()
        formData.append('id', id)
        formData.append('is_show', status)

        // 分类：name 字段
        if (type === 'category') {
            formData.append('name', data.title || '')
            formData.append('sort', data.sort || 0)
        } else {
            formData.append('title', data.title || '')
        }

        // 公告字段
        if (data.subTitle !== undefined) formData.append('subTitle', data.subTitle)
        if (data.content !== undefined) formData.append('content', data.content)
        // 推荐字段
        if (data.calorie !== undefined) formData.append('calorie', data.calorie)
        if (data.suggest !== undefined) formData.append('suggest', data.suggest)
        if (data.description !== undefined) formData.append('description', data.description)

        // 上传图片
        if (uploadFile.value) {
            formData.append('file', uploadFile.value)
        }

        await axios.put(url, formData)
        await getTableData()
        editDialogVisible.value = false
        ElMessage.success('修改成功')
    } catch (e) {
        ElMessage.error('修改失败')
        console.error(e)
    }
}

const handleDelete = async (row) => {
    try {
        let url = ''
        if (row.type === 'carousel') url = `/adminapi/carousel/list/${row.id}`
        if (row.type === 'notice') url = `/adminapi/notice/list/${row.id}`
        if (row.type === 'recommend') url = `/adminapi/recommend/list/${row.id}`
        if (row.type === 'category') url = `/adminapi/category/list/${row.id}` // 新增

        await axios.delete(url)
        getTableData()
        ElMessage.success('删除成功')
    } catch (e) {
        ElMessage.error('删除失败')
    }
}

onMounted(() => {
    getTableData()
})
</script>

<style lang="scss" scoped></style>