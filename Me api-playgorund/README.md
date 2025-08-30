# Me-API Playground 🚀

A personal API playground that stores and exposes your professional profile information through a RESTful API with a modern React frontend.

## 🔗 Live Demo
- **Frontend**: [https://your-app.vercel.app](https://your-app.vercel.app)
- **API Base URL**: [https://your-api.herokuapp.com](https://your-api.herokuapp.com)
- **Health Check**: [https://your-api.herokuapp.com/health](https://your-api.herokuapp.com/health)

## 📚 Table of Contents
- [Architecture](#-architecture)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [API Documentation](#-api-documentation)
- [Setup Instructions](#-setup-instructions)
- [Deployment](#-deployment)
- [Testing](#-testing)
- [Known Limitations](#-known-limitations)
- [Author](#-author)

## 🏗 Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│                 │     │                 │     │                 │
│  React Frontend │────▶│  Express API    │────▶│   PostgreSQL    │
│   (Vercel)      │     │   (Heroku)      │     │    Database     │
│                 │     │                 │     │                 │
└─────────────────┘     └─────────────────┘     └─────────────────┘
        │                        │
        └────────CORS────────────┘
```

## ✨ Features

### Core Features ✅
- **CRUD Operations** for profile management
- **RESTful API** with proper HTTP methods
- **PostgreSQL Database** with JSONB fields for flexible data storage
- **Health Check Endpoint** returning 200 status
- **Query Endpoints** for filtering projects by skills
- **Search Functionality** across all profile fields
- **Responsive React Frontend** with modern UI
- **CORS Configuration** for cross-origin requests

### Nice-to-Have Features 🎯
- **JWT Authentication** for write operations
- **Rate Limiting** (100 requests per 15 minutes)
- **API Request Logging**
- **Pagination Support**
- **Basic Test Suite**
- **CI/CD Pipeline** (optional)

## 🛠 Tech Stack

### Backend
- **Runtime**: Node.js v18+
- **Framework**: Express.js 4.18+
- **Database**: PostgreSQL 14+
- **Authentication**: JWT (jsonwebtoken)
- **Security**: bcryptjs, cors, express-rate-limit
- **Environment**: dotenv

### Frontend
- **Framework**: React 18
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **HTTP Client**: Fetch API
- **Build Tool**: Create React App

## 📖 API Documentation

### Base URL
```
https://your-api.herokuapp.com
```

### Authentication
For write operations, include JWT token in headers:
```
Authorization: Bearer <your-token>
```

### Endpoints

#### 1. Health Check
```http
GET /health
```
**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-20T10:00:00.000Z"
}
```

#### 2. Get Profile
```http
GET /api/profile
```
**Response:**
```json
{
  "id": 1,
  "name": "Your Name",
  "email": "your.email@example.com",
  "education": "Bachelor of Computer Science",
  "skills": ["Python", "JavaScript", "React"],
  "projects": [
    {
      "title": "E-commerce Platform",
      "description": "Full-stack web application",
      "links": {
        "github": "https://github.com/username/project"
      }
    }
  ],
  "work": [
    {
      "company": "Tech Company",
      "position": "Software Developer",
      "duration": "2022-Present",
      "description": "Full-stack development"
    }
  ],
  "links": {
    "github": "https://github.com/username",
    "linkedin": "https://linkedin.com/in/username",
    "portfolio": "https://portfolio.com"
  }
}
```

#### 3. Create Profile (Auth Required)
```http
POST /api/profile
Content-Type: application/json
Authorization: Bearer <token>

{
  "name": "John Doe",
  "email": "john@example.com",
  "education": "MS Computer Science",
  "skills": ["Python", "JavaScript"],
  "projects": [],
  "work": [],
  "links": {}
}
```

#### 4. Update Profile (Auth Required)
```http
PUT /api/profile/:id
Content-Type: application/json
Authorization: Bearer <token>

{
  "name": "Updated Name",
  ...
}
```

#### 5. Query Projects by Skill
```http
GET /api/projects?skill=python
```

#### 6. Get Top Skills
```http
GET /api/skills/top
```

#### 7. Search
```http
GET /api/search?q=javascript
```

#### 8. Login (Get Token)
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "password123"
}
```
**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

## 🚀 Setup Instructions

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL 14+
- Git

### Local Development

#### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/me-api-playground.git
cd me-api-playground
```

#### 2. Backend Setup
```bash
cd backend
npm install

# Create .env file
cat > .env << EOL
DATABASE_URL=postgresql://username:password@localhost:5432/meapi_db
PORT=3001
JWT_SECRET=your-secret-jwt-key
NODE_ENV=development
EOL

# Create PostgreSQL database
createdb meapi_db

# Run the server
npm run dev
```

#### 3. Frontend Setup
```bash
cd ../frontend
npm install

# Create .env file
echo "REACT_APP_API_URL=http://localhost:3001" > .env

# Run the frontend
npm start
```

#### 4. Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Health Check: http://localhost:3001/health

## 🌐 Deployment

### Backend Deployment (Heroku)

1. **Install Heroku CLI**
```bash
# macOS
brew tap heroku/brew && brew install heroku

# Windows/Linux
# Visit: https://devcenter.heroku.com/articles/heroku-cli
```

2. **Create Heroku App**
```bash
cd backend
heroku create your-api-name
heroku addons:create heroku-postgresql:hobby-dev
```

3. **Configure Environment Variables**
```bash
heroku config:set JWT_SECRET=your-production-secret
heroku config:set NODE_ENV=production
```

4. **Deploy**
```bash
git add .
git commit -m "Deploy backend"
git push heroku main
```

### Frontend Deployment (Vercel)

1. **Install Vercel CLI**
```bash
npm i -g vercel
```

2. **Deploy Frontend**
```bash
cd frontend
vercel
```

3. **Set Environment Variables in Vercel Dashboard**
```
REACT_APP_API_URL=https://your-api-name.herokuapp.com
```

### Alternative Deployment Options

#### Backend
- **Railway**: Simple PostgreSQL + Node.js hosting
- **Render**: Free tier with PostgreSQL
- **AWS EC2**: More control, requires setup
- **DigitalOcean App Platform**: Easy deployment

#### Frontend
- **Netlify**: Simple static hosting
- **GitHub Pages**: Free hosting for static sites
- **AWS S3 + CloudFront**: Scalable solution
- **Firebase Hosting**: Google's hosting solution

## 🧪 Testing

### Running Tests
```bash
cd backend
npm test
```

### Sample Test File (backend/tests/api.test.js)
```javascript
const request = require('supertest');
const app = require('../server');

describe('API Endpoints', () => {
  test('GET /health returns 200', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('healthy');
  });

  test('GET /api/profile returns profile data', async () => {
    const response = await request(app).get('/api/profile');
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('name');
    expect(response.body).toHaveProperty('email');
  });

  test('Queries return filtered results', async () => {
    const response = await request(app).get('/api/projects?skill=python');
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });
});
```

### Postman Collection
Import the following collection for API testing:

```json
{
  "info": {
    "name": "Me-API Playground",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/health"
      }
    },
    {
      "name": "Get Profile",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/api/profile"
      }
    },
    {
      "name": "Login",
      "request": {
        "method": "POST",
        "url": "{{baseUrl}}/api/auth/login",
        "body": {
          "mode": "raw",
          "raw": "{\"username\": \"admin\", \"password\": \"password123\"}"
        }
      }
    },
    {
      "name": "Update Profile",
      "request": {
        "method": "PUT",
        "url": "{{baseUrl}}/api/profile/1",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{token}}"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\"name\": \"Updated Name\"}"
        }
      }
    },
    {
      "name": "Query Projects",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/api/projects?skill=python"
      }
    }
  ],
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:3001"
    }
  ]
}
```

## 📊 Database Schema

```sql
CREATE TABLE profiles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    education TEXT,
    skills JSONB DEFAULT '[]',
    projects JSONB DEFAULT '[]',
    work JSONB DEFAULT '[]',
    links JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sample Data
INSERT INTO profiles (name, email, education, skills, projects, work, links)
VALUES (
    'John Doe',
    'john@example.com',
    'BS Computer Science, MIT',
    '["Python", "JavaScript", "React", "Node.js", "PostgreSQL"]'::jsonb,
    '[{"title": "AI Chatbot", "description": "NLP-based chatbot", "links": {"github": "https://github.com/john/chatbot"}}]'::jsonb,
    '[{"company": "Tech Corp", "position": "Senior Developer", "duration": "2020-Present"}]'::jsonb,
    '{"github": "https://github.com/johndoe", "linkedin": "https://linkedin.com/in/johndoe"}'::jsonb
);
```

## ⚠️ Known Limitations

1. **Authentication**: Basic JWT implementation - production should use proper user management
2. **Rate Limiting**: IP-based only, can be bypassed with proxies
3. **Database**: Single profile focus - can be extended for multiple users
4. **File Upload**: Not implemented - profile pictures need external storage
5. **Caching**: No Redis/caching layer - may impact performance at scale
6. **Search**: Basic ILIKE queries - consider full-text search for production
7. **Validation**: Basic input validation - enhance for production use
8. **Error Handling**: Basic error responses - implement proper error codes
9. **Logging**: Console logging only - add proper logging service for production
10. **HTTPS**: Ensure HTTPS in production for security

## 🔒 Security Considerations

- Always use HTTPS in production
- Rotate JWT secrets regularly
- Implement proper CORS policies
- Sanitize all user inputs
- Use parameterized queries (already implemented)
- Implement request validation middleware
- Add helmet.js for security headers
- Consider implementing refresh tokens
- Add brute force protection on login

## 📈 Performance Optimization Tips

1. **Database Indexing**: Add indexes on frequently queried fields
2. **Connection Pooling**: Already implemented with pg Pool
3. **Caching**: Implement Redis for frequently accessed data
4. **CDN**: Use CDN for static assets
5. **Compression**: Enable gzip compression
6. **Lazy Loading**: Implement pagination for large datasets
7. **Database Optimization**: Use database views for complex queries

## 🤝 Contributing

Feel free to fork this project and submit pull requests. For major changes, please open an issue first.

## 📄 License

MIT License - feel free to use this project for your portfolio!

## 👤 Author

**[Your Name]**
- Resume: [Your Resume Link]
- GitHub: [@yourusername](https://github.com/yourusername)
- LinkedIn: [Your LinkedIn](https://linkedin.com/in/yourusername)
- Portfolio: [Your Portfolio](https://yourportfolio.com)

---

## 🎯 Acceptance Criteria Checklist

- [x] GET /health returns 200
- [x] Queries return correct filtered results
- [x] Seed data visible via UI
- [x] README is complete and reproducible
- [x] URLs load without errors
- [x] CORS properly configured
- [x] Database schema included
- [x] Sample cURL/Postman collection provided
- [x] Known limitations documented
- [x] Resume link included

---

Built with ❤️ for the Backend Assessment Challenge