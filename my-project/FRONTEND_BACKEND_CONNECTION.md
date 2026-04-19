# Frontend-Backend Connection Setup

## Overview
The frontend and backend are now connected with the following configuration:

### Backend Configuration
- **Framework**: Express.js with TypeScript
- **CORS Enabled**: Allows frontend to make requests from any origin
- **Static File Serving**: Backend serves frontend HTML files from the `frontend/` directory
- **API Base Path**: `/api` (can be customized in frontend API client)

### Frontend Configuration
- **API Client**: JavaScript module at `/scripts/api.js` handles all HTTP requests
- **Base URL**: `http://localhost:3000/api`
- **Supported Methods**: GET, POST, PUT, DELETE

## Setup Instructions

### 1. Install Backend Dependencies
```bash
cd backend
npm install
```

### 2. Start the Backend Server
```bash
# Development mode with hot reload
npm run dev

# OR production mode
npm start
```

The server will run on `http://localhost:3000`

### 3. Access the Frontend
Open your browser and navigate to:
```
http://localhost:3000
```

The frontend will be served directly from the backend.

## API Client Usage in Frontend

### Using the ApiClient in JavaScript

```javascript
// Make a GET request
ApiClient.get('/endpoint')
    .then(data => console.log(data))
    .catch(error => console.error(error));

// Make a POST request
ApiClient.post('/endpoint', { name: 'John', age: 25 })
    .then(data => console.log(data))
    .catch(error => console.error(error));

// Make a PUT request
ApiClient.put('/endpoint/1', { name: 'Jane' })
    .then(data => console.log(data))
    .catch(error => console.error(error));

// Make a DELETE request
ApiClient.delete('/endpoint/1')
    .then(data => console.log(data))
    .catch(error => console.error(error));
```

## Project Structure

```
my-project/
├── backend/
│   ├── src/
│   │   ├── app.ts              (Main Express app with CORS & static files)
│   │   ├── controllers/        (API controllers)
│   │   ├── routes/             (API routes)
│   │   ├── middleware/         (Error handling & middleware)
│   │   ├── services/           (Business logic)
│   │   └── types/              (TypeScript types)
│   ├── package.json            (Dependencies: express, cors, dotenv)
│   └── tsconfig.json
│
└── frontend/
    ├── pages/                  (HTML pages)
    │   ├── index.html         (Connected to backend)
    │   ├── student.html
    │   ├── faculty.html
    │   ├── coordinator.html
    │   └── panel.html
    ├── scripts/
    │   └── api.js             (API client - handles all HTTP requests)
    └── styles/
        ├── styles.css
        └── globals.css
```

## Features Implemented

✅ Backend serves frontend static files
✅ CORS enabled for cross-origin requests
✅ API client module for reusable HTTP methods
✅ Error handling middleware
✅ Connection status check on frontend load
✅ Support for all HTTP methods (GET, POST, PUT, DELETE)

## Environment Variables

Create a `.env` file in the backend directory:
```
PORT=3000
NODE_ENV=development
```

## Troubleshooting

1. **"Cannot find module 'cors'"**: Run `npm install cors` in the backend directory
2. **Port already in use**: Change the PORT in `.env` or kill the process using port 3000
3. **CORS errors**: Check that CORS is properly initialized in `app.ts`
4. **Static files not loading**: Ensure the path in `app.use(express.static(...))` is correct

## Next Steps

1. Define your API routes in `backend/src/routes/`
2. Create controllers for each route in `backend/src/controllers/`
3. Use the ApiClient in frontend scripts to make requests
4. Add authentication/authorization middleware as needed
