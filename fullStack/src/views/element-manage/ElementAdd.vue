<template>
    <div>
        <el-page-header icon="" title="前台管理">
            <template #content>
                <span class="text-large font-600 mr-3"> 添加元素 </span>
            </template>
        </el-page-header>

        <el-row :gutter="20" style="margin-top:20px; display: flex; align-items: stretch;">
            <!-- 左侧：添加内容表单 -->
            <el-col :span="8" style="display: flex; flex-direction: column;">
                <el-card style="flex: 1; display: flex; flex-direction: column;">
                    <template #header>
                        <span>添加内容</span>
                    </template>

                    <div style="flex: 1;">
                        <el-tabs v-model="activeTab" type="card">
                            <el-tab-pane label="添加轮播" name="carousel">
                                <CarouselForm :activeTab="activeTab" :tabOrder="tabOrder" @updateChart="updateChart"
                                    @changeTab="changeTab" />
                            </el-tab-pane>
                            <el-tab-pane label="添加公告" name="notice">
                                <NoticeForm :activeTab="activeTab" :tabOrder="tabOrder" @updateChart="updateChart"
                                    @changeTab="changeTab" />
                            </el-tab-pane>
                            <!-- 新增：添加分类 -->
                            <el-tab-pane label="添加分类" name="category">
                                <CategoryForm :activeTab="activeTab" :tabOrder="tabOrder" @updateChart="updateChart"
                                    @changeTab="changeTab" />
                            </el-tab-pane>
                            <el-tab-pane label="添加推荐" name="recommend">
                                <RecommendForm :activeTab="activeTab" :tabOrder="tabOrder" @updateChart="updateChart"
                                    @changeTab="changeTab" />
                            </el-tab-pane>
                        </el-tabs>
                    </div>
                </el-card>
            </el-col>

            <!-- 中间：温馨提示 + 公告预览 -->
            <el-col :span="8" style="display: flex; flex-direction: column;">
                <div style="flex: 1; display: flex; flex-direction: column; gap: 20px;">
                    <el-card>
                        <template #header>
                            <span>温馨提示</span>
                        </template>
                        <div class="tips">
                            <p>• 轮播图建议尺寸 750×350，显示更美观</p>
                            <p>• 公告内容简洁明了，便于用户快速阅读</p>
                            <p>• 推荐类型分为早餐、午餐、晚餐、水果、零食</p>
                            <p>• 分类需上传分类图片，用于前台展示</p>
                            <p>• 开关控制是否在前台展示该内容</p>
                        </div>
                    </el-card>

                    <el-card style="flex:1; overflow:hidden;">
                        <template #header>
                            <span>近期公告预览</span>
                        </template>

                        <div v-if="!noticeList.length" style="padding:20px">
                            <el-empty description="暂无公告" />
                        </div>

                        <div v-else class="notice-scroll" @mouseenter="pauseScroll" @mouseleave="startScroll">
                            <div class="notice-list" :style="{ top: -offset + 'px' }">
                                <div class="notice-item" v-for="item in displayList" :key="item.id">
                                    <div class="notice-img">
                                        <img :src="'http://192.168.3.33:3000/' + item.img" alt="" />
                                    </div>
                                    <div class="notice-info">
                                        <div class="notice-title">{{ item.title }}</div>
                                        <div class="notice-sub-title" v-if="item.subTitle">{{ item.subTitle }}</div>
                                        <div class="notice-desc">{{ item.content?.slice(0, 30) || '暂无内容' }}</div>
                                        <div class="notice-bottom">
                                            <span class="notice-time">{{ formatTime(item.create_time) }}</span>
                                            <span class="notice-status" :class="item.is_show ? 'enable' : 'disable'">
                                                {{ item.is_show ? '已启用' : '已禁用' }}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </el-card>
                </div>
            </el-col>

            <!-- 右侧：数据统计 -->
            <el-col :span="8" style="display: flex; flex-direction: column;">
                <el-card style="flex: 1; display: flex; flex-direction: column;">
                    <template #header>
                        <span>数据统计</span>
                    </template>
                    <div ref="chartRef" style="width:100%;height:260px;margin-bottom:20px;"></div>
                    <div style="flex:1;">
                        <div class="info-item"><span>轮播图数量</span><span class="num">{{ carouselCount }}</span></div>
                        <div class="info-item"><span>公告数量</span><span class="num">{{ noticeCount }}</span></div>
                        <div class="info-item"><span>推荐数量</span><span class="num">{{ recommendCount }}</span></div>
                        <div class="info-item"><span>分类数量</span><span class="num">{{ categoryCount }}</span></div>
                        <div class="info-item"><span>已启用</span><span class="num">{{ showCount }}</span></div>
                        <div class="info-item"><span>已禁用</span><span class="num">{{ hideCount }}</span></div>
                    </div>
                </el-card>
            </el-col>
        </el-row>

        <el-row style="margin-top:20px;">
            <el-col :span="24">
                <el-card class="footer-card">
                    <div class="footer-content">
                        <div class="footer-left">
                            <span>© 2026 VitaGraph 营养视界后台管理系统</span>
                            <span class="footer-divider">|</span>
                            <span>版本 v1.0.1</span>
                        </div>
                        <div class="footer-right">
                            <el-button type="primary" text @click="goToElementList">元素列表</el-button>
                            <el-button type="primary" text @click="refreshAllData">刷新数据</el-button>
                            <el-button type="primary" text @click="goToHome">返回首页</el-button>
                        </div>
                    </div>
                </el-card>
            </el-col>
        </el-row>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import axios from '../../util/request'
