import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { 
  DocumentTextIcon,
  PencilIcon,
  TrashIcon,
  ExternalLinkIcon,
  StarIcon,
  TagIcon,
  ClockIcon,
  BookmarkIcon,
  EyeIcon,
  CheckCircleIcon,
  XMarkIcon,
  PlusIcon
} from '@heroicons/react/24/outline';
import ToolPageTemplate from '../../components/layout/ToolPageTemplate';

interface CuratedSource {
  id: string;
  title: string;
  url: string;
  domain: string;
  content: string;
  summary: string;
  keyPoints: string[];
  relevanceScore: number;
  qualityScore: number;
  tags: string[];
  isApproved: boolean;
  notes: string;
  wordCount: number;
  readingTime: number;
  extractedAt: string;
  lastModified: string;
}

interface SourceProject {
  id: string;
  seedKeyword: string;
  sources: CuratedSource[];
  totalSources: number;
  approvedSources: number;
  avgQualityScore: number;
  status: 'curating' | 'completed';
  createdAt: string;
  lastModified: string;
}

export default function SourceManagementModule() {
  const router = useRouter();
  const [projects, setProjects] = useState<SourceProject[]>([]);
  const [activeProject, setActiveProject] = useState<SourceProject | null>(null);
  const [selectedSource, setSelectedSource] = useState<CuratedSource | null>(null);
  const [showContentModal, setShowContentModal] = useState(false);
  const [editingNotes, setEditingNotes] = useState('');
  const [editingTags, setEditingTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [filter, setFilter] = useState<'all' | 'approved' | 'pending' | 'rejected'>('all');
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    loadProjects();
    
    if (router.query.project) {
      // Auto-load specific project
      loadProject(router.query.project as string);
    }
  }, [router.query]);

  const loadProjects = async () => {
    try {
      const response = await fetch('/api/source-management/projects');
      const data = await response.json();
      if (data.success) {
        setProjects(data.projects || []);
      }
    } catch (error) {
      console.error('Failed to load projects:', error);
    }
  };

  const loadProject = async (projectId: string) => {
    try {
      const response = await fetch(`/api/source-management/projects/${projectId}`);
      const data = await response.json();
      if (data.success) {
        setActiveProject(data.project);
      }
    } catch (error) {
      console.error('Failed to load project:', error);
    }
  };

  const toggleSourceApproval = async (sourceId: string) => {
    if (!activeProject) return;

    try {
      const response = await fetch(`/api/source-management/projects/${activeProject.id}/sources/${sourceId}/approve`, {
        method: 'POST'
      });

      if (response.ok) {
        const updatedSources = activeProject.sources.map(source =>
          source.id === sourceId 
            ? { ...source, isApproved: !source.isApproved }
            : source
        );

        setActiveProject({
          ...activeProject,
          sources: updatedSources,
          approvedSources: updatedSources.filter(s => s.isApproved).length
        });
      }
    } catch (error) {
      console.error('Failed to toggle approval:', error);
    }
  };

  const updateSourceNotes = async (sourceId: string, notes: string) => {
    if (!activeProject) return;

    try {
      const response = await fetch(`/api/source-management/projects/${activeProject.id}/sources/${sourceId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes })
      });

      if (response.ok) {
        const updatedSources = activeProject.sources.map(source =>
          source.id === sourceId 
            ? { ...source, notes, lastModified: new Date().toISOString() }
            : source
        );

        setActiveProject({
          ...activeProject,
          sources: updatedSources
        });

        if (selectedSource?.id === sourceId) {
          setSelectedSource({ ...selectedSource, notes, lastModified: new Date().toISOString() });
        }
      }
    } catch (error) {
      console.error('Failed to update notes:', error);
    }
  };

  const updateSourceTags = async (sourceId: string, tags: string[]) => {
    if (!activeProject) return;

    try {
      const response = await fetch(`/api/source-management/projects/${activeProject.id}/sources/${sourceId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tags })
      });

      if (response.ok) {
        const updatedSources = activeProject.sources.map(source =>
          source.id === sourceId 
            ? { ...source, tags, lastModified: new Date().toISOString() }
            : source
        );

        setActiveProject({
          ...activeProject,
          sources: updatedSources
        });

        if (selectedSource?.id === sourceId) {
          setSelectedSource({ ...selectedSource, tags, lastModified: new Date().toISOString() });
        }
      }
    } catch (error) {
      console.error('Failed to update tags:', error);
    }
  };

  const removeSource = async (sourceId: string) => {
    if (!activeProject || !confirm('Are you sure you want to remove this source?')) return;

    try {
      const response = await fetch(`/api/source-management/projects/${activeProject.id}/sources/${sourceId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        const updatedSources = activeProject.sources.filter(s => s.id !== sourceId);
        setActiveProject({
          ...activeProject,
          sources: updatedSources,
          totalSources: updatedSources.length,
          approvedSources: updatedSources.filter(s => s.isApproved).length
        });

        if (selectedSource?.id === sourceId) {
          setSelectedSource(null);
        }
      }
    } catch (error) {
      console.error('Failed to remove source:', error);
    }
  };

  const addTag = () => {
    if (newTag.trim() && !editingTags.includes(newTag.trim())) {
      setEditingTags([...editingTags, newTag.trim()]);
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setEditingTags(editingTags.filter(tag => tag !== tagToRemove));
  };

  const startSourceCuration = async (keyword: string) => {
    setIsSearching(true);
    try {
      const response = await fetch('/api/source-management/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keyword: keyword.trim() })
      });

      const data = await response.json();
      if (data.success) {
        await loadProjects();
      } else {
        alert(data.error || 'Failed to start source curation');
      }
    } catch (error) {
      console.error('Curation error:', error);
      alert('Failed to start source curation');
    }
    setIsSearching(false);
  };

  const openSourceForEditing = (source: CuratedSource) => {
    setSelectedSource(source);
    setEditingNotes(source.notes);
    setEditingTags(source.tags);
    setShowContentModal(true);
  };

  const saveSourceEdits = async () => {
    if (!selectedSource) return;

    await updateSourceNotes(selectedSource.id, editingNotes);
    await updateSourceTags(selectedSource.id, editingTags);
    setShowContentModal(false);
  };

  const filteredSources = activeProject?.sources.filter(source => {
    switch (filter) {
      case 'approved': return source.isApproved;
      case 'pending': return !source.isApproved;
      case 'rejected': return false; // Could implement rejected status
      default: return true;
    }
  }) || [];

  const getQualityColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const toolIcon = (
    <div className="w-32 h-32 mx-auto mb-8 flex items-center justify-center bg-gradient-to-br from-teal-500 to-cyan-600 rounded-3xl">
      <DocumentTextIcon className="w-16 h-16 text-white" />
    </div>
  );

  return (
    <ToolPageTemplate
      toolName="Source Curation Pro"
      toolDescription="Find Your High-Authority Sources With Source Curation Pro"
      toolIcon={toolIcon}
      pageTitle="Source Management - Content Machine"
      onNewSearch={startSourceCuration}
    >
      {projects.length > 0 && (
        <div>
          {/* Content Modal */}
          {showContentModal && selectedSource && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] m-4 flex flex-col">
                <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Edit Source</h3>
                  <button
                    onClick={() => setShowContentModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">{selectedSource.title}</h4>
                    <p className="text-sm text-gray-500 mb-4">{selectedSource.domain}</p>
                  </div>

                  {/* Summary */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">AI Summary</label>
                    <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-700">
                      {selectedSource.summary}
                    </div>
                  </div>

                  {/* Key Points */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Key Points</label>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700">
                      {selectedSource.keyPoints.map((point, index) => (
                        <li key={index}>{point}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Tags */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {editingTags.map((tag) => (
                        <span key={tag} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                          {tag}
                          <button
                            onClick={() => removeTag(tag)}
                            className="ml-1 text-purple-600 hover:text-purple-800"
                          >
                            <XMarkIcon className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={newTag}
                        onChange={(e) => setNewTag(e.target.value)}
                        placeholder="Add tag"
                        className="px-3 py-1 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        onKeyPress={(e) => e.key === 'Enter' && addTag()}
                      />
                      <button
                        onClick={addTag}
                        className="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200"
                      >
                        <PlusIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                    <textarea
                      value={editingNotes}
                      onChange={(e) => setEditingNotes(e.target.value)}
                      placeholder="Add your notes about this source..."
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>

                  {/* Content Preview */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Content Preview</label>
                    <div className="max-h-64 overflow-y-auto p-3 bg-gray-50 rounded-lg text-sm text-gray-700">
                      {selectedSource.content.substring(0, 2000)}
                      {selectedSource.content.length > 2000 && '...'}
                    </div>
                  </div>
                </div>

                <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
                  <button
                    onClick={() => setShowContentModal(false)}
                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveSourceEdits}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center">
                <DocumentTextIcon className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Total Sources</p>
                  <p className="text-2xl font-bold text-gray-900">{activeProject?.totalSources || 0}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center">
                <CheckCircleIcon className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Approved</p>
                  <p className="text-2xl font-bold text-gray-900">{activeProject?.approvedSources || 0}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center">
                <StarIcon className="h-8 w-8 text-yellow-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Avg Quality</p>
                  <p className="text-2xl font-bold text-gray-900">{Math.round(activeProject?.avgQualityScore || 0)}%</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center">
                <ClockIcon className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Status</p>
                  <p className="text-lg font-bold text-gray-900 capitalize">{activeProject?.status || 'Loading'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Project Selection and Sources */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Project List */}
            <div className="lg:col-span-1">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Projects</h2>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {projects.map((project) => (
                  <div
                    key={project.id}
                    onClick={() => setActiveProject(project)}
                    className={`p-3 border rounded-lg cursor-pointer transition-all ${
                      activeProject?.id === project.id 
                        ? 'border-purple-500 bg-purple-50' 
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <h3 className="font-medium text-gray-900 text-sm truncate">
                      {project.seedKeyword}
                    </h3>
                    <div className="mt-1 text-xs text-gray-500">
                      {project.approvedSources}/{project.totalSources} approved
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sources Management */}
            <div className="lg:col-span-3">
              {activeProject ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                  <div className="p-6 border-b border-gray-200">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-semibold text-gray-900">{activeProject.seedKeyword}</h2>
                      <div className="text-sm text-gray-500">
                        {activeProject.approvedSources} of {activeProject.totalSources} sources approved
                      </div>
                    </div>

                    {/* Filter Buttons */}
                    <div className="flex space-x-2">
                      {['all', 'approved', 'pending'].map((filterType) => (
                        <button
                          key={filterType}
                          onClick={() => setFilter(filterType as any)}
                          className={`px-3 py-1 text-sm rounded-full transition-colors ${
                            filter === filterType
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                      {filteredSources.map((source) => (
                        <div key={source.id} className={`p-4 border rounded-lg ${source.isApproved ? 'border-green-200 bg-green-50' : 'border-gray-200'}`}>
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center space-x-3 mb-2">
                                <div className="flex items-center space-x-2">
                                  <StarIcon className={`h-4 w-4 ${getQualityColor(source.qualityScore)}`} />
                                  <span className="text-sm font-medium">{source.qualityScore}%</span>
                                </div>
                                {source.tags.map((tag) => (
                                  <span key={tag} className="inline-flex items-center px-2 py-0.5 text-xs font-medium bg-purple-100 text-purple-800 rounded-full">
                                    <TagIcon className="h-3 w-3 mr-1" />
                                    {tag}
                                  </span>
                                ))}
                              </div>
                              
                              <h3 className="font-medium text-gray-900 mb-1 line-clamp-2">
                                {source.title}
                              </h3>
                              
                              <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                                {source.summary}
                              </p>
                              
                              <div className="flex items-center space-x-4 text-xs text-gray-500">
                                <span>{source.domain}</span>
                                <span>{source.wordCount} words</span>
                                <span>{source.readingTime} min read</span>
                              </div>

                              {source.notes && (
                                <div className="mt-2 p-2 bg-blue-50 rounded text-sm text-blue-700">
                                  <BookmarkIcon className="h-4 w-4 inline mr-1" />
                                  {source.notes}
                                </div>
                              )}
                            </div>
                            
                            <div className="flex items-center space-x-2 ml-4">
                              <button
                                onClick={() => openSourceForEditing(source)}
                                className="p-2 text-gray-400 hover:text-purple-600"
                                title="Edit source"
                              >
                                <PencilIcon className="h-4 w-4" />
                              </button>
                              
                              <a
                                href={source.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 text-gray-400 hover:text-gray-600"
                                title="View original"
                              >
                                <ExternalLinkIcon className="h-4 w-4" />
                              </a>
                              
                              <button
                                onClick={() => toggleSourceApproval(source.id)}
                                className={`px-3 py-1 text-sm rounded-lg font-medium ${
                                  source.isApproved
                                    ? 'bg-green-600 text-white hover:bg-green-700'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                              >
                                {source.isApproved ? 'Approved' : 'Approve'}
                              </button>
                              
                              <button
                                onClick={() => removeSource(source.id)}
                                className="p-2 text-gray-400 hover:text-red-600"
                                title="Remove source"
                              >
                                <TrashIcon className="h-4 w-4" />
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
                  <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Project</h3>
                  <p className="text-gray-500">Choose a project to curate and enhance your sources</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </ToolPageTemplate>
  );
}