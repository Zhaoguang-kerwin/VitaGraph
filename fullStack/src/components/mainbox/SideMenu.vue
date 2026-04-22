<template>
    <div>
        <el-aside :width="store.isCollapsed ? '64px' : '240px'">
            <el-menu :collapse="store.isCollapsed" :collapse-transition="false" :default-active="route.fullPath"
                :router="true">
                <el-menu-item index="/home">
                    <el-icon>
                        <home-filled />
                    </el-icon>
                    <span>首页</span>
                </el-menu-item>
                <el-menu-item index="/center">
                    <el-icon>
                        <avatar />
                    </el-icon>
                    <span>个人中心</span>
                </el-menu-item>
                <el-sub-menu index="/user-manage" v-admin>
                    <template #title>
                        <el-icon><user-filled /></el-icon>
                        <span>用户管理</span>
                    </template>
                    <el-menu-item index="/user-manage/adduser">
                        添加用户
                    </el-menu-item>
                    <el-menu-item index="/user-manage/userlist">
                        用户列表
                    </el-menu-item>
                </el-sub-menu>
                <el-sub-menu index="/food-manage">
                    <template #title>
                        <el-icon>
                            <Food />
                        </el-icon>
                        <span>食品管理</span>
                    </template>
                    <el-menu-item index="/food-manage/addfood">
                        添加食品
                    </el-menu-item>
                    <el-menu-item index="/food-manage/foodlist">
                        食品列表
                    </el-menu-item>
                </el-sub-menu>
                <el-sub-menu index="/element-manage">
                    <template #title>
                        <el-icon>
                            <Cellphone />
                        </el-icon>
                        <span>前台管理</span>
                    </template>
                    <el-menu-item index="/element-manage/addelement">
                        添加元素
                    </el-menu-item>
                    <el-menu-item index="/element-manage/elementlist">
                        元素列表
                    </el-menu-item>
                </el-sub-menu>
                <el-sub-menu index="/topics-manage">
                    <template #title>
                        <el-icon>
                            <Picture />
                        </el-icon>
                        <span>专题管理</span>
                    </template>
                    <el-menu-item index="/topics-manage/topicsadd">
                        添加专题
                    </el-menu-item>
                    <el-menu-item index="/topics-manage/topicslist">
                        专题列表
                    </el-menu-item>
                </el-sub-menu>
            </el-menu>
        </el-aside>
    </div>
</template>

<script setup>
import { HomeFilled, Avatar, UserFilled, MessageBox, Cellphone, Food, Picture } from '@element-plus/icons-vue'
import axios from '../../util/request'
import { useRoute } from 'vue-router';
import userStore from '../../store/userStore';
const store = userStore()
console.log(userStore);

const route = useRoute()
const vAdmin = {
    mounted(el) {
        // console.log(el);
        if (store.userInfo.role !== 1) {
            el.parentNode.removeChild(el)
        }
    }
}
</script>

<style lang="scss" scoped>
.el-aside {
    height: 100vh;

    .el-menu {
        height: 100vh;
    }
}
</style>