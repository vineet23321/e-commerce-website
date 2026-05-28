const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');

// Initialize express app
const app = express();
const port = 3000;

// Serve static files from the root directory
app.use(express.static(path.join(__dirname, '..')));

// Set up MySQL connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'c##vikas26',  // Replace with your MySQL username
  password: '1234',  // Replace with your MySQL password
  database: 'user_db'
});

db.connect((err) => {
  if (err) throw err;
  console.log('Connected to the database');
});

// Middleware
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
// app.use(session({
//   secret: 'your-secret-key', 
//   resave: false, 
//   saveUninitialized: true
// }));


// Registration Route
app.post('/register', async (req, res) => {
  const { fullname, email, username, password } = req.body;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const passwordPattern = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

  if (!emailPattern.test(email)) {
    return res.status(400).send('Please enter a valid email!');
  }

  if (!passwordPattern.test(password)) {
    return res.status(400).send('Password must be at least 8 characters with 1 uppercase & 1 number!');
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Check if email already exists
  db.query('SELECT * FROM users WHERE email = ?', [email], (err, result) => {
    if (err) throw err;
    if (result.length > 0) {
      return res.status(400).send('Email already registered!');
    }

    // Insert new user into DB
    db.query('INSERT INTO users (fullname, email, username, password) VALUES (?, ?, ?, ?)', [fullname, email, username, hashedPassword], (err, result) => {
      if (err) throw err;
      res.status(201).send('Registration successful!');
    });
  });
});

// Login Route
app.post('/login', (req, res) => {
  const { emailOrUsername, password, rememberMe } = req.body;

  db.query('SELECT * FROM users WHERE email = ? OR username = ?', [emailOrUsername, emailOrUsername], async (err, result) => {
    if (err) throw err;

    if (result.length === 0) {
      return res.status(404).send('User not found!');
    }

    const user = result[0];

    // Check if passwords match
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).send('Incorrect password!');
    }

    // Store session if login is successful
    req.session.userId = user.id;
    req.session.username = user.username;

    if (rememberMe) {
      // Optionally, use cookies to store a remember-me token here (JWT or session cookie).
    }

    res.status(200).send('Login successful!');
  });
});

// Password Reset Route
app.post('/reset-password', (req, res) => {
  const { email, oldPassword, newPassword, confirmPassword } = req.body;

  if (newPassword !== confirmPassword) {
    return res.status(400).send('New password and confirm password do not match!');
  }

  db.query('SELECT * FROM users WHERE email = ?', [email], async (err, result) => {
    if (err) throw err;
    if (result.length === 0) {
      return res.status(404).send('User not found!');
    }

    const user = result[0];

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).send('Old password is incorrect!');
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    db.query('UPDATE users SET password = ? WHERE email = ?', [hashedNewPassword, email], (err, result) => {
      if (err) throw err;
      res.status(200).send('Password has been reset successfully!');
    });
  });
});

// Logout Route
app.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) throw err;
    res.status(200).send('Logged out successfully');
  });
});

// Start the server
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
