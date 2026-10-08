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
    thumbnail: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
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
  },

  // --- LIFE SCIENCE ROW ---
  {
    id: "cosmetics-science-formulation",
    rank: 6,
    title: "Cosmetics Science: Organic Beauty Product Formulation & Development",
    badge: "Life Science Original",
    category: "Life Science",
    domain: "life-science",
    subDomain: "cosmetics-science",
    tags: ["Organic Beauty", "Cosmetic Chemistry", "Formulation Lab", "Clean Cosmetics"],
    level: "All Levels",
    duration: "10 weeks • 42 hours",
    rating: 4.96,
    reviewsCount: 840,
    studentsCount: "6.4k+",
    price: 1499,
    originalPrice: 3999,
    discount: "62% OFF",
    instructor: {
      name: "Dr. Ananya Sharma",
      role: "Lead Cosmetic Chemist & Formulation Scientist",
      image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80",
      company: "BioCosmetics Lab & Research"
    },
    thumbnail: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&auto=format&fit=crop&q=80",
    bannerImage: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=1600&auto=format&fit=crop&q=80",
    description: "Learn how to develop and build high-performance beauty and personal care products with organic techniques. Master emulsion chemistry, organic skincare and haircare formulations, botanical extraction, natural preservatives, stability testing, and FDA / CDSCO regulatory compliance to launch clean beauty formulations.",
    skills: ["Organic Formulations", "Cosmetics Chemistry", "Emulsion Science", "Natural Preservatives", "Skincare Formulation", "Haircare Development", "Safety & Stability Testing", "FDA & CDSCO Regulations"],
    status: "Active",
    modules: [
      { episode: 1, title: "Fundamentals of Cosmetic Science & Skin/Hair Biology", duration: "4h 15m" },
      { episode: 2, title: "Organic Raw Materials, Cold-Pressed Oils & Natural Surfactants", duration: "5h 30m" },
      { episode: 3, title: "Formulating Skincare: Creams, Lotions, Serums & Organic Toners", duration: "6h 45m" },
      { episode: 4, title: "Organic Haircare & Body Care Essentials Formulation", duration: "5h 20m" },
      { episode: 5, title: "Natural Preservation Efficacy, Shelf-Life & Stability Testing", duration: "4h 50m" },
      { episode: 6, title: "Scale-Up Production, INCI Labeling & Global Regulatory Standards", duration: "5h 10m" }
    ]
  },
  {
    id: "clinical-research-trials",
    rank: 7,
    title: "Clinical Research, Clinical Trial Phases & Pharmacovigilance Masterclass",
    badge: "Pharma MNC Career Track",
    category: "Life Science",
    domain: "life-science",
    subDomain: "clinical-trials",
    tags: ["Clinical Trials", "Phase I-IV", "Pharma MNC", "ICH-GCP"],
    level: "Intermediate to Advanced",
    duration: "12 weeks • 52 hours",
    rating: 4.98,
    reviewsCount: 1150,
    studentsCount: "8.9k+",
    price: 1999,
    originalPrice: 4999,
    discount: "60% OFF",
    instructor: {
      name: "Dr. Rajesh Sen",
      role: "Director of Clinical Research & Drug Safety",
      image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80",
      company: "Global Pharma & CRO Advisory"
    },
    thumbnail: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&auto=format&fit=crop&q=80",
    bannerImage: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=1600&auto=format&fit=crop&q=80",
    description: "Train for career placement in top pharmaceutical MNCs, multinational CROs, and biotech enterprises. In-depth training on the drug development lifecycle, Clinical Trial Phases (Phase 0, I, II, III, IV), ICH-GCP ethical standards, Clinical Data Management (CDM), Pharmacovigilance, and audit-ready regulatory submissions.",
    skills: ["Clinical Trial Phases (I-IV)", "ICH-GCP Guidelines", "Pharmacovigilance (PV)", "Clinical Data Management (CDM)", "Drug Safety Audits", "Protocol Writing", "Pharma MNC Preparation"],
    status: "Active",
    modules: [
      { episode: 1, title: "Drug Discovery Pipeline: From Preclinical to Clinical Transition", duration: "4h 30m" },
      { episode: 2, title: "Deconstructing Clinical Trial Phases: Phase I, II, III & Post-Marketing IV", duration: "6h 15m" },
      { episode: 3, title: "ICH-GCP Ethical Guidelines, IRBs & Regulatory Compliance (FDA/EMA/CDSCO)", duration: "5h 45m" },
      { episode: 4, title: "Clinical Trial Operations, Site Monitoring & Protocol Writing", duration: "6h 00m" },
      { episode: 5, title: "Clinical Data Management (CDM), eCRFs & EDC Workflows", duration: "5h 15m" },
      { episode: 6, title: "Pharmacovigilance, Adverse Drug Reaction Reporting & MNC Placement Prep", duration: "6h 30m" }
    ]
  },

  // --- ROBOTICS & QUANTUM ROW ---
  {
    id: "robotics-autonomous-systems",
    rank: 8,
    title: "Autonomous Robotics Engineering: ROS 2, Embedded AI & SLAM",
    badge: "Robotics Original",
    category: "Robotics",
    domain: "robotics",
    subDomain: "robotics",
    tags: ["ROS 2", "Autonomous Systems", "SLAM", "Edge AI"],
    level: "Intermediate to Advanced",
    duration: "10 weeks • 45 hours",
    rating: 4.94,
    reviewsCount: 710,
    studentsCount: "5.8k+",
    price: 1799,
    originalPrice: 4499,
    discount: "60% OFF",
    instructor: {
      name: "Vikramaditya Roy",
      role: "Robotics Lead & Embedded Systems Architect",
      image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80",
      company: "Autonomous Robotics Lab"
    },
    thumbnail: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&auto=format&fit=crop&q=80",
    bannerImage: "https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?w=1600&auto=format&fit=crop&q=80",
    description: "Build real-world autonomous mobile robots and robotic manipulators. Master ROS 2, robot kinematics, SLAM (Simultaneous Localization and Mapping), LiDAR sensor fusion, Gazebo simulation, and edge AI deployment.",
    skills: ["ROS 2", "Robot Kinematics", "SLAM & Nav2", "Sensor Fusion", "Gazebo Simulation", "Embedded C++", "Edge AI"],
    status: "Active",
    modules: [
      { episode: 1, title: "ROS 2 Architecture: Nodes, Topics, Services & Actions", duration: "4h 30m" },
      { episode: 2, title: "Robot Kinematics & Gazebo Physical Simulation", duration: "5h 45m" },
      { episode: 3, title: "Sensor Fusion: LiDAR, IMU & Depth Cameras", duration: "6h 10m" },
      { episode: 4, title: "SLAM (Simultaneous Localization and Mapping) & Path Planning", duration: "6h 30m" },
      { episode: 5, title: "Deploying Computer Vision & Deep Learning on Edge Hardware", duration: "5h 20m" }
    ]
  },
  {
    id: "quantum-computing-algorithms",
    rank: 9,
    title: "Quantum Computing & Quantum Algorithms with Qiskit",
    badge: "Next-Gen Quantum",
    category: "Quantum",
    domain: "quantum",
    subDomain: "quantum",
    tags: ["Quantum Computing", "Qiskit", "Quantum AI", "IBM Quantum"],
    level: "Intermediate to Advanced",
    duration: "8 weeks • 36 hours",
    rating: 4.93,
    reviewsCount: 520,
    studentsCount: "4.2k+",
    price: 1899,
    originalPrice: 4699,
    discount: "60% OFF",
    instructor: {
      name: "Dr. K. S. Ramanathan",
      role: "Quantum Information Scientist",
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80",
      company: "Quantum Research Group"
    },
    thumbnail: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&auto=format&fit=crop&q=80",
    bannerImage: "https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=1600&auto=format&fit=crop&q=80",
    description: "Explore the frontiers of quantum computation. Understand qubits, quantum gates, superposition, and entanglement. Code and simulate quantum algorithms using IBM Qiskit and study quantum machine learning applications.",
    skills: ["Qiskit", "Qubits & Gates", "Quantum Superposition & Entanglement", "Grover's & Shor's Algorithm", "Variational Quantum Eigensolver", "Quantum Cryptography"],
    status: "Active",
    modules: [
      { episode: 1, title: "Quantum Computing Mental Model: Qubits vs Classical Bits", duration: "3h 45m" },
      { episode: 2, title: "Single and Multi-Qubit Gates with IBM Qiskit", duration: "5h 15m" },
      { episode: 3, title: "Quantum Superposition, Entanglement & Bell States", duration: "5h 30m" },
      { episode: 4, title: "Quantum Algorithms: Grover's Search & Shor's Factorization", duration: "6h 40m" },
      { episode: 5, title: "Variational Quantum Algorithms & Quantum Machine Learning", duration: "5h 20m" }
    ]
  }
];

