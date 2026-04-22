<template>
    <div>
        <el-page-header icon="" title="健康专题管理">
            <template #content>
                <span class="text-large font-600 mr-3"> 专题列表 </span>
            </template>
        </el-page-header>

        <el-card style="margin-top:20px;">
            <!--   顶部筛选栏 -->
            <div style="padding: 10px 0; display: flex; gap: 15px; align-items: center;">
                <span>按专题类型筛选：</span>
                <el-select v-model="filterType" placeholder="全部类型" style="width: 180px" @change="handleFilterChange">
                    <el-option label="全部类型" value="" />
                    <el-option label="养生知识" value="0" />
                    <el-option label="饮食营养" value="1" />
                    <el-option label="运动健身" value="2" />
                    <el-option label="疾病预防" value="3" />
                    <el-option label="心理健康" value="4" />
                    <el-option label="母婴健康" value="5" />
                    <el-option label="老年健康" value="6" />
                </el-select>
            </div>

            <el-table :data="filteredTableData" style="width: 100%">
                <el-table-column prop="title" label="专题标题" />

                <el-table-column label="专题类型">
                    <template #default="scope">
                        <el-tag size="large" effect="dark" type="primary">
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

                <el-table-column label="封面图片">
                    <template #default="scope">
                        <img :src="'http://192.168.3.33:3000/' + scope.row.cover_img"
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
                        <el-popconfirm title="确定删除这个专题吗？" @confirm="handleDelete(scope.row)">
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
        <el-dialog v-model="previewDialogVisible" title="专题详情预览" width="850px">
            <div class="preview-box">
                <div class="preview-item">
                    <label>专题标题：</label>
                    <span>{{ previewData.title }}</span>
                </div>

                <div class="preview-row">
                    <div class="preview-item">
                        <label>专题类型：</label>
                        <el-tag type="primary">{{ typeFormat(previewData.type) }}</el-tag>
                    </div>
                    <div class="preview-item">
                        <label>状态：</label>
                        <el-tag :type="previewData.status === 1 ? 'success' : 'danger'">
                            {{ previewData.status === 1 ? '启用' : '禁用' }}
                        </el-tag>
                    </div>
                    <div class="preview-item">
                        <label>创建时间：</label>
                        <span>{{ formatTime(previewData.create_time) }}</span>
                    </div>
                </div>

                <div class="preview-item">
                    <label>封面图片：</label>
                    <img :src="'http://192.168.3.33:3000/' + previewData.cover_img" class="preview-img" />
                </div>

                <div class="preview-item content-item">
                    <label>专题内容：</label>
                    <div class="content-html" v-html="previewData.content"></div>
                </div>
            </div>

            <template #footer>
                <el-button @click="previewDialogVisible = false">关闭</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { View, Edit, Delete } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import axios from '../../util/request'
import { useRouter } from 'vue-router'

const router = useRouter()
const previewDialogVisible = ref(false)
const previewData = ref({})

const tableData = ref([])
const pageSize = ref(8)
const total = ref(0)
const page = ref(1)

//   筛选条件
const filterType = ref('')

// 类型映射
const typeFormat = (type) => {
    const map = {
        0: '养生知识', 1: '饮食营养', 2: '运动健身', 3: '疾病预防',
        4: '心理健康', 5: '母婴健康', 6: '老年健康'
    }
    return map[type] || '未知'
}

// 时间格式化
const formatTime = (s) => {
    if (!s) return '暂无时间'
    const d = new Date(s)
    return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
}

// 获取列表
const getTableData = async () => {
    const res = await axios.get('/adminapi/topic/list')
    tableData.value = res.data.data || []
    total.value = tableData.value.length
}

// 分页切换
const handleChange = (val) => {
    page.value = val
}

//筛选逻辑
const handleFilterChange = () => {
    page.value = 1 // 重置到第一页
}

//计算属性：筛选 + 分页
const filteredTableData = computed(() => {
    let data = tableData.value
    // 按类型筛选
    if (filterType.value !== '') {
        data = data.filter(item => item.type == filterType.value)
    }
    // 分页
    total.value = data.length
    const start = (page.value - 1) * pageSize.value
    return data.slice(start, start + pageSize.value)
})

// 状态切换
const handleSwitchChange = async (row) => {
    await axios.put('/adminapi/topic/switch', { id: row.id, status: row.status })
    ElMessage.success('状态已更新')
}

// 预览
const handlePreview = (row) => {
    previewData.value = { ...row }
    previewDialogVisible.value = true
}

// 编辑跳转
const handleEdit = (row) => {
    router.push(`/topics-manage/edittopic/${row.id}`)
}

// 删除
const handleDelete = async (row) => {
    await axios.delete(`/adminapi/topic/list/${row.id}`)
    getTableData()
    ElMessage.success('删除成功')
}

onMounted(() => {
    getTableData()
})
</script>

<style lang="scss" scoped>
.preview-box {
    padding: 10px 15px;

    .preview-item {
        margin-bottom: 18px;
        display: flex;
        align-items: flex-start;

        label {
            width: 90px;
            font-weight: 600;
            color: #333;
            flex-shrink: 0;
        }
    }

    .preview-row {
        display: flex;
        gap: 25px;
        margin-bottom: 18px;
    }

    .preview-img {
        width: 160px;
        border-radius: 6px;
        border: 1px solid #eee;
    }

    .content-item {
        flex-direction: column;

        label {
            margin-bottom: 8px;
        }

        .content-html {
            width: 100%;
            padding: 12px;
            background: #f9f9f9;
            border-radius: 6px;
            min-height: 120px;
            line-height: 1.7;
        }
    }
}
</style>