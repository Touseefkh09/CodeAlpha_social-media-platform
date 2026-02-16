const express = require('express');
const router = express.Router();
const Comment = require('../models/Comment');
const Post = require('../models/Post');
const auth = require('../middleware/auth');

// @route   POST /api/comments
// @desc    Create a comment on a post
// @access  Private
router.post('/', auth, async (req, res) => {
    try {
        const { postId, content } = req.body;

        if (!content || content.trim() === '') {
            return res.status(400).json({ message: 'Comment content is required' });
        }

        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        const comment = new Comment({
            user: req.user._id,
            post: postId,
            content
        });

        await comment.save();

        // Add comment to post
        post.comments.push(comment._id);
        await post.save();

        // Populate user data
        await comment.populate('user', 'username fullName profilePicture');

        res.status(201).json(comment);
    } catch (error) {
        console.error('Create comment error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/comments/post/:postId
// @desc    Get comments for a post
// @access  Public
router.get('/post/:postId', async (req, res) => {
    try {
        const comments = await Comment.find({ post: req.params.postId })
            .sort({ createdAt: -1 })
            .populate('user', 'username fullName profilePicture');

        res.json(comments);
    } catch (error) {
        console.error('Get comments error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   DELETE /api/comments/:commentId
// @desc    Delete a comment
// @access  Private
router.delete('/:commentId', auth, async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.commentId);

        if (!comment) {
            return res.status(404).json({ message: 'Comment not found' });
        }

        // Check if user owns the comment
        if (comment.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this comment' });
        }

        // Remove comment from post
        await Post.findByIdAndUpdate(comment.post, {
            $pull: { comments: comment._id }
        });

        await comment.deleteOne();

        res.json({ message: 'Comment deleted successfully' });
    } catch (error) {
        console.error('Delete comment error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   POST /api/comments/:commentId/like
// @desc    Like a comment
// @access  Private
router.post('/:commentId/like', auth, async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.commentId);

        if (!comment) {
            return res.status(404).json({ message: 'Comment not found' });
        }

        // Check if already liked
        if (comment.likes.includes(req.user._id)) {
            // Unlike
            comment.likes = comment.likes.filter(id => id.toString() !== req.user._id.toString());
        } else {
            // Like
            comment.likes.push(req.user._id);
        }

        await comment.save();

        res.json({ likes: comment.likes.length, isLiked: comment.likes.includes(req.user._id) });
    } catch (error) {
        console.error('Like comment error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
