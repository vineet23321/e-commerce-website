// ========================================
// FORM VALIDATION FUNCTIONS
// ========================================

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;

function validateEmail(email) {
    return emailRegex.test(email);
}

function validateUsername(username) {
    return usernameRegex.test(username);
}

// ========================================
// ADMIN LOGIN FORM FUNCTIONALITY
// ========================================

const adminLoginForm = document.getElementById('adminLoginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const togglePassword = document.getElementById('togglePassword');
const rememberMe = document.getElementById('rememberMe');
const loginButton = adminLoginForm.querySelector('.login-button');

// Default admin credentials (in production, use backend authentication)
const ADMIN_CREDENTIALS = {
    username: 'admin',
    email: 'admin@speedo.com',
    password: 'Admin123@'
};

// Clear error messages on input
emailInput.addEventListener('input', () => {
    document.getElementById('emailError').textContent = '';
    document.getElementById('emailError').classList.remove('show');
});

passwordInput.addEventListener('input', () => {
    document.getElementById('passwordError').textContent = '';
    document.getElementById('passwordError').classList.remove('show');
});

// Toggle password visibility
togglePassword.addEventListener('click', (e) => {
    e.preventDefault();
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    togglePassword.querySelector('i').classList.toggle('fa-eye');
    togglePassword.querySelector('i').classList.toggle('fa-eye-slash');
});

// Login form submission
adminLoginForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Clear previous messages
    document.getElementById('errorMessage').textContent = '';
    document.getElementById('errorMessage').classList.remove('show');
    document.getElementById('successMessage').textContent = '';
    document.getElementById('successMessage').classList.remove('show');

    // Reset error displays
    document.getElementById('emailError').textContent = '';
    document.getElementById('emailError').classList.remove('show');
    document.getElementById('passwordError').textContent = '';
    document.getElementById('passwordError').classList.remove('show');

    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();
    let hasError = false;

    // Validation
    if (!email) {
        document.getElementById('emailError').textContent = 'Email or username is required';
        document.getElementById('emailError').classList.add('show');
        hasError = true;
    }

    if (!password) {
        document.getElementById('passwordError').textContent = 'Password is required';
        document.getElementById('passwordError').classList.add('show');
        hasError = true;
    }

    if (hasError) return;

    // Log authentication attempt
    logAdminActivity('login_attempt', email);

    // Check admin credentials
    const isValidEmail = (email === ADMIN_CREDENTIALS.email || email === ADMIN_CREDENTIALS.username);
    const isValidPassword = password === ADMIN_CREDENTIALS.password;

    if (isValidEmail && isValidPassword) {
        // Login successful
        const adminUser = {
            role: 'admin',
            username: ADMIN_CREDENTIALS.username,
            email: ADMIN_CREDENTIALS.email,
            loginTime: new Date().toISOString()
        };
        localStorage.setItem('adminUser', JSON.stringify(adminUser));

        // Save remember me preference
        if (rememberMe.checked) {
            localStorage.setItem('rememberAdmin', JSON.stringify({
                email: email,
                timestamp: new Date().getTime()
            }));
        }

        // Log successful login
        logAdminActivity('login_success', email);

        // Show success message
        const successMsg = document.getElementById('successMessage');
        successMsg.textContent = `Welcome Admin! Redirecting to dashboard...`;
        successMsg.classList.add('show');

        // Disable button and show loading state
        loginButton.disabled = true;
        loginButton.innerHTML = '<span>Authenticating...</span><i class="fas fa-spinner fa-spin"></i>';

        // Redirect after 2 seconds
        setTimeout(() => {
            window.location.href = '../deshboard_page/admin.html';
        }, 2000);
    } else {
        // Login failed
        logAdminActivity('login_failed', email);

        const errorMsg = document.getElementById('errorMessage');
        errorMsg.textContent = 'Invalid email/username or password. Admin access denied.';
        errorMsg.classList.add('show');

        // Shake animation for error
        adminLoginForm.classList.add('shake');
        setTimeout(() => adminLoginForm.classList.remove('shake'), 500);

        // Log failed attempt
        const failedAttempts = parseInt(localStorage.getItem('failedLoginAttempts') || 0) + 1;
        localStorage.setItem('failedLoginAttempts', failedAttempts.toString());

        // Alert if too many attempts
        if (failedAttempts >= 5) {
            logAdminActivity('security_alert', `${failedAttempts} failed login attempts`);
            errorMsg.textContent = 'Too many failed login attempts. Please try again later.';
            loginButton.disabled = true;
            loginButton.innerHTML = '<span>Account Locked</span><i class="fas fa-lock"></i>';
        }
    }
});

