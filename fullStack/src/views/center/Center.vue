<template>
    <div>
        <el-page-header icon="" title="VitaGraph 营养视界后台系统">
            <template #content>
                <span class="text-large font-600 mr-3"> 个人中心 </span>
            </template>
        </el-page-header>

        <el-row :gutter="20" style="margin-top:20px;">
            <el-col :span="10">
                <el-card class="left-card">
                    <div class="avatar-box">
                        <el-avatar :size="160" :src="avatarUrl" />
                    </div>

                    <div class="user-info">
                        <h2>{{ store.userInfo.username }}</h2>
                        <p>超级管理员</p>
                    </div>

                    <div class="info-list">
                        <div class="item">
                            <span class="label">登录账号</span>
                            <span class="val">admin</span>
                        </div>
                        <div class="item">
                            <span class="label">所属角色</span>
                            <span class="val">{{ store.userInfo.role === 1 ? '系统管理员' : '营养师' }}</span>
                        </div>
                        <div class="item">
                            <span class="label">状态</span>
                            <span class="val green">正常</span>
                        </div>
                        <div class="item">
                            <span class="label">最后登录</span>
                            <span class="val">{{ loginTime }}</span>
                        </div>
                    </div>
                </el-card>
            </el-col>

            <el-col :span="14">
                <el-card class="right-card" title=" ">
                    <template #header>
                        <div class="card-header">
                            <span>个人信息</span>
                        </div>
                    </template>
                    <el-form ref="userFormRef" :model="userForm" :rules="userFormRules" label-width="auto">
                        <el-form-item label="用户名" prop="username">
                            <el-input v-model="userForm.username" />
                        </el-form-item>
                        <el-form-item label="性别" prop="gender">
                            <el-select v-model="userForm.gender" placeholder="请选择你的性别">
                                <el-option v-for="item in options" :label="item.label" :value="item.value"
                                    :key="item.value" />
                            </el-select>
                        </el-form-item>
                        <el-form-item label="个人介绍" prop="introduction">
                            <el-input v-model="userForm.introduction" type="textarea" rows="10" />
                        </el-form-item>
                        <el-form-item label="头像" prop="avatar">
                            <Upload :avatar="userForm.avatar" @avatarChange="handleChange" />
                        </el-form-item>
                        <el-form-item>
                            <el-button type="primary" @click="submitForm()">
                                更新
                            </el-button>
                        </el-form-item>
                    </el-form>
                </el-card>
            </el-col>
        </el-row>
    </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import userStore from '../../store/userStore'
import Upload from '../../components/upload/Upload.vue';
import upload from '../../util/upload';
import { ElMessage } from 'element-plus'
import axios from '../../util/request'
const store = userStore()
const { username, gender, introduction, avatar } = store.userInfo
const userFormRef = ref()
const userForm = reactive({
    username,
    gender,
    introduction,
    avatar,
    file: null
})
// 性别选择
const options = [
    {
        label: '保密',
        value: 0
    }, {
        label: '男',
        value: 1
    }, {
        label: '女',
        value: 2
    }
]

const userFormRules = reactive({
    username: [
        { required: true, message: '请输入名字', trigger: 'blur' },
    ],
    gender: [
        { required: true, message: '请选择性别', trigger: 'blur' },
    ],
    introduction: [
        { required: true, message: '请输入个人介绍', trigger: 'blur' },
    ],
    avatar: [
        { required: true, message: '请上传头像', trigger: 'blur' },
    ]
})
// 每次选择完图片之后的回调
const handleChange = (file) => {
    // console.log(file.raw);
    // console.log(URL.createObjectURL(file.raw));
    userForm.avatar = URL.createObjectURL(file)
    userForm.file = file
}
// 更新提交
const submitForm = () => {
    userFormRef.value.validate(async (valid) => {
        if (valid) {
            // console.log('submit', userForm);
            const res = await upload('/adminapi/user/upload', userForm)
            if (res.ActionType === 'OK') {
                console.log(res.data);
                store.changeUserInfo(res.data)
                ElMessage.success("更新成功")
            }
        }
    })
}
const avatarUrl = computed(() => store.userInfo.avatar ? 'http://192.168.3.33:3000/' + store.userInfo.avatar : 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png')
const loginTime = computed(() => new Date().toLocaleString().split(" ")[0])
</script>

<style lang="scss" scoped>
.el-button {
    margin-left: 79px;
}

.left-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 48px 24px;
    min-height: 560px;
    border-radius: 12px;
}

.avatar-box {
    margin-bottom: 32px;
    text-align: center;
}

.user-info {
    text-align: center;
    margin-bottom: 40px;

    h2 {
        font-size: 32px;
        font-weight: bold;
        margin-bottom: 8px;
    }

    p {
        font-size: 18px;
        color: #666;
    }
}

/* ⭐ 核心优化 */
.info-list {
    width: 100%;
    margin-top: 16px;
}

/*  用 grid 做对齐（重点） */
.item {
    display: grid;
    grid-template-columns: 220px 1fr;
    /* 👈 控制“登录账号        admin”间距 */
    padding: 22px 80px;
    /* 👈 横向拉宽 */
    border-bottom: 1px solid #f0f0f0;
    font-size: 17px;
    align-items: center;
}

.label {
    color: #666;
    font-size: 24px;
    font-weight: 500;
    letter-spacing: 2px;
}

.val {
    color: #333;
    font-weight: 500;
    font-size: 24px;
    letter-spacing: 1.5px;

    &.green {
        color: #67c23a;
    }
}

/* 右侧占位 */
.right-card {
    height: 100%;
    min-height: 560px;
}
</style>