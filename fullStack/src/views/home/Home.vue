<template>
    <div>
        <el-page-header icon="" title="VitaGraph 营养视界后台系统">
            <template #content>
                <span class="text-large font-600 mr-3"> 首页 </span>
            </template>
        </el-page-header>

        <!-- 左右分栏容器：高度对齐关键 -->
        <el-row :gutter="20" class="row-full-height">
            <!-- 左侧：原有内容 -->
            <el-col :span="14" class="col-full-height">
                <el-card class="box-card welcome-card" style="margin-top: 20px;">
                    <el-row>
                        <el-col :span="4">
                            <el-avatar :size="80" :src="avatarUrl" />
                        </el-col>
                        <el-col :span="20">
                            <h3 style="line-height: 80px;">欢迎 {{ store.userInfo?.username || '管理员' }} 回来,{{ welcomeText
                            }}</h3>
                        </el-col>
                    </el-row>
                </el-card>

                <el-card class="box-card data-card-wrapper" style="margin-top: 20px;">
                    <div class="panel-title">数据概览 & 快捷操作</div>

                    <el-row :gutter="16">
                        <el-col :span="12">
                            <el-card shadow="hover" class="data-card">
                                <div class="card-content">
                                    <div class="card-icon blue">
                                        <el-icon>
                                            <User />
                                        </el-icon>
                                    </div>
                                    <div class="card-text">
                                        <span>用户管理</span>
                                        <p>{{ userCount }}</p>
                                    </div>
                                </div>
                            </el-card>
                        </el-col>

                        <el-col :span="12">
                            <el-card shadow="hover" class="data-card">
                                <div class="card-content">
                                    <div class="card-icon green">
                                        <el-icon>
                                            <Food />
                                        </el-icon>
                                    </div>
                                    <div class="card-text">
                                        <span>食品管理</span>
                                        <p>{{ foodCount }}</p>
                                    </div>
                                </div>
                            </el-card>
                        </el-col>

                        <el-col :span="12" style="margin-top: 16px;">
                            <el-card shadow="hover" class="data-card">
                                <div class="card-content">
                                    <div class="card-icon orange">
                                        <el-icon>
                                            <View />
                                        </el-icon>
                                    </div>
                                    <div class="card-text">
                                        <span>前台管理</span>
                                        <p>{{ elementCount }}</p>
                                    </div>
                                </div>
                            </el-card>
                        </el-col>

                        <el-col :span="12" style="margin-top: 16px;">
                            <el-card shadow="hover" class="data-card">
                                <div class="card-content">
                                    <div class="card-icon red">
                                        <el-icon>
                                            <Warning />
                                        </el-icon>
                                    </div>
                                    <div class="card-text">
                                        <span>未上传元素</span>
                                        <p>{{ noImgCount }}</p>
                                    </div>
                                </div>
                            </el-card>
                        </el-col>
                    </el-row>

                    <div style="margin-top: 20px;">
                        <div class="sub-title">快捷操作</div>
                        <el-row :gutter="12">
                            <el-col :span="6">
                                <!-- 新增食品 -->
                                <el-button type="primary" round block size="default" @click="toAddFood">
                                    <el-icon>
                                        <Plus />
                                    </el-icon>新增食品
                                </el-button>
                            </el-col>
                            <el-col :span="6">
                                <!-- 添加轮播 -->
                                <el-button type="success" round block size="default" @click="toAddBanner">
                                    <el-icon>
                                        <CirclePlus />
                                    </el-icon>添加轮播
                                </el-button>
                            </el-col>

                            <!-- 只有管理员可见可用 -->
                            <el-col :span="6">
                                <!--  用户管理 -->
                                <el-button type="warning" round block size="default"
                                    :disabled="store.userInfo?.username !== 'admin'" @click="toUserList">
                                    <el-icon>
                                        <UserFilled />
                                    </el-icon>
                                    用户管理
                                </el-button>
                            </el-col>

                            <el-col :span="6">
                                <!-- 个人中心 -->
                                <el-button type="info" round block size="default" @click="toCenter">
                                    <el-icon>
                                        <User />
                                    </el-icon>个人中心
                                </el-button>
                            </el-col>
                        </el-row>
                    </div>

                    <el-card style="margin-top: 16px;" shadow="hover">
                        <div style="display:flex;align-items:center;">
                            <el-icon color="#409eff" style="margin-right:10px;">
                                <Bell />
                            </el-icon>
                            <span>今日营养小贴士：多吃深色蔬菜，补充维生素与膳食纤维！</span>
                        </div>
                    </el-card>
                </el-card>
            </el-col>

            <el-col :span="10" class="col-full-height">
                <el-card class="box-card chart-card" style="margin-top: 20px;">
                    <div class="panel-title">数据可视化</div>
                    <div class="chart-container">
                        <div ref="pieChartRef" class="chart-item"></div>
                        <div ref="lineChartRef" class="chart-item"></div>
                    </div>
                </el-card>
            </el-col>
        </el-row>
    </div>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted, nextTick } from 'vue'
