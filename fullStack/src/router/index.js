import { createWebHashHistory, createRouter } from 'vue-router'
import Login from '../views/Login.vue'
import MainBox from '../views/MainBox.vue'
import RoutesConfig from './config'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import userStore from '../store/userStore'

const routes = [
    {
        path: '/login',
        name: 'login',
        component: Login
    }
]

const router = createRouter({
    history: createWebHashHistory(),
    routes
})

// 重置整个路由（核心修复！）
const resetRouter = () => {
    router.removeRoute('mainbox')
}

const RouterConfig = () => {
    resetRouter()

    router.addRoute({
        path: '/mainbox',
        name: 'mainbox',
        component: MainBox
    })

    RoutesConfig.forEach(item => {
        checkPermission(item) && router.addRoute('mainbox', item)
    })
}

router.beforeEach((to, from, next) => {
    NProgress.start()

    // 进入登录页 → 清空旧路由（关键！！！）
    if (to.name === 'login') {
        resetRouter()
        next()
        return
    }

    const token = localStorage.getItem('token')
    if (!token) {
        next('/login')
        return
    }

    if (!router.hasRoute('home')) {
        RouterConfig()
        next({ ...to, replace: true })
    } else {
        next()
    }
})

const checkPermission = (item) => {
    const store = userStore()
    if (item.requireAdmin) {
        return store.userInfo?.role === 1
    }
    return true
}

router.afterEach(() => {
    NProgress.done()
})

export default router