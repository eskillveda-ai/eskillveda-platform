// Course Roadmaps Data (Structured week-wise in roadmap.sh visual mindmap format)

export const roadmapData = {
  // ==========================================
  // 1. RAG FOR BEGINNERS (8 WEEKS)
  // ==========================================
  "rag-for-beginners": {
    id: "rag-for-beginners",
    title: "RAG for Beginners",
    subtitle: "A comprehensive 8-week learning roadmap for Retrieval-Augmented Generation & Vector Search",
    duration: "8 weeks • 32 hours",
    level: "Beginner to Intermediate",
    modules: [
      {
        id: "w1",
        title: "Week 1: Core Foundations & RAG Mental Model",
        isLabelOnly: true,
      },
      {
        id: "m1",
        title: "Introduction to RAG",
        status: "current",
        branchDirection: "right",
        week: "Week 1",
        description:
          "Retrieval-Augmented Generation (RAG) is an AI framework that enhances LLM outputs by dynamically fetching relevant external knowledge at inference time. Instead of relying solely on parametric memory (weights), RAG systems retrieve grounded facts from external knowledge bases, drastically reducing hallucinations.",
        resources: {
          free: [
            {
              type: "Article",
              title: "What is RAG? A Complete Beginner's Guide",
              url: "https://aws.amazon.com/what-is/retrieval-augmented-generation/",
            },
            {
              type: "Video",
              title: "RAG Explained in 10 Minutes – Visual Breakdown",
              url: "https://www.youtube.com/watch?v=T-D1OfcDW1M",
            },
            {
              type: "Paper",
              title: "Retrieval-Augmented Generation for NLP (Lewis et al., 2020)",
              url: "https://arxiv.org/abs/2005.11401",
            },
          ],
          paid: [
            {
              type: "Course",
              title: "LangChain & Vector Databases in Production – DeepLearning.AI",
              url: "https://www.deeplearning.ai/short-courses/langchain-chat-with-your-data/",
            },
          ],
        },
        topics: [
          {
            title: "Parametric vs External Memory",
            description: "Understanding LLM internal weights vs dynamic external knowledge storage.",
            subtopics: [
              "LLM Parametric Knowledge Limits & Hallucinations",
              "External Knowledge Base Advantages",
              "Knowledge Staleness & Real-Time Sync",
            ],
            resources: {
              free: [
                { type: "Article", title: "Parametric vs Non-Parametric Memory in AI", url: "https://arxiv.org/abs/2005.11401" },
                { type: "Video", title: "How LLMs Store and Retrieve Information", url: "https://www.youtube.com" }
              ],
              paid: []
            }
          },
          {
            title: "Grounding & Hallucination Mitigation",
            description: "Techniques to anchor LLM responses to factual retrieved context and verify source citations.",
            subtopics: [
              "Factual Grounding Architectures",
              "Measuring Hallucination Rates (TruthfulQA)",
              "Context Attribution & Citations",
            ],
            resources: {
              free: [
                { type: "Article", title: "Techniques for Grounding LLMs with Search", url: "https://openai.com/research" }
              ],
              paid: []
            }
          }
        ]
      },
      {
        id: "m2",
        title: "High-Level RAG Architecture",
        status: "pending",
        branchDirection: "left",
        week: "Week 1",
        description: "The RAG pipeline consists of an offline ingestion phase (document loading, chunking, embedding, vector DB indexing) and an online query-time execution phase (query encoding, retrieval, reranking, synthesis).",
        resources: {
          free: [
            { type: "Article", title: "RAG Architecture Patterns – LlamaIndex Docs", url: "https://docs.llamaindex.ai" },
            { type: "Video", title: "End-to-End RAG Architecture Deep Dive", url: "https://youtube.com" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Ingestion Pipeline (Offline)",
            description: "Data extraction, parsing, text splitting, and vector indexing.",
            subtopics: ["Document Loaders (PDF, DOCX, Web)", "Metadata Enrichment", "Batch Indexing"],
            resources: { free: [{ type: "Article", title: "Building Ingestion Pipelines", url: "#" }], paid: [] }
          },
          {
            title: "Query-Time Execution (Online)",
            description: "User prompt routing, similarity search, top-k ranking, and LLM context injection.",
            subtopics: ["Semantic Search", "Prompt Templating with Context", "Streaming Generation"],
            resources: { free: [{ type: "Article", title: "Online Query Processing in RAG", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "w2",
        title: "Week 2-3: Data Ingestion & Chunking Strategies",
        isLabelOnly: true,
      },
      {
        id: "m3",
        title: "Document Parsing & Text Extraction",
        status: "pending",
        branchDirection: "right",
        week: "Week 2",
        description: "Master parsing complex enterprise files: tables in PDFs, multi-column articles, markdown codeblocks, and audio transcriptions.",
        resources: {
          free: [
            { type: "Article", title: "PyMuPDF vs PDFPlumber vs Unstructured.io", url: "https://unstructured.io" },
            { type: "Video", title: "OCR and Layout-Aware Document Parsing", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Layout-Aware Parsing",
            description: "Retaining structural hierarchy (headers, subheaders, lists, tables).",
            subtopics: ["LlamaParse for Complex PDFs", "Extracting Markdown Tables", "OCR with Tesseract & Vision Models"],
            resources: { free: [{ type: "Article", title: "LlamaParse Guide", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "m4",
        title: "Advanced Chunking Algorithms",
        status: "pending",
        branchDirection: "left",
        week: "Week 3",
        description: "Chunking determines retrieval granularity. Learn fixed-window, recursive character, semantic breakpoint, and parent-child hierarchical chunking.",
        resources: {
          free: [
            { type: "Article", title: "5 Chunking Strategies for RAG – Pinecone", url: "https://www.pinecone.io/learn/chunking-strategies/" },
            { type: "Video", title: "Semantic Chunking in Python", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Recursive Character vs Semantic Chunking",
            description: "Splitting on natural language boundaries versus embedding distance shifts.",
            subtopics: ["Recursive Character Text Splitter", "Semantic Chunking with Cosine Distance", "Chunk Overlap Tuning"],
            resources: { free: [{ type: "Article", title: "Semantic Chunking Explained", url: "#" }], paid: [] }
          },
          {
            title: "Hierarchical & Parent-Child Retrieval",
            description: "Indexing small chunks for precision search, but retrieving parent documents for LLM context.",
            subtopics: ["ParentDocumentRetriever in LangChain", "Sentence-Window Retrieval", "Auto-Merging Retriever"],
            resources: { free: [{ type: "Article", title: "Small-to-Big Retrieval", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "w4",
        title: "Week 4-5: Embeddings & Vector Databases",
        isLabelOnly: true,
      },
      {
        id: "m5",
        title: "Vector Embeddings & Similarity Metrics",
        status: "pending",
        branchDirection: "right",
        week: "Week 4",
        description: "Convert textual chunks into high-dimensional semantic vectors using OpenAI, Cohere, BGE, and HuggingFace models.",
        resources: {
          free: [
            { type: "Article", title: "Massive Text Embedding Benchmark (MTEB) Leaderboard", url: "https://huggingface.co/spaces/mteb/leaderboard" },
            { type: "Video", title: "Cosine Similarity vs Dot Product vs Euclidean Distance", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Dense vs Sparse Vectors",
            description: "Semantic dense embeddings vs lexical sparse vectors (BM25 / SPLADE).",
            subtopics: ["Dense Embeddings (OpenAI text-embedding-3-small)", "Sparse Embeddings (BM25 & SPLADE)", "Hybrid Vector Search"],
            resources: { free: [{ type: "Article", title: "Hybrid Search Explained", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "m6",
        title: "Vector Database Engines",
        status: "pending",
        branchDirection: "left",
        week: "Week 5",
        description: "Deploy and configure enterprise vector databases: Pinecone, ChromaDB, Qdrant, Milvus, and PostgreSQL with pgvector.",
        resources: {
          free: [
            { type: "Article", title: "Vector DB Comparison: Pinecone vs Chroma vs pgvector vs Qdrant", url: "#" },
            { type: "Video", title: "pgvector in PostgreSQL from Scratch", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "HNSW & IVF Indexing",
            description: "Approximate Nearest Neighbor (ANN) index algorithms and performance trade-offs.",
            subtopics: ["Hierarchical Navigable Small World (HNSW)", "Inverted File Index (IVFFlat)", "Metadata Filtering & Payload Indexing"],
            resources: { free: [{ type: "Article", title: "How HNSW Works Visually", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "w6",
        title: "Week 6-7: Advanced Retrieval & Reranking",
        isLabelOnly: true,
      },
      {
        id: "m7",
        title: "Query Optimization & Routing",
        status: "pending",
        branchDirection: "right",
        week: "Week 6",
        description: "Improve retrieval accuracy using Multi-Query Expansion, Hypothetical Document Embeddings (HyDE), and Query Decomposition.",
        resources: {
          free: [
            { type: "Article", title: "HyDE: Precise Zero-Shot Dense Retrieval", url: "https://arxiv.org/abs/2212.10496" },
            { type: "Video", title: "Multi-Query Retriever Implementation", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "HyDE & Query Expansion",
            description: "Generating hypothetical answers to improve semantic match with document chunks.",
            subtopics: ["Hypothetical Document Embeddings", "Step-Back Prompting", "Sub-Question Query Decomposition"],
            resources: { free: [{ type: "Article", title: "Query Transformation Strategies", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "m8",
        title: "Cross-Encoder Reranking & Context Compression",
        status: "pending",
        branchDirection: "left",
        week: "Week 7",
        description: "Filter out irrelevant results using Cohere Rerank, BGE-Reranker, and LLMLingua prompt compression.",
        resources: {
          free: [
            { type: "Article", title: "Why Reranking is Essential for RAG Quality", url: "https://cohere.com/rerank" },
            { type: "Video", title: "Cohere Rerank + LangChain Tutorial", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Two-Stage Retrieval Pipeline",
            description: "Stage 1 fast candidate retrieval (top 50) + Stage 2 precision cross-encoder rerank (top 5).",
            subtopics: ["Bi-Encoder vs Cross-Encoder", "Cohere Rerank API", "LLMLingua Token Compression"],
            resources: { free: [{ type: "Article", title: "Two-Stage Retrieval Architecture", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "w8",
        title: "Week 8: Production Deployment & Evaluation (RAGAS)",
        isLabelOnly: true,
      },
      {
        id: "m9",
        title: "RAG Evaluation & Production CI/CD",
        status: "pending",
        branchDirection: "right",
        week: "Week 8",
        description: "Benchmark your RAG system using RAGAS, TruLens, and LangSmith. Measure Faithfulness, Answer Relevance, and Context Precision.",
        resources: {
          free: [
            { type: "Article", title: "RAGAS: Automated Evaluation Framework", url: "https://docs.ragas.io" },
            { type: "Video", title: "Evaluating RAG with LangSmith & TruLens", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Evaluation Metrics & Golden Datasets",
            description: "Quantifying precision, recall, and hallucination scores with automated LLM-as-a-judge.",
            subtopics: ["Faithfulness & Hallucination Rate", "Answer Relevance Score", "Context Recall & Precision", "Production Monitoring with Arize/LangSmith"],
            resources: { free: [{ type: "Article", title: "RAG Evaluation Metrics", url: "#" }], paid: [] }
          }
        ]
      }
    ]
  },

  // ==========================================
  // 2. GENERATIVE AI & LLM ENGINEERING (10 WEEKS)
  // ==========================================
  "gen-ai-mastery": {
    id: "gen-ai-mastery",
    title: "Generative AI & LLM Engineering Masterclass",
    subtitle: "A 10-week industry roadmap covering Transformers, Fine-Tuning, LangChain, Autonomous Agents & Production Deployment",
    duration: "10 weeks • 48 hours",
    level: "Intermediate to Advanced",
    modules: [
      {
        id: "w1",
        title: "Week 1-2: Transformer Architecture & Attention Mechanism",
        isLabelOnly: true,
      },
      {
        id: "m1",
        title: "Transformer Internals from Scratch",
        status: "current",
        branchDirection: "right",
        week: "Week 1",
        description: "Understand the core building blocks of modern LLMs: Self-Attention, Multi-Head Attention, Positional Encodings, Feed-Forward Networks, and Tokenization (BPE, WordPiece).",
        resources: {
          free: [
            { type: "Article", title: "The Illustrated Transformer – Jay Alammar", url: "https://jalammar.github.io/illustrated-transformer/" },
            { type: "Video", title: "Let's build GPT from scratch – Andrej Karpathy", url: "https://www.youtube.com/watch?v=kCc8FmEb1nY" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Self-Attention Mathematics",
            description: "Scaled Dot-Product Attention: Query, Key, and Value matrices calculation.",
            subtopics: ["Query, Key, Value Projections", "Attention Weight Normalization (Softmax)", "Multi-Head Attention Parallelism"],
            resources: { free: [{ type: "Article", title: "Attention is All You Need", url: "https://arxiv.org/abs/1706.03762" }], paid: [] }
          },
          {
            title: "Tokenization & Byte-Pair Encoding (BPE)",
            description: "How raw text is tokenized into vocabulary tokens with tiktoken and HuggingFace tokenizers.",
            subtopics: ["Byte-Pair Encoding Algorithm", "Vocabulary Size & Context Window Tradeoffs", "Handling Unicode & Special Tokens"],
            resources: { free: [{ type: "Article", title: "Hugging Face Tokenizers Deep Dive", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "m2",
        title: "Modern LLM Family (Llama-3, Mistral, Gemini, Claude)",
        status: "pending",
        branchDirection: "left",
        week: "Week 2",
        description: "Comparative study of dense vs Mixture of Experts (MoE) architectures, RoPE embeddings, Grouped-Query Attention (GQA), and KV-Caching.",
        resources: {
          free: [
            { type: "Article", title: "Llama-3 Architecture Architecture Deep Dive", url: "#" },
            { type: "Video", title: "Mixture of Experts (MoE) Explained Visually", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Rotary Positional Embeddings (RoPE) & GQA",
            description: "Scaling context lengths from 4k to 128k+ tokens with RoPE and Grouped-Query Attention.",
            subtopics: ["Rotary Embeddings (RoPE)", "Grouped Query Attention (GQA)", "KV-Cache Memory Optimization"],
            resources: { free: [{ type: "Article", title: "RoPE Explained", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "w3",
        title: "Week 3-4: Advanced Prompt Engineering & Structured Outputs",
        isLabelOnly: true,
      },
      {
        id: "m3",
        title: "Prompt Design Patterns & Few-Shot In-Context Learning",
        status: "pending",
        branchDirection: "right",
        week: "Week 3",
        description: "Master Chain-of-Thought (CoT), Tree-of-Thoughts (ToT), Directional Stimulus Prompting, and ReAct paradigms.",
        resources: {
          free: [
            { type: "Article", title: "Prompt Engineering Guide by DAIR.AI", url: "https://www.promptingguide.ai" },
            { type: "Video", title: "Advanced Prompting Patterns in 2026", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Chain-of-Thought & ReAct Framework",
            description: "Combining reasoning traces and external action execution.",
            subtopics: ["Zero-Shot vs Few-Shot CoT", "ReAct: Synergizing Reasoning and Acting", "Self-Consistency Sampling"],
            resources: { free: [{ type: "Article", title: "ReAct Paper Explained", url: "https://arxiv.org/abs/2210.03629" }], paid: [] }
          }
        ]
      },
      {
        id: "m4",
        title: "Structured Output Extraction with Pydantic & Instructor",
        status: "pending",
        branchDirection: "left",
        week: "Week 4",
        description: "Guarantee deterministic JSON schema validation, tool call parsing, and type-safe responses from OpenAI, Gemini, and local LLMs.",
        resources: {
          free: [
            { type: "Article", title: "Instructor Library Guide for Python", url: "https://python.useinstructor.com" },
            { type: "Video", title: "JSON Schema Enforcement in LLMs", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Pydantic Schema Validation & Outlines",
            description: "Forcing strict grammar and regex constraints on LLM logits.",
            subtopics: ["OpenAI Structured Outputs API", "Pydantic Data Models", "Outlines & Guided Generation"],
            resources: { free: [{ type: "Article", title: "Grammar-Guided Decoding", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "w5",
        title: "Week 5-6: LangChain, LlamaIndex & RAG Architectures",
        isLabelOnly: true,
      },
      {
        id: "m5",
        title: "LangChain Ecosystem & LCEL",
        status: "pending",
        branchDirection: "right",
        week: "Week 5",
        description: "Build asynchronous, streamable AI pipelines with LangChain Expression Language (LCEL), Runnables, and Memory components.",
        resources: {
          free: [
            { type: "Article", title: "LangChain Expression Language (LCEL) Documentation", url: "https://python.langchain.com/docs/concepts/lcel/" },
            { type: "Video", title: "Mastering LCEL in Python", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "LCEL Runnables & Streaming",
            description: "Chaining prompt templates, models, and output parsers with parallel execution.",
            subtopics: ["RunnableSequence & RunnableParallel", "Asynchronous Streaming (astream)", "LangChain Callback Handlers"],
            resources: { free: [{ type: "Article", title: "LCEL Best Practices", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "w7",
        title: "Week 7-8: Autonomous Multi-Agent Workflows",
        isLabelOnly: true,
      },
      {
        id: "m6",
        title: "Agentic Systems with LangGraph & CrewAI",
        status: "pending",
        branchDirection: "left",
        week: "Week 7",
        description: "Build stateful multi-agent systems with branching cycles, human-in-the-loop validation, and persistent checkpointing.",
        resources: {
          free: [
            { type: "Article", title: "LangGraph Multi-Agent Architecture Guide", url: "https://langchain-ai.github.io/langgraph/" },
            { type: "Video", title: "Building an Autonomous Coding Agent with CrewAI", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "LangGraph State Machines & Cycles",
            description: "Defining state schemas, nodes, conditional routing edges, and checkpoints.",
            subtopics: ["StateGraph & Message Graph", "Human-in-the-loop Breakpoints", "Time-Travel & State History Replay"],
            resources: { free: [{ type: "Article", title: "LangGraph Tutorial", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "w9",
        title: "Week 9-10: Fine-Tuning (LoRA/QLoRA) & Production LLMOps",
        isLabelOnly: true,
      },
      {
        id: "m7",
        title: "PEFT, LoRA & QLoRA Fine-Tuning",
        status: "pending",
        branchDirection: "right",
        week: "Week 9",
        description: "Fine-tune open-source models (Llama-3, Mistral 7B) on consumer GPUs using Unsloth, HuggingFace TRL, and bitsandbytes.",
        resources: {
          free: [
            { type: "Article", title: "LoRA: Low-Rank Adaptation of Large Language Models", url: "https://arxiv.org/abs/2106.09685" },
            { type: "Video", title: "Fast Llama-3 Fine-Tuning with Unsloth", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Quantization & Low-Rank Adaptation",
            description: "4-bit NormalFloat (NF4) quantization and rank decomposition matrices.",
            subtopics: ["Rank (r) and Alpha Hyperparameter Tuning", "Dataset Formatting (ShareGPT / Alpaca)", "DPO (Direct Preference Optimization)"],
            resources: { free: [{ type: "Article", title: "Fine-Tuning Guide with TRL", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "m8",
        title: "High-Throughput Inference with vLLM & Ollama",
        status: "pending",
        branchDirection: "left",
        week: "Week 10",
        description: "Deploy models with PagedAttention, Continuous Batching, Tensor Parallelism, and FastAPI microservice endpoints.",
        resources: {
          free: [
            { type: "Article", title: "vLLM: Easy, Fast, and Cheap LLM Serving", url: "https://vllm.ai" },
            { type: "Video", title: "Deploying Local LLMs to Production with Docker & vLLM", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "PagedAttention & Continuous Batching",
            description: "Managing KV-cache memory fragmentation for 10x higher serving throughput.",
            subtopics: ["PagedAttention Internals", "Dockerizing vLLM Endpoints", "API Gateway Integration & Rate Limiting"],
            resources: { free: [{ type: "Article", title: "vLLM Benchmark Analysis", url: "#" }], paid: [] }
          }
        ]
      }
    ]
  },

  // ==========================================
  // 3. REACT 19 & NEXT.JS 15 (10 WEEKS)
  // ==========================================
  "react-development": {
    id: "react-development",
    title: "Full-Stack React 19 & Next.js 15 Masterclass",
    subtitle: "A 10-week roadmap mastering React 19 compiler, Server Actions, App Router, Zustand & Microservices",
    duration: "10 weeks • 45 hours",
    level: "Intermediate",
    modules: [
      {
        id: "w1",
        title: "Week 1-2: React 19 Core & The React Compiler",
        isLabelOnly: true,
      },
      {
        id: "m1",
        title: "React 19 Hooks & Async Transitions",
        status: "current",
        branchDirection: "right",
        week: "Week 1",
        description: "Learn useActionState, useFormStatus, useOptimistic, the new 'use' API for promises/context, and automatic memoization with the React Compiler.",
        resources: {
          free: [
            { type: "Article", title: "React 19 Release Notes & API Reference", url: "https://react.dev/blog/2024/04/25/react-19" },
            { type: "Video", title: "Everything New in React 19 – Complete Walkthrough", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Async Transitions & useActionState",
            description: "Handling asynchronous form states, pending indicators, and auto-resetting forms.",
            subtopics: ["useActionState for Form Submissions", "useFormStatus for Child Buttons", "useOptimistic for Instant UI Updates"],
            resources: { free: [{ type: "Article", title: "React 19 Actions Deep Dive", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "w3",
        title: "Week 3-4: Next.js 15 App Router & Server Components",
        isLabelOnly: true,
      },
      {
        id: "m2",
        title: "React Server Components (RSC) & Server Actions",
        status: "pending",
        branchDirection: "left",
        week: "Week 3",
        description: "Architect applications with zero-bundle-size Server Components, streaming SSR with Suspense, and secure Server Actions.",
        resources: {
          free: [
            { type: "Article", title: "Next.js 15 App Router Documentation", url: "https://nextjs.org/docs" },
            { type: "Video", title: "Server Actions vs API Routes Benchmark", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Server Components vs Client Boundary",
            description: "Composing Server Components with 'use client' boundaries without prop-drilling.",
            subtopics: ["RSC Data Fetching without useEffect", "Streaming with Suspense & loading.tsx", "Revalidation (revalidatePath / revalidateTag)"],
            resources: { free: [{ type: "Article", title: "Next.js Caching Architecture", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "w5",
        title: "Week 5-6: State Management & Data Fetching",
        isLabelOnly: true,
      },
      {
        id: "m3",
        title: "Zustand & TanStack Query (React Query)",
        status: "pending",
        branchDirection: "right",
        week: "Week 5",
        description: "Modern state architecture: separating server-cache (React Query) from client-side interactive state (Zustand).",
        resources: {
          free: [
            { type: "Article", title: "Zustand State Management Guide", url: "https://zustand-demo.pmnd.rs/" },
            { type: "Video", title: "TanStack React Query v5 in 2026", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Zustand Store Slices & Middleware",
            description: "Lightweight state stores with Immer, devtools, and localStorage persistence.",
            subtopics: ["Store Slicing Pattern", "Persist Middleware", "Selective Subscriptions (useShallow)"],
            resources: { free: [{ type: "Article", title: "Scalable Zustand Architecture", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "w7",
        title: "Week 7-8: Styling, Animations & UI Systems",
        isLabelOnly: true,
      },
      {
        id: "m4",
        title: "Tailwind CSS v4 & Framer Motion",
        status: "pending",
        branchDirection: "left",
        week: "Week 7",
        description: "Build responsive, accessible, dark-mode ready interfaces with Radix UI / shadcn/ui and fluid Framer Motion animations.",
        resources: {
          free: [
            { type: "Article", title: "Tailwind CSS v4 Engine Deep Dive", url: "https://tailwindcss.com" },
            { type: "Video", title: "Framer Motion 3D Layout Animations", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Micro-Interactions & Layout Animations",
            description: "Building seamless page transitions, layout morphing, and gesture animations.",
            subtopics: ["AnimatePresence & layoutId", "Gesture Controls (drag, hover, tap)", "Accessible Dialogs & Dropdowns with Radix"],
            resources: { free: [{ type: "Article", title: "Framer Motion Recipes", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "w9",
        title: "Week 9-10: Production Full-Stack AI Project & Deployment",
        isLabelOnly: true,
      },
      {
        id: "m5",
        title: "Full-Stack AI Project & Vercel / Cloudflare Edge Deployment",
        status: "pending",
        branchDirection: "right",
        week: "Week 9",
        description: "Deploy a complete SaaS with NextAuth/Clerk, Prisma ORM, PostgreSQL, Stripe payments, and Vercel Edge functions.",
        resources: {
          free: [
            { type: "Article", title: "Next.js Production Deployment Checklist", url: "https://nextjs.org/docs" },
            { type: "Video", title: "Full-Stack Next.js 15 SaaS from Scratch", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Prisma ORM & PostgreSQL Database",
            description: "Database modeling, migrations, indexing, and connection pooling for serverless.",
            subtopics: ["Schema Modeling & Relational Queries", "Supabase / Neon Serverless Postgres", "Edge Middleware & Security Headers"],
            resources: { free: [{ type: "Article", title: "Serverless Database Guide", url: "#" }], paid: [] }
          }
        ]
      }
    ]
  },

  // ==========================================
  // 4. UI/UX & PRODUCT DESIGN IN FIGMA (6 WEEKS)
  // ==========================================
  "ui-ux-design-basics": {
    id: "ui-ux-design-basics",
    title: "UI/UX & Product Design Masterclass in Figma",
    subtitle: "A 6-week roadmap covering UX Research, Design Systems, Auto-Layout, Variables, and Interactive Prototyping",
    duration: "6 weeks • 28 hours",
    level: "Beginner to Intermediate",
    modules: [
      {
        id: "w1",
        title: "Week 1: UX Research, User Personas & Wireframing",
        isLabelOnly: true,
      },
      {
        id: "m1",
        title: "Design Thinking & UX Discovery",
        status: "current",
        branchDirection: "right",
        week: "Week 1",
        description: "Master the Double Diamond framework, user interviews, journey mapping, information architecture, and low-fidelity wireframing.",
        resources: {
          free: [
            { type: "Article", title: "Nielsen Norman Group UX Research Methods", url: "https://www.nngroup.com/articles/" },
            { type: "Video", title: "How to Conduct User Interviews That Matter", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Information Architecture & User Flows",
            description: "Site maps, decision trees, and screen-by-screen task flows.",
            subtopics: ["Card Sorting Techniques", "User Flow Diagrams", "Low-Fidelity Lo-Fi Wireframing"],
            resources: { free: [{ type: "Article", title: "Information Architecture Guide", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "w2",
        title: "Week 2-3: Figma Power Tools (Auto-Layout, Components & Variables)",
        isLabelOnly: true,
      },
      {
        id: "m2",
        title: "Figma Mastery: Auto-Layout & Design Tokens",
        status: "pending",
        branchDirection: "left",
        week: "Week 2",
        description: "Construct responsive layouts using Auto-Layout 5.0, Component Variants, Component Properties, and Figma Variables for theming.",
        resources: {
          free: [
            { type: "Article", title: "Figma Auto-Layout Masterclass", url: "https://help.figma.com" },
            { type: "Video", title: "Figma Variables & Modes (Dark / Light Theme)", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Design Tokens & Variable Modes",
            description: "Creating unified token collections for colors, spacing, radius, and typography.",
            subtopics: ["Primitive vs Semantic Tokens", "Dark Mode Switching with Modes", "Responsive Breakpoint Variables"],
            resources: { free: [{ type: "Article", title: "Design Tokens in Figma", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "w4",
        title: "Week 4-5: Building a Scalable Design System",
        isLabelOnly: true,
      },
      {
        id: "m3",
        title: "Production Design System Creation",
        status: "pending",
        branchDirection: "right",
        week: "Week 4",
        description: "Build button matrices, inputs, data tables, modals, tooltips, navigation bars, and publish them to a Figma Team Library.",
        resources: {
          free: [
            { type: "Article", title: "Building Design Systems – Dan Mall", url: "https://danmall.com" },
            { type: "Video", title: "Publishing & Versioning Figma Libraries", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Accessible UI Components (WCAG AA)",
            description: "Designing for contrast ratios, focus states, screen-readers, and touch target sizes.",
            subtopics: ["WCAG 2.1 Color Contrast Guidelines", "Interactive Component States (Hover, Active, Focus, Disabled)", "Accessibility Testing Plugins"],
            resources: { free: [{ type: "Article", title: "A11y in UI Design", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "w6",
        title: "Week 6: Interactive Prototyping & Developer Handoff",
        isLabelOnly: true,
      },
      {
        id: "m4",
        title: "Smart Animate, Micro-Interactions & Dev Mode",
        status: "pending",
        branchDirection: "left",
        week: "Week 6",
        description: "Create realistic prototypes with Smart Animate, interactive components, condition logic, and export clean specs for developers via Figma Dev Mode.",
        resources: {
          free: [
            { type: "Article", title: "Figma Dev Mode & Code Export Guide", url: "https://figma.com/dev-mode" },
            { type: "Video", title: "Advanced Smart Animate Micro-interactions", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Developer Handoff & Documentation",
            description: "Annotating spacing, redlines, CSS properties, and component documentation.",
            subtopics: ["Figma Dev Mode Annotations", "Exporting Assets (SVG, WebP)", "Design to Code Workflow with Tailwind"],
            resources: { free: [{ type: "Article", title: "Developer Handoff Best Practices", url: "#" }], paid: [] }
          }
        ]
      }
    ]
  },

  // ==========================================
  // 5. MODERN JAVASCRIPT & NODE.JS MICROSERVICES (12 WEEKS)
  // ==========================================
  "javascript-mastery": {
    id: "javascript-mastery",
    title: "Modern JavaScript Deep Dive & Node.js Microservices",
    subtitle: "A 12-week backend & runtime roadmap covering ECMAScript internals, Event Loop, Microservices, Docker & Redis",
    duration: "12 weeks • 52 hours",
    level: "Intermediate to Advanced",
    modules: [
      {
        id: "w1",
        title: "Week 1-3: V8 Engine, Execution Context & Event Loop",
        isLabelOnly: true,
      },
      {
        id: "m1",
        title: "JavaScript Internals & Memory Management",
        status: "current",
        branchDirection: "right",
        week: "Week 1",
        description: "Master Call Stack, Memory Heap, Closures, Garbage Collection (Mark-and-Sweep), and Event Loop (Microtask vs Macrotask queue).",
        resources: {
          free: [
            { type: "Article", title: "What the heck is the event loop anyway? – Philip Roberts", url: "https://www.youtube.com/watch?v=8aGhZQkoFbQ" },
            { type: "Video", title: "V8 Engine Internals & JIT Compilation", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Microtasks vs Macrotasks",
            description: "Order of execution: process.nextTick, Promise.then, queueMicrotask, setTimeout, and setImmediate.",
            subtopics: ["Call Stack & Execution Context", "Microtask Priority in Node.js", "Memory Leaks & Heap Snapshots"],
            resources: { free: [{ type: "Article", title: "Node.js Event Loop Guide", url: "https://nodejs.org" }], paid: [] }
          }
        ]
      },
      {
        id: "w4",
        title: "Week 4-6: Node.js Core, Streams & Asynchronous Architecture",
        isLabelOnly: true,
      },
      {
        id: "m2",
        title: "Node.js Buffers, Streams & Worker Threads",
        status: "pending",
        branchDirection: "left",
        week: "Week 4",
        description: "Process gigabyte-scale datasets with Readable, Writable, Transform Streams, pipeline(), and multi-threaded CPU processing via worker_threads.",
        resources: {
          free: [
            { type: "Article", title: "Node.js Streams: Everything you need to know", url: "#" },
            { type: "Video", title: "Worker Threads vs Child Processes in Node.js", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Backpressure & Transform Streams",
            description: "Preventing memory exhaustion during high-throughput file/network streaming.",
            subtopics: ["stream.pipeline() & stream.promises", "Handling Backpressure", "Worker Threads for Heavy Calculations"],
            resources: { free: [{ type: "Article", title: "Node.js Streams Handbook", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "w7",
        title: "Week 7-9: Microservices Architecture & Communication",
        isLabelOnly: true,
      },
      {
        id: "m3",
        title: "API Gateways, gRPC & Message Brokers (Kafka / RabbitMQ)",
        status: "pending",
        branchDirection: "right",
        week: "Week 7",
        description: "Decompose monolithic backends into distributed microservices using Fastify/Express, gRPC protocol buffers, and event-driven message brokers.",
        resources: {
          free: [
            { type: "Article", title: "Microservices Patterns – Martin Fowler", url: "https://martinfowler.com/articles/microservices.html" },
            { type: "Video", title: "gRPC vs REST API Performance Benchmark", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Event-Driven Architecture with Kafka / Redis",
            description: "Pub/sub messaging, consumer groups, idempotency, and distributed transactions (Saga Pattern).",
            subtopics: ["Redis Pub/Sub & Streams", "Saga Orchestration vs Choreography", "Circuit Breaker Pattern with Opossum"],
            resources: { free: [{ type: "Article", title: "Saga Pattern in Microservices", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "w10",
        title: "Week 10-12: Docker Containerization & Production CI/CD",
        isLabelOnly: true,
      },
      {
        id: "m4",
        title: "Containerizing Microservices with Docker & Kubernetes",
        status: "pending",
        branchDirection: "left",
        week: "Week 10",
        description: "Write multi-stage Dockerfiles, configure Docker Compose networks, implement Redis caching, and deploy behind NGINX load balancers.",
        resources: {
          free: [
            { type: "Article", title: "Production Node.js Docker Best Practices", url: "https://snyk.io/blog/10-best-practices-to-containerize-nodejs-web-applications-with-docker/" },
            { type: "Video", title: "Docker Compose for Multi-Service Backends", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Multi-Stage Docker Builds & Non-Root Containers",
            description: "Optimizing image size from 1GB to <100MB using Alpine and distroless base images.",
            subtopics: ["Multi-Stage Dockerfiles", "Healthchecks & Graceful Shutdown (SIGTERM)", "NGINX Reverse Proxy & Rate Limiting"],
            resources: { free: [{ type: "Article", title: "Docker Security Best Practices", url: "#" }], paid: [] }
          }
        ]
      }
    ]
  },

  // ==========================================
  // 5. COSMETICS SCIENCE & ORGANIC FORMULATION
  // ==========================================
  "cosmetics-science-formulation": {
    id: "cosmetics-science-formulation",
    title: "Cosmetics Science: Organic Beauty Formulation & Development",
    subtitle: "A 10-week masterclass roadmap to formulate, test, and manufacture organic skincare and beauty products",
    duration: "10 weeks • 42 hours",
    level: "All Levels",
    modules: [
      {
        id: "w1",
        title: "Week 1-2: Fundamentals of Cosmetic Science & Skin Biology",
        isLabelOnly: true,
      },
      {
        id: "m1",
        title: "Cosmetic Chemistry & Skin Barrier Biology",
        status: "current",
        branchDirection: "right",
        week: "Week 1",
        description: "Understand epidermal histology, skin barrier lipid bilayers, trans-epidermal water loss (TEWL), stratum corneum pH, and how bioactive organic compounds interact with dermal receptors.",
        resources: {
          free: [
            { type: "Article", title: "Skin Physiology & Cosmetic Chemistry Foundations", url: "https://www.cosmeticsandtoiletries.com" },
            { type: "Video", title: "Introduction to Cosmetic Formulation & Biology", url: "https://youtube.com" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Skin & Hair Physiology for Formulators",
            description: "Dermal architecture, sebum production, cutaneous microbiome, and hair cuticle integrity.",
            subtopics: ["Stratum Corneum & Acid Mantle", "Sebum Composition & Skin Types", "Hair Keratin Structure & pH Buffering"],
            resources: { free: [{ type: "Article", title: "Dermal Absorption Mechanisms", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "w2",
        title: "Week 3-4: Organic Raw Materials & Green Emulsions",
        isLabelOnly: true,
      },
      {
        id: "m2",
        title: "Botanical Extracts, Natural Emulsifiers & Surfactants",
        status: "pending",
        branchDirection: "left",
        week: "Week 3",
        description: "Formulating O/W (oil-in-water) and W/O (water-in-oil) emulsions using natural emulsifiers (cetearyl glucoside, lecithin), cold-pressed plant carrier oils, and green surfactants.",
        resources: {
          free: [
            { type: "Article", title: "Green Chemistry & Natural Emulsion Formulation", url: "https://formulabotanica.com" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Emulsion Chemistry & HLB System",
            description: "Hydrophilic-Lipophilic Balance (HLB), micelle formation, and phase inversion temperature.",
            subtopics: ["Natural Emulsifier Selection", "Cold-Pressed Oils & Fatty Acid Profiles", "Botanical Extraction Solvents"],
            resources: { free: [{ type: "Article", title: "Guide to Organic Emulsions", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "w3",
        title: "Week 5-7: High-Performance Skincare & Haircare Products",
        isLabelOnly: true,
      },
      {
        id: "m3",
        title: "Formulating Organic Serums, Creams, Toners & Shampoos",
        status: "pending",
        branchDirection: "right",
        week: "Week 5",
        description: "Hands-on formulation laboratory: crafting anti-aging hyaluronic acid serums, barrier repair ceramide creams, antioxidant botanical toners, and gentle sulfate-free organic cleansing bars.",
        resources: {
          free: [
            { type: "Article", title: "Formulating Stable Vitamin C & Hyaluronic Serums", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Skincare Formulation Blueprints",
            description: "Step-by-step masterbatch recipes, viscosity modifiers, humectant balancing, and pH optimization.",
            subtopics: ["Water Phase, Oil Phase & Cool-Down Actives", "Natural Gelling Agents (Xanthan, Sclerotium)", "Essential Oil Safety & Dermal Maximums"],
            resources: { free: [{ type: "Article", title: "Laboratory Bench Formulation Steps", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "w4",
        title: "Week 8-10: Preservation, Stability & Global Regulatory Compliance",
        isLabelOnly: true,
      },
      {
        id: "m4",
        title: "Preservation Efficacy, Stability Testing & FDA/CDSCO Approval",
        status: "pending",
        branchDirection: "left",
        week: "Week 8",
        description: "Broad-spectrum organic preservative systems (sodium levulinate, benzyl alcohol), accelerated oven shelf-life stability protocols, patch testing, INCI ingredient listing, and CDSCO/FDA compliance.",
        resources: {
          free: [
            { type: "Article", title: "Cosmetic Stability Testing Guidelines – ISO 22716", url: "#" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Microbial Testing & Commercial Compliance",
            description: "Challenge testing (USP 51), accelerated 12-week stability protocols, clean beauty packaging, and INCI labeling regulations.",
            subtopics: ["Preservative Challenge Testing (PET)", "Accelerated Thermal Stability (45°C & Freeze-Thaw)", "INCI Names, FDA / EU / CDSCO Dossiers"],
            resources: { free: [{ type: "Article", title: "Regulatory Dossier Preparation", url: "#" }], paid: [] }
          }
        ]
      }
    ]
  },

  // ==========================================
  // 6. CLINICAL RESEARCH & TRIAL PHASES
  // ==========================================
  "clinical-research-trials": {
    id: "clinical-research-trials",
    title: "Clinical Research, Clinical Trial Phases & Pharmacovigilance Masterclass",
    subtitle: "A 12-week professional roadmap for drug development, Phase I-IV trials, ICH-GCP ethics, and Pharma MNC careers",
    duration: "12 weeks • 52 hours",
    level: "Intermediate to Advanced",
    modules: [
      {
        id: "w1",
        title: "Week 1-2: Drug Discovery & Preclinical to Clinical Transition",
        isLabelOnly: true,
      },
      {
        id: "m1",
        title: "Drug Discovery Pipeline & Investigational New Drug (IND)",
        status: "current",
        branchDirection: "right",
        week: "Week 1",
        description: "How candidate molecules advance from high-throughput screening and in-vitro/in-vivo pharmacokinetics (PK/PD) and toxicology to IND filings with the FDA and CDSCO.",
        resources: {
          free: [
            { type: "Article", title: "FDA Drug Development Lifecycle Overview", url: "https://www.fda.gov/patients/learn-about-drug-and-device-approvals" },
            { type: "Video", title: "From Target Molecule to Human Clinical Trials", url: "https://youtube.com" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Preclinical Pharmacology & Toxicology",
            description: "Establishing No Observed Adverse Effect Levels (NOAEL), therapeutic window, and starting dose calculations for first-in-human studies.",
            subtopics: ["ADME (Absorption, Distribution, Metabolism, Excretion)", "Genotoxicity & Animal Safety Studies", "IND Application Components & Review Process"],
            resources: { free: [{ type: "Article", title: "Preclinical to Clinical Translation", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "w2",
        title: "Week 3-5: Deep Dive into Clinical Trial Phases (Phase I - IV)",
        isLabelOnly: true,
      },
      {
        id: "m2",
        title: "Deconstructing Trial Phases: Phase 0, I, II, III & Phase IV Post-Marketing",
        status: "pending",
        branchDirection: "left",
        week: "Week 3",
        description: "Examine Phase I safety dose escalation, Phase II proof-of-concept efficacy in patients, Phase III multi-center randomized double-blind pivotal trials, and Phase IV real-world post-marketing surveillance.",
        resources: {
          free: [
            { type: "Article", title: "Clinical Trial Phases: What Happens in Phase 1, 2, 3, and 4", url: "https://clinicaltrials.gov" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Phase I to Phase IV Methodologies",
            description: "Patient cohorts, blinding techniques, placebo controls, endpoint definition (primary vs secondary), and statistical power calculations.",
            subtopics: ["Phase I: Single Ascending Dose (SAD) & Multiple Ascending Dose (MAD)", "Phase II: Optimal Dosage Finding & Biomarker Response", "Phase III: Randomized Controlled Trials (RCTs) & NDA Dossiers", "Phase IV: Long-term Pharmacovigilance & Real-World Evidence (RWE)"],
            resources: { free: [{ type: "Article", title: "Clinical Trial Design Frameworks", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "w3",
        title: "Week 6-8: ICH-GCP Ethical Guidelines & Clinical Trial Operations",
        isLabelOnly: true,
      },
      {
        id: "m3",
        title: "ICH-GCP E6(R2), IRBs, Informed Consent & Site Monitoring",
        status: "pending",
        branchDirection: "right",
        week: "Week 6",
        description: "The foundational international ethical standard for clinical trials. Institutional Review Board (IRB) submissions, informed consent protocols, Clinical Research Associate (CRA) site initiation visits, and monitoring.",
        resources: {
          free: [
            { type: "Article", title: "ICH Harmonised Guideline for Good Clinical Practice (GCP E6)", url: "https://www.ich.org" }
          ],
          paid: []
        },
        topics: [
          {
            title: "ICH-GCP Compliance & Site Oversight",
            description: "Investigator responsibilities, subject safety protection, essential trial documents (Trial Master File - TMF), and regulatory audit readiness.",
            subtopics: ["Informed Consent Process & Vulnerable Populations", "Protocol Deviations & Source Data Verification (SDV)", "Trial Master File (TMF) & Electronic Investigator Site File (eISF)"],
            resources: { free: [{ type: "Article", title: "GCP Compliance Handbook", url: "#" }], paid: [] }
          }
        ]
      },
      {
        id: "w4",
        title: "Week 9-12: Clinical Data Management (CDM), Pharmacovigilance & MNC Careers",
        isLabelOnly: true,
      },
      {
        id: "m4",
        title: "Clinical Data Management, Pharmacovigilance (PV) & MNC Placement",
        status: "pending",
        branchDirection: "left",
        week: "Week 9",
        description: "Electronic Data Capture (EDC - Medidata Rave, Oracle InForm), eCRF discrepancy management, Adverse Event (AE/SAE) reporting, MedDRA coding, Periodic Safety Update Reports (PSUR), and landing roles in pharma MNCs and CROs.",
        resources: {
          free: [
            { type: "Article", title: "Fundamentals of Pharmacovigilance & Drug Safety", url: "https://who.int" }
          ],
          paid: []
        },
        topics: [
          {
            title: "Pharmacovigilance & Pharma Industry Placement",
            description: "Individual Case Safety Reports (ICSR), CIOMS forms, signal detection, database locking, and interview preparation for top CROs (IQVIA, Parexel) and pharma MNCs (Pfizer, Novartis, Sun Pharma).",
            subtopics: ["Serious Adverse Event (SAE) Expedited Reporting Workflows", "MedDRA & WHO-Drug Medical Coding Dictionaries", "Cracking Clinical Research & PV Interviews in MNCs"],
            resources: { free: [{ type: "Article", title: "Pharma MNC Interview Guide", url: "#" }], paid: [] }
          }
        ]
      }
    ]
  }
};

// Fallback roadmap generator for any course from ottCoursesData
export const getCourseRoadmap = (courseId, fallbackCourse = null) => {
  if (roadmapData[courseId]) {
    return roadmapData[courseId];
  }

  // Generate an authentic week-wise roadmap from course metadata
  const title = fallbackCourse?.title || "Masterclass Roadmap";
  const duration = fallbackCourse?.duration || "8 weeks";
  const modulesList = fallbackCourse?.modules || [
    { episode: 1, title: "Foundations & Environment Setup", duration: "4h 00m" },
    { episode: 2, title: "Core Architecture & Design Patterns", duration: "5h 30m" },
    { episode: 3, title: "Advanced Implementations & Workflows", duration: "6h 15m" },
    { episode: 4, title: "Production Deployment & Capstone", duration: "5h 45m" },
  ];

  const generatedModules = [];
  modulesList.forEach((mod, idx) => {
    const weekNum = idx + 1;
    // Week phase header
    generatedModules.push({
      id: `w${weekNum}`,
      title: `Week ${weekNum}: ${mod.title}`,
      isLabelOnly: true,
    });

    // Topic module
    generatedModules.push({
      id: `m${weekNum}`,
      title: mod.title,
      status: idx === 0 ? "current" : "pending",
      branchDirection: idx % 2 === 0 ? "right" : "left",
      week: `Week ${weekNum}`,
      description: `Comprehensive week ${weekNum} module covering core concepts, architectural exercises, hands-on coding, and real-world problem solving.`,
      resources: {
        free: [
          { type: "Article", title: `${mod.title} – Official Documentation & Guide`, url: "https://eskillveda.com" },
          { type: "Video", title: `${mod.title} – Deep Dive Masterclass Video`, url: "https://youtube.com" }
        ],
        paid: []
      },
      topics: [
        {
          title: `Core Principles of ${mod.title.split(":")[0]}`,
          description: `Key theoretical and practical foundations for ${mod.title}.`,
          subtopics: ["Architecture & Concepts", "Hands-on Implementation", "Best Practices & Pitfalls"],
          resources: {
            free: [{ type: "Article", title: "Comprehensive Overview", url: "#" }],
            paid: []
          }
        }
      ]
    });
  });

  return {
    id: courseId,
    title: title,
    subtitle: fallbackCourse?.description || `An industry-standard week-wise curriculum for ${title}`,
    duration: duration,
    level: fallbackCourse?.level || "All Levels",
    modules: generatedModules
  };
};
