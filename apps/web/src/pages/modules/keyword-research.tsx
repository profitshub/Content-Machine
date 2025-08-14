import { useState, useEffect } from 'react';
import { 
  MagnifyingGlassIcon,
  ChartBarIcon,
  BoltIcon,
  InformationCircleIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import ToolPageTemplate from '../../components/layout/ToolPageTemplate';

interface KeywordData {
  keyword: string;
  searchVolume: number;
  competition: 'Low' | 'Medium' | 'High';
  intent: 'Informational' | 'Commercial' | 'Navigational' | 'Transactional';
  difficulty: number;
  cpc: number;
  relatedKeywords?: string[];
}

interface KeywordProject {
  id: string;
  seedKeyword: string;
  status: 'pending' | 'researching' | 'completed' | 'error';
  keywords: KeywordData[];
  createdAt: string;
  completedAt?: string;
  totalKeywords: number;
  avgSearchVolume: number;
}

export default function KeywordResearchModule() {
  const [projects, setProjects] = useState<KeywordProject[]>([]);
  const [activeProject, setActiveProject] = useState<KeywordProject | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const response = await fetch('/api/keyword-research/projects');
      const data = await response.json();
      if (data.success) {
        setProjects(data.projects || []);
      }
    } catch (error) {
      console.error('Failed to load projects:', error);
    }
  };

  const startKeywordResearch = async (keyword: string) => {
    if (!keyword.trim()) return;

    setIsSearching(true);
    try {
      const response = await fetch('/api/keyword-research/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seedKeyword: keyword.trim() })
      });

      const data = await response.json();
      if (data.success) {
        await loadProjects();
      } else {
        alert(data.error || 'Failed to start keyword research');
      }
    } catch (error) {
      console.error('Research error:', error);
      alert('Failed to start keyword research');
    }
    setIsSearching(false);
  };

  const getStatusColor = (status: KeywordProject['status']) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-50';
      case 'researching': return 'text-blue-600 bg-blue-50';
      case 'error': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (status: KeywordProject['status']) => {
    switch (status) {
      case 'completed': return <CheckCircleIcon className="h-4 w-4" />;
      case 'researching': return <ClockIcon className="h-4 w-4 animate-spin" />;
      case 'error': return <ExclamationTriangleIcon className="h-4 w-4" />;
      default: return <ClockIcon className="h-4 w-4" />;
    }
  };

  const getCompetitionColor = (competition: string) => {
    switch (competition) {
      case 'Low': return 'bg-green-100 text-green-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'High': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getIntentColor = (intent: string) => {
    switch (intent) {
      case 'Informational': return 'bg-blue-100 text-blue-800';
      case 'Commercial': return 'bg-green-100 text-green-800';
      case 'Transactional': return 'bg-purple-100 text-purple-800';
      case 'Navigational': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const toolIcon = (
    <div className="w-32 h-32 mx-auto mb-8 flex items-center justify-center bg-gradient-to-br from-purple-500 to-blue-600 rounded-3xl">
      <MagnifyingGlassIcon className="w-16 h-16 text-white" />
    </div>
  );

  return (
    <ToolPageTemplate
      toolName="Keyword Research Pro"
      toolDescription="Find Your Next Profitable Keywords With Keyword Research Pro"
      toolIcon={toolIcon}
      pageTitle="Keyword Research - Content Machine"
      onNewSearch={startKeywordResearch}
    >
      {projects.length > 0 && (
        <div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center">
                <ChartBarIcon className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Total Projects</p>
                  <p className="text-2xl font-bold text-gray-900">{projects.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center">
                <MagnifyingGlassIcon className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Keywords Found</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {projects.reduce((sum, p) => sum + p.totalKeywords, 0).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center">
                <BoltIcon className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Avg Search Volume</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {Math.round(projects.reduce((sum, p) => sum + p.avgSearchVolume, 0) / (projects.length || 1)).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center">
                <CheckCircleIcon className="h-8 w-8 text-orange-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Completed</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {projects.filter(p => p.status === 'completed').length}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Projects List */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Project Cards */}
            <div className="lg:col-span-1">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Projects</h2>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {projects.map((project) => (
                  <div
                    key={project.id}
                    onClick={() => setActiveProject(project)}
                    className={`p-4 border rounded-xl cursor-pointer transition-all duration-200 hover:shadow-md ${
                      activeProject?.id === project.id 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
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
                          <div>{project.totalKeywords} keywords</div>
                          <div>{new Date(project.createdAt).toLocaleDateString()}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {projects.length === 0 && (
                <div className="text-center py-12">
                  <MagnifyingGlassIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No keyword research yet</h3>
                  <p className="text-gray-500">Start your first keyword research project to discover opportunities</p>
                </div>
              )}
            </div>

            {/* Keyword Details */}
            <div className="lg:col-span-2">
              {activeProject ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                  <div className="p-6 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-xl font-semibold text-gray-900">{activeProject.seedKeyword}</h2>
                        <div className="flex items-center mt-2 space-x-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(activeProject.status)}`}>
                            {getStatusIcon(activeProject.status)}
                            <span className="ml-1 capitalize">{activeProject.status}</span>
                          </span>
                          <span className="text-sm text-gray-500">
                            {activeProject.totalKeywords} keywords found
                          </span>
                        </div>
                      </div>
                      
                      {activeProject.status === 'completed' && (
                        <Link href={`/modules/article-research?project=${activeProject.id}`}>
                          <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                            Continue to Articles →
                          </button>
                        </Link>
                      )}
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="text-left py-3 px-4 font-medium text-gray-900">Keyword</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-900">Volume</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-900">Competition</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-900">Intent</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-900">Difficulty</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-900">CPC</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {activeProject.keywords.map((keyword, index) => (
                            <tr key={index} className="hover:bg-gray-50">
                              <td className="py-3 px-4">
                                <div className="font-medium text-gray-900">{keyword.keyword}</div>
                              </td>
                              <td className="py-3 px-4 text-gray-600">
                                {keyword.searchVolume.toLocaleString()}
                              </td>
                              <td className="py-3 px-4">
                                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getCompetitionColor(keyword.competition)}`}>
                                  {keyword.competition}
                                </span>
                              </td>
                              <td className="py-3 px-4">
                                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getIntentColor(keyword.intent)}`}>
                                  {keyword.intent}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-gray-600">
                                {keyword.difficulty}/100
                              </td>
                              <td className="py-3 px-4 text-gray-600">
                                ${keyword.cpc.toFixed(2)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                  <InformationCircleIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Project</h3>
                  <p className="text-gray-500">Choose a keyword research project to view detailed results</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </ToolPageTemplate>
  );
}