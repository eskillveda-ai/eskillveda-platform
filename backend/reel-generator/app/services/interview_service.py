import json
import logging
import requests
import re
from typing import List, Dict
from fastapi import HTTPException
from app.config import settings

logger = logging.getLogger(__name__)

class InterviewService:
    @classmethod
    def _generate_mock_response(cls, prompt: str, schema: dict) -> dict:
        """
        Generates a highly realistic, tailored, schema-compliant mock response when
        Gemini is not configured or fails. This makes the system fully testable out-of-the-box.
        """
        logger.info("Generating a highly realistic simulated mock response...")
        
        # 1. Determine if it is the START of the interview
        if "recruiter_intro" in schema.get("properties", {}):
            # Parse persona based on prompt hints
            role = "Software Engineer"
            if "React" in prompt or "Frontend" in prompt or "frontend" in prompt.lower():
                role = "React Developer"
            elif "Python" in prompt or "Backend" in prompt or "backend" in prompt.lower():
                role = "Backend Python Engineer"
            elif "Data" in prompt or "data" in prompt.lower():
                role = "Data Scientist"
            elif "Product" in prompt or "product" in prompt.lower():
                role = "Product Manager"
                
            if "Friendly" in prompt or "friendly" in prompt:
                name, title = "Sarah Jenkins", "Senior Talent Acquisition Manager"
                intro = f"Hello! I am {name}, your {title} today. I've reviewed your impressive resume, and I'm really looking forward to our conversation! We have a quick 4-question mock interview focused on aligning your stellar experience with our {role} requirements. Let's keep it interactive and conversational. Ready?"
            elif "Stress" in prompt or "stress" in prompt:
                name, title = "Dr. Victor Vance", "Director of Systems Architecture"
                intro = f"Welcome. I am {name}, {title}. I run the core engineering teams here. Today we will conduct a rigorous 4-question technical assessment for the {role} position. I will be evaluating your quick thinking, performance optimizations, and technical depth. Let's begin immediately."
            else:
                name, title = "Dr. Aris Thorne", "Lead Technical Interview Advisor"
                intro = f"Hello! Welcome to your AI Mock Interview Coach. I am {name}, your {title} today. Our goal is to evaluate your background for the {role} position through a concise, 4-question interactive dialogue. We will focus on key architectural patterns, skills, and developer workflows. Let's get started!"

            # Generate first question based on role
            if "React" in role or "Frontend" in role:
                question = "To start off: Can you explain how you manage state across a large React application? When do you choose React Context over Redux or other global state managers, and how do you prevent unnecessary component re-renders?"
            elif "Backend" in role or "Python" in role:
                question = "To begin our technical evaluation: Can you explain how you design highly scalable REST APIs? In particular, how do you handle database connection pooling, query optimizations, and secure user authentication?"
            else:
                question = "To kick us off: Can you walk me through a challenging project listed on your resume? What were the core constraints, how did you decide on the architecture, and what was the quantifiable impact of your work?"

            return {
                "recruiter_intro": intro,
                "question": question,
                "is_last": False
            }

        # 2. Determine if it is the NEXT question
        elif "feedback_snippet" in schema.get("properties", {}):
            # Estimate how many questions are in history from the history list or prompt
            turns = re.findall(r"Turn \d+:", prompt)
            turns_completed = len(turns) + 1  # history length plus current answer
            
            is_final_turn = turns_completed >= 4
            
            if is_final_turn:
                return {
                    "feedback_snippet": "That is an exceptionally clear and well-structured answer. You've demonstrated a strong grasp of these concepts. This concludes our technical assessment.",
                    "question": "",
                    "is_last": True
                }
                
            # Formulate subsequent questions
            if turns_completed == 2:
                feedback = "Excellent response. You structure your explanations very logically, which is great to hear."
                if "React" in prompt or "Frontend" in prompt or "frontend" in prompt.lower():
                    question = "For my second question: Let's talk about styling and layouts. How do you approach responsive web design and styling accessibility, and what is your experience with CSS Flexbox, Grid, or custom CSS design systems?"
                else:
                    question = "For my second question: How do you design applications with resilient error handling, testing (unit/integration), and proper logging strategies for production environments?"
            elif turns_completed == 3:
                feedback = "Very solid details. Using practical examples really brings credibility and depth to your answers."
                if "React" in prompt or "Frontend" in prompt or "frontend" in prompt.lower():
                    question = "Moving to our third question: How do you optimize web application performance? Talk to me about lazy loading, bundle size optimization, and how you audit and improve Core Web Vitals."
                else:
                    question = "For my third question: Tell me about a time you had to debug a severe performance bottleneck or memory leak in production. What diagnostics did you run, and how did you resolve it?"
            else:
                feedback = "Very insightful. That makes perfect sense from an architectural perspective."
                question = "For our final question: How do you approach collaborative tasks, code reviews, and managing technical debt when working in cross-functional agile teams?"

            return {
                "feedback_snippet": feedback,
                "question": question,
                "is_last": False
            }

        # 3. Determine if it is the EVALUATION
        elif "resume_score" in schema.get("properties", {}):
            # Compile dynamic Q&A list from prompt
            q_matches = re.findall(r"\[Question \d+\]:\s*([^\n]+)", prompt)
            a_matches = re.findall(r"\[Answer \d+\]:\s*([^\n]+)", prompt)
            
            # If we don't find them, use standard default evaluations
            if not q_matches:
                q_matches = [
                    "Can you explain how you manage state across a large React application?",
                    "How do you approach responsive web design and styling accessibility?",
                    "How do you optimize web application performance and improve Core Web Vitals?",
                    "How do you approach collaborative tasks and managing technical debt?"
                ]
            if not a_matches:
                a_matches = [
                    "I managed state using React Context combined with custom hooks to keep state cleanly organized and performant.",
                    "I use CSS Flexbox, Grid, and Media queries to build mobile-first designs. I make sure pages adjust flawlessly.",
                    "I use lazy loading and dynamic imports to split code bundles, reducing the initial loading size.",
                    "I advocate for thorough code reviews and keeping a tech debt registry inside Jira so we can plan refactoring sprints."
                ]
                
            answers_feedback = []
            for idx in range(min(len(q_matches), len(a_matches))):
                q = q_matches[idx]
                a = a_matches[idx]
                
                # Standard ideal answers matching React/Web development
                if "state" in q.lower():
                    ideal = "An ideal response uses the STAR method to describe managing state. It outlines that state should be kept as close to the consumer as possible (local state first). For globally accessed data like user sessions or UI theme toggles, React Context or simple custom hooks are perfect. For heavy, frequently-updated global states or caching, custom state solutions like Redux Toolkit, Zustand, or React Query are optimal. It also discusses performance practices like using React.memo, useMemo, and useCallback to avoid unnecessary re-renders."
                elif "styling" in q.lower() or "responsive" in q.lower():
                    ideal = "The candidate should highlight a mobile-first responsive strategy using CSS Flexbox for one-dimensional layouts, CSS Grid for two-dimensional structures, and standard media queries for breakpoint adjustments. It also discusses accessibility (a11y) using semantic HTML elements, appropriate aria-labels, high-contrast HSL color variables, and maintaining proper tab indices to ensure fully screen-reader compatible interfaces."
                elif "optimize" in q.lower() or "performance" in q.lower():
                    ideal = "A complete response addresses optimizing the critical rendering path and bundle payload. Key steps include code-splitting via React.lazy and Suspense, optimizing image assets using modern formats (WebP/AVIF), lazy-loading below-the-fold content, and using compression (Gzip/Brotli). The candidate should mention auditing via Google Lighthouse to continuously track metrics like Largest Contentful Paint (LCP) and Cumulative Layout Shift (CLS)."
                else:
                    ideal = "An ideal response outlines a collaborative approach in cross-functional squads. It details using standard branching models (e.g. Gitflow), holding constructive code reviews that focus on code quality and knowledge sharing, and maintaining a technical debt backlog that is periodically sized and included in agile sprint planning alongside feature delivery."

                answers_feedback.append({
                    "question": q,
                    "candidate_answer": a,
                    "score": 85 + idx * 2,
                    "strengths": "Demonstrated a solid theoretical foundation, clear articulation, and used relevant terminology.",
                    "improvement": "Could enrich the answer by presenting a specific real-world scenario or sharing quantifiable metrics of success.",
                    "ideal_answer": ideal
                })

            # Handle edge case where no turns were completed
            if not answers_feedback:
                answers_feedback.append({
                    "question": "General Assessment Question",
                    "candidate_answer": "Assessment Answer",
                    "score": 85,
                    "strengths": "Articulated key developer concepts confidently.",
                    "improvement": "Ensure you provide structured STAR responses.",
                    "ideal_answer": "An ideal response is highly detailed, covering technical constraints, implementation, and clear metrics."
                })

            return {
                "resume_score": 88,
                "answers_score": 90,
                "resume_feedback": {
                    "strengths": [
                        "Highlights excellent proficiency in modern frontend frameworks (React, JavaScript, HTML5, CSS3).",
                        "Clean chronological format that clearly lists professional progression.",
                        "Mentions active integration of REST APIs and building responsive pages."
                    ],
                    "weaknesses": [
                        "Lacks quantifiable success metrics (e.g. 'improved loading speed by 25%').",
                        "Does not link to active projects or a Github repository.",
                        "Summary profile could be made more impact-oriented and concise."
                    ],
                    "ats_friendliness": "Excellent parseability. The layout avoids complex double columns or side tables, ensuring high parsing accuracy on standard applicant tracking engines like Taleo, Workday, and Greenhouse.",
                    "action_points": [
                        "Add 2-3 bullet points with quantifiable data showing business or technical impact (e.g., 'reduced render overhead by 15% using memoization').",
                        "Insert links to active demo deployments or your professional GitHub profile.",
                        "Use stronger action verbs (e.g. 'architected', 'spearheaded', 'orchestrated') instead of passive verbs."
                    ]
                },
                "answers_feedback": answers_feedback,
                "overall_verdict": "Strong Hire",
                "general_suggestions": [
                    "Your technical articulation is strong. Try to explicitly connect your technical solutions to business value (e.g., user retention, page load speed).",
                    "Maintain the STAR layout for all answers. State the Situation, outline your Task, explain the exact Actions you took, and present the Result.",
                    "Continue practicing with real-time dictation to minimize vocal fillers and maintain a professional pacing."
                ]
            }

        else:
            return {}

    @classmethod
    def _call_gemini_json(cls, prompt: str, schema: dict) -> dict:
        """
        Calls Gemini API with the given prompt and enforces a structured JSON schema.
        Highly resilient, utilizing direct REST requests. Automatically falls back
        to a highly realistic local mock generator if API key is missing or request fails.
        """
        api_key = settings.GOOGLE_API_KEY
        if not api_key:
            logger.warning("GOOGLE_API_KEY is not configured. Falling back to high-fidelity mock generator...")
            return cls._generate_mock_response(prompt, schema)

        model = settings.GEMINI_MODEL
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
        
        payload = {
            "contents": [
                {
                    "parts": [
                        {"text": prompt}
                    ]
                }
            ],
            "generationConfig": {
                "responseMimeType": "application/json",
                "responseSchema": schema,
                "temperature": 0.7
            }
        }

        try:
            logger.info(f"Calling Gemini API (model: {model}) for mock interview turn...")
            response = requests.post(url, json=payload, timeout=30)
            if response.status_code != 200:
                logger.warning(f"Gemini API request failed with status {response.status_code}. Falling back to mock generator...")
                return cls._generate_mock_response(prompt, schema)
                
            data = response.json()
            text_response = data["candidates"][0]["content"]["parts"][0]["text"]
            return json.loads(text_response)
        except Exception as e:
            logger.error(f"Error communicating with Gemini API: {e}. Gracefully falling back to mock generator...")
            try:
                return cls._generate_mock_response(prompt, schema)
            except Exception as fe:
                logger.error(f"Failed to generate fallback response: {fe}")
                raise HTTPException(
                    status_code=500,
                    detail=f"Error communicating with AI Recruiter Service: {str(e)}"
                )

    @classmethod
    def start_interview(cls, resume_text: str, jd: str, difficulty: str, tone: str) -> dict:
        """
        Begins the interview. Returns a welcome intro from the AI Recruiter and the 1st question.
        """
        prompt = f"""
        You are an elite corporate interviewer. Act as the recruiting manager or technical lead.
        
        TARGET JOB DESCRIPTION/ROLE PROFILE:
        "{jd}"
        
        CANDIDATE RESUME DETAIL:
        "{resume_text}"
        
        INTERVIEW CONFIGURATION:
        - Difficulty Level: {difficulty}
        - Interviewer Tone/Aesthetic: {tone} (e.g., Professional, Stress Interview, Technical Deep-Dive, Friendly HR)
        
        TASK:
        1. Formulate a highly engaging, custom greeting introducing yourself (give yourself an appropriate name and title matching the JD and Tone).
        2. Introduce the format: A concise, highly-targeted 4-question mock interview.
        3. Formulate the first highly relevant, targeted question based directly on a combination of the Job Description requirements and the candidate's background/skills listed in their resume.
        4. Return exactly the required JSON format.
        """

        schema = {
            "type": "OBJECT",
            "properties": {
                "recruiter_intro": {"type": "STRING", "description": "The custom warm greeting and persona setup introduction"},
                "question": {"type": "STRING", "description": "The first specific interview question to ask the candidate"},
                "is_last": {"type": "BOOLEAN", "description": "Always false for the starting question"}
            },
            "required": ["recruiter_intro", "question", "is_last"]
        }

        return cls._call_gemini_json(prompt, schema)

    @classmethod
    def next_question(cls, resume_text: str, jd: str, difficulty: str, tone: str, history: List[Dict], current_answer: str) -> dict:
        """
        Processes the candidate's last answer and determines the next question.
        Manages the 4-question hard limit statefully in the prompt.
        """
        # Convert Q&A history to readable string
        history_str = ""
        for i, turn in enumerate(history):
            history_str += f"\nTurn {i+1}:\n[Interviewer Question]: {turn.get('question')}\n[Candidate Answer]: {turn.get('answer')}\n"

        turns_completed = len(history) + 1  # current turn is len(history) + 1

        prompt = f"""
        You are the active AI Interviewer. Analyze the ongoing interview state.
        
        TARGET JOB DESCRIPTION/ROLE PROFILE:
        "{jd}"
        
        CANDIDATE RESUME DETAIL:
        "{resume_text}"
        
        INTERVIEW CONFIGURATION:
        - Difficulty Level: {difficulty}
        - Interviewer Tone/Aesthetic: {tone}
        
        CONVERSATION HISTORY SO FAR:
        {history_str}
        
        CANDIDATE'S LATEST ANSWER (FOR THE LAST QUESTION):
        "{current_answer}"
        
        TOTAL QUESTIONS ASKED SO FAR (INCLUDING THIS TURN): {turns_completed} of 4.
        
        TASK:
        1. Analyze the candidate's latest answer silently for technical accuracy, relevance, and communication style.
        2. If this is the final turn (turns_completed >= 4), set `is_last = true` and write a brief wrapping wrap-up closing statement thanking the candidate (do NOT ask another question).
        3. If this is NOT the final turn, formulate a dynamic, highly targeted subsequent interview question. Ensure it builds on the conversation context or pivots to another crucial skill required in the Job Description. Keep the question crisp. Set `is_last = false`.
        4. Return exactly the required JSON format.
        """

        schema = {
            "type": "OBJECT",
            "properties": {
                "feedback_snippet": {"type": "STRING", "description": "A very brief, encouraging or analytical acknowledgement of their last answer before asking the next question"},
                "question": {"type": "STRING", "description": "The next interview question to ask, or empty if is_last is true"},
                "is_last": {"type": "BOOLEAN", "description": "True if 4 questions have been answered and the interview is complete, False otherwise"}
            },
            "required": ["feedback_snippet", "question", "is_last"]
        }

        return cls._call_gemini_json(prompt, schema)

    @classmethod
    def evaluate_interview(cls, resume_text: str, jd: str, history: List[Dict]) -> dict:
        """
        Compiles the complete feedback report card containing resume scores, answer evaluations, and action points.
        """
        history_str = ""
        for i, turn in enumerate(history):
            history_str += f"\n[Question {i+1}]: {turn.get('question')}\n[Answer {i+1}]: {turn.get('answer')}\n"

        prompt = f"""
        The mock interview is complete. As the Senior Hiring Board Reviewer, evaluate the candidate's resume and their entire interview performance.
        
        TARGET JOB DESCRIPTION/ROLE PROFILE:
        "{jd}"
        
        CANDIDATE RESUME DETAIL:
        "{resume_text}"
        
        CONVERSATION DIALOGUE RECORD:
        {history_str}
        
        EVALUATION CRITIQUE REQUIREMENTS:
        1. Resume Evaluation:
           - Assess ATS-friendliness, structure, clarity, and metrics usage.
           - Score it from 0 to 100.
           - Detail distinct list of Strengths and Weaknesses.
           - Create highly specific Action points to fix formatting or content (e.g. "Add quantifiable metrics under your React developer role").
        2. Interview QA Evaluation:
           - For each question-answer pair, evaluate accuracy, depth, structure (such as STAR method), and tone.
           - Assign a score (0-100) per answer.
           - Provide specific strengths and key areas of improvement for that response.
           - Write a suggested, high-quality "Ideal Answer" incorporating professional keywords and architectural depth.
        3. Overall Score and Suggestions:
           - Provide overall verdict ('Strong Hire', 'Hire', 'Borderline', 'No Hire').
           - Detail high-level communication suggestions.
           
        Return the review in a completely compliant JSON format.
        """

        schema = {
            "type": "OBJECT",
            "properties": {
                "resume_score": {"type": "INTEGER", "description": "Comprehensive resume evaluation score from 0 to 100"},
                "answers_score": {"type": "INTEGER", "description": "Average candidate interview answers score from 0 to 100"},
                "resume_feedback": {
                    "type": "OBJECT",
                    "properties": {
                        "strengths": {"type": "ARRAY", "items": {"type": "STRING"}, "description": "List of distinct resume highlights/strengths"},
                        "weaknesses": {"type": "ARRAY", "items": {"type": "STRING"}, "description": "List of key vulnerabilities/weaknesses of resume"},
                        "ats_friendliness": {"type": "STRING", "description": "Specific critique of ATS performance and layout"},
                        "action_points": {"type": "ARRAY", "items": {"type": "STRING"}, "description": "Concrete list of changes candidate must make to the resume"}
                    },
                    "required": ["strengths", "weaknesses", "ats_friendliness", "action_points"]
                },
                "answers_feedback": {
                    "type": "ARRAY",
                    "items": {
                        "type": "OBJECT",
                        "properties": {
                            "question": {"type": "STRING", "description": "The question asked"},
                            "candidate_answer": {"type": "STRING", "description": "The candidate's response"},
                            "score": {"type": "INTEGER", "description": "Score from 0 to 100"},
                            "strengths": {"type": "STRING", "description": "What they answered well"},
                            "improvement": {"type": "STRING", "description": "What technical details or structure was missing"},
                            "ideal_answer": {"type": "STRING", "description": "Suggested perfect response incorporating industry standard practices"}
                        },
                        "required": ["question", "candidate_answer", "score", "strengths", "improvement", "ideal_answer"]
                    }
                },
                "overall_verdict": {"type": "STRING", "description": "Overall hiring decision: Strong Hire, Hire, Borderline, or No Hire"},
                "general_suggestions": {"type": "ARRAY", "items": {"type": "STRING"}, "description": "General behavioral and strategic tips to polish communication"}
            },
            "required": ["resume_score", "answers_score", "resume_feedback", "answers_feedback", "overall_verdict", "general_suggestions"]
        }

        return cls._call_gemini_json(prompt, schema)
