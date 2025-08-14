import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { 
  BoltIcon,
  ChevronLeftIcon,
  DocumentTextIcon,
  SparklesIcon,
  CheckCircleIcon,
  PencilIcon,
  TrashIcon,
  PlusIcon,
  ClockIcon,
  BookOpenIcon,
  AcademicCapIcon,
  ArrowPathIcon,
  EyeIcon
} from '@heroicons/react/24/outline';
import ToolPageTemplate from '../../components/layout/ToolPageTemplate';

interface OutlineSection {
  id: string;
  title: string;
  subsections: string[];
  keyPoints: string[];
  suggestedWordCount: number;
  knowledgeBaseSuggestions: string[];
  isApproved: boolean;
}

interface ContentOutline {
  id: string;
  configId: string;
  seedKeyword: string;
  title: string;
  metaDescription: string;
  introduction: string;
  sections: OutlineSection[];
  conclusion: string;
  totalWordCount: number;
  seoScore: number;
  readabilityScore: number;
  knowledgeBaseInsights: string[];
  status: 'generating' | 'pending_approval' | 'approved' | 'needs_revision';
  generatedAt: string;
  lastModified: string;
  approvedAt?: string;
}

interface KnowledgeBaseSuggestion {
  id: string;
  type: 'structure' | 'content' | 'seo' | 'style';
  suggestion: string;
  confidence: number;
  source: string;
  isApplied: boolean;
}

