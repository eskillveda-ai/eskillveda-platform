export const sampleCandidates = [
  {
    id: "cand-1",
    name: "Aarav Sharma",
    email: "aarav.sharma@example.com",
    phone: "+91 98112 34501",
    current_role: "Senior AI Engineer",
    experience_years: "5 years",
    skills: ["React 19", "FastAPI", "LangChain", "Vector DBs", "RAG", "PostgreSQL", "Docker"],
    socials: {
      linkedin: "https://linkedin.com/in/aarav-sharma-ai",
      github: "https://github.com/aaravsharma"
    },
    resume_url: "/resumes/aarav_sharma_resume.pdf",
    raw_text: "Aarav Sharma - Senior AI Engineer with 5 years experience building LLM pipelines, Retrieval-Augmented Generation (RAG) with LangChain and FastAPI, Vector search with ChromaDB and Pinecone, React 19 microfrontends, and PostgreSQL high-availability database architectures."
  },
  {
    id: "cand-2",
    name: "Diya Patel",
    email: "diya.patel@techcorp.in",
    phone: "+91 98223 45602",
    current_role: "Full-Stack Tech Lead",
    experience_years: "6 years",
    skills: ["React", "Next.js 15", "Node.js", "TypeScript", "Microservices", "Kafka"],
    socials: {
      linkedin: "https://linkedin.com/in/diya-patel-lead",
      github: "https://github.com/diyapatel"
    },
    resume_url: "/resumes/diya_patel_resume.pdf",
    raw_text: "Diya Patel - Full-Stack Tech Lead with 6 years experience architecting Next.js 15 and Node.js microservices, Apache Kafka event streaming, TypeScript web applications, distributed caching with Redis, and managing high-performing engineering teams."
  },
  {
    id: "cand-3",
    name: "Rohan Gupta",
    email: "rohan.gupta@cloudlab.io",
    phone: "+91 98334 56703",
    current_role: "MLOps & Cloud Architect",
    experience_years: "4 years",
    skills: ["PyTorch", "Kubernetes", "Docker", "AWS", "Terraform", "CI/CD"],
    socials: {
      linkedin: "https://linkedin.com/in/rohan-gupta-cloud",
      github: "https://github.com/rohangupta"
    },
    resume_url: "/resumes/rohan_gupta_resume.pdf",
    raw_text: "Rohan Gupta - MLOps & Cloud Architect with 4 years experience deploying deep learning models on Kubernetes clusters, automated GitOps CI/CD pipelines, AWS EKS, Terraform Infrastructure-as-Code, and Prometheus telemetry."
  },
  {
    id: "cand-4",
    name: "Ananya Iyer",
    email: "ananya.iyer@aimail.com",
    phone: "+91 98445 67804",
    current_role: "LLM Research Engineer",
    experience_years: "3 years",
    skills: ["Llama-3", "Transformers", "LangChain", "Fine-Tuning", "Python"],
    socials: {
      linkedin: "https://linkedin.com/in/ananya-iyer-nlp",
      github: "https://github.com/ananyaiyer"
    },
    resume_url: "/resumes/ananya_iyer_resume.pdf",
    raw_text: "Ananya Iyer - LLM Research Engineer specializing in fine-tuning Llama-3 models with LoRA/QLoRA, Hugging Face Transformers, prompt optimization, vector index design, and evaluation benchmarks for generative text systems."
  },
  {
    id: "cand-5",
    name: "Kabir Verma",
    email: "kabir.verma@sysdev.com",
    phone: "+91 98556 78905",
    current_role: "Distributed Systems Engineer",
    experience_years: "5 years",
    skills: ["Go", "FastAPI", "Redis", "Kafka", "PostgreSQL", "System Design"],
    socials: {
      linkedin: "https://linkedin.com/in/kabir-verma-sys",
      github: "https://github.com/kabirverma"
    },
    resume_url: "/resumes/kabir_verma_resume.pdf",
    raw_text: "Kabir Verma - Distributed Systems Engineer with 5 years experience designing low-latency backend architectures with Go and FastAPI, distributed caching, database sharding in PostgreSQL, and horizontal scaling."
  }
];

// Dynamically generate 50 more distinct candidate profiles
const firstNames = ["Sanya", "Neha", "Varun", "Arjun", "Tanya", "Nikhil", "Sneha", "Rahul", "Simran", "Deepak", "Kriti", "Manish", "Shweta", "Gaurav", "Siddharth", "Ritu", "Alok", "Divya", "Harsh", "Megha", "Tarun", "Kavita", "Prateek", "Sakshi", "Abhishek", "Geeta", "Sunil", "Rani", "Kunal", "Preeti", "Aman", "Payal", "Rajesh", "Kiran", "Vijay", "Anjali", "Suresh", "Monika", "Ajay", "Shalini", "Vinay", "Rashmi", "Aditya", "Ishita", "Vikram", "Pooja", "Kartik", "Tanvi", "Gautam", "Swati"];
const lastNames = ["Deshmukh", "Nair", "Saxena", "Chopra", "Bhatia", "Kapoor", "Mishra", "Pandey", "Ghosh", "Reddy", "Banerjee", "Kulkarni", "Joshi", "Bose", "Menon", "Acharya", "Chauhan", "Rao", "Sethi", "Thakur", "Singh", "Das", "Yadav", "Dutta", "Prasad"];
const roles = ["Senior AI Engineer", "Full-Stack Developer", "Backend Architect", "Frontend Specialist", "Cloud & DevOps Lead", "Data Science Engineer", "Product Engineer"];
const skillPool = [
  ["React", "TypeScript", "Node.js", "GraphQL", "Tailwind CSS"],
  ["Python", "FastAPI", "Docker", "PostgreSQL", "LangChain"],
  ["PyTorch", "Computer Vision", "YOLO", "OpenCV", "AWS"],
  ["Go", "Kubernetes", "Microservices", "Kafka", "Redis"],
  ["Figma", "UI/UX", "Design Systems", "Prototyping", "React"],
  ["AWS Cloud", "Terraform", "CI/CD", "Docker", "Prometheus"]
];

for (let i = 0; i < 50; i++) {
  const fn = firstNames[i % firstNames.length];
  const ln = lastNames[i % lastNames.length];
  const name = `${fn} ${ln}`;
  const role = roles[i % roles.length];
  const skills = skillPool[i % skillPool.length];
  const exp = `${3 + (i % 6)} years`;
  const email = `${fn.toLowerCase()}.${ln.toLowerCase()}${i + 6}@eskillveda-talent.com`;
  const phone = `+91 98${(i + 10).toString().padStart(2, '0')} ${20000 + i * 111}`;

  sampleCandidates.push({
    id: `cand-${i + 6}`,
    name: name,
    email: email,
    phone: phone,
    current_role: role,
    experience_years: exp,
    skills: skills,
    socials: {
      linkedin: `https://linkedin.com/in/${fn.toLowerCase()}-${ln.toLowerCase()}`,
      github: `https://github.com/${fn.toLowerCase()}${ln.toLowerCase()}`
    },
    resume_url: `/resumes/candidate_${i + 6}.pdf`,
    raw_text: `${name} is an experienced ${role} with ${exp} in the technology sector. Proficient in ${skills.join(', ')}. Demonstrated strong track record of engineering scalable platforms, writing clean maintainable code, and collaborating in agile squads.`
  });
}
