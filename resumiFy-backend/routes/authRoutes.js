const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { validateAuth } = require('../validation/input');

// @route POST /api/signup
router.post('/signup', async (req, res) => {
  const errors = validateAuth(req.body, true);
  if (Object.keys(errors).length) return res.status(400).json({ message: 'Check your account details.', errors });
  const { password } = req.body;
  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();

  try {
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'Email already registered' });

    //hashing the password
    const saltRounds = 10; //no of times to process hashing algo
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const newUser = new User({ name, email, password: hashedPassword });
    await newUser.save();

    res.status(201).json({ message: 'User created successfully' });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Email already registered', errors: { email: 'Email already registered.' } });
    res.status(500).json({ message: 'Server error' });
  }
});

// @route POST /api/login
router.post('/login', async (req, res) => {
  const errors = validateAuth(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ message: 'Check your sign-in details.', errors });
  const { password } = req.body;
  const email = req.body.email.trim().toLowerCase();

  try {
    const user = await User.findOne({ email });

    if(!user) {
      return res.status(401).json({message: 'Invalid email or password'});
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password'});
    }

    const payload = {id: user._id, email: user.email};
    const token = jwt.sign(
      payload,  
      process.env.JWT_SECRET,
      {expiresIn: '1d'}
    );

    res.status(200).json({ message: 'Login successful', token, user: { name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
