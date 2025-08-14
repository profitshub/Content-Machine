import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { 
  CpuChipIcon,
  ChevronLeftIcon,
  Cog6ToothIcon,
  SparklesIcon,
  BookOpenIcon,
  ChatBubbleBottomCenterTextIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  PlusIcon,
  TrashIcon,
  PencilIcon
} from '@heroicons/react/24/outline';
import ToolPageTemplate from '../../components/layout/ToolPageTemplate';

interface AIModel {
  id: string;
  name: string;
  provider: 'openai' | 'perplexity' | 'anthropic';
  type: 'content' | 'outline' | 'research';
  maxTokens: number;
  costPer1kTokens: number;
  capabilities: string[];
  isAvailable: boolean;
}

interface TonalityPreset {
  id: string;
  name: string;
  description: string;
  tone: string;
  style: string;
  targetAudience: string;
  writingStyle: string;
  examples: string[];
  isCustom: boolean;
}

interface AIConfiguration {
  id: string;
  projectId: string;
  seedKeyword: string;
  selectedModels: {
    research: string;
    outline: string;
    content: string;
  };
  tonality: TonalityPreset;
  contentParameters: {
    targetWordCount: number;
    includeImages: boolean;
    seoOptimization: boolean;
    includeTableOfContents: boolean;
    writingStyleGuide: string;
  };
  qualitySettings: {
    factCheckLevel: 'basic' | 'thorough' | 'comprehensive';
    plagiarismCheck: boolean;
    readabilityTarget: 'easy' | 'medium' | 'advanced';
    citationStyle: 'none' | 'inline' | 'footnotes' | 'bibliography';
  };
  createdAt: string;
  lastModified: string;
}

