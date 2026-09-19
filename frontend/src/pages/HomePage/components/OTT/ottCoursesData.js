export const ottCoursesData = [
  // --- TOP TRENDING (Rank 1-5) ---
  {
    id: "gen-ai-mastery",
    rank: 1,
    title: "Generative AI & LLM Engineering Masterclass",
    badge: "eSkillVeda Original",
    category: "AI & Machine Learning",
    tags: ["Trending #1", "Bestseller", "New Release"],
    level: "Intermediate to Advanced",
    duration: "10 weeks • 48 hours",
    rating: 4.95,
    reviewsCount: 1420,
    studentsCount: "12.8k+",
    price: 1999,
    originalPrice: 4999,
    discount: "60% OFF",
    instructor: {
      name: "Mr. Sujeet Pandey",
      role: "Lead AI & Data Architect",
      image: "/mentors/mentor2.jpg",
      company: "eSkillVeda AI Lab"
    },
    thumbnail: "https://images.unsplash.com/photo-1677442136019-21780efad99a?w=800&auto=format&fit=crop&q=80",
    bannerImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1600&auto=format&fit=crop&q=80",
    description: "Master LLM architectures, fine-tuning Llama-3, LangChain, vector databases (Pinecone/Chroma), and multi-agent systems from zero to production deployment.",
    skills: ["LangChain", "Llama-3", "Vector DBs", "RAG Systems", "Prompt Engineering", "Fine-Tuning"],
    status: "Active",
    modules: [
      { episode: 1, title: "Foundations of LLMs & Transformer Architectures", duration: "4h 15m" },
      { episode: 2, title: "Hands-on RAG Architecture with LangChain & LlamaIndex", duration: "6h 30m" },
      { episode: 3, title: "Vector Embeddings & High-Scale Semantic Search", duration: "5h 45m" },
      { episode: 4, title: "Autonomous Agents & Tool Calling Workflows", duration: "7h 10m" },
      { episode: 5, title: "Deploying Enterprise AI with FastAPI & Docker", duration: "5h 20m" }
    ]
  },
  {
    id: "rag-for-beginners",
    rank: 2,
    title: "RAG for Beginners: Build Intelligent AI Search",
    badge: "Trending in India",
    category: "AI & Machine Learning",
    tags: ["Beginner Friendly", "Free"],
    level: "Beginner",
    duration: "8 weeks • 32 hours",
    rating: 4.9,
    reviewsCount: 980,
    studentsCount: "18.4k+",
    price: 0,
    instructor: {
      name: "Mr. Guddu Kumar",
      role: "Industry Expert & Advisor",
      image: "/mentors/mentor4.jpg",
      company: "eSkillVeda"
    },
    thumbnail: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&auto=format&fit=crop&q=80",
    bannerImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1600&auto=format&fit=crop&q=80",
    description: "Step-by-step introduction to Retrieval-Augmented Generation. Build your custom ChatGPT that chats with enterprise PDFs and datasets.",
    skills: ["Vector Databases", "Embeddings", "Python", "LLMs", "Data Chunking"],
    status: "Active",
    modules: [
      { episode: 1, title: "Introduction to Retrieval Augmented Generation", duration: "3h 30m" },
      { episode: 2, title: "Chunking Strategies and Document Ingestion", duration: "4h 15m" },
      { episode: 3, title: "Vector Databases & Distance Metrics", duration: "5h 00m" },
      { episode: 4, title: "Building a Full-Stack AI Chatbot with Streamlit", duration: "6h 20m" }
    ]
  },
  {
    id: "react-development",
    rank: 3,
    title: "Full-Stack React 19 & Next.js 15 Masterclass",
    badge: "eSkillVeda Original",
    category: "Web Development",
    tags: ["High Demand", "Live Projects"],
    level: "Intermediate",
    duration: "10 weeks • 45 hours",
    rating: 4.88,
    reviewsCount: 1120,
    studentsCount: "15.1k+",
    price: 1499,
    originalPrice: 3999,
    discount: "62% OFF",
    instructor: {
      name: "Mrs. Bhagyashri Deori",
      role: "Tech Consultant & Lead Mentor",
      image: "/mentors/mentor6.jpg",
      company: "eSkillVeda Web Lab"
    },
    thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&auto=format&fit=crop&q=80",
    bannerImage: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1600&auto=format&fit=crop&q=80",
    description: "Build modern web apps with React 19, Server Actions, Next.js App Router, Tailwind CSS, TypeScript, and microservice backend integration.",
    skills: ["React 19", "Next.js 15", "TypeScript", "Tailwind CSS", "Server Actions", "State Management"],
    status: "Active",
    modules: [
      { episode: 1, title: "React 19 Core: Hooks, Actions, and Async Transitions", duration: "5h 10m" },
      { episode: 2, title: "Next.js 15 App Router & Server-Side Rendering", duration: "6h 40m" },
      { episode: 3, title: "State Management with Zustand & React Query", duration: "4h 50m" },
      { episode: 4, title: "Production Full-Stack Project: AI Video Platform", duration: "8h 15m" }
    ]
  },
  {
    id: "ui-ux-design-basics",
    rank: 4,
    title: "UI/UX & Product Design Masterclass in Figma",
    badge: "Design Special",
    category: "Design",
    tags: ["Zero to Hero", "Free"],
    level: "Beginner",
    duration: "6 weeks • 28 hours",
    rating: 4.92,
    reviewsCount: 860,
    studentsCount: "9.7k+",
    price: 0,
    instructor: {
      name: "Mrs. Indrani Talukdar",
      role: "Co-Founder & Director",
      image: "/mentors/mentor3.jpg",
      company: "eSkillVeda"
    },
    thumbnail: "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=800&auto=format&fit=crop&q=80",
    bannerImage: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=1600&auto=format&fit=crop&q=80",
    description: "Learn modern UI/UX design from scratch. Master design systems, Figma auto-layout, wireframing, micro-interactions, and portfolio creation.",
    skills: ["Figma", "Design Systems", "Wireframing", "Prototyping", "UX Research", "Usability Testing"],
    status: "Active",
    modules: [
      { episode: 1, title: "Design Thinking & UX Discovery Frameworks", duration: "3h 45m" },
      { episode: 2, title: "Mastering Figma: Components, Auto-Layout & Variables", duration: "5h 30m" },
      { episode: 3, title: "Building a Scalable Design System from Scratch", duration: "6h 00m" },
      { episode: 4, title: "Interactive Prototyping & Micro-animations", duration: "4h 20m" }
    ]
  },
  {
    id: "javascript-mastery",
    rank: 5,
    title: "Modern JavaScript Deep Dive & Node.js Microservices",
    badge: "Popular",
    category: "Programming",
    tags: ["Core Skills", "Best Seller"],
    level: "Intermediate",
    duration: "12 weeks • 52 hours",
    rating: 4.87,
    reviewsCount: 940,
    studentsCount: "11.3k+",
    price: 1299,
    originalPrice: 3499,
    discount: "63% OFF",
    instructor: {
      name: "Mr. Aneesh Jain",
      role: "Co-Founder & Director",
      image: "/mentors/mentor1.jpg",
      company: "eSkillVeda"
    },
    thumbnail: "https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=800&auto=format&fit=crop&q=80",
    bannerImage: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1600&auto=format&fit=crop&q=80",
    description: "Master modern ECMAScript, Event Loop, asynchronous programming, microservice communication, Docker containerization, and API Gateways.",
    skills: ["ES6+", "Asynchronous JS", "Node.js", "Express", "Microservices", "REST & WebSockets"],
    status: "Active",
    modules: [
      { episode: 1, title: "JavaScript Internals: Execution Context & Event Loop", duration: "4h 30m" },
      { episode: 2, title: "Asynchronous Mastery: Promises, Async/Await & Observables", duration: "5h 15m" },
      { episode: 3, title: "Building Resilient Microservices with Node.js & Gateway", duration: "7h 00m" },
      { episode: 4, title: "Authentication, Rate Limiting & Production Monitoring", duration: "5h 45m" }
    ]
  },

  // --- AI & DATA SCIENCE ROW ---
  {
    id: "deep-learning-computer-vision",
    title: "Deep Learning & Computer Vision with PyTorch",
    badge: "AI Special",
    category: "AI & Machine Learning",
    tags: ["PyTorch", "OpenCV"],
    level: "Advanced",
    duration: "10 weeks • 42 hours",
    rating: 4.91,
    reviewsCount: 650,
    studentsCount: "6.2k+",
    price: 1899,
    originalPrice: 4499,
    discount: "58% OFF",
    instructor: {
      name: "Mr. Sujeet Pandey",
      role: "Lead AI & Data Architect",
      image: "/mentors/mentor2.jpg",
      company: "eSkillVeda AI Lab"
    },
    thumbnail: "https://images.unsplash.com/photo-1507146426996-ef05306b995a?w=800&auto=format&fit=crop&q=80",
    description: "Build neural networks, CNNs, Vision Transformers (ViT), YOLO object detection models, and deploy real-time vision pipelines.",
    skills: ["PyTorch", "CNNs", "Vision Transformers", "YOLOv9", "OpenCV", "Model Serving"],
    status: "Active",
    modules: [
      { episode: 1, title: "Tensors & Autograd in PyTorch", duration: "4h 00m" },
      { episode: 2, title: "Convolutional Neural Networks (CNNs) & Residual Nets", duration: "6h 15m" },
      { episode: 3, title: "Object Detection with YOLO & Image Segmentation", duration: "6h 45m" },
      { episode: 4, title: "Vision Transformers (ViT) & Multimodal AI", duration: "5h 30m" }
    ]
  },
  {
    id: "data-analytics-powerbi",
    title: "Data Analytics & Business Intelligence with Power BI & SQL",
    badge: "High Growth",
    category: "AI & Machine Learning",
    tags: ["PowerBI", "SQL", "Career Ready"],
    level: "Beginner to Intermediate",
    duration: "8 weeks • 36 hours",
    rating: 4.86,
    reviewsCount: 780,
    studentsCount: "8.5k+",
    price: 1199,
    originalPrice: 2999,
    discount: "60% OFF",
    instructor: {
      name: "Mrs. Rumi Kalita",
      role: "Academic Advisor & Data Mentor",
      image: "/mentors/mentor5.jpg",
      company: "eSkillVeda"
    },
    thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80",
    description: "Transform raw business data into actionable dashboards. Master advanced SQL queries, DAX formulas, Power BI visualizations, and storytelling.",
    skills: ["SQL", "Power BI", "DAX", "Data Modeling", "ETL", "Dashboard Design"],
    status: "Active",
    modules: [
      { episode: 1, title: "Relational Database Design & Complex SQL Queries", duration: "5h 00m" },
      { episode: 2, title: "Data Ingestion & Power Query Transformations", duration: "4h 30m" },
      { episode: 3, title: "Advanced DAX Measures & Data Modeling", duration: "6h 00m" },
      { episode: 4, title: "Executive Dashboard Storytelling & Publishing", duration: "4h 45m" }
    ]
  },

  // --- CLOUD, DEVOPS & SYSTEM DESIGN ROW ---
  {
    id: "devops-docker-kubernetes",
    title: "Cloud DevOps Engineering: Docker, Kubernetes & AWS CI/CD",
    badge: "eSkillVeda Original",
    category: "Cloud & DevOps",
    tags: ["DevOps", "AWS Certified"],
    level: "Intermediate to Advanced",
    duration: "10 weeks • 40 hours",
    rating: 4.93,
    reviewsCount: 890,
    studentsCount: "7.9k+",
    price: 1799,
    originalPrice: 4299,
    discount: "58% OFF",
    instructor: {
      name: "Mr. Guddu Kumar",
      role: "Industry Expert & Advisor",
      image: "/mentors/mentor4.jpg",
      company: "eSkillVeda Cloud Lab"
    },
    thumbnail: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800&auto=format&fit=crop&q=80",
    description: "Comprehensive hands-on training on Docker containerization, Kubernetes cluster orchestration, Terraform IaC, and GitHub Actions CI/CD pipelines.",
    skills: ["Docker", "Kubernetes", "AWS", "Terraform", "GitHub Actions", "Prometheus & Grafana"],
    status: "Active",
    modules: [
      { episode: 1, title: "Container Fundamentals & Multi-stage Docker Builds", duration: "4h 20m" },
      { episode: 2, title: "Kubernetes Architecture, Pods, Deployments & Services", duration: "6h 50m" },
      { episode: 3, title: "Infrastructure as Code with Terraform & AWS", duration: "5h 30m" },
      { episode: 4, title: "End-to-End GitOps Pipeline with ArgoCD", duration: "5h 10m" }
    ]
  },
  {
    id: "system-design-architecture",
    title: "Distributed Systems & System Design for Scalable Apps",
    badge: "Interview Special",
    category: "Cloud & DevOps",
    tags: ["FAANG Prep", "Architecture"],
    level: "Advanced",
    duration: "8 weeks • 34 hours",
    rating: 4.96,
    reviewsCount: 1100,
    studentsCount: "10.4k+",
    price: 1999,
    originalPrice: 4999,
    discount: "60% OFF",
    instructor: {
      name: "Mr. Aneesh Jain",
      role: "Co-Founder & Director",
      image: "/mentors/mentor1.jpg",
      company: "eSkillVeda"
    },
    thumbnail: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80",
    description: "Learn how to architect high-concurrency systems handling millions of requests: Caching (Redis), Message Queues (Kafka), Sharding, and Microservices.",
    skills: ["System Design", "Microservices", "Kafka", "Redis Caching", "Database Sharding", "Load Balancing"],
    status: "Active",
    modules: [
      { episode: 1, title: "CAP Theorem, Consistency Models & Scalability Patterns", duration: "4h 00m" },
      { episode: 2, title: "High-Throughput Message Streaming with Apache Kafka", duration: "5h 30m" },
      { episode: 3, title: "Distributed Caching & Database Partitioning", duration: "5h 15m" },
      { episode: 4, title: "Designing Real-World Systems: YouTube, Uber & WhatsApp", duration: "7h 00m" }
    ]
  }
];

export const ottCategories = [
  { id: "all", label: "All Masterclasses", icon: "Sparkles" },
  { id: "trending", label: "🔥 Top 10 Trending", icon: "TrendingUp" },
  { id: "ai", label: "🤖 AI & Machine Learning", icon: "Cpu" },
  { id: "web", label: "💻 Full-Stack & Web Engineering", icon: "Code2" },
  { id: "design", label: "🎨 UI/UX Design", icon: "Palette" },
  { id: "cloud", label: "☁️ Cloud & System Design", icon: "Server" }
];