import { useRouter } from 'vue-router'
import CarouselForm from '../../components/CarouselForm/CarouselForm.vue'
import NoticeForm from '../../components/NoticeForm/NoticeForm.vue'
import RecommendForm from '../../components/RecommendForm/RecommendForm.vue'
//  引入分类表单
import CategoryForm from '../../components/CategorySelect/CategorySelect.vue'
import { ElMessage } from 'element-plus'

const router = useRouter()
const activeTab = ref('carousel')
// 加入分类标签
const tabOrder = ['carousel', 'notice', 'category', 'recommend']

const carouselCount = ref(0)
const noticeCount = ref(0)
const recommendCount = ref(0)
const categoryCount = ref(0) // 分类数量
const showCount = ref(0)
const hideCount = ref(0)
const noticeList = ref([])

// 统一加载所有真实数量
const loadAllCount = async () => {
    try {
        // 轮播
        const carRes = await axios.get('/adminapi/carousel/list')
        const carList = carRes.data.data || []
        carouselCount.value = carList.length

        // 公告
        const noticeRes = await axios.get('/adminapi/notice/list')
        noticeList.value = noticeRes.data.data || []
        noticeCount.value = noticeList.value.length

        // 推荐
        const recRes = await axios.get('/adminapi/recommend/list')
        const recList = recRes.data.data || []
        recommendCount.value = recList.length

        // 分类
        const cateRes = await axios.get('/adminapi/category/list')
        const cateList = cateRes.data.data || []
        categoryCount.value = cateList.length

        // 总启用、禁用
        let show = 0, hide = 0
        carList.forEach(i => i.is_show == 1 ? show++ : hide++)
        noticeList.value.forEach(i => i.is_show == 1 ? show++ : hide++)
        recList.forEach(i => i.is_show == 1 ? show++ : hide++)
        cateList.forEach(i => i.is_show == 1 ? show++ : hide++)

        showCount.value = show
        hideCount.value = hide
    } catch (e) {
        console.error(e)
    }
}

// 无缝滚动
const ITEM_HEIGHT = 76
const displayList = computed(() => [...noticeList.value, ...noticeList.value])
const offset = ref(0)
let timer = null

const startScroll = () => {
    if (timer) clearInterval(timer)
    timer = setInterval(() => {
        offset.value++
        if (offset.value >= noticeList.value.length * ITEM_HEIGHT) {
            offset.value = 0
        }
    }, 40)
}

const pauseScroll = () => {
    clearInterval(timer)
}

// 时间格式化
const formatTime = (s) => {
    if (!s) return '暂无时间'
    const d = new Date(s)
    return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
}

// 图表
const chartRef = ref(null)
let myChart = null

const changeTab = (tab) => {
    activeTab.value = tab
}

onMounted(async () => {
    await loadAllCount()

    myChart = echarts.init(chartRef.value)
    myChart.setOption({
        tooltip: { trigger: 'axis' },
        //  X 轴加入分类
        xAxis: { type: 'category', data: ['轮播', '公告', '推荐', '分类'] },
        yAxis: { type: 'value' },
        series: [{
            //  图表数据加入分类数量
            data: [carouselCount.value, noticeCount.value, recommendCount.value, categoryCount.value],
            type: 'bar',
            itemStyle: { color: '#409eff' }
        }]
    })

    startScroll()
})

const updateChart = () => {
    loadAllCount().then(() => {
        myChart?.setOption({
            series: [{
                data: [carouselCount.value, noticeCount.value, recommendCount.value, categoryCount.value]
            }]
        })
    })
}

// 底部按钮功能
const goToElementList = () => {
    router.push('/element-manage/elementlist')
}

const refreshAllData = () => {
    loadAllCount().then(() => {
        updateChart()
        ElMessage.success('数据刷新成功')
    })
}

const goToHome = () => {
    router.push('/home')
}

onUnmounted(() => {
    pauseScroll()
    myChart?.dispose()
})
</script>

<style lang="scss" scoped>
.tips {
    padding: 12px;

    p {
        margin: 0 0 6px;
        font-size: 14px;
    }
}

.notice-scroll {
    height: 304px;
    overflow: hidden;
    position: relative;
}

.notice-list {
    position: absolute;
    width: 100%;
}

.notice-item {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 76px;
    padding: 6px 0;
    border-bottom: 1px solid #f0f0f0;

    .notice-img img {
        width: 100px;
        height: 70px;
        object-fit: cover;
        border-radius: 4px;
        flex-shrink: 0;
    }

    .notice-info {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: space-between;

        .notice-title {
            font-weight: 600;
            font-size: 14px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        .notice-sub-title {
            font-size: 12px;
            color: #888;
            margin: 2px 0;
        }

        .notice-desc {
            font-size: 12px;
            color: #666;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        .notice-bottom {
            display: flex;
            justify-content: space-between;
            font-size: 12px;
        }

        .notice-time {
            color: #999;
        }

        .notice-status {
            padding: 2px 6px;
            border-radius: 10px;
            font-size: 12px;
        }

        .notice-status.enable {
            background: #e6f7ff;
            color: #409eff;
        }

        .notice-status.disable {
            background: #f5f5f5;
            color: #999;
        }
    }
}

.info-item {
    display: flex;
    justify-content: space-between;
    padding: 15px 10px;
    font-size: 15px;
    border-bottom: 1px solid #f0f0f0;

    &:last-child {
        border-bottom: none;
    }
}

.num {
    font-weight: bold;
    color: #409eff;
}

.footer-card {
    padding: 16px 20px;
    background: #fafafa;
    border: none;
    box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.05);
}

.footer-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: #666;
    font-size: 14px;
}

.footer-left {
    display: flex;
    align-items: center;
    gap: 12px;
}

.footer-divider {
    color: #dcdcdc;
}

.footer-right {
    display: flex;
    gap: 16px;
}
</style>