export const ottCategories = [
  { id: "all", label: "All Masterclasses", icon: "Sparkles" },
  { id: "life-science", label: "Life Science", icon: "FlaskConical" },
  { id: "ai", label: "AI & Machine Learning", icon: "Cpu" },
  { id: "robotics", label: "Robotics", icon: "Bot" },
  { id: "quantum", label: "Quantum", icon: "Atom" },
  { id: "web", label: "Web Engineering", icon: "Code2" },
  { id: "cloud", label: "Cloud & DevOps", icon: "Server" },
  { id: "design", label: "UI/UX Design", icon: "Palette" }
];

export const learningDomains = [
  { 
    id: "all", 
    label: "All Domains", 
    shortLabel: "All",
    description: "Explore all masterclasses across tech, intelligence, and science disciplines" 
  },
  { 
    id: "ai", 
    label: "AI & Machine Learning", 
    shortLabel: "AI",
    description: "Generative AI, Large Language Models, PyTorch, Computer Vision & Data" 
  },
  { 
    id: "robotics", 
    label: "Robotics & Automation", 
    shortLabel: "Robotics",
    description: "ROS 2, Autonomous Mobile Systems, Kinematics, SLAM & Embedded AI" 
  },
  { 
    id: "quantum", 
    label: "Quantum Computing", 
    shortLabel: "Quantum",
    description: "Qiskit, Qubits & Gates, Quantum Circuits, Superposition & Algorithms" 
  },
  { 
    id: "life-science", 
    label: "Life Science", 
    shortLabel: "Life Science",
    description: "Cosmetics Science (Organic Beauty Formulation) & Clinical Domain (Trial Phases for Pharma MNCs)" 
  }
];
