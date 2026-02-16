// API Configuration
const API_URL = 'http://localhost:5000/api';

// API Helper Functions
const api = {
    // Get auth token
    getToken() {
        return localStorage.getItem('token');
    },

    // Set auth token
    setToken(token) {
        localStorage.setItem('token', token);
    },

    // Remove auth token
    removeToken() {
        localStorage.removeItem('token');
    },

    // Get headers with auth
    getHeaders(includeAuth = true) {
        const headers = {
            'Content-Type': 'application/json'
        };

        if (includeAuth && this.getToken()) {
            headers['Authorization'] = `Bearer ${this.getToken()}`;
        }

        return headers;
    },

    // Generic fetch wrapper
    async request(endpoint, options = {}) {
        try {
            const response = await fetch(`${API_URL}${endpoint}`, {
                ...options,
                headers: {
                    ...this.getHeaders(options.auth !== false),
                    ...options.headers
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Request failed');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    // Auth endpoints
    auth: {
        async register(userData) {
            return api.request('/auth/register', {
                method: 'POST',
                body: JSON.stringify(userData),
                auth: false
            });
        },

        async login(credentials) {
            return api.request('/auth/login', {
                method: 'POST',
                body: JSON.stringify(credentials),
                auth: false
            });
        },

        async getCurrentUser() {
            return api.request('/auth/me');
        }
    },

    // User endpoints
    users: {
        async getProfile(username) {
            return api.request(`/users/${username}`, { auth: false });
        },

        async updateProfile(formData) {
            const response = await fetch(`${API_URL}/users/profile`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${api.getToken()}`
                },
                body: formData
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Update failed');
            }

            return response.json();
        },

        async follow(userId) {
            return api.request(`/users/${userId}/follow`, {
                method: 'POST'
            });
        },

        async unfollow(userId) {
            return api.request(`/users/${userId}/follow`, {
                method: 'DELETE'
            });
        },

        async search(query) {
            return api.request(`/users/search/${query}`, { auth: false });
        }
    },

    // Post endpoints
    posts: {
        async create(formData) {
            const response = await fetch(`${API_URL}/posts`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${api.getToken()}`
                },
                body: formData
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Post creation failed');
            }

            return response.json();
        },

        async getFeed(page = 1, limit = 10) {
            return api.request(`/posts/feed?page=${page}&limit=${limit}`);
        },

        async getAllPosts(page = 1, limit = 20) {
            return api.request(`/posts/all?page=${page}&limit=${limit}`);
        },

        async getUserPosts(userId, page = 1, limit = 10) {
            return api.request(`/posts/user/${userId}?page=${page}&limit=${limit}`, { auth: false });
        },

        async getPost(postId) {
            return api.request(`/posts/${postId}`, { auth: false });
        },

        async delete(postId) {
            return api.request(`/posts/${postId}`, {
                method: 'DELETE'
            });
        },

        async like(postId) {
            return api.request(`/posts/${postId}/like`, {
                method: 'POST'
            });
        }
    },

    // Comment endpoints
    comments: {
        async create(postId, content) {
            return api.request('/comments', {
                method: 'POST',
                body: JSON.stringify({ postId, content })
            });
        },

        async getPostComments(postId) {
            return api.request(`/comments/post/${postId}`, { auth: false });
        },

        async delete(commentId) {
            return api.request(`/comments/${commentId}`, {
                method: 'DELETE'
            });
        },

        async like(commentId) {
            return api.request(`/comments/${commentId}/like`, {
                method: 'POST'
            });
        }
    }
};
