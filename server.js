const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: './config.env' });

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Note: Static file serving for uploads removed - images now stored in database

// Handle old image paths by serving default image
app.get('/uploads/*', (req, res) => {
  // Redirect old image paths to default image or serve a placeholder
  res.status(404).json({ 
    message: 'Old image not found. Please re-upload the image.',
    note: 'This image was stored using the old file system method and is no longer available.'
  });
});

// Routes
app.use('/api/posts', require('./routes/posts'));

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ message: 'Blog API is running!' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;

// Connect to MongoDB Atlas (blog-db database only)
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  });

module.exports = app;
