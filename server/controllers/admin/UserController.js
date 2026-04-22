const UserService = require('../../services/admin/UserService')
const JWT = require('../../util/JWT')
const UserController = {
    login: async (req, res) => {
        let result = await UserService.login(req.body)

        console.log(result);

        if (result.length === 0) {
            res.send({
                code: '-1',
                error: '用户名或密码不匹配'
            })
        } else {
            // 生成token
            const token = JWT.generate({
                id: result[0].id,
                username: result[0].username
            }, '1d')
            // 设置token=
            res.header('Authorization', token)
            res.send({
                ActionType: 'OK',
                Message: '请求成功',
                data: {
                    username: result[0].username,
                    gender: result[0].gender ? result[0].gender : 0,//性别 0，1，2
                    introduction: result[0].introduction,//简介
                    avatar: result[0].avatar,
                    role: result[0].role
                }
            })
        }
    },
    upload: async (req, res) => {
        const { username, introduction, gender } = req.body
        const token = req.headers['authorization'].split(' ')[1]
        const avatar = req.file ? `/avataruploads/${req.file.filename}` : ''
        var payload = JWT.verify(token)
        await UserService.upload({ id: payload.id, username, introduction, gender: Number(gender), avatar })
        if (avatar) {
            res.send({
                ActionType: 'OK',
                data: {
                    username,
                    introduction,
                    gender: Number(gender),
                    avatar
                }
            })
        } else {
            res.send({
                ActionType: 'OK',
                Message: '请求成功',
                data: {
                    username,
                    introduction,
                    gender: Number(gender)
                }
            })
        }
    },
    add: async (req, res) => {
        const { username, introduction, gender, role, password } = req.body
        console.log(req.file);

        const avatar = req.file ? `/avataruploads/${req.file.filename}` : ''
        await UserService.add({ username, introduction, gender: Number(gender), avatar, role: Number(role), password })
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        })
    },
    getList: async (req, res) => {
        const result = await UserService.getList(req.params)
        res.send({
            ActionType: 'OK',
            Message: '请求成功',
            data: result
        })
    },
    putList: async (req, res) => {
        const result = await UserService.putList(req.body)
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        })
    },
    deleteList: async (req, res) => {
        await UserService.deleteList({ id: req.params.id })
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        })
    }
}
module.exports = UserController