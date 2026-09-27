import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Clock, User, Edit, LayoutDashboard, ArrowRight, BookOpen, AlertCircle } from 'lucide-react';
import DOMPurify from 'dompurify';
import Pagination from '../../../components/Pagination/Pagination';
import { Button } from '../../../components/ui/Button';
import { Card, CardContent, CardFooter } from '../../../components/ui/Card';
import { Skeleton } from '../../../components/ui/Skeleton';

function getCurrentUser() {
  const token = localStorage.getItem('auth_token');
  if (!token) return null;
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch {
    return null;
  }
}

const DUMMY_BLOGS = [
  {
    id: '1',
    title: "The Future of AI in Education",
    author: "Dr. Aranya Sharma",
    createdAt: "2024-05-01T10:00:00Z",
    content: "Artificial Intelligence is no longer a distant dream; it's here, and it's transforming how we learn. From personalized tutoring to automated grading, AI is making education more accessible and efficient...",
    owner_id: 1
  },
  {
    id: '2',
    title: "Mastering Modern Web Development",
    author: "Sujeet Pandey",
    createdAt: "2024-04-28T14:30:00Z",
    content: "Modern web development is fast-paced. With frameworks like React and Next.js, building scalable applications has never been easier...",
    owner_id: 2
  },
  {
    id: '3',
    title: "Introduction to Quantum Computing",
    author: "Prof. Vikram Seth",
    createdAt: "2024-04-20T09:15:00Z",
    content: "Quantum computing represents a paradigm shift in how we process information. By leveraging the principles of quantum mechanics, we can solve problems that are currently impossible for classical computers...",
    owner_id: 3
  },
  {
    id: '4',
    title: "The Art of UX Design",
    author: "Priya Das",
    createdAt: "2024-04-15T11:45:00Z",
    content: "User experience is at the heart of every successful product. Understanding the user's journey and pain points is crucial for creating intuitive designs...",
    owner_id: 4
  },
  {
    id: '5',
    title: "Blockchain Beyond Cryptocurrency",
    author: "Dr. Aranya Sharma",
    createdAt: "2024-04-10T16:20:00Z",
    content: "While Bitcoin made blockchain famous, the technology has far-reaching implications for supply chain, healthcare, and digital identity...",
    owner_id: 1
  }
];

