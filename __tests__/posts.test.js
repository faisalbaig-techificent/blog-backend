const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const Post = require('../models/Post');

// Test database connection
const MONGODB_TEST_URI = 'mongodb://localhost:27017/blog-test-db';

beforeAll(async () => {
  // Connect to test database
  await mongoose.connect(MONGODB_TEST_URI);
});

afterAll(async () => {
  // Clean up test database and close connection
  await Post.deleteMany({});
  await mongoose.connection.close();
});

beforeEach(async () => {
  // Clear the database before each test
  await Post.deleteMany({});
});

describe('POST /api/posts', () => {
  test('should create a new post with valid data', async () => {
    const postData = {
      title: 'Test Post',
      content: 'This is a test post content',
      author: 'Test Author'
    };

    const response = await request(app)
      .post('/api/posts')
      .send(postData)
      .expect(201);

    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('Post created successfully');
    expect(response.body.data.title).toBe(postData.title);
    expect(response.body.data.content).toBe(postData.content);
    expect(response.body.data.author).toBe(postData.author);
    expect(response.body.data._id).toBeDefined();
  });

  test('should return validation error for missing title', async () => {
    const postData = {
      content: 'This is a test post content',
      author: 'Test Author'
    };

    const response = await request(app)
      .post('/api/posts')
      .send(postData)
      .expect(400);

    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Validation failed');
    expect(response.body.errors).toBeDefined();
  });

  test('should return validation error for empty content', async () => {
    const postData = {
      title: 'Test Post',
      content: '',
      author: 'Test Author'
    };

    const response = await request(app)
      .post('/api/posts')
      .send(postData)
      .expect(400);

    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Validation failed');
  });
});

describe('GET /api/posts', () => {
  test('should get all posts', async () => {
    // Create test posts
    const posts = [
      { title: 'Post 1', content: 'Content 1', author: 'Author 1' },
      { title: 'Post 2', content: 'Content 2', author: 'Author 2' }
    ];

    await Post.insertMany(posts);

    const response = await request(app)
      .get('/api/posts')
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.count).toBe(2);
    expect(response.body.data).toHaveLength(2);
  });

  test('should return empty array when no posts exist', async () => {
    const response = await request(app)
      .get('/api/posts')
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.count).toBe(0);
    expect(response.body.data).toHaveLength(0);
  });
});

describe('GET /api/posts/:id', () => {
  test('should get a single post by ID', async () => {
    const post = new Post({
      title: 'Test Post',
      content: 'Test content',
      author: 'Test Author'
    });
    await post.save();

    const response = await request(app)
      .get(`/api/posts/${post._id}`)
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.title).toBe('Test Post');
    expect(response.body.data._id).toBe(post._id.toString());
  });

  test('should return 404 for non-existent post', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    
    const response = await request(app)
      .get(`/api/posts/${fakeId}`)
      .expect(404);

    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Post not found');
  });

  test('should return 400 for invalid ID format', async () => {
    const response = await request(app)
      .get('/api/posts/invalid-id')
      .expect(400);

    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Invalid post ID format');
  });
});

describe('PUT /api/posts/:id', () => {
  test('should update a post with valid data', async () => {
    const post = new Post({
      title: 'Original Title',
      content: 'Original content',
      author: 'Original Author'
    });
    await post.save();

    const updateData = {
      title: 'Updated Title',
      content: 'Updated content',
      author: 'Updated Author'
    };

    const response = await request(app)
      .put(`/api/posts/${post._id}`)
      .send(updateData)
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('Post updated successfully');
    expect(response.body.data.title).toBe('Updated Title');
    expect(response.body.data.content).toBe('Updated content');
    expect(response.body.data.author).toBe('Updated Author');
  });

  test('should return 404 for non-existent post', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    
    const response = await request(app)
      .put(`/api/posts/${fakeId}`)
      .send({ title: 'Updated', content: 'Updated', author: 'Updated' })
      .expect(404);

    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Post not found');
  });
});

describe('DELETE /api/posts/:id', () => {
  test('should delete a post', async () => {
    const post = new Post({
      title: 'Test Post',
      content: 'Test content',
      author: 'Test Author'
    });
    await post.save();

    const response = await request(app)
      .delete(`/api/posts/${post._id}`)
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('Post deleted successfully');
    expect(response.body.data._id).toBe(post._id.toString());

    // Verify post is deleted
    const deletedPost = await Post.findById(post._id);
    expect(deletedPost).toBeNull();
  });

  test('should return 404 for non-existent post', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    
    const response = await request(app)
      .delete(`/api/posts/${fakeId}`)
      .expect(404);

    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Post not found');
  });
});