export default function AIConfigurationModule() {
  const router = useRouter();
  const [configurations, setConfigurations] = useState<AIConfiguration[]>([]);
  const [activeConfig, setActiveConfig] = useState<AIConfiguration | null>(null);
  const [availableModels, setAvailableModels] = useState<AIModel[]>([]);
  const [tonalityPresets, setTonalityPresets] = useState<TonalityPreset[]>([]);
  const [showNewTonality, setShowNewTonality] = useState(false);
  const [newTonality, setNewTonality] = useState<Partial<TonalityPreset>>({});
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    loadConfigurations();
    loadAvailableModels();
    loadTonalityPresets();
    
    if (router.query.project) {
      // Auto-create configuration for project
      createConfigurationForProject(router.query.project as string);
    }
  }, [router.query]);

  const loadConfigurations = async () => {
    try {
      const response = await fetch('/api/ai-configuration/configs');
      const data = await response.json();
      if (data.success) {
        setConfigurations(data.configurations || []);
      }
    } catch (error) {
      console.error('Failed to load configurations:', error);
    }
  };

  const loadAvailableModels = async () => {
    try {
      const response = await fetch('/api/ai-configuration/models');
      const data = await response.json();
      if (data.success) {
        setAvailableModels(data.models || []);
      }
    } catch (error) {
      console.error('Failed to load models:', error);
    }
  };

  const loadTonalityPresets = async () => {
    try {
      const response = await fetch('/api/ai-configuration/tonality-presets');
      const data = await response.json();
      if (data.success) {
        setTonalityPresets(data.presets || []);
      }
    } catch (error) {
      console.error('Failed to load tonality presets:', error);
    }
  };

  const createConfigurationForProject = async (projectId: string) => {
    setIsCreating(true);
    try {
      const response = await fetch('/api/ai-configuration/create-for-project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId })
      });

      const data = await response.json();
      if (data.success) {
        await loadConfigurations();
        setActiveConfig(data.configuration);
      }
    } catch (error) {
      console.error('Failed to create configuration:', error);
    }
    setIsCreating(false);
  };

  const updateConfiguration = async (updates: Partial<AIConfiguration>) => {
    if (!activeConfig) return;

    try {
      const response = await fetch(`/api/ai-configuration/configs/${activeConfig.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });

      if (response.ok) {
        const updatedConfig = { ...activeConfig, ...updates, lastModified: new Date().toISOString() };
        setActiveConfig(updatedConfig);
        
        const updatedConfigs = configurations.map(c => 
          c.id === activeConfig.id ? updatedConfig : c
        );
        setConfigurations(updatedConfigs);
      }
    } catch (error) {
      console.error('Failed to update configuration:', error);
    }
  };

  const createTonalityPreset = async () => {
    if (!newTonality.name || !newTonality.tone) return;

    try {
      const response = await fetch('/api/ai-configuration/tonality-presets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newTonality,
          isCustom: true
        })
      });

      const data = await response.json();
      if (data.success) {
        await loadTonalityPresets();
        setNewTonality({});
        setShowNewTonality(false);
      }
    } catch (error) {
      console.error('Failed to create tonality preset:', error);
    }
  };

  const deleteTonalityPreset = async (presetId: string) => {
    if (!confirm('Are you sure you want to delete this tonality preset?')) return;

    try {
      const response = await fetch(`/api/ai-configuration/tonality-presets/${presetId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        await loadTonalityPresets();
      }
    } catch (error) {
      console.error('Failed to delete tonality preset:', error);
    }
  };

  const getModelsByType = (type: string) => {
    return availableModels.filter(model => model.type === type && model.isAvailable);
  };

  const getProviderIcon = (provider: string) => {
    switch (provider) {
      case 'openai': return '🤖';
      case 'perplexity': return '🔍';
      case 'anthropic': return '🎭';
      default: return '🤖';
    }
  };

  const getStatusColor = (isAvailable: boolean) => {
    return isAvailable ? 'text-green-600' : 'text-red-600';
  };

  return (
    <>
      <Head>
        <title>AI Configuration - Content Machine</title>
        <meta name="description" content="Configure AI models and content parameters" />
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
                    <CpuChipIcon className="h-8 w-8 text-indigo-600 mr-3" />
                    AI Configuration
                  </h1>
                  <p className="text-sm text-gray-500">Configure AI models, tonality, and content parameters</p>
                </div>
              </div>

              {activeConfig && (
                <Link href={`/modules/outline-generation?config=${activeConfig.id}`}>
                  <button className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700">
                    Generate Outline →
                  </button>
                </Link>
              )}
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* New Tonality Modal */}
          {showNewTonality && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
                <h3 className="text-lg font-semibold mb-4">Create Tonality Preset</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                    <input
                      type="text"
                      value={newTonality.name || ''}
                      onChange={(e) => setNewTonality({ ...newTonality, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <input
                      type="text"
                      value={newTonality.description || ''}
                      onChange={(e) => setNewTonality({ ...newTonality, description: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tone</label>
                    <select
                      value={newTonality.tone || ''}
                      onChange={(e) => setNewTonality({ ...newTonality, tone: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="">Select tone...</option>
                      <option value="professional">Professional</option>
                      <option value="casual">Casual</option>
                      <option value="friendly">Friendly</option>
                      <option value="authoritative">Authoritative</option>
                      <option value="conversational">Conversational</option>
                      <option value="technical">Technical</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Target Audience</label>
                    <input
                      type="text"
                      value={newTonality.targetAudience || ''}
                      onChange={(e) => setNewTonality({ ...newTonality, targetAudience: e.target.value })}
                      placeholder="e.g., Business professionals, General consumers"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="flex space-x-3 mt-6">
                  <button
                    onClick={() => setShowNewTonality(false)}
                    className="flex-1 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={createTonalityPreset}
                    className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                  >
                    Create Preset
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center">
                <CpuChipIcon className="h-8 w-8 text-indigo-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Available Models</p>
                  <p className="text-2xl font-bold text-gray-900">{availableModels.filter(m => m.isAvailable).length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center">
                <SparklesIcon className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Tonality Presets</p>
                  <p className="text-2xl font-bold text-gray-900">{tonalityPresets.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center">
                <Cog6ToothIcon className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Configurations</p>
                  <p className="text-2xl font-bold text-gray-900">{configurations.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center">
                <CheckCircleIcon className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Status</p>
                  <p className="text-lg font-bold text-gray-900">{activeConfig ? 'Configured' : 'Ready'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Configuration Interface */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Configuration List */}
            <div className="lg:col-span-1">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Configurations</h2>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {configurations.map((config) => (
                  <div
                    key={config.id}
                    onClick={() => setActiveConfig(config)}
                    className={`p-3 border rounded-lg cursor-pointer transition-all ${
                      activeConfig?.id === config.id 
                        ? 'border-indigo-500 bg-indigo-50' 
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <h3 className="font-medium text-gray-900 text-sm truncate">
                      {config.seedKeyword}
                    </h3>
                    <div className="mt-1 text-xs text-gray-500">
                      {config.tonality.name} • {config.contentParameters.targetWordCount} words
                    </div>
                    <div className="mt-1 text-xs text-gray-400">
                      {new Date(config.lastModified).toLocaleDateString()}
                    </div>
                  </div>
                ))}

                {configurations.length === 0 && (
                  <div className="text-center py-8">
                    <CpuChipIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 text-sm">No configurations yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Configuration Details */}
            <div className="lg:col-span-3">
              {activeConfig ? (
                <div className="space-y-8">
                  {/* AI Models Selection */}
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center mb-6">
                      <CpuChipIcon className="h-6 w-6 text-indigo-600 mr-2" />
                      <h3 className="text-lg font-semibold text-gray-900">AI Models</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {['research', 'outline', 'content'].map((type) => (
                        <div key={type}>
                          <label className="block text-sm font-medium text-gray-700 mb-2 capitalize">
                            {type} Model
                          </label>
                          <select
                            value={activeConfig.selectedModels[type as keyof typeof activeConfig.selectedModels] || ''}
                            onChange={(e) => updateConfiguration({
                              selectedModels: {
                                ...activeConfig.selectedModels,
                                [type]: e.target.value
                              }
                            })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                          >
                            <option value="">Select model...</option>
                            {getModelsByType(type).map((model) => (
                              <option key={model.id} value={model.id}>
                                {getProviderIcon(model.provider)} {model.name} - ${model.costPer1kTokens}
                              </option>
                            ))}
                          </select>
                          {getModelsByType(type).length === 0 && (
                            <p className="text-sm text-red-500 mt-1">No models available for {type}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Tonality Configuration */}
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center">
                        <SparklesIcon className="h-6 w-6 text-purple-600 mr-2" />
                        <h3 className="text-lg font-semibold text-gray-900">Tonality & Style</h3>
                      </div>
                      <button
                        onClick={() => setShowNewTonality(true)}
                        className="inline-flex items-center px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200"
                      >
                        <PlusIcon className="h-4 w-4 mr-1" />
                        New Preset
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                      {tonalityPresets.map((preset) => (
                        <div
                          key={preset.id}
                          onClick={() => updateConfiguration({ tonality: preset })}
                          className={`p-4 border rounded-lg cursor-pointer transition-all ${
                            activeConfig.tonality.id === preset.id
                              ? 'border-purple-500 bg-purple-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-medium text-gray-900">{preset.name}</h4>
                              <p className="text-sm text-gray-500 mt-1">{preset.description}</p>
                              <div className="flex items-center mt-2 space-x-2">
                                <span className="inline-flex px-2 py-0.5 text-xs bg-purple-100 text-purple-800 rounded-full">
                                  {preset.tone}
                                </span>
                                <span className="text-xs text-gray-500">{preset.targetAudience}</span>
                              </div>
                            </div>
                            {preset.isCustom && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteTonalityPreset(preset.id);
                                }}
                                className="text-gray-400 hover:text-red-600"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Content Parameters */}
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center mb-6">
                      <DocumentTextIcon className="h-6 w-6 text-green-600 mr-2" />
                      <h3 className="text-lg font-semibold text-gray-900">Content Parameters</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Target Word Count
                        </label>
                        <input
                          type="number"
                          value={activeConfig.contentParameters.targetWordCount}
                          onChange={(e) => updateConfiguration({
                            contentParameters: {
                              ...activeConfig.contentParameters,
                              targetWordCount: parseInt(e.target.value) || 1000
                            }
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Readability Target
                        </label>
                        <select
                          value={activeConfig.qualitySettings.readabilityTarget}
                          onChange={(e) => updateConfiguration({
                            qualitySettings: {
                              ...activeConfig.qualitySettings,
                              readabilityTarget: e.target.value as any
                            }
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        >
                          <option value="easy">Easy (Grade 5-8)</option>
                          <option value="medium">Medium (Grade 9-12)</option>
                          <option value="advanced">Advanced (College+)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Citation Style
                        </label>
                        <select
                          value={activeConfig.qualitySettings.citationStyle}
                          onChange={(e) => updateConfiguration({
                            qualitySettings: {
                              ...activeConfig.qualitySettings,
                              citationStyle: e.target.value as any
                            }
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        >
                          <option value="none">No Citations</option>
                          <option value="inline">Inline Links</option>
                          <option value="footnotes">Footnotes</option>
                          <option value="bibliography">Bibliography</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Fact Check Level
                        </label>
                        <select
                          value={activeConfig.qualitySettings.factCheckLevel}
                          onChange={(e) => updateConfiguration({
                            qualitySettings: {
                              ...activeConfig.qualitySettings,
                              factCheckLevel: e.target.value as any
                            }
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        >
                          <option value="basic">Basic</option>
                          <option value="thorough">Thorough</option>
                          <option value="comprehensive">Comprehensive</option>
                        </select>
                      </div>
                    </div>

                    <div className="mt-6 space-y-3">
                      {[
                        { key: 'includeImages', label: 'Include AI-generated images' },
                        { key: 'seoOptimization', label: 'SEO optimization' },
                        { key: 'includeTableOfContents', label: 'Include table of contents' },
                      ].map(({ key, label }) => (
                        <div key={key} className="flex items-center">
                          <input
                            type="checkbox"
                            id={key}
                            checked={activeConfig.contentParameters[key as keyof typeof activeConfig.contentParameters] as boolean}
                            onChange={(e) => updateConfiguration({
                              contentParameters: {
                                ...activeConfig.contentParameters,
                                [key]: e.target.checked
                              }
                            })}
                            className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                          />
                          <label htmlFor={key} className="ml-2 text-sm text-gray-700">
                            {label}
                          </label>
                        </div>
                      ))}

                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="plagiarismCheck"
                          checked={activeConfig.qualitySettings.plagiarismCheck}
                          onChange={(e) => updateConfiguration({
                            qualitySettings: {
                              ...activeConfig.qualitySettings,
                              plagiarismCheck: e.target.checked
                            }
                          })}
                          className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                        />
                        <label htmlFor="plagiarismCheck" className="ml-2 text-sm text-gray-700">
                          Plagiarism check
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                  <CpuChipIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Configure AI Settings</h3>
                  <p className="text-gray-500">Select a configuration to customize AI models and content parameters</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}