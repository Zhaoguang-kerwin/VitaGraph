import axios from './request'
function upload(path, userForm) {
    // 表单数据对象
    const params = new FormData()
    // 遍历传过来的userForm对象
    for (let i in userForm) {
        // 将每个推到表单书局对象
        params.append(i, userForm[i])
    }
    // 进行axios请求
    return axios.post(path, params, {
        headers: {
            "Content-Type": 'multipart/form-data'
        }
    }).then(res => res.data)
}
export default upload