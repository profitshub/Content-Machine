import Head from 'next/head';
import Link from 'next/link';
import Layout from '../../components/layout/Layout';
import { CogIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';

export default function IntegrationsPage() {
  const integrations = [
    // Core AI & Publishing
    {
      name: 'WordPress',
      description: 'Automated publishing with SEO optimization and bulk operations',
      status: 'connected',
      icon: '📝',
      category: 'Publishing'
    },
    {
      name: 'OpenAI GPT-4',
      description: 'Advanced AI content generation and multi-modal processing',
      status: 'connected',
      icon: '🤖',
      category: 'AI Engine'
    },
    {
      name: 'Anthropic Claude',
      description: 'Advanced reasoning and research-focused AI assistant',
      status: 'available',
      icon: '🧠',
      category: 'AI Engine'
    },
    {
      name: 'Hugging Face',
      description: 'AI image generation, embeddings, and custom model hosting',
      status: 'connected',
      icon: '🎨',
      category: 'AI Engine'
    },
    
    // Research & Data
    {
      name: 'Perplexity AI',
      description: 'Real-time web research with citation-backed insights',
      status: 'available',
      icon: '🔍',
      category: 'Research'
    },
    {
      name: 'Semrush API',
      description: 'Professional keyword data and competitor analysis',
      status: 'available',
      icon: '📈',
      category: 'Research'
    },
    {
      name: 'Google Search Console',
      description: 'Search performance data and ranking insights',
      status: 'available',
      icon: '🔎',
      category: 'Analytics'
    },
    {
      name: 'Reddit API',
      description: 'Community insights and trending topic discovery',
      status: 'available',
      icon: '💬',
      category: 'Research'
    },
    
    // Analytics & Optimization
    {
      name: 'Google Analytics 4',
      description: 'Advanced content performance and user behavior tracking',
      status: 'disconnected',
      icon: '📊',
      category: 'Analytics'
    },
    {
      name: 'Hotjar',
      description: 'User behavior insights and content engagement heatmaps',
      status: 'available',
      icon: '🔥',
      category: 'Analytics'
    },
    
    // Publishing & Distribution
    {
      name: 'Buffer',
      description: 'Social media scheduling and cross-platform distribution',
      status: 'available',
      icon: '📱',
      category: 'Publishing'
    },
    {
      name: 'Mailchimp',
      description: 'Email marketing automation and newsletter distribution',
      status: 'available',
      icon: '📧',
      category: 'Publishing'
    },
    {
      name: 'Medium API',
      description: 'Cross-platform publishing to Medium and partner sites',
      status: 'available',
      icon: '✍️',
      category: 'Publishing'
    },
    
    // Productivity & Quality
    {
      name: 'Grammarly',
      description: 'Advanced grammar checking and writing enhancement',
      status: 'available',
      icon: '✅',
      category: 'Quality'
    },
    {
      name: 'Zapier',
      description: 'Workflow automation connecting 5000+ business apps',
      status: 'available',
      icon: '⚡',
      category: 'Automation'
    },
    {
      name: 'Slack',
      description: 'Team notifications and content approval workflows',
      status: 'available',
      icon: '💼',
      category: 'Collaboration'
    }
  ];

  return (
    <Layout>
      <Head>
        <title>Integrations - Content Machine</title>
        <meta name="description" content="Manage your integrations and connections" />
      </Head>

      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Integrations</h1>
          <Link href="/settings">
            <button className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
              <CogIcon className="w-4 h-4 mr-2" />
              Manage Settings
            </button>
          </Link>
        </div>

        {/* Categories */}
        {['AI Engine', 'Research', 'Publishing', 'Analytics', 'Quality', 'Automation', 'Collaboration'].map((category) => {
          const categoryIntegrations = integrations.filter(integration => integration.category === category);
          if (categoryIntegrations.length === 0) return null;
          
          return (
            <div key={category} className="mb-12">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">{category}</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {categoryIntegrations.map((integration) => (
                  <div key={integration.name} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-3xl">{integration.icon}</div>
                      <div className="flex items-center">
                        {integration.status === 'connected' ? (
                          <CheckCircleIcon className="w-5 h-5 text-green-600" />
                        ) : integration.status === 'disconnected' ? (
                          <XCircleIcon className="w-5 h-5 text-red-600" />
                        ) : (
                          <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                        )}
                      </div>
                    </div>

                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{integration.name}</h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">{integration.description}</p>

                    <div className="flex items-center justify-between">
                      <span className={`text-sm font-medium ${
                        integration.status === 'connected' ? 'text-green-600' :
                        integration.status === 'disconnected' ? 'text-red-600' :
                        'text-gray-600'
                      }`}>
                        {integration.status === 'connected' ? 'Connected' :
                         integration.status === 'disconnected' ? 'Disconnected' :
                         'Available'}
                      </span>

                      {integration.name === 'WordPress' ? (
                        <Link href="/integrations/wordpress">
                          <button className="px-3 py-1 text-sm rounded-lg font-medium bg-purple-600 text-white hover:bg-purple-700 transition-colors">
                            Manage
                          </button>
                        </Link>
                      ) : (
                        <button className={`px-3 py-1 text-sm rounded-lg font-medium transition-colors ${
                          integration.status === 'connected' 
                            ? 'bg-red-100 text-red-700 hover:bg-red-200'
                            : 'bg-purple-600 text-white hover:bg-purple-700'
                        }`}>
                          {integration.status === 'connected' ? 'Disconnect' : 'Connect'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </Layout>
  );
}