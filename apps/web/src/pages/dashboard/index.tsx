import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { 
  MagnifyingGlassIcon,
  DocumentMagnifyingGlassIcon,
  DocumentTextIcon,
  CpuChipIcon,
  BoltIcon,
  GlobeAltIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  AcademicCapIcon
} from '@heroicons/react/24/outline';

interface ModuleCard {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  color: string;
  href: string;
  status: 'ready' | 'processing' | 'completed';
  metrics?: {
    label: string;
    value: string | number;
  }[];
}

export default function Dashboard() {
  const [activeWorkflows, setActiveWorkflows] = useState<any[]>([]);
  const [systemHealth, setSystemHealth] = useState({
    apis: 0,
    totalApis: 0,
    status: 'checking' as 'checking' | 'healthy' | 'partial' | 'down'
  });

  const modules: ModuleCard[] = [
    {
      id: 'keyword-research',
      title: 'Keyword Research',
      description: 'Discover and analyze keywords with search volume, competition, and intent classification.',
      icon: MagnifyingGlassIcon,
      color: 'blue',
      href: '/modules/keyword-research',
      status: 'ready',
      metrics: [
        { label: 'Keywords Found', value: '2,847' },
        { label: 'Avg Search Vol', value: '12.5K' }
      ]
    },
    {
      id: 'article-research',
      title: 'Article Research',
      description: 'Collect and analyze top-performing articles from SERP, news, and authority sources.',
      icon: DocumentMagnifyingGlassIcon,
      color: 'green',
      href: '/modules/article-research',
      status: 'ready',
      metrics: [
        { label: 'Sources Analyzed', value: '1,234' },
        { label: 'Avg Authority', value: '78/100' }
      ]
    },
    {
      id: 'source-management',
      title: 'Source Curation',
      description: 'Curate, filter, and enhance your research sources before AI content generation.',
      icon: DocumentTextIcon,
      color: 'purple',
      href: '/modules/source-management',
      status: 'ready',
      metrics: [
        { label: 'Sources Curated', value: '892' },
        { label: 'Quality Score', value: '85%' }
      ]
    },
    {
      id: 'ai-configuration',
      title: 'AI Configuration',
      description: 'Configure AI models, tonality, and content parameters for optimal generation.',
      icon: CpuChipIcon,
      color: 'indigo',
      href: '/modules/ai-configuration',
      status: 'ready',
      metrics: [
        { label: 'Models Available', value: '12' },
        { label: 'Presets Created', value: '8' }
      ]
    },
    {
      id: 'outline-generation',
      title: 'Outline Generation',
      description: 'Generate structured outlines using AI with knowledge base integration.',
      icon: BoltIcon,
      color: 'yellow',
      href: '/modules/outline-generation',
      status: 'ready',
      metrics: [
        { label: 'Outlines Created', value: '456' },
        { label: 'Approval Rate', value: '92%' }
      ]
    },
    {
      id: 'content-creation',
      title: 'Content Creation',
      description: 'Generate full articles with SEO optimization and custom formatting.',
      icon: DocumentTextIcon,
      color: 'red',
      href: '/modules/content-creation',
      status: 'ready',
      metrics: [
        { label: 'Articles Created', value: '234' },
        { label: 'Avg Word Count', value: '1,847' }
      ]
    },
    {
      id: 'publishing',
      title: 'Publishing Hub',
      description: 'Publish to WordPress, manage SEO metadata, and track performance.',
      icon: GlobeAltIcon,
      color: 'teal',
      href: '/modules/publishing',
      status: 'ready',
      metrics: [
        { label: 'Posts Published', value: '189' },
        { label: 'Avg Views', value: '2.3K' }
      ]
    },
    {
      id: 'knowledge-base',
      title: 'Knowledge Base',
      description: 'AI learning system that improves content quality with each generation.',
      icon: AcademicCapIcon,
      color: 'orange',
      href: '/modules/knowledge-base',
      status: 'ready',
      metrics: [
        { label: 'Patterns Learned', value: '15,678' },
        { label: 'Quality Score', value: '94%' }
      ]
    }
  ];

  useEffect(() => {
    fetchSystemHealth();
    fetchActiveWorkflows();
  }, []);

  const fetchSystemHealth = async () => {
    try {
      const response = await fetch('/api/system/health');
      const data = await response.json();
      setSystemHealth(data);
    } catch (error) {
      console.error('Failed to fetch system health:', error);
    }
  };

  const fetchActiveWorkflows = async () => {
    try {
      const response = await fetch('/api/workflows/active');
      const data = await response.json();
      setActiveWorkflows(data.workflows || []);
    } catch (error) {
      console.error('Failed to fetch active workflows:', error);
    }
  };

  const getColorClasses = (color: string) => {
    const colorMap: Record<string, string> = {
      blue: 'bg-blue-50 border-blue-200 text-blue-900',
      green: 'bg-green-50 border-green-200 text-green-900',
      purple: 'bg-purple-50 border-purple-200 text-purple-900',
      indigo: 'bg-indigo-50 border-indigo-200 text-indigo-900',
      yellow: 'bg-yellow-50 border-yellow-200 text-yellow-900',
      red: 'bg-red-50 border-red-200 text-red-900',
      teal: 'bg-teal-50 border-teal-200 text-teal-900',
      orange: 'bg-orange-50 border-orange-200 text-orange-900'
    };
    return colorMap[color] || colorMap.blue;
  };

  const getIconColorClasses = (color: string) => {
    const colorMap: Record<string, string> = {
      blue: 'text-blue-600',
      green: 'text-green-600',
      purple: 'text-purple-600',
      indigo: 'text-indigo-600',
      yellow: 'text-yellow-600',
      red: 'text-red-600',
      teal: 'text-teal-600',
      orange: 'text-orange-600'
    };
    return colorMap[color] || colorMap.blue;
  };

  return (
    <>
      <Head>
        <title>Content Machine Dashboard</title>
        <meta name="description" content="Professional content creation and research platform" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <h1 className="text-2xl font-bold text-gray-900">Content Machine</h1>
                  <p className="text-sm text-gray-500">Professional Content Research & Generation</p>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                {/* System Health Indicator */}
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${
                    systemHealth.status === 'healthy' ? 'bg-green-400' :
                    systemHealth.status === 'partial' ? 'bg-yellow-400' :
                    systemHealth.status === 'down' ? 'bg-red-400' : 'bg-gray-400'
                  }`} />
                  <span className="text-sm text-gray-600">
                    {systemHealth.apis}/{systemHealth.totalApis} APIs Connected
                  </span>
                </div>

                {/* Settings */}
                <Link
                  href="/settings"
                  className="p-2 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100"
                >
                  <Cog6ToothIcon className="h-5 w-5" />
                </Link>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Active Workflows */}
          {activeWorkflows.length > 0 && (
            <div className="mb-8">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Active Workflows</h2>
                <div className="space-y-3">
                  {activeWorkflows.map((workflow, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                      <div>
                        <h3 className="font-medium text-blue-900">{workflow.name}</h3>
                        <p className="text-sm text-blue-700">{workflow.status}</p>
                      </div>
                      <div className="text-sm text-blue-600">
                        {workflow.progress}% Complete
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Module Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {modules.map((module) => {
              const Icon = module.icon;
              return (
                <Link key={module.id} href={module.href}>
                  <div className={`
                    relative p-6 rounded-xl border-2 cursor-pointer
                    transform transition-all duration-200 hover:scale-105 hover:shadow-lg
                    ${getColorClasses(module.color)}
                  `}>
                    {/* Status Indicator */}
                    <div className="absolute top-4 right-4">
                      <div className={`w-3 h-3 rounded-full ${
                        module.status === 'ready' ? 'bg-green-400' :
                        module.status === 'processing' ? 'bg-yellow-400 animate-pulse' :
                        'bg-gray-400'
                      }`} />
                    </div>

                    {/* Icon */}
                    <div className="mb-4">
                      <Icon className={`h-8 w-8 ${getIconColorClasses(module.color)}`} />
                    </div>

                    {/* Content */}
                    <h3 className="text-lg font-semibold mb-2">{module.title}</h3>
                    <p className="text-sm opacity-80 mb-4 leading-relaxed">
                      {module.description}
                    </p>

                    {/* Metrics */}
                    {module.metrics && (
                      <div className="space-y-1">
                        {module.metrics.map((metric, index) => (
                          <div key={index} className="flex justify-between text-xs">
                            <span className="opacity-70">{metric.label}:</span>
                            <span className="font-medium">{metric.value}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Arrow Indicator */}
                    <div className="absolute bottom-4 right-4 opacity-50">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Quick Stats */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center">
                <ChartBarIcon className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Total Projects</p>
                  <p className="text-2xl font-bold text-gray-900">1,247</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center">
                <DocumentTextIcon className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Articles Created</p>
                  <p className="text-2xl font-bold text-gray-900">892</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center">
                <GlobeAltIcon className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Posts Published</p>
                  <p className="text-2xl font-bold text-gray-900">634</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center">
                <AcademicCapIcon className="h-8 w-8 text-orange-600" />
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Knowledge Score</p>
                  <p className="text-2xl font-bold text-gray-900">94%</p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}