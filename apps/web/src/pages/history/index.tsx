import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import axios from 'axios';
import { 
  ArrowLeftIcon, 
  CalendarIcon,
  ChartBarIcon,
  DocumentTextIcon,
  GlobeAltIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline';

interface PublishedPost {
  id: number;
  projectId: number;
  title: string;
  slug: string;
  seedKeyword: string;
  wordCount: number;
  publishedAt: string;
  wpUrl: string;
  wpPostId: number;
  status: 'draft' | 'published';
  tone: string;
  featuredImage?: string;
  seoScore?: number;
  views?: number;
}

interface HistoryStats {
  totalPosts: number;
  totalWords: number;
  avgWordsPerPost: number;
  publishedThisMonth: number;
  totalViews: number;
}

export default function PublishingHistory() {
  const [posts, setPosts] = useState<PublishedPost[]>([]);
  const [stats, setStats] = useState<HistoryStats>({
    totalPosts: 0,
    totalWords: 0,
    avgWordsPerPost: 0,
    publishedThisMonth: 0,
    totalViews: 0
  });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'popular'>('newest');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchPublishingHistory();
  }, []);

  const fetchPublishingHistory = async () => {
    try {
      const response = await axios.get('/api/publishing/history');
      if (response.data.success) {
        setPosts(response.data.data.posts || []);
        setStats(response.data.data.stats || {});
      }
    } catch (error) {
      console.error('Failed to fetch publishing history:', error);
    } finally {
      setLoading(false);
    }
  };

  const deletePost = async (postId: number) => {
    if (!confirm('Are you sure you want to delete this post? This will also remove it from WordPress.')) {
      return;
    }

    try {
      await axios.delete(`/api/publishing/posts/${postId}`);
      await fetchPublishingHistory();
    } catch (error) {
      console.error('Failed to delete post:', error);
      alert('Failed to delete post. Please try again.');
    }
  };

  const filteredAndSortedPosts = posts
    .filter(post => {
      if (filter !== 'all' && post.status !== filter) return false;
      if (searchTerm) {
        return post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
               post.seedKeyword.toLowerCase().includes(searchTerm.toLowerCase());
      }
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime();
        case 'popular':
          return (b.views || 0) - (a.views || 0);
        case 'newest':
        default:
          return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
      }
    });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading publishing history...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Publishing History - Content Machine</title>
      </Head>

      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center space-x-4 mb-6">
              <Link href="/" className="text-gray-500 hover:text-gray-700">
                <ArrowLeftIcon className="h-5 w-5" />
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Publishing History</h1>
                <p className="text-gray-600 mt-1">
                  Track all your published content and performance metrics
                </p>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Posts</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalPosts}</p>
                  </div>
                  <DocumentTextIcon className="h-8 w-8 text-blue-500" />
                </div>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Words</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats.totalWords.toLocaleString()}
                    </p>
                  </div>
                  <ChartBarIcon className="h-8 w-8 text-green-500" />
                </div>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Avg Length</p>
                    <p className="text-2xl font-bold text-gray-900">{Math.round(stats.avgWordsPerPost)}</p>
                  </div>
                  <DocumentTextIcon className="h-8 w-8 text-purple-500" />
                </div>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">This Month</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.publishedThisMonth}</p>
                  </div>
                  <CalendarIcon className="h-8 w-8 text-orange-500" />
                </div>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Views</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats.totalViews.toLocaleString()}
                    </p>
                  </div>
                  <EyeIcon className="h-8 w-8 text-indigo-500" />
                </div>
              </div>
            </div>
          </div>

          {/* Filters and Search */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
              <div className="flex items-center space-x-4">
                {/* Status Filter */}
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as any)}
                  className="rounded-md border-gray-300 text-sm focus:border-blue-500 focus:ring-blue-500"
                >
                  <option value="all">All Posts</option>
                  <option value="published">Published</option>
                  <option value="draft">Drafts</option>
                </select>

                {/* Sort */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="rounded-md border-gray-300 text-sm focus:border-blue-500 focus:ring-blue-500"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="popular">Most Popular</option>
                </select>
              </div>

              {/* Search */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search posts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="rounded-md border-gray-300 pl-10 pr-4 py-2 text-sm focus:border-blue-500 focus:ring-blue-500 w-64"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Posts List */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            {filteredAndSortedPosts.length === 0 ? (
              <div className="text-center py-12">
                <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No posts found</h3>
                <p className="text-gray-600">
                  {posts.length === 0 
                    ? "You haven't published any content yet. Create your first project to get started!"
                    : "No posts match your current filters. Try adjusting your search criteria."
                  }
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {filteredAndSortedPosts.map((post) => (
                  <div key={post.id} className="p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-lg font-medium text-gray-900 truncate">
                            {post.title}
                          </h3>
                          <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            post.status === 'published' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {post.status}
                          </div>
                        </div>

                        <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                          <span className="flex items-center">
                            <CalendarIcon className="h-4 w-4 mr-1" />
                            {new Date(post.publishedAt).toLocaleDateString()}
                          </span>
                          <span>Keyword: <strong>{post.seedKeyword}</strong></span>
                          <span>Tone: <strong>{post.tone}</strong></span>
                          <span>{post.wordCount.toLocaleString()} words</span>
                          {post.views && (
                            <span className="flex items-center">
                              <EyeIcon className="h-4 w-4 mr-1" />
                              {post.views.toLocaleString()} views
                            </span>
                          )}
                        </div>

                        <div className="flex items-center space-x-4">
                          <Link
                            href={`/projects/${post.projectId}`}
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                          >
                            View Project →
                          </Link>
                          {post.wpUrl && (
                            <a
                              href={post.wpUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-green-600 hover:text-green-800 text-sm font-medium"
                            >
                              View Live Post →
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 ml-4">
                        <Link
                          href={`/projects/${post.projectId}`}
                          className="p-2 text-gray-400 hover:text-gray-600"
                          title="View Project"
                        >
                          <EyeIcon className="h-4 w-4" />
                        </Link>
                        
                        <a
                          href={`${post.wpUrl}/wp-admin/post.php?post=${post.wpPostId}&action=edit`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 text-gray-400 hover:text-gray-600"
                          title="Edit in WordPress"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </a>
                        
                        <button
                          onClick={() => deletePost(post.id)}
                          className="p-2 text-gray-400 hover:text-red-600"
                          title="Delete Post"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Featured Image Preview */}
                    {post.featuredImage && (
                      <div className="mt-4">
                        <img
                          src={post.featuredImage}
                          alt={`Featured image for ${post.title}`}
                          className="w-32 h-18 object-cover rounded-lg border border-gray-200"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}