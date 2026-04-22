const UserModel = require("../../models/admin/UserModel")

const UserServices = {
    login: async ({ username, password }) => {
        return await UserModel.login({
            username,
            password
        })
    },
    upload: async ({ id, username, introduction, gender, avatar }) => {
        if (avatar) {
            return await UserModel.updateOne({ id }, { username, introduction, gender, avatar })
        } else {
            return await UserModel.updateOne({ id }, { username, introduction, gender })
        }
    },
    add: async ({ username, introduction, gender, avatar, role, password }) => {
        return UserModel.create({
            username, introduction, gender, avatar, role, password
        })
    },
    getList: async ({ id }) => {
        return id ?
            UserModel.find({ id: id }, ['id', 'username', 'role', 'introduction', 'gender', 'password'])
            :
            UserModel.find({}, ['id', 'username', 'role', 'avatar', 'introduction', 'gender'])
    },
    putList: async (body) => {
        return UserModel.updateOne({ id: body.id }, body)
    },
    deleteList: async ({ id }) => {
        return UserModel.deleteById(id)
    }
}
module.exports = UserServices