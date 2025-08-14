import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Layout from '../../components/layout/Layout';
import { 
  MagnifyingGlassIcon,
  PlusIcon,
  CheckCircleIcon,
  ClockIcon,
  EyeIcon
} from '@heroicons/react/24/outline';

interface ContentProject {
  id: string;
  title: string;
  description: string;
  seedKeyword: string;
  status: 'draft' | 'in_progress' | 'completed' | 'published';
  thumbnail: string;
  createdAt: string;
  wordCount?: number;
  views?: number;
  publishedUrl?: string;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<ContentProject[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All Websites');

  useEffect(() => {
    // Load sample projects (in real app, this would be an API call)
    setProjects([
      {
        id: '1',
        title: 'Best Wireless Headphones for 2024: Complete Buyer\'s Guide',
        description: 'Key Takeaways: The best wireless headphones combine superior sound quality, long battery life, and comfortable design. Premium options like Sony WH-1000XM5 and Bose QuietComfort 45 lead the market with...',
        seedKeyword: 'best wireless headphones',
        status: 'published',
        thumbnail: '/api/placeholder/120/80',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        wordCount: 2150,
        views: 1250,
        publishedUrl: 'https://yourblog.com/best-wireless-headphones-2024'
      },
      {
        id: '2',
        title: 'Ultimate Guide to Smart Home Security Systems',
        description: 'Key Takeaways: Smart home security systems provide comprehensive protection with features like motion detection, smartphone alerts, and cloud storage. Leading brands include Ring, Nest, and SimpliSafe...',
        seedKeyword: 'smart home security',
        status: 'completed',
        thumbnail: '/api/placeholder/120/80',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        wordCount: 1890,
        views: 0
      },
      {
        id: '3',
        title: 'Coffee Maker Buying Guide: From Drip to Espresso',
        description: 'Key Takeaways: Choosing the right coffee maker depends on your brewing preferences, budget, and kitchen space. From basic drip machines to professional espresso makers, each type offers unique benefits...',
        seedKeyword: 'best coffee makers',
        status: 'in_progress',
        thumbnail: '/api/placeholder/120/80',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: '4',
        title: 'Top Gaming Keyboards for Competitive Players',
        description: 'Key Takeaways: Gaming keyboards with mechanical switches, RGB lighting, and programmable keys enhance competitive gaming performance. Top brands like Razer, Corsair, and Logitech offer premium options...',
        seedKeyword: 'gaming keyboards',
        status: 'draft',
        thumbnail: '/api/placeholder/120/80',
        createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString()
      }
    ]);
  }, []);

  const getStatusBadge = (status: ContentProject['status']) => {
    switch (status) {
      case 'published':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircleIcon className="w-3 h-3 mr-1" />
            Published Article
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            <CheckCircleIcon className="w-3 h-3 mr-1" />
            Created Article
          </span>
        );
      case 'in_progress':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <ClockIcon className="w-3 h-3 mr-1" />
            In Progress
          </span>
        );
      case 'draft':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            <ClockIcon className="w-3 h-3 mr-1" />
            Draft
          </span>
        );
      default:
        return null;
    }
  };

  const filteredProjects = projects.filter(project =>
    project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    project.seedKeyword.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Layout>
      <Head>
        <title>Projects - Content Machine</title>
        <meta name="description" content="Manage your content creation projects" />
      </Head>

      <div className="p-6">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Projects</h1>
          
          {/* Search and Filters */}
          <div className="flex items-center space-x-4">
            <div className="flex-1 max-w-md relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            
            <select
              value={selectedFilter}
              onChange={(e) => setSelectedFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option>All Websites</option>
              <option>Published</option>
              <option>Draft</option>
              <option>In Progress</option>
            </select>

            <Link href="/modules/keyword-research">
              <button className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium">
                <PlusIcon className="w-4 h-4 mr-2" />
                New Project
              </button>
            </Link>
          </div>
        </div>

        {/* Projects List */}
        <div className="space-y-4">
          {filteredProjects.map((project) => (
            <div key={project.id} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start space-x-4">
                {/* Thumbnail */}
                <div className="flex-shrink-0">
                  <div className="w-20 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-xs">
                      {project.seedKeyword.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 3)}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900 hover:text-purple-600 cursor-pointer">
                          {project.title}
                        </h3>
                        {getStatusBadge(project.status)}
                      </div>
                      
                      <p className="text-gray-600 text-sm leading-relaxed mb-3 line-clamp-2">
                        {project.description}
                      </p>

                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span>Keyword: {project.seedKeyword}</span>
                        {project.wordCount && <span>{project.wordCount.toLocaleString()} words</span>}
                        {project.views !== undefined && (
                          <span className="flex items-center">
                            <EyeIcon className="w-3 h-3 mr-1" />
                            {project.views.toLocaleString()} views
                          </span>
                        )}
                        <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-2 ml-4">
                      {project.publishedUrl && (
                        <a
                          href={project.publishedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-gray-400 hover:text-purple-600"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </a>
                      )}
                      
                      <button className="text-gray-400 hover:text-gray-600">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredProjects.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <MagnifyingGlassIcon className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No projects found</h3>
            <p className="text-gray-500 mb-4">
              {searchQuery ? 'Try adjusting your search terms' : 'Get started by creating your first content project'}
            </p>
            <Link href="/modules/keyword-research">
              <button className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                <PlusIcon className="w-4 h-4 mr-2" />
                Create Project
              </button>
            </Link>
          </div>
        )}
      </div>
    </Layout>
  );
}