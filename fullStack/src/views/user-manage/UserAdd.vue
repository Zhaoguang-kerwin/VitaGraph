<template>
  <div>
    <el-page-header icon="" title="用户管理">
      <template #content>
        <span class="text-large font-600 mr-3"> 添加用户 </span>
      </template>
    </el-page-header>

    <el-row :gutter="20" style="margin-top:20px;" class="equal-height-row">
      <!-- 左侧：添加用户表单 -->
      <el-col :span="10" class="equal-height-col">
        <el-card class="left-card">
          <template #header>
            <div class="card-header">
              <span>新增用户信息</span>
            </div>
          </template>

          <el-form ref="userFormRef" :model="userForm" :rules="userFormRules" label-width="auto">
            <el-form-item label="用户名" prop="username">
              <el-input v-model="userForm.username" placeholder="请输入用户名" />
            </el-form-item>

            <el-form-item label="密码" prop="password">
              <el-input v-model="userForm.password" type="password" placeholder="请输入密码" />
            </el-form-item>

            <el-form-item label="性别" prop="gender">
              <el-select v-model="userForm.gender" placeholder="请选择性别">
                <el-option v-for="item in genderList" :label="item.label" :value="item.value" :key="item.value" />
              </el-select>
            </el-form-item>

            <el-form-item label="角色" prop="role">
              <el-select v-model="userForm.role" placeholder="请选择角色">
                <el-option v-for="item in roleList" :label="item.label" :value="item.value" :key="item.value" />
              </el-select>
            </el-form-item>

            <el-form-item label="个人介绍" prop="introduction">
              <el-input v-model="userForm.introduction" type="textarea" rows="5" />
            </el-form-item>

            <el-form-item label="头像">
              <Upload @avatarChange="handleAvatarChange" :avatar="userForm.avatar" />
            </el-form-item>

            <el-form-item>
              <el-button type="primary" @click="submitForm">
                添加用户
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <!-- 右侧：用户数据概览（真数据） -->
      <el-col :span="14" class="equal-height-col">
        <el-card class="right-card">

          <div class="tips-section">
            <div class="section-title">
              <i class="el-icon-info"></i>
              填写说明
            </div>
            <div class="tips-text">
              <p>• 用户名建议使用英文+数字组合，便于记忆与登录</p>
              <p>• 密码长度不低于6位，可搭配字母、数字提高安全性</p>
              <p>• 头像支持 JPG、PNG 格式，建议尺寸 200×200px</p>
              <p>• 添加成功后，用户即可使用账号密码正常登录系统</p>
            </div>
          </div>

          <div class="overview-header">
            <h2 style="margin-top: 20px;">用户数据概览</h2>
          </div>

          <!-- 统计卡片组 → 真数据 -->
          <div class="stat-grid">
            <div class="stat-item">
              <div class="icon-box user-icon">
                <i class="el-icon-user"></i>
              </div>
              <div class="text-group">
                <div class="label">总用户数</div>
                <div class="value">{{ totalUser }}</div>
              </div>
            </div>

            <div class="stat-item">
              <div class="icon-box admin-icon">
                <i class="el-icon-s-custom"></i>
              </div>
              <div class="text-group">
                <div class="label">系统管理员</div>
                <div class="value">{{ adminCount }}</div>
              </div>
            </div>

            <div class="stat-item">
              <div class="icon-box diet-icon">
                <i class="el-icon-user-solid"></i>
              </div>
              <div class="text-group">
                <div class="label">营养师</div>
                <div class="value">{{ dietCount }}</div>
              </div>
            </div>

            <div class="stat-item">
              <div class="icon-box add-icon">
                <i class="el-icon-menu"></i>
              </div>
              <div class="text-group">
                <div class="label">营养方案总数</div>
                <div class="value">{{ planCount }}</div>
              </div>
            </div>
          </div>

          <!-- 性别占比 → 真数据 -->
          <div class="gender-section">
            <div class="section-title">
              <i class="el-icon-pie-chart"></i>
              性别占比
            </div>
            <div class="progress-list">
              <div class="progress-item">
                <span class="key">男</span>
                <el-progress :percentage="genderPercent.male" stroke-width="14" />
              </div>
              <div class="progress-item">
                <span class="key">女</span>
                <el-progress :percentage="genderPercent.female" stroke-width="14" />
              </div>
              <div class="progress-item">
                <span class="key">保密</span>
                <el-progress :percentage="genderPercent.secret" stroke-width="14" />
              </div>
            </div>
          </div>

        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted, computed } from 'vue'
