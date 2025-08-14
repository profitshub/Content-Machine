import Head from 'next/head';
import Layout from '../../components/layout/Layout';
import { PlayIcon, BookOpenIcon, VideoCameraIcon, AcademicCapIcon } from '@heroicons/react/24/outline';

export default function TrainingPage() {
  const trainingModules = [
    {
      title: 'Getting Started with Content Machine',
      description: 'Learn the basics of automated content creation and research',
      duration: '15 min',
      type: 'video',
      status: 'available'
    },
    {
      title: 'Advanced Keyword Research Techniques',
      description: 'Master keyword analysis and competition research',
      duration: '25 min',
      type: 'video',
      status: 'available'
    },
    {
      title: 'Content Optimization Best Practices',
      description: 'Optimize your content for SEO and user engagement',
      duration: '20 min',
      type: 'article',
      status: 'available'
    },
    {
      title: 'WordPress Integration Setup',
      description: 'Connect and configure WordPress for automated publishing',
      duration: '12 min',
      type: 'tutorial',
      status: 'available'
    },
    {
      title: 'AI Model Configuration',
      description: 'Advanced AI settings and model customization',
      duration: '30 min',
      type: 'video',
      status: 'coming_soon'
    },
    {
      title: 'Performance Analytics & Optimization',
      description: 'Track and improve your content performance',
      duration: '18 min',
      type: 'article',
      status: 'coming_soon'
    }
  ];

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'video': return <VideoCameraIcon className="w-5 h-5" />;
      case 'article': return <BookOpenIcon className="w-5 h-5" />;
      case 'tutorial': return <AcademicCapIcon className="w-5 h-5" />;
      default: return <BookOpenIcon className="w-5 h-5" />;
    }
  };

  return (
    <Layout>
      <Head>
        <title>Training - Content Machine</title>
        <meta name="description" content="Learn how to use Content Machine effectively" />
      </Head>

      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Training</h1>
          <p className="text-gray-600">Learn how to maximize your content creation with these comprehensive guides and tutorials.</p>
        </div>

        {/* Progress Overview */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Your Progress</h2>
            <span className="text-sm text-gray-600">2 of 4 completed</span>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="bg-purple-600 h-2 rounded-full" style={{ width: '50%' }}></div>
          </div>
          
          <div className="flex justify-between text-sm text-gray-600 mt-2">
            <span>Beginner</span>
            <span>50% Complete</span>
            <span>Expert</span>
          </div>
        </div>

        {/* Training Modules */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {trainingModules.map((module, index) => (
            <div key={index} className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-start space-x-4">
                <div className={`p-2 rounded-lg ${
                  module.status === 'available' 
                    ? 'bg-purple-100 text-purple-600' 
                    : 'bg-gray-100 text-gray-400'
                }`}>
                  {getTypeIcon(module.type)}
                </div>
                
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{module.title}</h3>
                  <p className="text-gray-600 text-sm mb-3">{module.description}</p>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 text-sm text-gray-500">
                      <span className="capitalize">{module.type}</span>
                      <span>•</span>
                      <span>{module.duration}</span>
                    </div>
                    
                    <button 
                      className={`inline-flex items-center px-3 py-1 rounded-lg text-sm font-medium ${
                        module.status === 'available'
                          ? 'bg-purple-600 text-white hover:bg-purple-700'
                          : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      }`}
                      disabled={module.status !== 'available'}
                    >
                      {module.status === 'available' ? (
                        <>
                          <PlayIcon className="w-4 h-4 mr-1" />
                          Start
                        </>
                      ) : (
                        'Coming Soon'
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Help Section */}
        <div className="mt-8 bg-blue-50 rounded-xl border border-blue-200 p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">Need Help?</h3>
          <p className="text-blue-800 mb-4">
            Our support team is here to help you get the most out of Content Machine.
          </p>
          <div className="flex space-x-4">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Contact Support
            </button>
            <button className="px-4 py-2 border border-blue-300 text-blue-600 rounded-lg hover:bg-blue-100">
              View Documentation
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}