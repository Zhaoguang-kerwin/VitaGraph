const UserActionServices = require("../../services/mini/UserActionService");

const UserActionController = {
    // 点赞 / 取消点赞
    like: async (req, res) => {
        try {
            const { topic_id, is_like, user_id } = req.body;

            await UserActionServices.like({
                user_id,
                topic_id,
                is_like
            });

            res.send({
                code: 200,
                msg: "操作成功"
            });
        } catch (error) {
            console.log(error);
            res.send({ code: -1, msg: "操作失败" });
        }
    },

    // 收藏 / 取消收藏
    collect: async (req, res) => {
        try {
            const { topic_id, is_collect, user_id } = req.body;

            await UserActionServices.collect({
                user_id,
                topic_id,
                is_collect
            });

            res.send({
                code: 200,
                msg: "操作成功"
            });
        } catch (error) {
            console.log(error);
            res.send({ code: -1, msg: "操作失败" });
        }
    },

    // 获取当前用户对文章的点赞/收藏状态
    getStatus: async (req, res) => {
        try {
            const user_id = Number(req.query.user_id)
            const topic_id = req.params.topicId;

            const data = await UserActionServices.getStatus({
                user_id,
                topic_id
            });

            res.send({
                code: 200,
                data
            });
        } catch (error) {
            console.log(error);
            res.send({ code: -1, msg: "获取状态失败" });
        }
    },

    // 获取我的喜欢列表
    getLikeList: async (req, res) => {
        try {
            const user_id = req.query.user_id;
            
            const list = await UserActionServices.getLikeList({
                user_id
            });
            
            res.send({
                code: 200,
                data: list
            });
        } catch (error) {
            console.log(error);
            res.send({ code: -1, msg: "获取失败" });
        }
    },

    // 获取我的收藏列表
    getCollectList: async (req, res) => {
        try {
            const user_id = req.query.user_id;

            const list = await UserActionServices.getCollectList({
                user_id
            });

            res.send({
                code: 200,
                data: list
            });
        } catch (error) {
            console.log(error);
            res.send({ code: -1, msg: "获取失败" });
        }
    }
}

module.exports = UserActionController;