import Upload from '../../components/upload/Upload.vue'
import { ElMessage } from 'element-plus'
import upload from '../../util/upload'
import axios from '../../util/request'
import { useRouter } from 'vue-router'
const router = useRouter()

// 枚举
const genderList = [
  { label: '保密', value: 0 },
  { label: '男', value: 1 },
  { label: '女', value: 2 }
]
const roleList = [
  { label: '系统管理员', value: 1 },
  { label: '营养师', value: 2 }
]

// 表单
const userFormRef = ref()
const userForm = reactive({
  username: '',
  password: '',
  gender: '',
  role: '',
  introduction: '',
  avatar: '',
  file: null
})
const userFormRules = reactive({
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }]
})

// 头像
const handleAvatarChange = (file) => {
  userForm.file = file
  userForm.avatar = URL.createObjectURL(file)
}

// 提交
const submitForm = () => {
  userFormRef.value.validate(async (valid) => {
    if (valid) {
      await upload('/adminapi/user/add', userForm)
      router.push('/user-manage/userlist')
    }
  })
}

// ====================
// 右侧真数据逻辑
// ====================
const userList = ref([])
const totalUser = ref(0)
const adminCount = ref(0)
const dietCount = ref(0)
const planCount = ref(0)

// 性别统计
const genderPercent = reactive({
  male: 0,
  female: 0,
  secret: 0
})

// 获取用户列表
const getUserList = async () => {
  const res = await axios.get('/adminapi/user/list')
  userList.value = res.data.data
  calcData()
}

// 计算统计数据
const calcData = () => {
  const list = userList.value || []
  totalUser.value = list.length

  // 角色统计
  adminCount.value = list.filter(i => i.role === 1).length
  dietCount.value = list.filter(i => i.role === 2).length

  // 性别统计
  const male = list.filter(i => i.gender === 1).length
  const female = list.filter(i => i.gender === 2).length
  const secret = list.filter(i => i.gender === 0).length

  // 计算百分比
  const total = totalUser.value || 1
  genderPercent.male = Math.round((male / total) * 100)
  genderPercent.female = Math.round((female / total) * 100)
  genderPercent.secret = Math.round((secret / total) * 100)
}

// 获取营养方案总数
const getPlanCount = async () => {
  const res = await axios.get('/adminapi/plan/list')
  planCount.value = res.data.data?.length || 0
}

onMounted(() => {
  getUserList()
  getPlanCount()
})
</script>

<style lang="scss" scoped>
.equal-height-row {
  display: flex;
  flex-wrap: wrap;
  width: 100%;
}

.equal-height-col {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.left-card,
.right-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 720px;
}

.left-card :deep(.el-card__body) {
  flex: none;
}

.right-card :deep(.el-card__body) {
  flex: none;
}

.el-button {
  margin-left: 79px;
}

.left-card {
  border-radius: 12px;
  min-height: 720px;
}

.right-card {
  display: flex;
  flex-direction: column;
  padding: 40px 10px;
  border-radius: 12px;
  gap: 48px;
}

.card-header {
  font-size: 18px;
  font-weight: 600;
}

.overview-header {
  text-align: center;
  margin-bottom: 40px;
}

.overview-header h2 {
  font-size: 24px;
  font-weight: bold;
}

.stat-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
  margin-bottom: 20px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px;
  background: #f8f9fa;
  border-radius: 10px;
}

.icon-box {
  width: 42px;
  height: 42px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  color: #fff;
}

.user-icon {
  background: #409eff;
}

.admin-icon {
  background: #f56c6c;
}

.diet-icon {
  background: #67c23a;
}

.add-icon {
  background: #e6a23c;
}

.text-group {
  flex: 1;
}

.label {
  font-size: 13px;
  color: #666;
}

.value {
  font-size: 20px;
  font-weight: bold;
  color: #333;
}

.tips-section {
  width: 100%;
}

.tips-text {
  background: #f8f9fa;
  padding: 18px 20px;
  border-radius: 10px;
  margin-top: 12px;
}

.tips-text p {
  margin: 0 0 10px 0;
  font-size: 14px;
  color: #333;
  line-height: 1.7;
}

.tips-text p:last-child {
  margin-bottom: 0;
}

.gender-section {
  width: 100%;
  margin-top: 24px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.progress-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.progress-item {
  display: grid;
  grid-template-columns: 40px 1fr;
  align-items: center;
  font-size: 14px;
  gap: 12px;
}

.key {
  font-weight: 500;
  color: #333;
}

.left-card :deep(.el-form-item) {
  margin-bottom: 22px;
}

.left-card :deep(.el-textarea__inner) {
  min-height: 120px;
}
</style>