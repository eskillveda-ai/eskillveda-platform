-- ============================================================================
-- eSkillVeda PostgreSQL Database Schema v1.0
-- Production-Ready Architecture for EdTech OTT & AI Mentorship Platform
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USERS TABLE (Core Authentication & Role Management)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('student', 'mentor', 'admin')),
    avatar_url TEXT,
    phone_number VARCHAR(30),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- 2. STUDENT PROFILES (LinkedIn-Style Profile & AI Enhancements)
CREATE TABLE IF NOT EXISTS student_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    headline VARCHAR(255),
    bio TEXT,
    interests TEXT[] DEFAULT '{}',
    skills TEXT[] DEFAULT '{}',
    education JSONB DEFAULT '[]'::jsonb, -- [{school, degree, year, grade}]
    experience JSONB DEFAULT '[]'::jsonb, -- [{company, role, duration, description}]
    resume_url TEXT,
    resume_parsed_data JSONB DEFAULT '{}'::jsonb,
    ai_enhanced_bio TEXT,
    linkedin_url TEXT,
    github_url TEXT,
    portfolio_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_student_profiles_user_id ON student_profiles(user_id);

-- 3. MENTOR PROFILES (Expert Credentials, Rates & Ratings)
CREATE TABLE IF NOT EXISTS mentor_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    company VARCHAR(255),
    specializations TEXT[] DEFAULT '{}',
    bio TEXT,
    hourly_rate NUMERIC(10, 2) DEFAULT 0.00,
    rating NUMERIC(3, 2) DEFAULT 5.00,
    total_reviews INT DEFAULT 0,
    total_mentees INT DEFAULT 0,
    is_verified BOOLEAN DEFAULT TRUE,
    social_links JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_mentor_profiles_user_id ON mentor_profiles(user_id);

-- 4. COURSES TABLE (Catalog & Masterclasses)
CREATE TABLE IF NOT EXISTS courses (
    id VARCHAR(100) PRIMARY KEY,
    mentor_id UUID REFERENCES users(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    level VARCHAR(50) NOT NULL CHECK (level IN ('Beginner', 'Intermediate', 'Advanced', 'All Levels')),
    price NUMERIC(10, 2) DEFAULT 0.00,
    original_price NUMERIC(10, 2) DEFAULT 0.00,
    thumbnail_url TEXT,
    banner_url TEXT,
    duration VARCHAR(100),
    status VARCHAR(50) DEFAULT 'Published' CHECK (status IN ('Draft', 'Published', 'Archived')),
    badge VARCHAR(100) DEFAULT 'eSkillVeda Original',
    tags TEXT[] DEFAULT '{}',
    rating NUMERIC(3, 2) DEFAULT 4.90,
    enrolled_count INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_courses_category ON courses(category);
CREATE INDEX IF NOT EXISTS idx_courses_status ON courses(status);
CREATE INDEX IF NOT EXISTS idx_courses_mentor_id ON courses(mentor_id);

-- 5. COURSE MODULES / SYLLABUS EPISODES (Udemy-Style Playlist)
CREATE TABLE IF NOT EXISTS course_modules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id VARCHAR(100) NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    module_order INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    duration VARCHAR(50),
    youtube_video_id VARCHAR(100), -- YouTube tutorial video ID
    video_url TEXT,
    markdown_content TEXT,
    resources JSONB DEFAULT '[]'::jsonb,
    related_blog_ids UUID[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_course_modules_course_order ON course_modules(course_id, module_order);

-- 6. ENROLLMENTS TABLE (Student Course Progress Tracking)
CREATE TABLE IF NOT EXISTS enrollments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_id VARCHAR(100) NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_modules INT[] DEFAULT '{}',
    progress_percentage NUMERIC(5, 2) DEFAULT 0.00,
    status VARCHAR(50) DEFAULT 'Active' CHECK (status IN ('Active', 'Completed', 'Paused')),
    last_accessed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, course_id)
);

CREATE INDEX IF NOT EXISTS idx_enrollments_user_id ON enrollments(user_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_course_id ON enrollments(course_id);

-- 7. PAYMENTS & TRANSACTIONS TABLE
CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_id VARCHAR(100) NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    transaction_id VARCHAR(100) UNIQUE NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'INR',
    payment_method VARCHAR(50) NOT NULL, -- 'UPI', 'Credit Card', 'Debit Card', 'NetBanking'
    status VARCHAR(50) DEFAULT 'Success' CHECK (status IN ('Pending', 'Success', 'Failed', 'Refunded')),
    notification_sent BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_transaction_id ON payments(transaction_id);

-- 8. AI AGENT TOOL LOGS & INTERACTION HISTORY
CREATE TABLE IF NOT EXISTS ai_tool_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tool_type VARCHAR(100) NOT NULL, -- 'ai_profile_writer', 'resume_builder', 'course_creator', 'course_qa', 'research_assistant'
    prompt_context TEXT,
    generated_output JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ai_tool_logs_user_tool ON ai_tool_logs(user_id, tool_type);

-- ============================================================================
-- SEED DATA FOR DEMO & TESTING
-- ============================================================================

-- Insert Demo Users
INSERT INTO users (id, email, hashed_password, full_name, role, avatar_url)
VALUES 
    ('11111111-1111-1111-1111-111111111111', 'student@eskillveda.com', '$2b$12$demoHashedPasswordStudent', 'Alex Sharma', 'student', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80'),
    ('22222222-2222-2222-2222-222222222222', 'mentor@eskillveda.com', '$2b$12$demoHashedPasswordMentor', 'Dr. Sujeet Pandey', 'mentor', '/mentors/mentor2.jpg')
ON CONFLICT (email) DO NOTHING;

-- Insert Student Profile Seed
INSERT INTO student_profiles (user_id, headline, bio, interests, skills, education, experience)
VALUES (
    '11111111-1111-1111-1111-111111111111',
    'Aspiring AI Engineer & Full-Stack Developer | Passionate about LLMs & System Architecture',
    'Computer Science student with a strong passion for Artificial Intelligence, Vector Databases, and Modern Web Applications with React & FastAPI.',
    ARRAY['Generative AI', 'Full-Stack Development', 'Cloud Computing', 'Data Engineering'],
    ARRAY['Python', 'React', 'FastAPI', 'PostgreSQL', 'LangChain', 'Docker', 'Git'],
    '[{"school": "Delhi Technological University", "degree": "B.Tech in Computer Science", "year": "2023 - 2027", "grade": "8.9 CGPA"}]'::jsonb,
    '[{"company": "AI Innovators Lab", "role": "Full-Stack Intern", "duration": "May 2025 - Aug 2025", "description": "Built RAG chatbots with FastAPI and LangChain."}]'::jsonb
)
ON CONFLICT (user_id) DO NOTHING;

-- Insert Mentor Profile Seed
INSERT INTO mentor_profiles (user_id, title, company, specializations, bio, hourly_rate, rating, total_reviews, total_mentees)
VALUES (
    '22222222-2222-2222-2222-222222222222',
    'Lead AI Architect & Senior Academic Mentor',
    'eSkillVeda AI Lab',
    ARRAY['Generative AI', 'Large Language Models', 'PyTorch', 'Distributed Systems'],
    '12+ years of experience architecting large-scale machine learning systems and mentoring 4,000+ engineers globally.',
    1500.00,
    4.98,
    340,
    4100
)
ON CONFLICT (user_id) DO NOTHING;
