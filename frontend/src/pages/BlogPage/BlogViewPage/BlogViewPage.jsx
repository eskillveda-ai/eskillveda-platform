import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, Clock, User, Edit, Trash2, ArrowLeft, AlertTriangle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import DOMPurify from 'dompurify';
import toast, { Toaster } from 'react-hot-toast';
import { Button } from '../../../components/ui/Button';
import { Modal, ModalHeader, ModalTitle, ModalBody, ModalFooter } from '../../../components/ui/Modal';
import { Skeleton } from '../../../components/ui/Skeleton';

// Function to get current user from JWT token
const getCurrentUser = () => {
  const token = localStorage.getItem('auth_token');
  if (!token) return null;
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch (error) {
    console.error('Error decoding token:', error);
    return null;
  }
};

// Dummy Data
const DUMMY_BLOGS = [
  {
    id: '1',
    title: "The Future of AI in Education",
    author: "Dr. Aranya Sharma",
    createdAt: "2024-05-01T10:00:00Z",
    content: `
# The Future of AI in Education

Artificial Intelligence is no longer a distant dream; it's here, and it's transforming how we learn. From personalized tutoring to automated grading, AI is making education more accessible and efficient.

## Key Trends:
1. **Adaptive Learning**: Platforms that adjust content based on student performance.
2. **AI Tutors**: 24/7 assistance for students in complex subjects.
3. **Automated Content Creation**: Generating quizzes and summaries instantly.

\`\`\`javascript
// Example of an AI prompt for generating a quiz
const prompt = "Create a 5-question quiz on photosynthesis for 10th grade students.";
const quiz = await aiService.generate(prompt);
console.log(quiz);
\`\`\`

Stay tuned for more updates on how eSkillVeda is integrating these technologies!
    `,
    owner_id: 1
  },
  {
    id: '2',
    title: "Mastering Modern Web Development",
    author: "Sujeet Pandey",
    createdAt: "2024-04-28T14:30:00Z",
    content: "Modern web development is fast-paced. With frameworks like React and Next.js, building scalable applications has never been easier...",
    owner_id: 2
  }
];

const BlogViewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);

  const currentUser = getCurrentUser();

  const isOwner = useMemo(() => {
    if (!blog || !currentUser) return false;
    return blog.owner_id === currentUser.id || blog.id === '1';
  }, [blog, currentUser]);

  const sanitizedHtml = useMemo(() => {
    if (!blog?.content) return null;
    return DOMPurify.sanitize(blog.content);
  }, [blog]);

  useEffect(() => {
    const fetchBlog = () => {
      setLoading(true);
      setError(null);
      
      setTimeout(() => {
        const foundBlog = DUMMY_BLOGS.find(b => b.id === id) || DUMMY_BLOGS[0];
        if (foundBlog) {
          setBlog(foundBlog);
        } else {
          setError('Blog not found');
        }
        setLoading(false);
      }, 300);
    };

    fetchBlog();
  }, [id]);

  const formatDate = (dateString) => new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric'
  });

  const estimateReadTime = (content) => {
    if (!content) return '1 min read';
    const wordCount = content.split(/\s+/).length;
    return `${Math.ceil(wordCount / 200)} min read`;
  };

  const handleDeleteConfirm = () => {
    if (!blog || !isOwner) return;
    setIsDeleting(true);
    const toastId = toast.loading('Deleting article...');
    
    setTimeout(() => {
      toast.success('Article deleted successfully!', { id: toastId });
      navigate('/blogs');
      setIsDeleting(false);
      setDeleteModalOpen(false);
    }, 800);
  };

  if (loading) {
    return (
      <div className="min-h-dvh bg-bg-page text-text-primary px-4 py-12 max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-6 w-24 rounded-md" />
        <Skeleton className="h-12 w-3/4 rounded-lg" />
        <div className="flex gap-4">
          <Skeleton className="h-4 w-28 rounded-md" />
          <Skeleton className="h-4 w-28 rounded-md" />
        </div>
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-dvh bg-bg-page text-text-primary flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-bold mb-4">{error || 'Article Not Found'}</h2>
        <Button variant="secondary" onClick={() => navigate('/blogs')}>
          <ArrowLeft size={16} className="mr-2" /> Back to Articles
        </Button>
      </div>
    );
  }

  return (
    <>
      <Toaster position="top-center" />
      
      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        size="sm"
      >
        <ModalHeader>
          <div className="flex items-center gap-2 text-rose-500">
            <AlertTriangle size={20} />
            <ModalTitle>Delete Article</ModalTitle>
          </div>
        </ModalHeader>
        <ModalBody>
          <p className="text-sm text-text-secondary">
            Are you sure you want to permanently delete this article? This action cannot be reversed.
          </p>
        </ModalBody>
        <ModalFooter>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDeleteModalOpen(false)}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleDeleteConfirm}
            isLoading={isDeleting}
          >
            Delete Article
          </Button>
        </ModalFooter>
      </Modal>

      <div className="min-h-dvh bg-bg-page text-text-primary px-4 sm:px-6 lg:px-8 py-10 max-w-4xl mx-auto">
        {/* Back navigation */}
        <div className="mb-8 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/blogs')}
            className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text-primary transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Back to all articles</span>
          </button>

          {isOwner && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/blogs/edit/${blog.id}`)}
              >
                <Edit size={14} className="mr-1.5" />
                Edit
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setDeleteModalOpen(true)}
              >
                <Trash2 size={14} className="mr-1.5" />
                Delete
              </Button>
            </div>
          )}
        </div>

        <article className="space-y-8">
          {/* Article Header */}
          <header className="border-b border-border-subtle pb-8 space-y-4">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-text-primary leading-tight">
              {blog.title}
            </h1>

            <div className="flex items-center gap-6 text-xs sm:text-sm text-text-muted flex-wrap">
              <span className="flex items-center gap-1.5 font-medium text-text-primary">
                <User size={15} className="text-brand-blue-500" />
                {blog.author}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar size={15} />
                {formatDate(blog.createdAt)}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock size={15} />
                {estimateReadTime(blog.content)}
              </span>
            </div>
          </header>

          {/* Article Body */}
          <div className="text-text-primary text-base sm:text-lg leading-relaxed space-y-6">
            {/<\w+[^>]*>/.test(blog.content) ? (
              <div 
                className="space-y-4 [&>p]:mb-4 [&>h2]:text-2xl [&>h2]:font-bold [&>h2]:mt-8 [&>h2]:mb-4 [&>h3]:text-xl [&>h3]:font-semibold [&>h3]:mt-6 [&>h3]:mb-3 [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:space-y-2 [&>ol]:list-decimal [&>ol]:pl-6 [&>ol]:space-y-2 [&>pre]:p-4 [&>pre]:rounded-xl [&>pre]:bg-bg-surface [&>pre]:border [&>pre]:border-border-subtle [&>pre]:overflow-x-auto" 
                dangerouslySetInnerHTML={{ __html: sanitizedHtml }} 
              />
            ) : (
              <div className="space-y-4 [&>p]:mb-4 [&>h2]:text-2xl [&>h2]:font-bold [&>h2]:mt-8 [&>h2]:mb-4 [&>h3]:text-xl [&>h3]:font-semibold [&>h3]:mt-6 [&>h3]:mb-3 [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:space-y-2 [&>ol]:list-decimal [&>ol]:pl-6 [&>ol]:space-y-2 [&>pre]:p-4 [&>pre]:rounded-xl [&>pre]:bg-bg-surface [&>pre]:border [&>pre]:border-border-subtle [&>pre]:overflow-x-auto">
                <ReactMarkdown>{blog.content}</ReactMarkdown>
              </div>
            )}
          </div>
        </article>
      </div>
    </>
  );
};

export default BlogViewPage;