import userStore from '../../store/userStore'
import { useRouter } from 'vue-router'
import {
    User, Food, View, Warning,
    Plus, CirclePlus, UserFilled, Bell
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import axios from '../../util/request'

const store = userStore()
const router = useRouter()

const welcomeText = computed(() =>
    new Date().getHours() < 12
        ? '上午好，一天一杯咖啡，要元气满满呦！'
        : '到下午啦，如果你还没有吃饭，停下手里的活，好好吃饭。'
)

const userCount = ref(0)
const foodCount = ref(0)
const elementCount = ref(0)
const noImgCount = ref(0)

const getRealCount = async () => {
    try {
        // 用户总数
        const userRes = await axios.get('/adminapi/user/list')
        userCount.value = userRes.data.data?.length || 0

        // 食品总数
        const foodRes = await axios.get('/adminapi/food/list')
        foodCount.value = foodRes.data.data?.length || 0

        // 轮播+公告+推荐 总数
        const [carRes, noticeRes, recRes] = await Promise.all([
            axios.get('/adminapi/carousel/list'),
            axios.get('/adminapi/notice/list'),
            axios.get('/adminapi/recommend/list')
        ])
        const car = carRes.data.data || []
        const notice = noticeRes.data.data || []
        const rec = recRes.data.data || []
        elementCount.value = car.length + notice.length + rec.length

        // 没有图片的元素数量
        noImgCount.value = [...car, ...notice, ...rec].filter(item => !item.img).length
    } catch (err) {
        console.error('统计数据失败', err)
    }
}

const toAddFood = () => {
    router.push('/food-manage/addfood')
}
const toAddBanner = () => {
    router.push('/element-manage/addelement')
}
const toUserList = () => {
    router.push('/user-manage/userlist')
}
const toCenter = () => {
    router.push('/center')
}

// DOM
const pieChartRef = ref(null)
const lineChartRef = ref(null)

// 实例
let pieChart = null
let lineChart = null

// ResizeObserver
let observer = null

// 初始化图表
const initCharts = () => {
    if (!pieChartRef.value || !lineChartRef.value) return

    if (!pieChart) {
        pieChart = echarts.init(pieChartRef.value, null, { renderer: 'canvas' })
    }
    if (!lineChart) {
        lineChart = echarts.init(lineChartRef.value, null, { renderer: 'canvas' })
    }

    pieChart.setOption({
        title: { text: '人体营养摄入占比', left: 'center', textStyle: { fontSize: 14 } },
        tooltip: { trigger: 'item' },
        legend: { orient: 'vertical', left: 'left' },
        series: [{
            type: 'pie',
            radius: ['40%', '70%'],
            data: [
                { value: 55, name: '碳水化合物' },
                { value: 20, name: '蛋白质' },
                { value: 25, name: '脂肪' }
            ]
        }]
    })

    lineChart.setOption({
        title: { text: '人体微量元素需求', left: 'center', textStyle: { fontSize: 14 } },
        tooltip: { trigger: 'axis' },
        xAxis: {
            type: 'category',
            data: ['铁', '锌', '钙', '镁', '碘', '硒', '铜']
        },
        yAxis: { type: 'value', name: '推荐摄入量' },
        series: [{
            type: 'line',
            smooth: true,
            data: [12, 10, 800, 350, 150, 60, 1]
        }]
    })

    resizeCharts()
}

const resizeCharts = () => {
    pieChart && pieChart.resize()
    lineChart && lineChart.resize()
}

const destroyCharts = () => {
    if (pieChart) { pieChart.dispose(); pieChart = null }
    if (lineChart) { lineChart.dispose(); lineChart = null }
}

onMounted(() => {
    nextTick(() => {
        initCharts()
        getRealCount() // 加载真实数据
    })
    window.addEventListener('resize', resizeCharts)

    observer = new ResizeObserver(() => {
        resizeCharts()
    })
    if (pieChartRef.value) observer.observe(pieChartRef.value)
    if (lineChartRef.value) observer.observe(lineChartRef.value)
})

onUnmounted(() => {
    window.removeEventListener('resize', resizeCharts)
    observer?.disconnect()
    destroyCharts()
})

const avatarUrl = computed(() =>
    store.userInfo.avatar ? 'http://192.168.3.33:3000/' + store.userInfo.avatar
        : 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'
)
</script>

<style lang="scss" scoped>
.row-full-height {
    display: flex;
    align-items: stretch;
}

.col-full-height {
    display: flex;
    flex-direction: column;
}

.box-card {
    margin-top: 12px;

    &:first-child {
        margin-top: 0;
    }
}

.welcome-card :deep(.el-card__body) {
    padding: 12px 20px;
}

.el-avatar {
    margin-left: 20px;
}

.panel-title {
    font-size: 18px;
    font-weight: bold;
    margin-bottom: 20px;
    border-left: 4px solid #409eff;
    padding-left: 12px;
}

.sub-title {
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 15px;
    color: #333;
}

.data-card {
    padding: 20px;
    border-radius: 12px;
    transition: all 0.3s ease;

    &:hover {
        transform: translateY(-3px);
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.1);
    }
}

