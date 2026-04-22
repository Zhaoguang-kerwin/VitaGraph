const UserModel = require("../../models/mini/UserModel");

const UserMobileServices = {
    // 手机端登录
    login: async ({ username, password }) => {
        const user = await UserModel.findByUsername(username)

        if (!user) return null

        if (user.password !== password) return null

        return user
    },

    // 手机端注册（含头像、用户名、密码）
    register: async ({ username, password, avatar }) => {
        return await UserModel.create({
            username,
            password,
            avatar
        });
    },
    findByUsername: async (username) => {
        return await UserModel.findByUsername(username)
    },

    // 获取用户信息
    userInfo: async ({ id }) => {
        return await UserModel.findById(id);
    },

    // 修改用户信息（头像/昵称等）
    updateInfo: async ({ id, avatar, username }) => {
        let updateData = {};
        if (avatar) updateData.avatar = avatar;
        if (username) updateData.username = username;

        return await UserModel.updateById(id, updateData);
    }
}

module.exports = UserMobileServices;