export default function OutlineGenerationModule() {
  const router = useRouter();
  const [outlines, setOutlines] = useState<ContentOutline[]>([]);
  const [activeOutline, setActiveOutline] = useState<ContentOutline | null>(null);
  const [editingSection, setEditingSection] = useState<OutlineSection | null>(null);
  const [knowledgeSuggestions, setKnowledgeSuggestions] = useState<KnowledgeBaseSuggestion[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [showAddSection, setShowAddSection] = useState(false);

  useEffect(() => {
    loadOutlines();
    
    if (router.query.config) {
      generateOutlineFromConfig(router.query.config as string);
    }
  }, [router.query]);

  const loadOutlines = async () => {
    try {
      const response = await fetch('/api/outline-generation/outlines');
      const data = await response.json();
      if (data.success) {
        setOutlines(data.outlines || []);
      }
    } catch (error) {
      console.error('Failed to load outlines:', error);
    }
  };

  const loadKnowledgeSuggestions = async (outlineId: string) => {
    try {
      const response = await fetch(`/api/knowledge-base/suggestions/${outlineId}`);
      const data = await response.json();
      if (data.success) {
        setKnowledgeSuggestions(data.suggestions || []);
      }
    } catch (error) {
      console.error('Failed to load knowledge suggestions:', error);
    }
  };

  const generateOutlineFromConfig = async (configId: string) => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/outline-generation/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ configId })
      });

      const data = await response.json();
      if (data.success) {
        await loadOutlines();
        setActiveOutline(data.outline);
        await loadKnowledgeSuggestions(data.outline.id);
      } else {
        alert(data.error || 'Failed to generate outline');
      }
    } catch (error) {
      console.error('Generation error:', error);
      alert('Failed to generate outline');
    }
    setIsGenerating(false);
  };

  const regenerateOutline = async () => {
    if (!activeOutline) return;

    setIsGenerating(true);
    try {
      const response = await fetch(`/api/outline-generation/outlines/${activeOutline.id}/regenerate`, {
        method: 'POST'
      });

      const data = await response.json();
      if (data.success) {
        setActiveOutline(data.outline);
        await loadKnowledgeSuggestions(data.outline.id);
      }
    } catch (error) {
      console.error('Regeneration error:', error);
    }
    setIsGenerating(false);
  };

  const approveOutline = async () => {
    if (!activeOutline) return;

    try {
      const response = await fetch(`/api/outline-generation/outlines/${activeOutline.id}/approve`, {
        method: 'POST'
      });

      if (response.ok) {
        const updatedOutline = {
          ...activeOutline,
          status: 'approved' as const,
          approvedAt: new Date().toISOString()
        };
        setActiveOutline(updatedOutline);
        
        const updatedOutlines = outlines.map(o => 
          o.id === activeOutline.id ? updatedOutline : o
        );
        setOutlines(updatedOutlines);
      }
    } catch (error) {
      console.error('Failed to approve outline:', error);
    }
  };

  const updateOutlineTitle = async (newTitle: string) => {
    if (!activeOutline) return;

    try {
      const response = await fetch(`/api/outline-generation/outlines/${activeOutline.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle })
      });

      if (response.ok) {
        const updatedOutline = { ...activeOutline, title: newTitle, lastModified: new Date().toISOString() };
        setActiveOutline(updatedOutline);
      }
    } catch (error) {
      console.error('Failed to update title:', error);
    }
  };

  const updateSection = async (sectionId: string, updates: Partial<OutlineSection>) => {
    if (!activeOutline) return;

    try {
      const response = await fetch(`/api/outline-generation/outlines/${activeOutline.id}/sections/${sectionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });

      if (response.ok) {
        const updatedSections = activeOutline.sections.map(section =>
          section.id === sectionId ? { ...section, ...updates } : section
        );
        setActiveOutline({ 
          ...activeOutline, 
          sections: updatedSections,
          lastModified: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Failed to update section:', error);
    }
  };

  const addSection = async () => {
    if (!activeOutline || !newSectionTitle.trim()) return;

    try {
      const response = await fetch(`/api/outline-generation/outlines/${activeOutline.id}/sections`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newSectionTitle.trim() })
      });

      const data = await response.json();
      if (data.success) {
        setActiveOutline({
          ...activeOutline,
          sections: [...activeOutline.sections, data.section],
          lastModified: new Date().toISOString()
        });
        setNewSectionTitle('');
        setShowAddSection(false);
      }
    } catch (error) {
      console.error('Failed to add section:', error);
    }
  };

  const removeSection = async (sectionId: string) => {
    if (!activeOutline || !confirm('Remove this section?')) return;

    try {
      const response = await fetch(`/api/outline-generation/outlines/${activeOutline.id}/sections/${sectionId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        const updatedSections = activeOutline.sections.filter(s => s.id !== sectionId);
        setActiveOutline({ 
          ...activeOutline, 
          sections: updatedSections,
          lastModified: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Failed to remove section:', error);
    }
  };

  const applySuggestion = async (suggestionId: string) => {
    try {
      const response = await fetch(`/api/knowledge-base/suggestions/${suggestionId}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ outlineId: activeOutline?.id })
      });

      if (response.ok) {
        await loadOutlines();
        if (activeOutline) {
          const updatedOutline = outlines.find(o => o.id === activeOutline.id);
          if (updatedOutline) setActiveOutline(updatedOutline);
        }
        await loadKnowledgeSuggestions(activeOutline?.id || '');
      }
    } catch (error) {
      console.error('Failed to apply suggestion:', error);
    }
  };

  const getStatusColor = (status: ContentOutline['status']) => {
    switch (status) {
      case 'approved': return 'text-green-600 bg-green-50 border-green-200';
      case 'pending_approval': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'generating': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'needs_revision': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status: ContentOutline['status']) => {
    switch (status) {
      case 'approved': return <CheckCircleIcon className="h-4 w-4" />;
      case 'generating': return <ClockIcon className="h-4 w-4 animate-spin" />;
      default: return <ClockIcon className="h-4 w-4" />;
    }
  };

  const getSuggestionTypeIcon = (type: string) => {
    switch (type) {
      case 'structure': return <DocumentTextIcon className="h-4 w-4" />;
      case 'content': return <BookOpenIcon className="h-4 w-4" />;
      case 'seo': return <SparklesIcon className="h-4 w-4" />;
      case 'style': return <PencilIcon className="h-4 w-4" />;
      default: return <AcademicCapIcon className="h-4 w-4" />;
    }
  };

  const getSuggestionTypeColor = (type: string) => {
    switch (type) {
      case 'structure': return 'bg-blue-100 text-blue-800';
      case 'content': return 'bg-green-100 text-green-800';
      case 'seo': return 'bg-purple-100 text-purple-800';
      case 'style': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <>
      <Head>
        <title>Outline Generation - Content Machine</title>
        <meta name="description" content="AI-powered content outline generation with knowledge base integration" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between py-4">
              <div className="flex items-center space-x-4">
                <Link href="/dashboard" className="text-gray-600 hover:text-gray-900">
                  <ChevronLeftIcon className="h-6 w-6" />
                </Link>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                    <BoltIcon className="h-8 w-8 text-yellow-600 mr-3" />
                    Outline Generation
                  </h1>
                  <p className="text-sm text-gray-500">AI-powered content outlines with knowledge base insights</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                {activeOutline && (
                  <>
                    <button
                      onClick={() => setShowSuggestions(!showSuggestions)}
                      className="px-3 py-2 text-sm bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200"
                    >
                      <AcademicCapIcon className="h-4 w-4 mr-1 inline" />
                      Knowledge ({knowledgeSuggestions.length})
                    </button>
                    
                    {activeOutline.status === 'approved' && (
                      <Link href={`/modules/content-creation?outline=${activeOutline.id}`}>
                        <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                          Create Content →
                        </button>
                      </Link>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Knowledge Base Suggestions Panel */}
          {showSuggestions && (
            <div className="mb-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <AcademicCapIcon className="h-6 w-6 text-purple-600 mr-2" />
                  Knowledge Base Suggestions
                </h3>
                <button
                  onClick={() => setShowSuggestions(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {knowledgeSuggestions.map((suggestion) => (
                  <div key={suggestion.id} className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${getSuggestionTypeColor(suggestion.type)}`}>
                        {getSuggestionTypeIcon(suggestion.type)}
                        <span className="ml-1 capitalize">{suggestion.type}</span>
                      </span>
                      <div className="flex items-center text-xs text-gray-500">
                        <span>{suggestion.confidence}% confidence</span>
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-700 mb-3">{suggestion.suggestion}</p>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">{suggestion.source}</span>
                      <button
                        onClick={() => applySuggestion(suggestion.id)}
                        disabled={suggestion.isApplied}
                        className={`px-3 py-1 text-xs rounded-lg font-medium ${
                          suggestion.isApplied
                            ? 'bg-green-100 text-green-800'
                            : 'bg-purple-600 text-white hover:bg-purple-700'
                        }`}
                      >
                        {suggestion.isApplied ? 'Applied' : 'Apply'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center">
                <BoltIcon className="h-8 w-8 text-yellow-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Total Outlines</p>
                  <p className="text-2xl font-bold text-gray-900">{outlines.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center">
                <CheckCircleIcon className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Approved</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {outlines.filter(o => o.status === 'approved').length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center">
                <DocumentTextIcon className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Avg Sections</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {Math.round(outlines.reduce((sum, o) => sum + o.sections.length, 0) / (outlines.length || 1))}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center">
                <AcademicCapIcon className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">KB Suggestions</p>
                  <p className="text-2xl font-bold text-gray-900">{knowledgeSuggestions.length}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Outlines and Editor */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Outline List */}
            <div className="lg:col-span-1">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Generated Outlines</h2>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {outlines.map((outline) => (
                  <div
                    key={outline.id}
                    onClick={() => {
                      setActiveOutline(outline);
                      loadKnowledgeSuggestions(outline.id);
                    }}
                    className={`p-3 border rounded-lg cursor-pointer transition-all ${
                      activeOutline?.id === outline.id 
                        ? 'border-yellow-500 bg-yellow-50' 
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <h3 className="font-medium text-gray-900 text-sm truncate mb-1">
                      {outline.title}
                    </h3>
                    <div className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(outline.status)} mb-2`}>
                      {getStatusIcon(outline.status)}
                      <span className="ml-1 capitalize">{outline.status.replace('_', ' ')}</span>
                    </div>
                    <div className="text-xs text-gray-500 space-y-1">
                      <div>{outline.sections.length} sections</div>
                      <div>{outline.totalWordCount} words</div>
                      <div>SEO: {outline.seoScore}%</div>
                    </div>
                  </div>
                ))}

                {outlines.length === 0 && !isGenerating && (
                  <div className="text-center py-8">
                    <BoltIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 text-sm">No outlines generated yet</p>
                  </div>
                )}

                {isGenerating && (
                  <div className="text-center py-8">
                    <ClockIcon className="h-8 w-8 text-yellow-600 mx-auto mb-2 animate-spin" />
                    <p className="text-gray-600 text-sm">Generating outline...</p>
                  </div>
                )}
              </div>
            </div>

            {/* Outline Editor */}
            <div className="lg:col-span-3">
              {activeOutline ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                  {/* Outline Header */}
                  <div className="p-6 border-b border-gray-200">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex-1 mr-4">
                        <input
                          type="text"
                          value={activeOutline.title}
                          onChange={(e) => updateOutlineTitle(e.target.value)}
                          className="w-full text-xl font-semibold text-gray-900 border-none focus:ring-0 p-0"
                        />
                        <div className="flex items-center mt-2 space-x-4">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(activeOutline.status)}`}>
                            {getStatusIcon(activeOutline.status)}
                            <span className="ml-1 capitalize">{activeOutline.status.replace('_', ' ')}</span>
                          </span>
                          <span className="text-sm text-gray-500">
                            SEO Score: {activeOutline.seoScore}% | Readability: {activeOutline.readabilityScore}%
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={regenerateOutline}
                          disabled={isGenerating}
                          className="p-2 text-gray-600 hover:text-yellow-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                          title="Regenerate outline"
                        >
                          <ArrowPathIcon className={`h-5 w-5 ${isGenerating ? 'animate-spin' : ''}`} />
                        </button>
                        
                        {activeOutline.status === 'pending_approval' && (
                          <button
                            onClick={approveOutline}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                          >
                            Approve Outline
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="text-sm text-gray-600">
                      <p><strong>Meta Description:</strong> {activeOutline.metaDescription}</p>
                    </div>
                  </div>

                  {/* Introduction */}
                  <div className="p-6 border-b border-gray-200">
                    <h4 className="font-medium text-gray-900 mb-2">Introduction</h4>
                    <p className="text-gray-700 text-sm leading-relaxed">{activeOutline.introduction}</p>
                  </div>

                  {/* Sections */}
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-medium text-gray-900">Content Sections</h4>
                      <button
                        onClick={() => setShowAddSection(true)}
                        className="inline-flex items-center px-3 py-1 text-sm bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200"
                      >
                        <PlusIcon className="h-4 w-4 mr-1" />
                        Add Section
                      </button>
                    </div>

                    {/* Add Section Form */}
                    {showAddSection && (
                      <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                        <div className="flex space-x-2">
                          <input
                            type="text"
                            value={newSectionTitle}
                            onChange={(e) => setNewSectionTitle(e.target.value)}
                            placeholder="Section title"
                            className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500"
                            onKeyPress={(e) => e.key === 'Enter' && addSection()}
                          />
                          <button
                            onClick={addSection}
                            className="px-3 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
                          >
                            Add
                          </button>
                          <button
                            onClick={() => setShowAddSection(false)}
                            className="px-3 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="space-y-4">
                      {activeOutline.sections.map((section, index) => (
                        <div key={section.id} className="p-4 border border-gray-200 rounded-lg">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <span className="text-sm font-medium text-gray-500">{index + 1}.</span>
                                <input
                                  type="text"
                                  value={section.title}
                                  onChange={(e) => updateSection(section.id, { title: e.target.value })}
                                  className="font-medium text-gray-900 border-none focus:ring-0 p-0 flex-1"
                                />
                                <span className="text-xs text-gray-500">{section.suggestedWordCount} words</span>
                              </div>
                              
                              {section.subsections.length > 0 && (
                                <div className="mb-2">
                                  <h5 className="text-xs font-medium text-gray-600 mb-1">Subsections:</h5>
                                  <ul className="text-sm text-gray-600 list-disc pl-4 space-y-1">
                                    {section.subsections.map((subsection, subIndex) => (
                                      <li key={subIndex}>{subsection}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {section.keyPoints.length > 0 && (
                                <div className="mb-2">
                                  <h5 className="text-xs font-medium text-gray-600 mb-1">Key Points:</h5>
                                  <ul className="text-sm text-gray-600 list-disc pl-4 space-y-1">
                                    {section.keyPoints.map((point, pointIndex) => (
                                      <li key={pointIndex}>{point}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {section.knowledgeBaseSuggestions.length > 0 && (
                                <div className="text-xs">
                                  <span className="inline-flex items-center px-2 py-0.5 bg-purple-100 text-purple-800 rounded-full">
                                    <AcademicCapIcon className="h-3 w-3 mr-1" />
                                    {section.knowledgeBaseSuggestions.length} KB insights
                                  </span>
                                </div>
                              )}
                            </div>
                            
                            <div className="flex items-center space-x-1 ml-4">
                              <button
                                onClick={() => setEditingSection(section)}
                                className="p-1 text-gray-400 hover:text-yellow-600"
                                title="Edit section"
                              >
                                <PencilIcon className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => removeSection(section.id)}
                                className="p-1 text-gray-400 hover:text-red-600"
                                title="Remove section"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Conclusion */}
                  <div className="p-6 border-t border-gray-200">
                    <h4 className="font-medium text-gray-900 mb-2">Conclusion</h4>
                    <p className="text-gray-700 text-sm leading-relaxed">{activeOutline.conclusion}</p>
                  </div>

                  {/* Summary */}
                  <div className="p-6 border-t border-gray-200 bg-gray-50">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-gray-900">Total Word Count:</span>
                        <span className="ml-2 text-gray-600">{activeOutline.totalWordCount}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-900">Sections:</span>
                        <span className="ml-2 text-gray-600">{activeOutline.sections.length}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-900">KB Insights:</span>
                        <span className="ml-2 text-gray-600">{activeOutline.knowledgeBaseInsights.length}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                  <BoltIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Generate Content Outline</h3>
                  <p className="text-gray-500 mb-4">Select an outline to edit, or create a new one from your AI configuration</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}