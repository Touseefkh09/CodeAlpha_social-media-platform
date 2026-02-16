// Main Application
const app = {
    currentPage: null,

    // Initialize app
    async init() {
        const isAuthenticated = await auth.init();

        if (isAuthenticated) {
            this.initNavbar();
            this.navigate('feed');
        } else {
            this.navigate('login');
        }
    },

    // Navigate to page
    navigate(page, data = {}) {
        this.currentPage = page;
        const appContainer = document.getElementById('app');
        const navbar = document.getElementById('navbar');

        // Show/hide navbar based on page
        if (page === 'login' || page === 'register') {
            navbar.classList.add('hidden');
        } else {
            navbar.classList.remove('hidden');
        }

        // Clear container
        appContainer.innerHTML = '';

        // Load page
        switch (page) {
            case 'login':
                this.loadLogin();
                break;
            case 'register':
                this.loadRegister();
                break;
            case 'feed':
                this.loadFeed();
                break;
            case 'explore':
                this.loadExplore();
                break;
            case 'profile':
                this.loadProfile(data.username);
                break;
            default:
                this.loadFeed();
        }

        // Update navbar active state
        this.updateNavbarActive(page);
    },

    // Initialize navbar
    initNavbar() {
        const user = auth.getCurrentUser();
        const navAvatar = document.getElementById('navAvatar');
        const userMenu = document.getElementById('userMenu');
        const dropdownMenu = document.getElementById('dropdownMenu');
        const logoutBtn = document.getElementById('logoutBtn');

        navAvatar.src = user.profilePicture;

        // Toggle dropdown
        navAvatar.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdownMenu.classList.toggle('show');
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', () => {
            dropdownMenu.classList.remove('show');
        });

        // Navbar links
        document.querySelectorAll('.navbar-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.dataset.page;
                this.navigate(page);
            });
        });

        // Dropdown links
        document.querySelectorAll('.dropdown-item[data-page]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.dataset.page;
                if (page === 'profile') {
                    this.navigate('profile', { username: user.username });
                }
            });
        });

        // Logout
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            auth.logout();
        });
    },

    // Update navbar active state
    updateNavbarActive(page) {
        document.querySelectorAll('.navbar-link').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.page === page) {
                link.classList.add('active');
            }
        });
    },

    // Load login page
    loadLogin() {
        const template = document.getElementById('loginTemplate');
        const clone = template.content.cloneNode(true);
        document.getElementById('app').appendChild(clone);
        initLoginForm();
    },

    // Load register page
    loadRegister() {
        const template = document.getElementById('registerTemplate');
        const clone = template.content.cloneNode(true);
        document.getElementById('app').appendChild(clone);
        initRegisterForm();
    },

    // Load feed page
    async loadFeed() {
        const template = document.getElementById('feedTemplate');
        const clone = template.content.cloneNode(true);
        document.getElementById('app').appendChild(clone);

        const user = auth.getCurrentUser();
        document.getElementById('composerAvatar').src = user.profilePicture;

        this.initPostComposer();
        await this.loadPosts();
    },

    // Load explore page (all posts)
    async loadExplore() {
        console.log('Loading explore page...');
        const template = document.getElementById('feedTemplate');
        const clone = template.content.cloneNode(true);
        document.getElementById('app').appendChild(clone);

        const user = auth.getCurrentUser();
        document.getElementById('composerAvatar').src = user.profilePicture;

        this.initPostComposer();
        console.log('Calling loadAllPosts...');
        await this.loadAllPosts();
        console.log('Explore page loaded!');
    },

    // Initialize post composer
    initPostComposer() {
        const postBtn = document.getElementById('postBtn');
        const postContent = document.getElementById('postContent');
        const imageBtn = document.getElementById('imageBtn');
        const postImage = document.getElementById('postImage');
        const imagePreview = document.getElementById('imagePreview');
        const previewImage = document.getElementById('previewImage');
        const removeImage = document.getElementById('removeImage');

        let selectedFile = null;

        // Image selection
        imageBtn.addEventListener('click', () => {
            postImage.click();
        });

        postImage.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                selectedFile = file;
                const reader = new FileReader();
                reader.onload = (e) => {
                    previewImage.src = e.target.result;
                    imagePreview.classList.remove('hidden');
                };
                reader.readAsDataURL(file);
            }
        });

        removeImage.addEventListener('click', () => {
            selectedFile = null;
            postImage.value = '';
            imagePreview.classList.add('hidden');
        });

        // Post submission
        postBtn.addEventListener('click', async () => {
            const content = postContent.value.trim();

            if (!content && !selectedFile) {
                alert('Please add some content or an image');
                return;
            }

            try {
                postBtn.disabled = true;
                postBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Posting...';

                const formData = new FormData();
                formData.append('content', content);
                if (selectedFile) {
                    formData.append('image', selectedFile);
                }

                await api.posts.create(formData);

                // Reset form
                postContent.value = '';
                selectedFile = null;
                postImage.value = '';
                imagePreview.classList.add('hidden');

                // Reload posts
                await this.loadPosts();

                postBtn.disabled = false;
                postBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Post';
            } catch (error) {
                alert('Failed to create post: ' + error.message);
                postBtn.disabled = false;
                postBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Post';
            }
        });
    },

    // Load posts
    async loadPosts() {
        const container = document.getElementById('postsContainer');

        try {
            const posts = await api.posts.getFeed();

            if (posts.length === 0) {
                container.innerHTML = `
                    <div class="card text-center">
                        <p style="color: var(--text-secondary);">No posts yet. Start following people or create your first post!</p>
                    </div>
                `;
                return;
            }

            container.innerHTML = '';
            posts.forEach(post => {
                container.appendChild(this.createPostElement(post));
            });
        } catch (error) {
            console.error('Load posts error:', error);
            container.innerHTML = `
                <div class="card text-center">
                    <p style="color: #f5576c;">Failed to load posts. Please try again.</p>
                </div>
            `;
        }
    },

    // Load all posts (for explore page)
    async loadAllPosts() {
        console.log('loadAllPosts called');
        const container = document.getElementById('postsContainer');

        try {
            console.log('Fetching all posts from API...');
            const posts = await api.posts.getAllPosts();
            console.log('Received posts:', posts.length);

            if (posts.length === 0) {
                container.innerHTML = `
                    <div class="card text-center">
                        <p style="color: var(--text-secondary);">No posts available yet. Be the first to post!</p>
                    </div>
                `;
                return;
            }

            container.innerHTML = '';
            posts.forEach(post => {
                container.appendChild(this.createPostElement(post));
            });
            console.log('All posts rendered successfully');
        } catch (error) {
            console.error('Load all posts error:', error);
            container.innerHTML = `
                <div class="card text-center">
                    <p style="color: #f5576c;">Failed to load posts. Please try again.</p>
                </div>
            `;
        }
    },

    // Create post element
    createPostElement(post) {
        const currentUser = auth.getCurrentUser();
        const isLiked = post.likes.includes(currentUser._id);
        const isOwner = post.user._id === currentUser._id;

        const postDiv = document.createElement('div');
        postDiv.className = 'card fade-in';
        postDiv.style.marginBottom = 'var(--spacing-lg)';

        postDiv.innerHTML = `
            <div class="card-header">
                <img src="${post.user.profilePicture}" alt="${post.user.fullName}" class="card-avatar">
                <div class="card-user-info">
                    <a href="#" class="card-username" data-username="${post.user.username}">${post.user.fullName}</a>
                    <div class="card-timestamp">${this.formatDate(post.createdAt)}</div>
                </div>
                ${isOwner ? `
                    <button class="btn btn-secondary btn-icon" data-delete-post="${post._id}">
                        <i class="fas fa-trash"></i>
                    </button>
                ` : ''}
            </div>
            <div class="card-content">${this.escapeHtml(post.content)}</div>
            ${post.image ? `<img src="${post.image}" alt="Post image" class="card-image">` : ''}
            <div class="card-actions">
                <button class="action-btn ${isLiked ? 'liked' : ''}" data-like-post="${post._id}">
                    <i class="fas fa-heart"></i>
                    <span data-likes-count="${post._id}">${post.likes.length}</span>
                </button>
                <button class="action-btn" data-toggle-comments="${post._id}">
                    <i class="fas fa-comment"></i>
                    <span>${post.comments.length}</span>
                </button>
            </div>
            <div class="comments-section hidden" data-comments="${post._id}">
                <div class="comment-form">
                    <img src="${currentUser.profilePicture}" alt="Your avatar" class="comment-avatar">
                    <input type="text" class="form-input" placeholder="Write a comment..." data-comment-input="${post._id}">
                    <button class="btn btn-primary" data-comment-btn="${post._id}">
                        <i class="fas fa-paper-plane"></i>
                    </button>
                </div>
                <div data-comments-list="${post._id}"></div>
            </div>
        `;

        // Event listeners
        this.attachPostEventListeners(postDiv, post);

        return postDiv;
    },

    // Attach event listeners to post
    attachPostEventListeners(postDiv, post) {
        const currentUser = auth.getCurrentUser();

        // Profile link
        const profileLink = postDiv.querySelector(`[data-username="${post.user.username}"]`);
        profileLink.addEventListener('click', (e) => {
            e.preventDefault();
            this.navigate('profile', { username: post.user.username });
        });

        // Like button
        const likeBtn = postDiv.querySelector(`[data-like-post="${post._id}"]`);
        likeBtn.addEventListener('click', async () => {
            try {
                const result = await api.posts.like(post._id);
                likeBtn.classList.toggle('liked', result.isLiked);
                postDiv.querySelector(`[data-likes-count="${post._id}"]`).textContent = result.likes;
            } catch (error) {
                console.error('Like error:', error);
            }
        });

        // Delete button
        const deleteBtn = postDiv.querySelector(`[data-delete-post="${post._id}"]`);
        if (deleteBtn) {
            deleteBtn.addEventListener('click', async () => {
                if (confirm('Are you sure you want to delete this post?')) {
                    try {
                        await api.posts.delete(post._id);
                        postDiv.remove();
                    } catch (error) {
                        alert('Failed to delete post: ' + error.message);
                    }
                }
            });
        }

        // Toggle comments
        const toggleCommentsBtn = postDiv.querySelector(`[data-toggle-comments="${post._id}"]`);
        const commentsSection = postDiv.querySelector(`[data-comments="${post._id}"]`);
        toggleCommentsBtn.addEventListener('click', async () => {
            commentsSection.classList.toggle('hidden');
            if (!commentsSection.classList.contains('hidden')) {
                await this.loadComments(post._id);
            }
        });

        // Comment submission
        const commentBtn = postDiv.querySelector(`[data-comment-btn="${post._id}"]`);
        const commentInput = postDiv.querySelector(`[data-comment-input="${post._id}"]`);

        const submitComment = async () => {
            const content = commentInput.value.trim();
            if (!content) return;

            try {
                await api.comments.create(post._id, content);
                commentInput.value = '';
                await this.loadComments(post._id);
            } catch (error) {
                alert('Failed to post comment: ' + error.message);
            }
        };

        commentBtn.addEventListener('click', submitComment);
        commentInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                submitComment();
            }
        });
    },

    // Load comments for a post
    async loadComments(postId) {
        const commentsList = document.querySelector(`[data-comments-list="${postId}"]`);

        try {
            const comments = await api.comments.getPostComments(postId);

            if (comments.length === 0) {
                commentsList.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 1rem;">No comments yet</p>';
                return;
            }

            commentsList.innerHTML = '';
            comments.forEach(comment => {
                commentsList.appendChild(this.createCommentElement(comment));
            });
        } catch (error) {
            console.error('Load comments error:', error);
        }
    },

    // Create comment element
    createCommentElement(comment) {
        const currentUser = auth.getCurrentUser();
        const isOwner = comment.user._id === currentUser._id;

        const commentDiv = document.createElement('div');
        commentDiv.className = 'comment';

        commentDiv.innerHTML = `
            <img src="${comment.user.profilePicture}" alt="${comment.user.fullName}" class="comment-avatar">
            <div class="comment-content">
                <div class="comment-header">
                    <a href="#" class="comment-username" data-username="${comment.user.username}">${comment.user.fullName}</a>
                    <span class="comment-timestamp">${this.formatDate(comment.createdAt)}</span>
                </div>
                <div class="comment-text">${this.escapeHtml(comment.content)}</div>
            </div>
        `;

        // Profile link
        const profileLink = commentDiv.querySelector(`[data-username="${comment.user.username}"]`);
        profileLink.addEventListener('click', (e) => {
            e.preventDefault();
            this.navigate('profile', { username: comment.user.username });
        });

        return commentDiv;
    },

    // Load profile page
    async loadProfile(username) {
        const template = document.getElementById('profileTemplate');
        const clone = template.content.cloneNode(true);
        document.getElementById('app').appendChild(clone);

        try {
            const currentUser = auth.getCurrentUser();
            const profileUser = await api.users.getProfile(username || currentUser.username);
            const isOwnProfile = profileUser._id === currentUser._id;

            // Update profile info
            document.getElementById('profileAvatar').src = profileUser.profilePicture;
            document.getElementById('profileName').textContent = profileUser.fullName;
            document.getElementById('profileUsername').textContent = `@${profileUser.username}`;
            document.getElementById('profileBio').textContent = profileUser.bio || 'No bio yet';
            document.getElementById('postsCount').textContent = profileUser.postsCount || 0;
            document.getElementById('followersCount').textContent = profileUser.followers.length;
            document.getElementById('followingCount').textContent = profileUser.following.length;

            // Show appropriate buttons
            if (isOwnProfile) {
                document.getElementById('editProfileBtn').style.display = 'inline-flex';

                // Edit profile button
                document.getElementById('editProfileBtn').addEventListener('click', () => {
                    this.openEditProfileModal(profileUser);
                });
            } else {
                const isFollowing = currentUser.following.includes(profileUser._id);
                if (isFollowing) {
                    document.getElementById('unfollowBtn').style.display = 'inline-flex';
                } else {
                    document.getElementById('followBtn').style.display = 'inline-flex';
                }

                // Follow button
                document.getElementById('followBtn').addEventListener('click', async () => {
                    try {
                        await api.users.follow(profileUser._id);
                        this.navigate('profile', { username });
                    } catch (error) {
                        alert('Failed to follow user: ' + error.message);
                    }
                });

                // Unfollow button
                document.getElementById('unfollowBtn').addEventListener('click', async () => {
                    try {
                        await api.users.unfollow(profileUser._id);
                        this.navigate('profile', { username });
                    } catch (error) {
                        alert('Failed to unfollow user: ' + error.message);
                    }
                });
            }

            // Load user posts
            await this.loadUserPosts(profileUser._id);
        } catch (error) {
            console.error('Load profile error:', error);
            document.getElementById('app').innerHTML = `
                <div class="container" style="padding-top: 3rem;">
                    <div class="card text-center">
                        <h2>User not found</h2>
                        <p style="color: var(--text-secondary);">The user you're looking for doesn't exist.</p>
                    </div>
                </div>
            `;
        }
    },

    // Load user posts
    async loadUserPosts(userId) {
        const container = document.getElementById('profilePostsContainer');

        try {
            const posts = await api.posts.getUserPosts(userId);

            if (posts.length === 0) {
                container.innerHTML = `
                    <div class="card text-center">
                        <p style="color: var(--text-secondary);">No posts yet</p>
                    </div>
                `;
                return;
            }

            container.innerHTML = '';
            posts.forEach(post => {
                container.appendChild(this.createPostElement(post));
            });
        } catch (error) {
            console.error('Load user posts error:', error);
        }
    },

    // Utility: Format date
    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;
        const seconds = Math.floor(diff / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (seconds < 60) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days < 7) return `${days}d ago`;

        return date.toLocaleDateString();
    },

    // Utility: Escape HTML
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    // Open edit profile modal
    openEditProfileModal(user) {
        const modal = document.getElementById('editProfileModal');
        const form = document.getElementById('editProfileForm');
        const fullNameInput = document.getElementById('editFullName');
        const bioInput = document.getElementById('editBio');
        const profilePicInput = document.getElementById('editProfilePicture');
        const selectPicBtn = document.getElementById('selectProfilePicBtn');
        const profilePicPreview = document.getElementById('profilePicPreview');
        const profilePicPreviewImg = document.getElementById('profilePicPreviewImg');
        const closeBtn = document.getElementById('closeEditModal');
        const cancelBtn = document.getElementById('cancelEditBtn');
        const errorDiv = document.getElementById('editProfileError');

        // Populate form with current data
        fullNameInput.value = user.fullName;
        bioInput.value = user.bio || '';
        profilePicPreviewImg.src = user.profilePicture;
        profilePicPreview.classList.remove('hidden');

        let selectedFile = null;

        // Image selection
        selectPicBtn.onclick = () => profilePicInput.click();

        profilePicInput.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                selectedFile = file;
                const reader = new FileReader();
                reader.onload = (e) => {
                    profilePicPreviewImg.src = e.target.result;
                    profilePicPreview.classList.remove('hidden');
                };
                reader.readAsDataURL(file);
            }
        };

        // Close modal
        const closeModal = () => {
            modal.classList.add('hidden');
            form.reset();
            selectedFile = null;
            errorDiv.classList.add('hidden');
        };

        closeBtn.onclick = closeModal;
        cancelBtn.onclick = closeModal;
        modal.querySelector('.modal-overlay').onclick = closeModal;

        // Form submission
        form.onsubmit = async (e) => {
            e.preventDefault();
            errorDiv.classList.add('hidden');

            const fullName = fullNameInput.value.trim();
            const bio = bioInput.value.trim();

            if (!fullName) {
                errorDiv.textContent = 'Full name is required';
                errorDiv.classList.remove('hidden');
                return;
            }

            try {
                const saveBtn = document.getElementById('saveProfileBtn');
                saveBtn.disabled = true;
                saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

                const formData = new FormData();
                formData.append('fullName', fullName);
                formData.append('bio', bio);
                if (selectedFile) {
                    formData.append('profilePicture', selectedFile);
                }

                await api.users.updateProfile(formData);

                // Refresh the page
                closeModal();
                this.navigate('profile', { username: user.username });
            } catch (error) {
                errorDiv.textContent = error.message;
                errorDiv.classList.remove('hidden');
                const saveBtn = document.getElementById('saveProfileBtn');
                saveBtn.disabled = false;
                saveBtn.innerHTML = '<i class="fas fa-save"></i> Save Changes';
            }
        };

        // Show modal
        modal.classList.remove('hidden');
    }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
