// ========================================
// FORM VALIDATION FUNCTIONS
// ========================================

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

function validateEmail(email) {
    return emailRegex.test(email);
}

function validateUsername(username) {
    return usernameRegex.test(username);
}

function validatePassword(password) {
    return passwordRegex.test(password);
}

function getPasswordStrength(password) {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z\d]/.test(password)) strength++;
    return strength;
}

// ========================================
// LOGIN FORM FUNCTIONALITY
// ========================================

const loginForm = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const togglePassword = document.getElementById('togglePassword');
const rememberMe = document.getElementById('rememberMe');
const loginButton = loginForm.querySelector('.login-button');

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
loginForm.addEventListener('submit', (e) => {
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

    // Check credentials against localStorage
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => 
        (u.userId === email || u.userName === email || u.userEmail === email) && 
        u.password === password
    );

    if (user) {
        // Login successful
        const currentUser = {
            userId: user.userId,
            userName: user.userName,
            userEmail: user.userEmail,
            userAge: user.userAge
        };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));

        // Save remember me preference
        if (rememberMe.checked) {
            localStorage.setItem('rememberMe', JSON.stringify({
                email: email,
                timestamp: new Date().getTime()
            }));
        }

        // Show success message
        const successMsg = document.getElementById('successMessage');
        successMsg.textContent = `Welcome back, ${user.userName}! Redirecting...`;
        successMsg.classList.add('show');

        // Disable button and show loading state
        loginButton.disabled = true;
        loginButton.innerHTML = '<span>Logging in...</span><i class="fas fa-spinner fa-spin"></i>';

        // Redirect after 2 seconds
        setTimeout(() => {
            window.location.href = '../deshboard_page/user_deshboard.html';
        }, 2000);
    } else {
        // Login failed
        const errorMsg = document.getElementById('errorMessage');
        errorMsg.textContent = 'Invalid email/username or password. Please try again.';
        errorMsg.classList.add('show');

        // Shake animation for error
        loginForm.classList.add('shake');
        setTimeout(() => loginForm.classList.remove('shake'), 500);
    }
});

// Load remembered email
window.addEventListener('load', () => {
    const remembered = localStorage.getItem('rememberMe');
    if (remembered) {
        const data = JSON.parse(remembered);
        emailInput.value = data.email;
        rememberMe.checked = true;
    }
});

// ========================================
// REGISTRATION FORM FUNCTIONALITY
// ========================================

const registerForm = document.getElementById('registerForm');
const regUsername = document.getElementById('regUsername');
const regEmail = document.getElementById('regEmail');
const fullName = document.getElementById('fullName');
const regAge = document.getElementById('regAge');
const regPassword = document.getElementById('regPassword');
const confirmPassword = document.getElementById('confirmPassword');
const toggleRegPassword = document.getElementById('toggleRegPassword');
const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');

// Toggle password visibility for register
toggleRegPassword.addEventListener('click', (e) => {
    e.preventDefault();
    const isPassword = regPassword.type === 'password';
    regPassword.type = isPassword ? 'text' : 'password';
    toggleRegPassword.querySelector('i').classList.toggle('fa-eye');
    toggleRegPassword.querySelector('i').classList.toggle('fa-eye-slash');
});

toggleConfirmPassword.addEventListener('click', (e) => {
    e.preventDefault();
    const isPassword = confirmPassword.type === 'password';
    confirmPassword.type = isPassword ? 'text' : 'password';
    toggleConfirmPassword.querySelector('i').classList.toggle('fa-eye');
    toggleConfirmPassword.querySelector('i').classList.toggle('fa-eye-slash');
});

// Clear errors on input
[regUsername, regEmail, fullName, regAge, regPassword, confirmPassword].forEach(input => {
    input.addEventListener('input', () => {
        const errorId = input.id + 'Error';
        const errorEl = document.getElementById(errorId);
        if (errorEl) {
            errorEl.textContent = '';
            errorEl.classList.remove('show');
        }
    });
});

