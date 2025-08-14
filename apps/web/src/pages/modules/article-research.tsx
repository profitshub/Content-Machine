import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { 
  DocumentMagnifyingGlassIcon,
  GlobeAltIcon,
  ChartBarIcon,
  StarIcon,
  ExternalLinkIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  BookOpenIcon,
  NewspaperIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';
import ToolPageTemplate from '../../components/layout/ToolPageTemplate';

interface ArticleSource {
  id: string;
  title: string;
  url: string;
  domain: string;
  snippet: string;
  publishedDate?: string;
  authorityScore: number;
  wordCount: number;
  readingTime: number;
  sourceType: 'SERP' | 'News' | 'Reddit' | 'StackExchange';
  isSelected: boolean;
}

interface ArticleProject {
  id: string;
  keywordProject: string;
  seedKeyword: string;
  status: 'pending' | 'researching' | 'completed' | 'error';
  sources: ArticleSource[];
  createdAt: string;
  completedAt?: string;
  totalSources: number;
  avgAuthorityScore: number;
  selectedSources: number;
}

export default function ArticleResearchModule() {
  const router = useRouter();
  const [projects, setProjects] = useState<ArticleProject[]>([]);
  const [activeProject, setActiveProject] = useState<ArticleProject | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [sourceFilter, setSourceFilter] = useState<'all' | 'SERP' | 'News' | 'Reddit' | 'StackExchange'>('all');

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const response = await fetch('/api/article-research/projects');
      const data = await response.json();
      if (data.success) {
        setProjects(data.projects || []);
      }
    } catch (error) {
      console.error('Failed to load projects:', error);
    }
  };


  const startArticleResearch = async (keyword: string) => {
    // For this demo, we'll create a research project based on the keyword
    setIsSearching(true);
    try {
      const response = await fetch('/api/article-research/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keyword: keyword.trim() })
      });

      const data = await response.json();
      if (data.success) {
        await loadProjects();
      } else {
        alert(data.error || 'Failed to start article research');
      }
    } catch (error) {
      console.error('Research error:', error);
      alert('Failed to start article research');
    }
    setIsSearching(false);
  };

  const toggleSourceSelection = async (projectId: string, sourceId: string) => {
    try {
      await fetch(`/api/article-research/projects/${projectId}/sources/${sourceId}/toggle`, {
        method: 'POST'
      });
      
      // Update local state
      if (activeProject) {
        const updatedSources = activeProject.sources.map(source => 
          source.id === sourceId 
            ? { ...source, isSelected: !source.isSelected }
            : source
        );
        setActiveProject({
          ...activeProject,
          sources: updatedSources,
          selectedSources: updatedSources.filter(s => s.isSelected).length
        });
      }
    } catch (error) {
      console.error('Failed to toggle source:', error);
    }
  };

  const getStatusColor = (status: ArticleProject['status']) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-50';
      case 'researching': return 'text-blue-600 bg-blue-50';
      case 'error': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (status: ArticleProject['status']) => {
    switch (status) {
      case 'completed': return <CheckCircleIcon className="h-4 w-4" />;
      case 'researching': return <ClockIcon className="h-4 w-4 animate-spin" />;
      case 'error': return <ExclamationTriangleIcon className="h-4 w-4" />;
      default: return <ClockIcon className="h-4 w-4" />;
    }
  };

  const getSourceTypeIcon = (type: string) => {
    switch (type) {
      case 'SERP': return <GlobeAltIcon className="h-4 w-4" />;
      case 'News': return <NewspaperIcon className="h-4 w-4" />;
      case 'Reddit': return <UserGroupIcon className="h-4 w-4" />;
      case 'StackExchange': return <BookOpenIcon className="h-4 w-4" />;
      default: return <GlobeAltIcon className="h-4 w-4" />;
    }
  };

  const getSourceTypeColor = (type: string) => {
    switch (type) {
      case 'SERP': return 'bg-blue-100 text-blue-800';
      case 'News': return 'bg-green-100 text-green-800';
      case 'Reddit': return 'bg-orange-100 text-orange-800';
      case 'StackExchange': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredSources = activeProject?.sources.filter(source => 
    sourceFilter === 'all' || source.sourceType === sourceFilter
  ) || [];

  const toolIcon = (
    <div className="w-32 h-32 mx-auto mb-8 flex items-center justify-center bg-gradient-to-br from-green-500 to-teal-600 rounded-3xl">
      <DocumentMagnifyingGlassIcon className="w-16 h-16 text-white" />
    </div>
  );

  return (
    <ToolPageTemplate
      toolName="Article Research Pro"
      toolDescription="Find Your Best Performing Articles With Article Research Pro"
      toolIcon={toolIcon}
      pageTitle="Article Research - Content Machine"
      onNewSearch={startArticleResearch}
    >
      {projects.length > 0 && (
        <div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center">
                <ChartBarIcon className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Total Projects</p>
                  <p className="text-2xl font-bold text-gray-900">{projects.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center">
                <DocumentMagnifyingGlassIcon className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Sources Found</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {projects.reduce((sum, p) => sum + p.totalSources, 0).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center">
                <StarIcon className="h-8 w-8 text-yellow-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Avg Authority</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {Math.round(projects.reduce((sum, p) => sum + p.avgAuthorityScore, 0) / (projects.length || 1))}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center">
                <CheckCircleIcon className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Selected Sources</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {projects.reduce((sum, p) => sum + p.selectedSources, 0)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Projects and Sources */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Project List */}
            <div className="lg:col-span-1">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Research Projects</h2>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {projects.map((project) => (
                  <div
                    key={project.id}
                    onClick={() => setActiveProject(project)}
                    className={`p-4 border rounded-xl cursor-pointer transition-all duration-200 hover:shadow-md ${
                      activeProject?.id === project.id 
                        ? 'border-green-500 bg-green-50' 
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <h3 className="font-medium text-gray-900 truncate">
                      {project.seedKeyword}
                    </h3>
                    <div className="flex items-center mt-2 space-x-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
                        {getStatusIcon(project.status)}
                        <span className="ml-1 capitalize">{project.status}</span>
                      </span>
                    </div>
                    <div className="mt-2 text-sm text-gray-500">
                      <div>{project.totalSources} sources</div>
                      <div>{project.selectedSources} selected</div>
                      <div>{new Date(project.createdAt).toLocaleDateString()}</div>
                    </div>
                  </div>
                ))}

                {projects.length === 0 && (
                  <div className="text-center py-8">
                    <DocumentMagnifyingGlassIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 text-sm">No article research yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Sources List */}
            <div className="lg:col-span-3">
              {activeProject ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                  <div className="p-6 border-b border-gray-200">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h2 className="text-xl font-semibold text-gray-900">{activeProject.seedKeyword}</h2>
                        <div className="flex items-center mt-2 space-x-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(activeProject.status)}`}>
                            {getStatusIcon(activeProject.status)}
                            <span className="ml-1 capitalize">{activeProject.status}</span>
                          </span>
                          <span className="text-sm text-gray-500">
                            {activeProject.selectedSources} of {activeProject.totalSources} sources selected
                          </span>
                        </div>
                      </div>
                      
                      {activeProject.status === 'completed' && activeProject.selectedSources > 0 && (
                        <Link href={`/modules/source-management?project=${activeProject.id}`}>
                          <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                            Curate Sources →
                          </button>
                        </Link>
                      )}
                    </div>

                    {/* Source Type Filter */}
                    <div className="flex space-x-2">
                      {['all', 'SERP', 'News', 'Reddit', 'StackExchange'].map((filter) => (
                        <button
                          key={filter}
                          onClick={() => setSourceFilter(filter as any)}
                          className={`px-3 py-1 text-sm rounded-full transition-colors ${
                            sourceFilter === filter
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {filter === 'all' ? 'All Sources' : filter}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                      {filteredSources.map((source) => (
                        <div key={source.id} className={`p-4 border rounded-lg ${source.isSelected ? 'border-green-500 bg-green-50' : 'border-gray-200'}`}>
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center space-x-3 mb-2">
                                <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${getSourceTypeColor(source.sourceType)}`}>
                                  {getSourceTypeIcon(source.sourceType)}
                                  <span className="ml-1">{source.sourceType}</span>
                                </span>
                                <div className="flex items-center text-yellow-500">
                                  <StarIcon className="h-4 w-4" />
                                  <span className="text-sm ml-1">{source.authorityScore}</span>
                                </div>
                              </div>
                              
                              <h3 className="font-medium text-gray-900 mb-1 line-clamp-2">
                                {source.title}
                              </h3>
                              
                              <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                                {source.snippet}
                              </p>
                              
                              <div className="flex items-center space-x-4 text-xs text-gray-500">
                                <span>{source.domain}</span>
                                <span>{source.wordCount} words</span>
                                <span>{source.readingTime} min read</span>
                                {source.publishedDate && (
                                  <span>{new Date(source.publishedDate).toLocaleDateString()}</span>
                                )}
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-2 ml-4">
                              <a
                                href={source.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 text-gray-400 hover:text-gray-600"
                              >
                                <ExternalLinkIcon className="h-4 w-4" />
                              </a>
                              <button
                                onClick={() => toggleSourceSelection(activeProject.id, source.id)}
                                className={`px-3 py-1 text-sm rounded-lg font-medium ${
                                  source.isSelected
                                    ? 'bg-green-600 text-white hover:bg-green-700'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                              >
                                {source.isSelected ? 'Selected' : 'Select'}
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                  <DocumentMagnifyingGlassIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Research Project</h3>
                  <p className="text-gray-500">Choose an article research project to view and curate sources</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </ToolPageTemplate>
  );
}