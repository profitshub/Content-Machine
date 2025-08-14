import Head from 'next/head';
import Link from 'next/link';
import Layout from '../../components/layout/Layout';
import { 
  MagnifyingGlassIcon,
  DocumentMagnifyingGlassIcon,
  DocumentTextIcon,
  CpuChipIcon,
  BoltIcon,
  GlobeAltIcon,
  ChartBarIcon,
  AcademicCapIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';

interface Tool {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  href: string;
  status: 'purchased' | 'available' | 'coming_soon';
  category: 'research' | 'content' | 'publishing' | 'analysis';
}

export default function ToolsPage() {
  const tools: Tool[] = [
    // Research Phase Tools
    {
      id: 'keyword-research',
      name: 'Keyword Research Pro',
      description: 'Keyword Research Pro Makes It Easy To Find Profitable Keywords In Just A Few Clicks! Simply Enter A Seed Keyword And Get Hundreds Of Related Keywords With Search Volume, Competition, And Intent Data.',
      icon: MagnifyingGlassIcon,
      href: '/modules/keyword-research',
      status: 'purchased',
      category: 'research'
    },
    {
      id: 'article-research', 
      name: 'Article Research Pro',
      description: 'Article Research Pro Creates An Entire Research Plan For You. Just Enter A Keyword And Let Article Research Pro Find The Best Performing Articles From SERP, News, And Authority Sources.',
      icon: DocumentMagnifyingGlassIcon,
      href: '/modules/article-research',
      status: 'purchased',
      category: 'research'
    },
    {
      id: 'source-curation',
      name: 'Source Curation Pro', 
      description: 'Source Curation Pro Finds High-Authority Sources In a Matter of Seconds! Provide It With A Topic And Get Curated, Quality-Scored Sources For Your Content Creation With Notes And Tags.',
      icon: DocumentTextIcon,
      href: '/modules/source-management',
      status: 'purchased',
      category: 'research'
    },

    // Content Generation Tools
    {
      id: 'ai-configuration',
      name: 'AI Configuration Pro',
      description: 'AI Configuration Pro Is The First Iteration of Our Powerful AI Model Configuration Technology! You Can Access Advanced AI Model Selection, Tonality Settings, And Parameter Tuning.',
      icon: CpuChipIcon,
      href: '/modules/ai-configuration', 
      status: 'purchased',
      category: 'content'
    },
    {
      id: 'outline-generation',
      name: 'Outline Generation Pro',
      description: 'Outline Generation Pro Is The First Iteration of Our Powerful Outline Creation Technology! Generate Content Structure With Knowledge Base Integration And Human Approval Gates.',
      icon: BoltIcon,
      href: '/modules/outline-generation',
      status: 'purchased', 
      category: 'content'
    },
    {
      id: 'content-creation',
      name: 'Content Creation Pro',
      description: 'Content Creation Pro Generates Full Articles With SEO Optimization And Custom Formatting. Create Professional Content From Your Research And Outlines In Minutes With AI Enhancement.',
      icon: DocumentTextIcon,
      href: '/modules/content-creation',
      status: 'coming_soon',
      category: 'content'
    },

    // Publishing & Management Tools
    {
      id: 'publishing-hub',
      name: 'Publishing Hub Pro', 
      description: 'Publishing Hub Pro Automates Your Content Publishing Workflow. Publish To WordPress, Manage SEO Metadata, Upload Featured Images, And Track Performance All In One Place.',
      icon: GlobeAltIcon,
      href: '/modules/publishing',
      status: 'coming_soon',
      category: 'publishing'
    },
    {
      id: 'knowledge-base',
      name: 'Knowledge Base Pro',
      description: 'Knowledge Base Pro Is The AI Learning System That Improves Content Quality With Each Generation. Access Advanced Content Optimization, Pattern Learning, And Quality Improvement Algorithms.',
      icon: AcademicCapIcon,
      href: '/modules/knowledge-base',
      status: 'purchased',
      category: 'content'
    },

    // Analysis & Optimization Tools  
    {
      id: 'analytics-pro',
      name: 'Analytics Pro',
      description: 'Analytics Pro Provides Comprehensive Performance Tracking And Insights. Monitor Content Performance, Track SEO Rankings, Analyze User Engagement, And Optimize Your Content Strategy.',
      icon: ChartBarIcon,
      href: '/modules/analytics', 
      status: 'coming_soon',
      category: 'analysis'
    }
  ];

  const getStatusBadge = (status: Tool['status']) => {
    switch (status) {
      case 'purchased':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
            ✓ Purchased
          </span>
        );
      case 'available':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            Available
          </span>
        );
      case 'coming_soon':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            Coming Soon
          </span>
        );
    }
  };

  const getActionButton = (tool: Tool) => {
    if (tool.status === 'purchased') {
      return (
        <Link href={tool.href}>
          <button className="w-full mt-4 px-4 py-2 bg-white border border-purple-600 text-purple-600 rounded-lg hover:bg-purple-50 font-medium transition-colors">
            Open
          </button>
        </Link>
      );
    } else if (tool.status === 'available') {
      return (
        <button className="w-full mt-4 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium transition-colors">
          Purchase
        </button>
      );
    } else {
      return (
        <button 
          disabled 
          className="w-full mt-4 px-4 py-2 bg-gray-200 text-gray-500 rounded-lg cursor-not-allowed font-medium"
        >
          Coming Soon
        </button>
      );
    }
  };

  return (
    <Layout>
      <Head>
        <title>Tools - Content Machine</title>
        <meta name="description" content="Access powerful content creation tools" />
      </Head>

      <div className="p-6">
        {/* Info Banner */}
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start">
            <InformationCircleIcon className="h-5 w-5 text-blue-500 mr-2 mt-0.5" />
            <div className="text-sm text-blue-800">
              <strong>Introducing Tools</strong> - Access Helpful Content Creation Tools All in One Place
            </div>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-6">Tools</h1>

        {/* Tools by Category */}
        {['research', 'content', 'publishing', 'analysis'].map((category) => {
          const categoryTools = tools.filter(tool => tool.category === category);
          if (categoryTools.length === 0) return null;
          
          const categoryNames = {
            research: '🔍 Research & Discovery',
            content: '📝 Content Generation',
            publishing: '🚀 Publishing & Management', 
            analysis: '📊 Analytics & Optimization'
          };

          return (
            <div key={category} className="mb-12">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                {categoryNames[category as keyof typeof categoryNames]}
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {categoryTools.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <div key={tool.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                      {/* Tool Header Image */}
                      <div className="h-32 bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center relative">
                        <div className="text-white text-center">
                          <Icon className="h-8 w-8 mx-auto mb-2" />
                          <div className="text-lg font-bold">Content Machine</div>
                          <div className="text-xs opacity-90">PRO</div>
                        </div>
                        
                        {/* Status Badge */}
                        <div className="absolute top-3 right-3">
                          {getStatusBadge(tool.status)}
                        </div>
                      </div>

                      {/* Tool Content */}
                      <div className="p-4">
                        <h3 className="font-bold text-gray-900 mb-2">{tool.name}</h3>
                        <p className="text-sm text-gray-600 mb-4 line-clamp-3 leading-relaxed">
                          {tool.description}
                        </p>
                        
                        {getActionButton(tool)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </Layout>
  );
}