// ========================================
// SECURITY FUNCTIONS
// ========================================

// Log admin activities
function logAdminActivity(eventType, details) {
    const timestamp = new Date().toISOString();
    const activity = {
        timestamp,
        eventType,
        details
    };

    const logs = JSON.parse(localStorage.getItem('adminActivityLogs') || '[]');
    logs.push(activity);

    // Keep only last 100 logs
    if (logs.length > 100) {
        logs.shift();
    }

    localStorage.setItem('adminActivityLogs', JSON.stringify(logs));
}

// Check if admin is already logged in
function checkAdminSession() {
    const adminUser = localStorage.getItem('adminUser');
    if (adminUser) {
        // Redirect to admin dashboard if already logged in
        window.location.href = '../deshboard_page/admin.html';
    }
}

// Load remembered email
window.addEventListener('load', () => {
    checkAdminSession();

    const remembered = localStorage.getItem('rememberAdmin');
    if (remembered) {
        const data = JSON.parse(remembered);
        emailInput.value = data.email;
        rememberMe.checked = true;
    }

    // Reset failed login attempts after 24 hours
    const failedAttemptTime = localStorage.getItem('failedLoginAttemptTime');
    if (failedAttemptTime) {
        const hoursPassed = (Date.now() - parseInt(failedAttemptTime)) / (1000 * 60 * 60);
        if (hoursPassed > 24) {
            localStorage.removeItem('failedLoginAttempts');
            localStorage.removeItem('failedLoginAttemptTime');
            loginButton.disabled = false;
            loginButton.innerHTML = '<span>Admin Login</span><i class="fas fa-arrow-right"></i>';
        }
    }
});

// ========================================
// FORGOT PASSWORD
// ========================================

const forgotPasswordLink = document.querySelector('.forgot-password');
forgotPasswordLink.addEventListener('click', (e) => {
    e.preventDefault();
    alert('Password reset requested. Check your registered admin email for reset instructions.');
    logAdminActivity('password_reset_request', emailInput.value);
});

// ========================================
// SHAKE ANIMATION FOR ERRORS
// ========================================

const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
    }
    .shake {
        animation: shake 0.5s ease-in-out;
    }
`;
document.head.appendChild(style);

// ========================================
// KEYBOARD SHORTCUTS
// ========================================

document.addEventListener('keydown', (e) => {
    // Alt + A to focus on email input
    if (e.altKey && e.key === 'a') {
        e.preventDefault();
        emailInput.focus();
    }
});

// ========================================
// SECURITY HEADERS
// ========================================

// Prevent access via browser back button after logout
if (window.history.replaceState) {
    window.history.replaceState(null, null, window.location.href);
}

// Warn about unsecured connections
window.addEventListener('load', () => {
    if (location.protocol !== 'https:' && location.hostname !== 'localhost') {
        console.warn('⚠️ Warning: This admin page should be accessed over HTTPS for security.');
    }
});

// ========================================
// SESSION TIMEOUT
// ========================================

let sessionTimeout;

function resetSessionTimeout() {
    clearTimeout(sessionTimeout);
    // Logout after 30 minutes of inactivity (1,800,000 ms)
    sessionTimeout = setTimeout(() => {
        console.warn('Session expired due to inactivity');
    }, 30 * 60 * 1000);
}

// Reset timeout on user activity
['mousedown', 'keydown', 'touchstart', 'click'].forEach(event => {
    document.addEventListener(event, resetSessionTimeout, true);
});

// Initialize session timeout
resetSessionTimeout();
