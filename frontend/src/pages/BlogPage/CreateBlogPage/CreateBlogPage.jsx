import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, Sparkles, ArrowLeft, Edit, Trash2 } from 'lucide-react';
import { useBlogForm } from '../hooks/useBlogForm';
import BlogEditor from './BlogEditor/BlogEditor';
import toast, { Toaster } from 'react-hot-toast';
import Pagination from '../../../components/Pagination/Pagination';
import { Button } from '../../../components/ui/Button';
import { Card, CardContent } from '../../../components/ui/Card';
import { Skeleton } from '../../../components/ui/Skeleton';
import { useTheme } from '../../../contexts/ThemeContext';

// Helper function to get current user from localStorage
function getCurrentUser() {
  const token = localStorage.getItem('auth_token');
  if (!token) return null;
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch {
    return null;
  }
}

const CreateBlogPage = () => {
  const { theme } = useTheme();
  const [isGenerating, setIsGenerating] = useState(false);
  const [userBlogs, setUserBlogs] = useState([]);
  const [blogsLoading, setBlogsLoading] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [sidebarCurrentPage, setSidebarCurrentPage] = useState(1);
  const sidebarItemsPerPage = 3;
  const listRef = useRef(null);

  const navigate = useNavigate();
  const { id } = useParams();

  // Scroll main window to top on initial load or when editing a new blog
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  useEffect(() => {
    setIsEditMode(!!id);
  }, [id]);

  const handleSuccess = () => {
    const message = isEditMode ? 'Blog updated successfully!' : 'Blog published successfully!';
    const state = isEditMode ? { justUpdated: true } : { justPublished: true };
    toast.success(message);
    navigate('/user/blogs', { state });
  };

  const { formData, loading: formLoading, handleInputChange, handleSubmit, setFormData } = useBlogForm({
    onSuccess: handleSuccess,
    isEditMode,
    blogId: id
  });

  const handleBackNavigation = () => {
    if (isEditMode) {
      navigate('/user/blogs');
    } else {
      navigate('/blogs');
    }
  };

  useEffect(() => {
    if (isEditMode && id) {
      const fetchBlogForEdit = async () => {
        setLoading(true);
        try {
          const response = await fetch(`http://127.0.0.1:8001/api/blogs/${id}`);
          if (response.ok) {
            const blog = await response.json();
            setFormData({ title: blog.title, content: blog.content, author: blog.author });
          } else {
            toast.error('Failed to load blog for editing');
            navigate('/blogs');
          }
        } catch (error) {
          console.error('Error fetching blog for edit:', error);
          toast.error('Failed to load blog for editing');
          navigate('/blogs');
        } finally {
          setLoading(false);
        }
      };
      fetchBlogForEdit();
    }
  }, [isEditMode, id, navigate, setFormData]);

  useEffect(() => {
    if (!isEditMode) {
      const currentUser = getCurrentUser();
      if (currentUser?.name) {
        setFormData(prevData => ({ ...prevData, author: currentUser.name }));
      }
    }
  }, [isEditMode, setFormData]);

  useEffect(() => {
    const fetchUserBlogs = async () => {
      const currentUser = getCurrentUser();
      if (!currentUser?.id) { 
        setBlogsLoading(false);
        return;
      }

      setBlogsLoading(true);
      try {
        const response = await fetch(`http://127.0.0.1:8001/api/blogs/user/${currentUser.id}`);
        
        if (response.ok) {
          const myBlogs = await response.json();
          const sortedBlogs = myBlogs.sort((a, b) => {
            const dateA = new Date(String(a.created_at).replace(' ', 'T'));
            const dateB = new Date(String(b.created_at).replace(' ', 'T'));
            if (isNaN(dateA.getTime())) return 1;
            if (isNaN(dateB.getTime())) return -1;
            return dateB - dateA;
          });
          setUserBlogs(sortedBlogs);
        } else if (response.status === 404) {
          setUserBlogs([]);
        }
      } catch (error) {
        console.error('Error fetching user blogs:', error);
      } finally {
        setBlogsLoading(false);
      }
    };

    fetchUserBlogs();
  }, []);
  
  // Scroll sidebar list to top on its own page change
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [sidebarCurrentPage]);

  const sidebarTotalPages = useMemo(() => {
    return Math.ceil(userBlogs.length / sidebarItemsPerPage);
  }, [userBlogs.length]);

  const paginatedUserBlogs = useMemo(() => {
    const startIndex = (sidebarCurrentPage - 1) * sidebarItemsPerPage;
    return userBlogs.slice(startIndex, startIndex + sidebarItemsPerPage);
  }, [userBlogs, sidebarCurrentPage]);

  const handleEditNavigation = (blogIdToEdit) => {
    navigate(`/blogs/edit/${blogIdToEdit}`);
  };

  const handleDelete = async () => {
    if (!id || !window.confirm('Are you sure you want to delete this blog? This action cannot be undone.')) return;

    setIsDeleting(true);
    const toastId = toast.loading('Deleting blog...');
    try {
      const response = await fetch(`http://127.0.0.1:8001/api/blogs/${id}`, { method: 'DELETE' });

      if (response.ok) {
        toast.success('Blog deleted successfully!', { id: toastId });
        navigate('/user/blogs', { state: { justDeleted: true } });
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to delete the blog.');
      }
    } catch (error) {
      console.error('Error deleting blog:', error);
      toast.error(`Error: ${error.message}`, { id: toastId });
    } finally {
      setIsDeleting(false);
    }
  };
  
  const handleDeleteFromSidebar = async (blogIdToDelete, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this blog?')) {
      const toastId = toast.loading('Deleting...');
      try {
        const response = await fetch(`http://127.0.0.1:8001/api/blogs/${blogIdToDelete}`, { method: 'DELETE' });
        if (response.ok) {
          toast.success('Blog deleted.', { id: toastId });
          setUserBlogs(currentBlogs => currentBlogs.filter(b => b.id !== blogIdToDelete));
        } else {
          throw new Error('Failed to delete blog.');
        }
      } catch (error) {
        console.error('Error deleting blog from sidebar:', error);
        toast.error('Could not delete blog.', { id: toastId });
      }
    }
  };

  const isEditorEmpty = (htmlContent) => {
    if (!htmlContent) return true;
    const temp = document.createElement('div');
    temp.innerHTML = htmlContent;
    return (temp.textContent || temp.innerText).trim() === '';
  };

  const isFormValid = useMemo(() => {
    return formData.title.trim() && formData.author.trim() && !isEditorEmpty(formData.content) && !loading;
  }, [formData.title, formData.author, formData.content, loading]);
  
  const handleGenerateAI = async () => {
    if (isEditorEmpty(formData.content) && !formData.title.trim()) {
      toast.error("Please provide a title or some content to generate a blog post.");
      return;
    }

    setIsGenerating(true);
    const toastId = toast.loading('Generating content with AI...');
    try {
      const response = await fetch('http://127.0.0.1:8001/api/blogs/generateWithAI', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: formData.title, content: formData.content || null })
      });
      if (!response.ok) throw new Error(`API request failed with status ${response.status}`);
      const result = await response.json();
      if (result.generated_blog) {
        handleInputChange({ target: { name: 'content', value: result.generated_blog } });
        toast.success('Content generated successfully!', { id: toastId });
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (aiError) {
      console.error("AI Generation Error:", aiError);
      toast.error('Failed to generate content. Please try again.', { id: toastId });
    } finally {
      setIsGenerating(false);
    }
  };

  const getPreview = (content, maxLength = 100) => {
    if (!content) return '';
    const text = content.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
    return text.length > maxLength ? text.slice(0, maxLength) + '...' : text;
  };

  return (
    <div className="min-h-dvh bg-bg-page text-text-primary px-4 sm:px-6 lg:px-8 py-10 max-w-7xl mx-auto">
      <Toaster 
        position="top-right" 
        toastOptions={{
          style: {
            background: theme === 'dark' ? '#1e293b' : '#ffffff',
            color: theme === 'dark' ? '#f8fafc' : '#0f172a',
            border: '1px solid var(--color-border-subtle)'
          }
        }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left Column - Meta & Controls */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-text-primary">
              {isEditMode ? 'Edit Story' : 'Write New Story'}
            </h1>
            <p className="text-sm text-text-secondary leading-relaxed">
              {isEditMode ? 'Refine your draft and update your publication.' : 'Share technical breakdowns, system architectures, or career insights.'}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <Button
              variant="primary"
              onClick={handleSubmit}
              disabled={!isFormValid || formLoading || isDeleting}
              isLoading={formLoading}
              className="flex-1"
            >
              <Save size={16} className="mr-1.5" />
              {isEditMode ? 'Update' : 'Publish'}
            </Button>
            
            <Button
              variant="secondary"
              onClick={handleGenerateAI}
              disabled={isGenerating}
              isLoading={isGenerating}
            >
              <Sparkles size={16} className="mr-1.5 text-brand-gold-500" />
              AI Draft
            </Button>

            {isEditMode && (
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={isDeleting}
                isLoading={isDeleting}
              >
                <Trash2 size={16} />
              </Button>
            )}
          </div>

          {/* Your Published Articles Sidebar */}
          <Card className="overflow-hidden">
            <CardContent className="p-5 space-y-4">
              <h3 className="text-sm font-bold text-text-primary uppercase tracking-wider">
                Your Published Stories
              </h3>

              {blogsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full rounded-lg" />
                  ))}
                </div>
              ) : userBlogs.length > 0 ? (
                <>
                  <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1" ref={listRef}>
                    {paginatedUserBlogs.map(blog => (
                      <div
                        key={blog.id}
                        onClick={() => handleEditNavigation(blog.id)}
                        className="p-3 rounded-xl border border-border-subtle bg-bg-surface hover:border-brand-blue-500/40 hover:bg-bg-elevated transition-all cursor-pointer flex items-start justify-between gap-3 group"
                      >
                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs font-bold text-text-primary truncate group-hover:text-brand-blue-500 transition-colors">
                            {blog.title}
                          </h4>
                          <p className="text-[11px] text-text-muted line-clamp-2 mt-0.5">
                            {getPreview(blog.content, 80)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); handleEditNavigation(blog.id); }}
                            className="p-1 rounded-md text-text-muted hover:text-brand-blue-500 transition-colors"
                            title="Edit story"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteFromSidebar(blog.id, e)}
                            className="p-1 rounded-md text-text-muted hover:text-rose-500 transition-colors"
                            title="Delete story"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {sidebarTotalPages > 1 && (
                    <div className="pt-2 flex justify-center">
                      <Pagination
                        currentPage={sidebarCurrentPage}
                        setPage={setSidebarCurrentPage}
                        totalPages={sidebarTotalPages}
                      />
                    </div>
                  )}
                </>
              ) : (
                <p className="text-xs text-text-muted text-center py-4">
                  No published stories yet. Start writing your first one!
                </p>
              )}
            </CardContent>
          </Card>
        </aside>

        {/* Right Column - Editor Canvas */}
        <main className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handleBackNavigation}
              className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text-primary transition-colors cursor-pointer"
            >
              <ArrowLeft size={16} />
              <span>{isEditMode ? 'Back to My Stories' : 'Back to Article Feed'}</span>
            </button>
          </div>

          {loading && isEditMode ? (
            <div className="space-y-4">
              <Skeleton className="h-14 w-full rounded-xl" />
              <Skeleton className="h-10 w-1/2 rounded-lg" />
              <Skeleton className="h-96 w-full rounded-2xl" />
            </div>
          ) : (
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <input
                  type="text"
                  name="title"
                  placeholder="Article Headline..."
                  value={formData.title}
                  onChange={handleInputChange}
                  autoComplete="off"
                  className="w-full text-2xl sm:text-4xl font-extrabold tracking-tight bg-transparent text-text-primary placeholder:text-text-muted pb-3 border-b border-border-subtle focus:border-brand-blue-500 outline-hidden transition-colors"
                />
              </div>

              <div>
                <input
                  type="text"
                  name="author"
                  placeholder="Author Byline (e.g., Alex Sharma)"
                  value={formData.author}
                  onChange={handleInputChange}
                  autoComplete="off"
                  className="w-full text-sm font-medium bg-transparent text-text-secondary placeholder:text-text-muted pb-2 border-b border-border-subtle focus:border-brand-blue-500 outline-hidden transition-colors"
                />
              </div>

              <div className="pt-2">
                <BlogEditor
                  value={formData.content}
                  onChange={(content) => handleInputChange({ target: { name: 'content', value: content } })}
                  placeholder="Start drafting your article here. You can use markdown, format code blocks, create lists, or generate drafts using AI..."
                />
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
};

export default CreateBlogPage;
