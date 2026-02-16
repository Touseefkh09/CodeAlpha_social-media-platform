const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

// @route   POST /api/posts
// @desc    Create a new post
// @access  Private
router.post('/', auth, upload.single('image'), async (req, res) => {
    try {
        const { content } = req.body;

        if (!content || content.trim() === '') {
            return res.status(400).json({ message: 'Post content is required' });
        }

        const post = new Post({
            user: req.user._id,
            content,
            image: req.file ? `/uploads/${req.file.filename}` : null
        });

        await post.save();

        // Populate user data
        await post.populate('user', 'username fullName profilePicture');

        res.status(201).json(post);
    } catch (error) {
        console.error('Create post error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/posts/feed
// @desc    Get feed posts (from followed users)
// @access  Private
router.get('/feed', auth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        // Get posts from followed users and own posts
        const posts = await Post.find({
            $or: [
                { user: { $in: req.user.following } },
                { user: req.user._id }
            ]
        })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate('user', 'username fullName profilePicture')
            .populate({
                path: 'comments',
                populate: {
                    path: 'user',
                    select: 'username fullName profilePicture'
                },
                options: { sort: { createdAt: -1 }, limit: 3 }
            });

        res.json(posts);
    } catch (error) {
        console.error('Get feed error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/posts/all
// @desc    Get all posts (for explore page)
// @access  Private
router.get('/all', auth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        // Get all posts from all users
        const posts = await Post.find({})
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate('user', 'username fullName profilePicture')
            .populate({
                path: 'comments',
                populate: {
                    path: 'user',
                    select: 'username fullName profilePicture'
                },
                options: { sort: { createdAt: -1 }, limit: 3 }
            });

        res.json(posts);
    } catch (error) {
        console.error('Get all posts error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/posts/user/:userId
// @desc    Get posts by user
// @access  Public
router.get('/user/:userId', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const posts = await Post.find({ user: req.params.userId })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate('user', 'username fullName profilePicture')
            .populate({
                path: 'comments',
                populate: {
                    path: 'user',
                    select: 'username fullName profilePicture'
                },
                options: { sort: { createdAt: -1 }, limit: 3 }
            });

        res.json(posts);
    } catch (error) {
        console.error('Get user posts error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/posts/:postId
// @desc    Get single post
// @access  Public
router.get('/:postId', async (req, res) => {
    try {
        const post = await Post.findById(req.params.postId)
            .populate('user', 'username fullName profilePicture')
            .populate({
                path: 'comments',
                populate: {
                    path: 'user',
                    select: 'username fullName profilePicture'
                },
                options: { sort: { createdAt: -1 } }
            });

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        res.json(post);
    } catch (error) {
        console.error('Get post error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   DELETE /api/posts/:postId
// @desc    Delete a post
// @access  Private
router.delete('/:postId', auth, async (req, res) => {
    try {
        const post = await Post.findById(req.params.postId);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Check if user owns the post
        if (post.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this post' });
        }

        // Delete associated comments
        await Comment.deleteMany({ post: post._id });

        await post.deleteOne();

        res.json({ message: 'Post deleted successfully' });
    } catch (error) {
        console.error('Delete post error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   POST /api/posts/:postId/like
// @desc    Like a post
// @access  Private
router.post('/:postId/like', auth, async (req, res) => {
    try {
        const post = await Post.findById(req.params.postId);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Check if already liked
        if (post.likes.includes(req.user._id)) {
            // Unlike
            post.likes = post.likes.filter(id => id.toString() !== req.user._id.toString());
        } else {
            // Like
            post.likes.push(req.user._id);
        }

        await post.save();

        res.json({ likes: post.likes.length, isLiked: post.likes.includes(req.user._id) });
    } catch (error) {
        console.error('Like post error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