const AllBlogsPage = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isUserPage, setIsUserPage] = useState(false);
  const blogsPerPage = 5;

  const navigate = useNavigate();
  const currentUser = getCurrentUser();

  // Scroll to top on page or search change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage, searchTerm, isUserPage]);

  // Check URL or state for user's own blogs
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    setIsUserPage(searchParams.get('filter') === 'my-blogs');
  }, []);

  // Fetch blogs from API or fallback to DUMMY_BLOGS
  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/blogs/');
        if (!response.ok) {
          throw new Error('Using community cache');
        }
        const data = await response.json();
        setBlogs(data);
        setError(null);
      } catch (err) {
        void err;
        setBlogs(DUMMY_BLOGS);
        setError(null);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  // Filter blogs by search term and ownership
  const filteredBlogs = useMemo(() => {
    return blogs.filter(blog => {
      const matchesSearch = 
        blog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        blog.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        blog.author.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesUser = !isUserPage || (currentUser && blog.owner_id === currentUser.id);

      return matchesSearch && matchesUser;
    });
  }, [blogs, searchTerm, isUserPage, currentUser]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredBlogs.length / blogsPerPage);
  const safeCurrentPage = Math.min(Math.max(1, currentPage), Math.max(1, totalPages));

  const paginatedBlogs = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * blogsPerPage;
    return filteredBlogs.slice(startIndex, startIndex + blogsPerPage);
  }, [filteredBlogs, safeCurrentPage, blogsPerPage]);

  const handleSetPage = (page) => {
    setCurrentPage(page);
  };

  const handleBlogAction = (blogId) => {
    if (isUserPage) {
      navigate(`/blogs/edit/${blogId}`);
    } else {
      navigate(`/blogs/${blogId}`);
    }
  };

  const handleCreateBlog = () => {
    navigate('/blogs/create');
  };

  const handleNavigateToOtherPage = () => {
    setIsUserPage(!isUserPage);
    setCurrentPage(1);
    setSearchTerm('');
  };

  // Estimate read time
  const estimateReadTime = (content) => {
    const wordsPerMinute = 200;
    const wordCount = (content || '').trim().split(/\s+/).length;
    const minutes = Math.ceil(wordCount / wordsPerMinute);
    return `${minutes} min read`;
  };

  // Preview content
  const getPreview = (content) => {
    const cleanContent = DOMPurify.sanitize(content || '', { ALLOWED_TAGS: [] });
    return cleanContent.length > 180 ? `${cleanContent.substring(0, 180)}...` : cleanContent;
  };

  return (
    <div className="min-h-dvh bg-bg-page text-text-primary px-4 sm:px-6 lg:px-8 py-10 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left Column - Header & Controls */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-text-primary">
              {isUserPage ? 'My Published Stories' : 'Community Articles'}
            </h1>
            <p className="text-sm text-text-secondary leading-relaxed">
              {isUserPage 
                ? 'Manage and edit technical articles written and published by you.' 
                : 'Discover modern engineering insights, architecture breakdowns, and tech tutorials.'
              }
            </p>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
            <input
              type="text"
              placeholder={isUserPage ? "Search your articles..." : "Search all articles..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-bg-card border border-border-subtle focus:border-brand-blue-500 focus:ring-2 focus:ring-brand-blue-500/20 text-text-primary text-sm placeholder:text-text-muted outline-hidden transition-all shadow-xs"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="md"
              onClick={handleNavigateToOtherPage}
              leftIcon={<LayoutDashboard size={15} />}
              className="flex-1 whitespace-nowrap"
            >
              {isUserPage ? 'Explore All' : 'My Blogs'}
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={handleCreateBlog}
              leftIcon={<Plus size={15} />}
              className="flex-1 whitespace-nowrap"
            >
              Write Article
            </Button>
          </div>

          {/* Mini Stats Card */}
          <div className="p-4 rounded-xl bg-bg-card border border-border-subtle shadow-xs space-y-2">
            <div className="flex items-center justify-between text-xs text-text-muted">
              <span>Articles Indexed</span>
              <strong className="text-text-primary font-bold">{filteredBlogs.length}</strong>
            </div>
            <div className="flex items-center justify-between text-xs text-text-muted">
              <span>Active View</span>
              <strong className="text-brand-blue-500 font-semibold">{isUserPage ? 'Author Workspace' : 'Global Feed'}</strong>
            </div>
          </div>
        </aside>

        {/* Right Column - Blog List */}
        <main className="lg:col-span-8 space-y-6">
          {/* Loading State */}
          {loading && (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-6 space-y-3">
                  <Skeleton className="h-6 w-3/4 rounded-md" />
                  <Skeleton className="h-4 w-full rounded-md" />
                  <Skeleton className="h-4 w-2/3 rounded-md" />
                  <div className="flex items-center gap-4 pt-2">
                    <Skeleton className="h-4 w-24 rounded-md" />
                    <Skeleton className="h-4 w-20 rounded-md" />
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="text-center py-12 p-6 bg-bg-card border border-border-subtle rounded-2xl">
              <AlertCircle size={40} className="text-amber-500 mx-auto mb-3" />
              <h3 className="text-base font-bold text-text-primary mb-1">Unable to Load Articles</h3>
              <p className="text-xs text-text-secondary mb-4">{error}</p>
              <Button variant="secondary" size="sm" onClick={() => window.location.reload()}>
                Retry
              </Button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && filteredBlogs.length === 0 && (
            <div className="text-center py-16 p-8 bg-bg-card border border-border-subtle rounded-2xl">
              <BookOpen size={48} className="text-brand-blue-500 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-text-primary mb-2">
                {searchTerm ? 'No Articles Match Your Search' : 'No Stories Yet'}
              </h3>
              <p className="text-sm text-text-secondary max-w-sm mx-auto mb-6">
                {searchTerm
                  ? 'Try searching with different keywords or clearing your search term.'
                  : 'Be the first to share an engineering breakdown or tutorial with the community.'}
              </p>
              {searchTerm ? (
                <Button variant="secondary" size="sm" onClick={() => setSearchTerm('')}>
                  Clear Search
                </Button>
              ) : (
                <Button variant="primary" size="sm" onClick={handleCreateBlog}>
                  <Plus size={15} className="mr-1.5" />
                  Write First Article
                </Button>
              )}
            </div>
          )}

          {/* Blog Cards List */}
          {!loading && !error && paginatedBlogs.length > 0 && (
            <div className="space-y-4">
              {paginatedBlogs.map((blog) => (
                <Card
                  key={blog.id}
                  interactive
                  onClick={() => handleBlogAction(blog.id)}
                  className="group transition-all"
                >
                  <CardContent className="p-6">
                    <h2 className="text-xl font-bold text-text-primary mb-2 group-hover:text-brand-blue-500 transition-colors">
                      {blog.title}
                    </h2>
                    <p className="text-sm text-text-secondary leading-relaxed mb-4 line-clamp-2">
                      {getPreview(blog.content)}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-text-muted">
                      <span className="flex items-center gap-1.5">
                        <User size={13} className="text-brand-blue-500" />
                        {blog.author}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock size={13} />
                        {estimateReadTime(blog.content)}
                      </span>
                    </div>
                  </CardContent>

                  <CardFooter className="px-6 py-3 border-t border-border-subtle flex items-center justify-between">
                    <span className="text-xs text-text-muted">
                      {new Date(blog.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBlogAction(blog.id);
                      }}
                      leftIcon={isUserPage ? <Edit size={14} /> : undefined}
                      rightIcon={!isUserPage ? <ArrowRight size={14} /> : undefined}
                      className="whitespace-nowrap"
                    >
                      {isUserPage ? 'Edit Story' : 'Read Story'}
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && !error && filteredBlogs.length > 0 && totalPages > 1 && (
            <div className="pt-4 flex justify-center">
              <Pagination
                currentPage={safeCurrentPage}
                totalPages={totalPages}
                setPage={handleSetPage}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AllBlogsPage;