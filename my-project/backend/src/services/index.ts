import express from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Resolve paths correctly
const frontendPath = path.resolve(__dirname, '..', '..', 'frontend');

// Serve static files in production
if (isProduction) {
  const frontendDist = path.join(frontendPath, 'dist');
  app.use(express.static(frontendDist));
  console.log(`Production mode: Serving static files from ${frontendDist}`);
} else {
  // In development: serve from frontend directory directly
  app.use(express.static(frontendPath));
  console.log(`Development mode: Serving files from ${frontendPath}`);
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Backend is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    mode: isProduction ? 'production' : 'development'
  });
});

// Test endpoints
app.get('/api/users', (req, res) => {
  const users = [
    { id: 1, name: 'John Doe', role: 'Student', email: 'john@example.com' },
    { id: 2, name: 'Jane Smith', role: 'Faculty', email: 'jane@example.com' },
    { id: 3, name: 'Bob Johnson', role: 'Coordinator', email: 'bob@example.com' }
  ];
  res.json(users);
});

app.get('/api/courses', (req, res) => {
  const courses = [
    { id: 1, name: 'Mathematics', code: 'MATH101', credits: 3 },
    { id: 2, name: 'Computer Science', code: 'CS101', credits: 4 },
    { id: 3, name: 'Physics', code: 'PHY101', credits: 3 },
    { id: 4, name: 'Chemistry', code: 'CHE101', credits: 3 },
    { id: 5, name: 'English', code: 'ENG101', credits: 3 }
  ];
  res.json(courses);
});

app.post('/api/test', (req, res) => {
  const { message, data } = req.body;

  res.json({
    status: 'success',
    received: {
      message,
      data,
      timestamp: new Date().toISOString()
    },
    response: 'Data received successfully',
    serverInfo: {
      environment: process.env.NODE_ENV || 'development',
      timestamp: new Date().toISOString()
    }
  });
});

// API route for creating items
app.post('/api/items', (req, res) => {
  const item = req.body;

  if (!item || !item.name) {
    return res.status(400).json({
      error: 'Item name is required',
      status: 'error'
    });
  }

  const newItem = {
    id: Date.now(),
    ...item,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  res.status(201).json({
    status: 'success',
    message: 'Item created successfully',
    data: newItem
  });
});

// Update item endpoint
app.put('/api/items/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  res.json({
    status: 'success',
    message: `Item ${id} updated successfully`,
    data: {
      id: parseInt(id),
      ...updates,
      updatedAt: new Date().toISOString()
    }
  });
});

// Delete item endpoint
app.delete('/api/items/:id', (req, res) => {
  const { id } = req.params;

  res.json({
    status: 'success',
    message: `Item ${id} deleted successfully`,
    deletedId: parseInt(id),
    timestamp: new Date().toISOString()
  });
});

// 404 handler for undefined API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    error: 'API endpoint not found',
    requested: {
      path: req.path,
      method: req.method,
      query: req.query,
      params: req.params
    },
    availableEndpoints: [
      'GET /api/health',
      'GET /api/users',
      'GET /api/courses',
      'POST /api/test',
      'POST /api/items',
      'PUT /api/items/:id',
      'DELETE /api/items/:id'
    ]
  });
});

// SPA Fallback - serve index.html for all non-API routes
app.get('*', (req, res) => {
  // Don't intercept API requests
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ error: 'API route not found' });
  }

  if (isProduction) {
    // In production, serve from dist folder
    res.sendFile(path.join(frontendPath, 'dist', 'index.html'));
  } else {
    // In development, serve from pages folder
    res.sendFile(path.join(frontendPath, 'pages', 'index.html'));
  }
});

// Global error handler
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Server error:', err.stack);

  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong',
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(PORT, () => {
  console.log('\n' + '='.repeat(50));
  console.log('🚀 BACKEND SERVER STARTED');
  console.log('='.repeat(50));
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📡 Port: ${PORT}`);
  console.log(`🔗 URL: http://localhost:${PORT}`);
  console.log(`🔌 API Base: http://localhost:${PORT}/api`);
  console.log(`💾 Storage: ${isProduction ? 'Production (dist)' : 'Development (pages)'}`);

  if (!isProduction) {
    console.log('\n📝 Available API Endpoints:');
    console.log('   GET  /api/health          - Health check');
    console.log('   GET  /api/users           - Get sample users');
    console.log('   GET  /api/courses         - Get sample courses');
    console.log('   POST /api/test            - Test POST endpoint');
    console.log('   POST /api/items           - Create item');
    console.log('   PUT  /api/items/:id       - Update item');
    console.log('   DELETE /api/items/:id     - Delete item');

    console.log('\n💡 TIPS:');
    console.log('   • Test API with: curl http://localhost:3000/api/health');
    console.log('   • Open browser: http://localhost:3000');
  }

  console.log('='.repeat(50) + '\n');
});

// Export for testing
export default app;