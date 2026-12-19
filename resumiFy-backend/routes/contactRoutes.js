const express = require('express');
const ContactUs = require('../models/ContactUs.js');
const authenticateUser = require('../middleware/authenticateUser')
const router = express.Router();
const { validateContact } = require('../validation/input');

router.post('/contact-us', authenticateUser, async (req, res) => {
  const errors = validateContact(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ message: 'Check your message details.', errors });
  try {
    const { name, email, message } = req.body;
    const newMessage = await ContactUs.create({ name, email, message });
    res.status(201).json({ message: 'Message received', data: newMessage });
  } catch (err) {
    res.status(500).json({ error: 'Failed to send message' });
  }
});

module.exports = router;