// Register form submission
registerForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Clear previous messages
    document.getElementById('regErrorMessage').textContent = '';
    document.getElementById('regErrorMessage').classList.remove('show');
    document.getElementById('regSuccessMessage').textContent = '';
    document.getElementById('regSuccessMessage').classList.remove('show');

    const username = regUsername.value.trim();
    const email = regEmail.value.trim();
    const name = fullName.value.trim();
    const age = regAge.value.trim();
    const password = regPassword.value.trim();
    const confirmPwd = confirmPassword.value.trim();

    let hasError = false;

    // Validation
    if (!username) {
        showError('usernameError', 'Username is required');
        hasError = true;
    } else if (!validateUsername(username)) {
        showError('usernameError', 'Username must be 3-20 characters (letters, numbers, underscores only)');
        hasError = true;
    }

    if (!email) {
        showError('regEmailError', 'Email is required');
        hasError = true;
    } else if (!validateEmail(email)) {
        showError('regEmailError', 'Please enter a valid email address');
        hasError = true;
    }

    if (!name) {
        showError('fullNameError', 'Full name is required');
        hasError = true;
    }

    if (!age) {
        showError('ageError', 'Age is required');
        hasError = true;
    } else if (age < 13 || age > 120) {
        showError('ageError', 'Age must be between 13 and 120');
        hasError = true;
    }

    if (!password) {
        showError('regPasswordError', 'Password is required');
        hasError = true;
    } else if (!validatePassword(password)) {
        showError('regPasswordError', 'Password must be at least 8 characters with uppercase, lowercase, and number');
        hasError = true;
    }

    if (!confirmPwd) {
        showError('confirmPasswordError', 'Please confirm your password');
        hasError = true;
    } else if (password !== confirmPwd) {
        showError('confirmPasswordError', 'Passwords do not match');
        hasError = true;
    }

    if (hasError) return;

    // Check if user already exists
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userExists = users.some(u => u.userId === username || u.userEmail === email);

    if (userExists) {
        const errorMsg = document.getElementById('regErrorMessage');
        errorMsg.textContent = 'Username or email already exists. Please try a different one.';
        errorMsg.classList.add('show');
        return;
    }

    // Create new user
    const newUser = {
        userId: username,
        userName: name,
        userEmail: email,
        userAge: parseInt(age),
        password: password,
        createdAt: new Date().toISOString()
    };

    // Save to localStorage
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    // Set as current user
    const currentUser = {
        userId: newUser.userId,
        userName: newUser.userName,
        userEmail: newUser.userEmail,
        userAge: newUser.userAge
    };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));

    // Show success message
    const successMsg = document.getElementById('regSuccessMessage');
    successMsg.textContent = `Account created successfully! Welcome, ${name}! Redirecting...`;
    successMsg.classList.add('show');

    // Disable button and show loading state
    const regButton = registerForm.querySelector('.login-button');
    regButton.disabled = true;
    regButton.innerHTML = '<span>Creating Account...</span><i class="fas fa-spinner fa-spin"></i>';

    // Redirect after 2 seconds
    setTimeout(() => {
        window.location.href = '../deshboard_page/user_deshboard.html';
    }, 2000);
});

// ========================================
// HELPER FUNCTIONS
// ========================================

function showError(elementId, message) {
    const errorEl = document.getElementById(elementId);
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.add('show');
    }
}

// ========================================
// FORM SWITCHING
// ========================================

const loginBox = document.querySelector('.login-box');
const registerBox = document.getElementById('registerBox');
const signupLink = document.getElementById('signupLink');
const loginLink = document.getElementById('loginLink');

// Switch to register form
signupLink.addEventListener('click', (e) => {
    e.preventDefault();
    loginBox.classList.add('hidden');
    registerBox.classList.remove('hidden');
    registerBox.scrollIntoView({ behavior: 'smooth' });
});

// Switch to login form
loginLink.addEventListener('click', (e) => {
    e.preventDefault();
    registerBox.classList.add('hidden');
    loginBox.classList.remove('hidden');
    loginBox.scrollIntoView({ behavior: 'smooth' });
});

// ========================================
// FORGOT PASSWORD
// ========================================

const forgotPasswordLink = document.querySelector('.forgot-password');
forgotPasswordLink.addEventListener('click', (e) => {
    e.preventDefault();
    alert('Password reset feature coming soon! Please contact support if you need help.');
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
// AUTO-SUBMIT LOGIC (OPTIONAL)
// ========================================

// Uncomment if you want the form to auto-fill with test credentials
// document.addEventListener('DOMContentLoaded', () => {
//     emailInput.value = 'testuser';
//     passwordInput.value = 'TestPassword123';
// });
