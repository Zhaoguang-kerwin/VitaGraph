import { defineStore } from 'pinia'
import { ref } from 'vue'

const userStore = defineStore("userStore", () => {
    const isCollapsed = ref(false)
    const userInfo = ref({})
    const changeCollapsed = () => {
        isCollapsed.value = !isCollapsed.value
    }

    // 正确修改用户信息（支持合并 + 覆盖）
    const changeUserInfo = (val) => {
        userInfo.value = { ...userInfo.value, ...val }
    }

    return {
        isCollapsed,
        changeCollapsed,
        changeUserInfo,
        userInfo
    }

}, {
    // 持久化
    persist: {
        paths: ["userInfo", "isCollapsed"]
    }
})

export default userStore