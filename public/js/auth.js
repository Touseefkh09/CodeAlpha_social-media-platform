// Authentication State Management
const auth = {
    currentUser: null,

    // Check if user is authenticated
    isAuthenticated() {
        return !!api.getToken();
    },

    // Initialize auth state
    async init() {
        if (this.isAuthenticated()) {
            try {
                this.currentUser = await api.auth.getCurrentUser();
                return true;
            } catch (error) {
                console.error('Auth init error:', error);
                this.logout();
                return false;
            }
        }
        return false;
    },

    // Login
    async login(credentials) {
        try {
            const response = await api.auth.login(credentials);
            api.setToken(response.token);
            this.currentUser = response.user;
            return true;
        } catch (error) {
            throw error;
        }
    },

    // Register
    async register(userData) {
        try {
            const response = await api.auth.register(userData);
            api.setToken(response.token);
            this.currentUser = response.user;
            return true;
        } catch (error) {
            throw error;
        }
    },

    // Logout
    logout() {
        api.removeToken();
        this.currentUser = null;
        window.location.reload();
    },

    // Get current user
    getCurrentUser() {
        return this.currentUser;
    }
};

// Login Form Handler
function initLoginForm() {
    const form = document.getElementById('loginForm');
    const errorDiv = document.getElementById('loginError');
    const showRegisterLink = document.getElementById('showRegister');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorDiv.classList.add('hidden');

        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        try {
            await auth.login({ email, password });
            app.navigate('feed');
        } catch (error) {
            errorDiv.textContent = error.message;
            errorDiv.classList.remove('hidden');
        }
    });

    showRegisterLink.addEventListener('click', (e) => {
        e.preventDefault();
        app.navigate('register');
    });
}

// Register Form Handler
function initRegisterForm() {
    const form = document.getElementById('registerForm');
    const errorDiv = document.getElementById('registerError');
    const showLoginLink = document.getElementById('showLogin');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorDiv.classList.add('hidden');

        const fullName = document.getElementById('registerFullName').value;
        const username = document.getElementById('registerUsername').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;

        try {
            await auth.register({ fullName, username, email, password });
            app.navigate('feed');
        } catch (error) {
            errorDiv.textContent = error.message;
            errorDiv.classList.remove('hidden');
        }
    });

    showLoginLink.addEventListener('click', (e) => {
        e.preventDefault();
        app.navigate('login');
    });
}
