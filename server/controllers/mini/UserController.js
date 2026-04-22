const JWT = require("../../util/JWT");
const UserMobileServices = require("../../services/mini/UserService");

const UserMobileController = {
    // 登录
    login: async (req, res) => {
        try {
            const { username, password } = req.body;

            const user = await UserMobileServices.login({ username, password });

            if (!user) {
                return res.send({
                    code: -1,
                    msg: "用户名或密码错误"
                });
            }

            const token = JWT.generate(
                { id: user.id, username: user.username },
                "7d"
            );

            res.send({
                code: 200,
                token,
                userInfo: {
                    id: user.id,
                    username: user.username,
                    avatar: user.avatar
                }
            });
        } catch (error) {
            console.log(error)
            res.send({ code: -1, msg: "登录失败" });
        }
    },
    // 注册
    register: async (req, res) => {
        try {
            const { username, password } = req.body;
            const avatar = req.file
                ? `/user_infouploads/${req.file.filename}`
                : "";

            const isExist = await UserMobileServices.login({ username });

            if (isExist) {
                return res.send({ code: -1, msg: "用户名已存在" });
            }

            await UserMobileServices.register({
                username,
                password,
                avatar
            });

            res.send({ code: 200, msg: "注册成功" });
        } catch (error) {
            console.log(error)
            res.send({ code: -1, msg: "注册失败" });
        }
    },
    // 检查用户名是否存在，并返回头像
    checkName: async (req, res) => {
        try {
            const { username } = req.query;
            console.log(req.query);

            const user = await UserMobileServices.findByUsername(username);
            console.log(user);

            if (user) {
                res.send({ code: 200, data: { avatar: user.avatar } });
            } else {
                res.send({ code: -1, data: null });
            }
        } catch (e) {
            res.send({ code: -1 });
        }
    },
    updateAvatar: async (req, res) => {
        try {
            const userId = req.user.id
            const avatar = `/user_infouploads/${req.file.filename}`

            await UserMobileServices.updateInfo({
                id: userId,
                avatar
            })
            res.send({
                code: 200,
                avatar
            })
        } catch (err) {
            console.log(err)
            res.send({ code: -1, msg: '更新失败' })
        }
    },
    // 获取用户信息
    userInfo: async (req, res) => {
        try {
            const userId = req.user.id;
            const user = await UserMobileServices.userInfo({ id: userId });

            res.send({
                code: 200,
                userInfo: {
                    id: user.id,
                    username: user.username,
                    avatar: user.avatar
                }
            });
        } catch (error) {
            res.send({ code: -1, msg: "获取失败" });
        }
    },
    updateUsername: async (req, res) => {
        try {
            const userId = req.user.id;
            const { username } = req.body;
            console.log(userId,username);
            
            await UserMobileServices.updateInfo({
                id: userId,
                username
            });

            res.send({
                code: 200,
                msg: "修改成功"
            });
        } catch (err) {
            console.log(err);
            res.send({ code: -1, msg: "修改失败" });
        }
    }
}

module.exports = UserMobileController;