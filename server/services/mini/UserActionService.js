const UserActionModel = require("../../models/mini/UserActionModel");
const TopicModel = require("../../models/admin/TopicModel"); 

const UserActionService = {
    // 点赞/取消点赞
    async like({ user_id, topic_id, is_like }) {
        return UserActionModel.saveOrUpdate(user_id, topic_id, { is_like });
    },

    // 收藏/取消收藏
    async collect({ user_id, topic_id, is_collect }) {
        return UserActionModel.saveOrUpdate(user_id, topic_id, { is_collect });
    },

    // 获取当前用户对文章的点赞/收藏状态
    async getStatus({ user_id, topic_id }) {
        const data = await UserActionModel.findAction(user_id, topic_id);
        return {
            is_like: data?.is_like || 0,
            is_collect: data?.is_collect || 0
        };
    },

    // 获取我的喜欢列表
    async getLikeList({ user_id }) {
        const ids = await UserActionModel.getUserLikeList(user_id);
        if (!ids.length) return [];
        return TopicModel.findByIds(ids);
    },

    // 获取我的收藏列表
    async getCollectList({ user_id }) {
        const ids = await UserActionModel.getUserCollectList(user_id);
        if (!ids.length) return [];
        return TopicModel.findByIds(ids);
    }
};

module.exports = UserActionService;