from langchain_google_genai import ChatGoogleGenerativeAI
from blog_app.config import GOOGLE_API_KEY

from blog_app.prompts import prompts

# LangChain setup
llm = None
if GOOGLE_API_KEY:
    try:
        llm = ChatGoogleGenerativeAI(model="gemini-2.0-flash", google_api_key=GOOGLE_API_KEY)
    except Exception as e:
        print(f"[WARNING] Failed to initialize ChatGoogleGenerativeAI: {e}")
else:
    print("[WARNING] GOOGLE_API_KEY is not set. Gemini blog generation will be unavailable.")

# def enhance_blog_content_with_gemini(content: str) -> str:
#     messages = prompts.blog_enhancement_prompt.format_messages(content=content)
#     response = llm(messages)
#     return response.content.strip()

# def summarize_blog_content_with_gemini(content: str) -> str:
#     messages = prompts.blog_summarization_prompt.format_messages(content=content)
#     response = llm(messages)
#     return response.content.strip()

# def continue_blog_content_with_gemini(content: str) -> str:
#     messages = prompts.blog_continuation_prompt.format_messages(content=content)
#     response = llm(messages)
#     return response.content.strip()


def generate_blog_with_gemini(title: str, content: str = None) -> str:
    global llm
    if llm is None:
        raise ValueError("Google Gemini API key is not configured. Please set GOOGLE_API_KEY in the environment or .env file.")
    if content:
        content_section = f"Provided draft:\n{content}"
    else:
        content_section = "No draft provided. Generate the blog from scratch."

    messages = prompts.blog_generation_prompt.format_messages(
        title=title,
        content_section=content_section
    )
    response = llm.invoke(messages)
    return response.content.strip()