.card-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
}

.card-icon {
    width: 44px;
    height: 40px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    color: #fff;
    margin-bottom: 10px;
}

.card-icon.blue {
    background: linear-gradient(135deg, #409eff, #66b1ff);
}

.card-icon.green {
    background: linear-gradient(135deg, #67c23a, #85ce61);
}

.card-icon.orange {
    background: linear-gradient(135deg, #e6a23c, #f3d19e);
}

.card-icon.red {
    background: linear-gradient(135deg, #f56c6c, #f89898);
}

.card-text {
    text-align: center;

    span {
        font-size: 14px;
        color: #666;
        display: block;
        margin-bottom: 4px;
    }

    p {
        margin: 0;
        font-size: 24px;
        font-weight: bold;
        color: #333;
    }
}

.el-button {
    width: 100%;
}

.chart-card {
    height: 100%;
    padding: 20px;
    display: flex;
    flex-direction: column;
}

.chart-container {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 20px;
    min-height: 0;
}

.chart-item {
    flex: 1;
    width: 100%;
    min-height: 300px;
    background: #fafbfc;
    border-radius: 12px;
    padding: 8px;
    transition: all 0.2s;
}

@media (max-width: 768px) {
    .chart-item {
        min-height: 260px;
    }

    .chart-container {
        gap: 16px;
    }
}

.box-card :deep(.el-card__body) {
    padding: 16px;
}

.data-card-wrapper :deep(.el-card__body) {
    padding: 16px;
}

.el-button [class*="el-icon"] {
    margin-right: 6px;
}

.col-full-height:first-child .box-card:last-child {
    min-height: auto;
}
</style>