const CommentModel = require("../../models/mini/CommentModel");

const CommentServices = {
    // 发布评论
    addComment: async ({ user_id, topic_id, username, avatar, content }) => {
        return await CommentModel.create(
            user_id,
            topic_id,
            username,
            avatar,
            content
        );
    },

    // 获取评论列表
    getCommentList: async ({ topic_id }) => {
        return await CommentModel.getListByTopicId(topic_id);
    }
};

module.exports = CommentServices;