const CommentServices = require("../../services/mini/CommentService");

const CommentController = {
    // 发布评论
    addComment: async (req, res) => {
        try {
            const { user_id, topic_id, username, avatar, content } = req.body;

            await CommentServices.addComment({
                user_id,
                topic_id,
                username,
                avatar,
                content
            });

            res.send({
                code: 200,
                msg: "评论发布成功"
            });
        } catch (error) {
            console.log(error);
            res.send({ code: -1, msg: "评论发布失败" });
        }
    },

    // 获取文章评论列表
    getList: async (req, res) => {
        try {
            const topic_id = req.params.topicId;

            const data = await CommentServices.getCommentList({
                topic_id
            });

            res.send({
                code: 200,
                data
            });
        } catch (error) {
            console.log(error);
            res.send({ code: -1, msg: "获取评论列表失败" });
        };
    }
}

module.exports = CommentController;