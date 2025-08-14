import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import axios from 'axios';
import { 
  ArrowLeftIcon, 
  CheckCircleIcon, 
  ClockIcon,
  DocumentTextIcon,
  PhotoIcon,
  GlobeAltIcon,
  ChartBarIcon,
  ChatBubbleLeftRightIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline';

interface ProjectDetails {
  id: number;
  name: string;
  seedKeyword: string;
  status: string;
  tone: string;
  targetWordCount: number;
  createdAt: string;
  progress: {
    research: { completed: boolean; data?: any };
    outline: { completed: boolean; approved: boolean; data?: any };
    content: { completed: boolean; data?: any };
    image: { completed: boolean; data?: any };
    publish: { completed: boolean; data?: any };
  };
  research?: {
    keywords: any[];
    sources: any[];
    questions: any[];
  };
  outline?: any;
  article?: any;
  image?: any;
  publication?: any;
}

export default function ProjectDetails() {
  const router = useRouter();
  const { id } = router.query;
  const [project, setProject] = useState<ProjectDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'research' | 'outline' | 'content' | 'publish'>('overview');

  useEffect(() => {
    if (id) {
      fetchProjectDetails();
    }
  }, [id]);

  const fetchProjectDetails = async () => {
    try {
      const response = await axios.get(`/api/projects/${id}`);
      if (response.data.success) {
        setProject(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch project details:', error);
    } finally {
      setLoading(false);
    }
  };

  const approveOutline = async () => {
    if (!project?.outline) return;

    try {
      await axios.post(`/api/projects/${id}/approve-outline`, {
        outlineId: project.outline.id,
        selectedTitle: project.outline.titleOptions[0] // User can select in real UI
      });
      
      await fetchProjectDetails();
    } catch (error) {
      console.error('Failed to approve outline:', error);
    }
  };

  const publishContent = async () => {
    try {
      await axios.post(`/api/projects/${id}/publish`, {
        publishStatus: 'draft' // or 'publish'
      });
      
      await fetchProjectDetails();
    } catch (error) {
      console.error('Failed to publish content:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading project details...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Project Not Found</h2>
          <p className="text-gray-600 mb-4">The project you're looking for doesn't exist.</p>
          <Link href="/" className="text-blue-600 hover:text-blue-800">
            ← Back to Projects
          </Link>
        </div>
      </div>
    );
  }

  const getStepStatus = (step: keyof ProjectDetails['progress']) => {
    const stepData = project.progress[step];
    if (stepData.completed) return 'completed';
    if (project.status === step) return 'in-progress';
    return 'pending';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'in-progress': return 'text-blue-600 bg-blue-100';
      case 'pending': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <>
      <Head>
        <title>{project.name} - Content Machine</title>
      </Head>

      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center space-x-4 mb-4">
              <Link href="/" className="text-gray-500 hover:text-gray-700">
                <ArrowLeftIcon className="h-5 w-5" />
              </Link>
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
                <p className="text-sm text-gray-600">
                  Keyword: <span className="font-medium">{project.seedKeyword}</span> • 
                  Tone: <span className="font-medium">{project.tone}</span> • 
                  Target: <span className="font-medium">{project.targetWordCount} words</span>
                </p>
              </div>
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(project.status)}`}>
                {project.status}
              </div>
            </div>
          </div>

          {/* Progress Pipeline */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
            <div className="flex items-center justify-between">
              {[
                { key: 'research', label: 'Research', icon: MagnifyingGlassIcon },
                { key: 'outline', label: 'Outline', icon: DocumentTextIcon },
                { key: 'content', label: 'Content', icon: DocumentTextIcon },
                { key: 'image', label: 'Image', icon: PhotoIcon },
                { key: 'publish', label: 'Publish', icon: GlobeAltIcon }
              ].map((step, index) => {
                const status = getStepStatus(step.key as keyof ProjectDetails['progress']);
                const Icon = step.icon;
                
                return (
                  <div key={step.key} className="flex items-center">
                    <div className="flex flex-col items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        status === 'completed' ? 'bg-green-100 text-green-600' :
                        status === 'in-progress' ? 'bg-blue-100 text-blue-600' :
                        'bg-gray-100 text-gray-400'
                      }`}>
                        {status === 'completed' ? (
                          <CheckCircleIcon className="h-5 w-5" />
                        ) : status === 'in-progress' ? (
                          <ClockIcon className="h-5 w-5" />
                        ) : (
                          <Icon className="h-5 w-5" />
                        )}
                      </div>
                      <span className="text-xs text-gray-600 mt-1">{step.label}</span>
                    </div>
                    
                    {index < 4 && (
                      <div className={`w-16 h-0.5 mx-4 ${
                        getStepStatus(['research', 'outline', 'content', 'image'][index] as keyof ProjectDetails['progress']) === 'completed'
                          ? 'bg-green-300' : 'bg-gray-200'
                      }`} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="mb-6">
            <nav className="flex space-x-8">
              {[
                { key: 'overview', label: 'Overview' },
                { key: 'research', label: 'Research Data' },
                { key: 'outline', label: 'Outline' },
                { key: 'content', label: 'Content' },
                { key: 'publish', label: 'Publishing' }
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as any)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.key
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="p-6">
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">Research</h4>
                      <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    {project.research ? (
                      <div className="space-y-1 text-sm text-gray-600">
                        <div>{project.research.keywords.length} keywords found</div>
                        <div>{project.research.sources.length} sources analyzed</div>
                        <div>{project.research.questions.length} questions collected</div>
                      </div>
                    ) : (
                      <div className="text-sm text-gray-400">Research in progress...</div>
                    )}
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">Content</h4>
                      <DocumentTextIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    {project.article ? (
                      <div className="space-y-1 text-sm text-gray-600">
                        <div>{project.article.wordCount} words</div>
                        <div>{project.article.faqs.length} FAQs</div>
                        <div>SEO optimized</div>
                      </div>
                    ) : (
                      <div className="text-sm text-gray-400">Awaiting research completion</div>
                    )}
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">Publishing</h4>
                      <GlobeAltIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    {project.publication ? (
                      <div className="space-y-1 text-sm text-gray-600">
                        <div>Status: {project.publication.status}</div>
                        <div>Published: {new Date(project.publication.publishedAt).toLocaleDateString()}</div>
                        <a href={project.publication.wpUrl} target="_blank" className="text-blue-600 hover:underline">
                          View Post →
                        </a>
                      </div>
                    ) : (
                      <div className="text-sm text-gray-400">Ready to publish when content is complete</div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 flex space-x-4">
                  {project.outline && !project.progress.outline.approved && (
                    <button
                      onClick={approveOutline}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                      Approve Outline
                    </button>
                  )}
                  
                  {project.article && project.image && !project.publication && (
                    <button
                      onClick={publishContent}
                      className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                    >
                      Publish to WordPress
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Research Tab */}
            {activeTab === 'research' && (
              <div className="p-6">
                {project.research ? (
                  <div className="space-y-8">
                    {/* Keywords */}
                    <div>
                      <h3 className="text-lg font-medium mb-4">Keywords ({project.research.keywords.length})</h3>
                      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {project.research.keywords.map((keyword, index) => (
                          <div key={index} className="bg-gray-50 rounded p-3">
                            <div className="font-medium">{keyword.keyword}</div>
                            <div className="text-sm text-gray-600">
                              {keyword.intent} • {keyword.source}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Top Sources */}
                    <div>
                      <h3 className="text-lg font-medium mb-4">Top Sources ({project.research.sources.length})</h3>
                      <div className="space-y-3">
                        {project.research.sources.slice(0, 10).map((source, index) => (
                          <div key={index} className="border rounded-lg p-4">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-medium text-blue-600">
                                <a href={source.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                  {source.title}
                                </a>
                              </h4>
                              <div className="text-sm text-gray-500">
                                Authority: {source.authorityScore}/100
                              </div>
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{source.content?.slice(0, 200)}...</p>
                            <div className="flex items-center space-x-4 text-xs text-gray-500">
                              <span>{source.domain}</span>
                              <span>Position: #{source.serpPosition}</span>
                              <span>{source.wordCount} words</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Questions */}
                    <div>
                      <h3 className="text-lg font-medium mb-4">User Questions ({project.research.questions.length})</h3>
                      <div className="space-y-2">
                        {project.research.questions.slice(0, 15).map((question, index) => (
                          <div key={index} className="bg-gray-50 rounded p-3">
                            <div className="font-medium">{question.question}</div>
                            <div className="text-sm text-gray-600">
                              {question.platform} • {question.votes} votes • {question.answersCount} answers
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    Research data will appear here once the research phase is complete.
                  </div>
                )}
              </div>
            )}

            {/* Other tabs would be implemented similarly... */}
            {activeTab !== 'overview' && activeTab !== 'research' && (
              <div className="p-6">
                <div className="text-center py-8 text-gray-500">
                  {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} content will be displayed here.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}