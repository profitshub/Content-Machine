import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Layout from './Layout';
import { ArrowLeftIcon, PlusIcon } from '@heroicons/react/24/outline';

interface ToolPageTemplateProps {
  toolName: string;
  toolDescription: string;
  toolIcon: React.ReactNode;
  pageTitle: string;
  onNewSearch: (keyword: string) => void;
  children?: React.ReactNode;
}

interface KeywordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (keyword: string) => void;
  toolName: string;
}

function KeywordModal({ isOpen, onClose, onSubmit, toolName }: KeywordModalProps) {
  const [keyword, setKeyword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (keyword.trim()) {
      onSubmit(keyword.trim());
      setKeyword('');
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50">
      <div className="flex items-center justify-center min-h-screen" style={{ marginLeft: '256px' }}>
        <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Start New Search - {toolName}
        </h3>
        
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="keyword" className="block text-sm font-medium text-gray-700 mb-2">
              Enter your keyword or topic
            </label>
            <input
              type="text"
              id="keyword"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="e.g., sustainable technology, fitness tips..."
              autoFocus
            />
          </div>
          
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!keyword.trim()}
              className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Start Search
            </button>
          </div>
        </form>
        </div>
      </div>
    </div>
  );
}

export default function ToolPageTemplate({ 
  toolName, 
  toolDescription, 
  toolIcon, 
  pageTitle, 
  onNewSearch, 
  children 
}: ToolPageTemplateProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleNewSearch = (keyword: string) => {
    onNewSearch(keyword);
  };

  return (
    <Layout>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={toolDescription} />
      </Head>

      <div className="flex-1 bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/tools">
                <button className="inline-flex items-center text-purple-600 hover:text-purple-700">
                  <ArrowLeftIcon className="w-4 h-4 mr-1" />
                  Back
                </button>
              </Link>
              
              <div className="flex items-center space-x-3">
                <h1 className="text-xl font-semibold text-gray-900">{toolName}</h1>
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  🔓 Unlimited Credits
                </span>
              </div>
            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium"
            >
              <PlusIcon className="w-4 h-4 mr-2" />
              New Search
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex items-center justify-center min-h-[calc(100vh-200px)]">
          {children ? (
            <div className="w-full max-w-6xl mx-auto px-6">
              {children}
            </div>
          ) : (
            <div className="text-center max-w-2xl mx-auto px-6">
              {/* Tool Icon */}
              <div className="mb-8">
                {toolIcon}
              </div>

              {/* Tool Title */}
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                {toolDescription}
              </h2>

              {/* Tool Description */}
              <p className="text-gray-600 text-lg mb-8 leading-relaxed">
                {toolName} Allows You To Quickly Find High-Quality Research Data And Export Results To Create Comprehensive Content Strategies
              </p>

              {/* New Search Button */}
              <button
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium text-lg"
              >
                New Search
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Keyword Input Modal */}
      <KeywordModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleNewSearch}
        toolName={toolName}
      />
    </Layout>
  );
}