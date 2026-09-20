# 🖥️ UI Component Specification

## 1. Overview
The UI Component is the web frontend of AI LearnBridge. It provides role-aware rendering for Students and Mentors while decoupling UI presentation from backend business logic.

---

## 2. Directory Structure

```
frontend/src/
├── components/
│   ├── Common/          # Shared headers, footers, badges, buttons
│   ├── Student/         # Student-specific UI widgets
│   └── Mentor/          # Mentor-specific UI widgets
├── contexts/
│   ├── AuthContext.jsx  # Authentication state & JWT handling
│   └── ThemeContext.jsx # Light/dark mode state
├── pages/
│   ├── Dashboard/
│   │   ├── StudentDashboard.jsx # Dedicated Student view component
│   │   └── MentorDashboard.jsx  # Dedicated Mentor view component
├── services/
│   ├── api.js           # Core Axios / Fetch REST client with interceptors
│   ├── studentService.js# Student REST API client methods
│   └── mentorService.js # Mentor REST API client methods
```

---

## 3. UI Views

### 3.1 Student Dashboard View (`StudentDashboard.jsx`)
- **Key Cards**:
  - Enrolled Courses Grid & Progress Bar.
  - Active Resumes & AI Resume Builder Quick Link.
  - AI Tools Widget (Skill Gap Analyzer, Study Plan Generator).
  - Activity Feed & Recommended Content.

### 3.2 Mentor Dashboard View (`MentorDashboard.jsx`)
- **Key Cards**:
  - Mentor Overview Analytics (Active Mentees, Completed Reviews, Earnings, Rating).
  - Assigned Mentees Table & Direct Message / Review Trigger.
  - Review Queue (Pending resume/code reviews).
  - AI Mentor Tools (AI Review Assistant, Feedback Summary Generator).

---

## 4. API Client & REST Interceptors
All HTTP communication uses a centralized API client with automatic token attachment:

```javascript
// Example REST Client Config (frontend/src/services/api.js)
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:8000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
```
