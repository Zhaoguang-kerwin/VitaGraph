<template>
  <div>
    <el-page-header icon="" title="用户管理">
      <template #content>
        <span class="text-large font-600 mr-3"> 用户列表 </span>
      </template>
    </el-page-header>
    <el-card>
      <el-table :data="tableDataPage" style="width: 100%">
        <el-table-column prop="username" label="用户名" />
        <el-table-column label="头像">
          <template #default="scope">
            <div v-if="scope.row.avatar">
              <el-avatar :size="50" :src="'http://192.168.3.33:3000/' + scope.row.avatar"
                style="margin-left: -9px;"></el-avatar>
            </div>
            <div v-else>
              <el-avatar :size="50" src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
                style="margin-left: -9px;"></el-avatar>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="性别">
          <template #default="scope">
            <el-tag type="danger" v-if="scope.row.gender === 0">
              <el-icon>
                <Hide />
              </el-icon>
              保密
            </el-tag>
            <el-tag type="primary" v-else-if="scope.row.gender === 1">
              <el-icon>
                <Male />
              </el-icon>
              男
            </el-tag>
            <el-tag type="success" v-else>
              <el-icon>
                <Female />
              </el-icon>
              女
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="角色">
          <template #default="scope">
            <el-tag type="danger" v-if="scope.row.role === 1">管理员</el-tag>
            <el-tag type="success" v-else>营养师</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" :align="'center'">
          <template #default="scope">
            <el-button size="small" @click="handleEdit(scope.row)">
              编辑
            </el-button>
            <el-popconfirm title="你确定要删除吗?" confirm-button-text="确定" cancel-button-text="取消"
              @confirm="handleDelete(scope.row)">
              <template #reference>
                <el-button size="small" type="danger">
                  删除
                </el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination background layout="prev, pager, next" :total="total" style="margin-top: 20px;"
        :default-page-size="pageSize" @current-change="handleChange" />
    </el-card>
    <el-dialog v-model="dialogVisible" title="编辑用户" width="50%">
      <el-form ref="userFormRef" :model="userForm" :rules="userFormRules" label-width="80px" class="demo-ruleForm">
        <!-- prop用来表单验证rule匹配规则 -->
        <el-form-item label="用户名" prop="username">
          <el-input v-model="userForm.username" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="userForm.password" type="password" />
        </el-form-item>
        <el-form-item label="性别" prop="gender">
          <el-select v-model="userForm.gender" placeholder="请选择你的性别">
            <el-option v-for="item in genderList" :label="item.label" :value="item.value" :key="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="userForm.role" placeholder="请选择你的角色">
            <el-option v-for="item in roleList" :label="item.label" :value="item.value" :key="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="个人简介" prop="introduction">
          <el-input v-model="userForm.introduction" type="textarea" rows="7" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleEditConfirm()">
            确认
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
<script setup>
import { ref, onMounted, computed, reactive } from 'vue';
import { Hide, Male, Female, TurnOff } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus'
import axios from '../../util/request'
const tableData = ref([])
const pageSize = ref(9)
const total = ref(0)
const page = ref(1)
const userFormRef = ref()
const dialogVisible = ref(false)
const userForm = reactive({
  username: '',
  password: '',
  role: 2,
  introduction: '',
  gender: 0
})
const genderList = [
  {
    label: '保密',
    value: 0
  },
  {
    label: '男',
    value: 1
  },
  {
    label: '女',
    value: 2
  }
]
const roleList = [
  {
    label: '系统管理员',
    value: 1
  },
  {
    label: '营养师',
    value: 2
  }
]
const userFormRules = reactive({
  username: [
    { required: true, message: '请输入名字', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
  ],
  role: [
    { required: true, message: '请选择权限', trigger: 'blur' },
  ],
  role: [
    { required: true, message: '请选择性别', trigger: 'blur' },
  ],
  introduction: [
    { required: true, message: '请输入个人介绍', trigger: 'blur' },
  ]
})
const getTableData = async () => {
  const res = await axios.get('/adminapi/user/list')
  // console.log(res.data);
  tableData.value = res.data.data
  total.value = tableData.value.length
}
const handleChange = (val) => {
  page.value = val
}

const tableDataPage = computed(() => {
  const start = (page.value - 1) * pageSize.value
  // 前面的还得跳过不能直接pageSize
  const end = start + pageSize.value
  return tableData.value.slice(start, end)
})
onMounted(() => {
  getTableData()
})

const handleEdit = async (data) => {
  // console.log(data.id);
  const res = await axios.get(`/adminapi/user/list/${data.id}`)
  // console.log(res);
  Object.assign(userForm, res.data.data[0])
  dialogVisible.value = true
}
const handleEditConfirm = () => {
  userFormRef.value.validate(async (valid) => {
    if (valid) {
      await axios.put(`/adminapi/user/list/${userForm.id}`, userForm)
      dialogVisible.value = false
      // 再次过去数据 渲染页面
      getTableData()
    }
  })
}
const handleDelete = async (data) => {
  await axios.delete(`/adminapi/user/list/${data.id}`)
  // 方案1本地删除 因为有分页总数这个不用
  // tableData.value = tableData.value.filter(item => item.id !== data.id)
  // 方案二reload
  getTableData()
  ElMessage.success("操作成功")

}
</script>

<style lang="scss" scoped>
.el-card {
  margin-top: 20px;
}
</style>