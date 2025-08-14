import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Layout from '../../components/layout/Layout';
import { 
  ArrowLeftIcon,
  PlusIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  TrashIcon,
  PencilIcon,
  GlobeAltIcon,
  KeyIcon,
  EyeIcon,
  EyeSlashIcon
} from '@heroicons/react/24/outline';

interface WordPressConnection {
  id: string;
  siteName: string;
  siteUrl: string;
  username: string;
  applicationPassword: string; // WordPress Application Password
  status: 'connected' | 'error' | 'testing';
  lastSync: string;
  postsPublished: number;
  connectionMethod: 'rest_api' | 'xmlrpc';
  capabilities: string[];
}

export default function WordPressIntegrationPage() {
  const [connections, setConnections] = useState<WordPressConnection[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    siteName: '',
    siteUrl: '',
    username: '',
    applicationPassword: ''
  });

  useEffect(() => {
    loadConnections();
  }, []);

  const loadConnections = async () => {
    try {
      const response = await fetch('/api/integrations/wordpress/connections');
      const data = await response.json();
      if (data.success) {
        setConnections(data.connections || []);
      }
    } catch (error) {
      console.error('Failed to load connections:', error);
    }
  };

  const testConnection = async (connectionData: typeof formData) => {
    try {
      console.log('Testing connection with data:', connectionData);
      
      const response = await fetch('/api/integrations/wordpress/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(connectionData)
      });
      
      const result = await response.json();
      console.log('Connection test result:', result);
      
      return result;
    } catch (error) {
      console.error('Connection test failed:', error);
      return { success: false, error: `Connection test failed: ${error.message}` };
    }
  };

  const handleAddConnection = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // First test the connection
    const testResult = await testConnection(formData);
    
    if (!testResult.success) {
      alert(`Connection failed: ${testResult.error}`);
      setIsLoading(false);
      return;
    }

    // If test passes, save the connection
    try {
      const response = await fetch('/api/integrations/wordpress/connections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (data.success) {
        setFormData({ siteName: '', siteUrl: '', username: '', applicationPassword: '' });
        setShowAddForm(false);
        await loadConnections();
      } else {
        alert(data.error || 'Failed to add connection');
      }
    } catch (error) {
      console.error('Failed to add connection:', error);
      alert('Failed to add connection');
    }
    
    setIsLoading(false);
  };

  const removeConnection = async (connectionId: string) => {
    if (!confirm('Are you sure you want to remove this WordPress connection?')) return;

    try {
      const response = await fetch(`/api/integrations/wordpress/connections/${connectionId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        await loadConnections();
      } else {
        alert('Failed to remove connection');
      }
    } catch (error) {
      console.error('Failed to remove connection:', error);
      alert('Failed to remove connection');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'text-green-600 bg-green-50';
      case 'error': return 'text-red-600 bg-red-50';
      case 'testing': return 'text-yellow-600 bg-yellow-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected': return <CheckCircleIcon className="w-4 h-4" />;
      case 'error': return <ExclamationTriangleIcon className="w-4 h-4" />;
      default: return <div className="w-4 h-4 rounded-full border-2 border-current animate-spin" />;
    }
  };

  return (
    <Layout>
      <Head>
        <title>WordPress Integration - Content Machine</title>
        <meta name="description" content="Connect and manage your WordPress sites" />
      </Head>

      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Link href="/integrations" className="text-purple-600 hover:text-purple-700">
              <ArrowLeftIcon className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                📝 WordPress Integration
              </h1>
              <p className="text-gray-600 mt-1">Connect your WordPress sites for automated publishing</p>
            </div>
          </div>

          <button
            onClick={() => setShowAddForm(true)}
            className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            <PlusIcon className="w-4 h-4 mr-2" />
            Add WordPress Site
          </button>
        </div>

        {/* Add Connection Form */}
        {showAddForm && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Add New WordPress Site</h2>
              <button
                onClick={() => setShowAddForm(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAddConnection} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Site Name
                  </label>
                  <input
                    type="text"
                    value={formData.siteName}
                    onChange={(e) => setFormData({...formData, siteName: e.target.value})}
                    placeholder="My Blog"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    WordPress Site URL
                  </label>
                  <input
                    type="url"
                    value={formData.siteUrl}
                    onChange={(e) => setFormData({...formData, siteUrl: e.target.value})}
                    placeholder="https://myblog.com"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    WordPress Username
                  </label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                    placeholder="admin"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Application Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.applicationPassword}
                      onChange={(e) => setFormData({...formData, applicationPassword: e.target.value})}
                      placeholder="xxxx xxxx xxxx xxxx xxxx xxxx"
                      className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    >
                      {showPassword ? (
                        <EyeSlashIcon className="w-4 h-4 text-gray-400" />
                      ) : (
                        <EyeIcon className="w-4 h-4 text-gray-400" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Instructions */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="text-sm font-medium text-blue-900 mb-2">How to get your Application Password:</h3>
                <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                  <li>Go to your WordPress admin → Users → Profile</li>
                  <li>Scroll down to "Application Passwords" section</li>
                  <li>Enter "Content Machine" as the application name</li>
                  <li>Click "Add New Application Password"</li>
                  <li>Copy the generated password and paste it above</li>
                </ol>
              </div>

              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
                >
                  {isLoading ? 'Testing Connection...' : 'Add Connection'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Connected Sites */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Connected WordPress Sites</h2>
          
          {connections.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <GlobeAltIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No WordPress Sites Connected</h3>
              <p className="text-gray-500 mb-6">Connect your first WordPress site to start automated publishing</p>
              <button
                onClick={() => setShowAddForm(true)}
                className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                <PlusIcon className="w-4 h-4 mr-2" />
                Add WordPress Site
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {connections.map((connection) => (
                <div key={connection.id} className="bg-white rounded-xl border border-gray-200 p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {connection.siteName}
                      </h3>
                      <a 
                        href={connection.siteUrl}
                        target="_blank"
                        rel="noopener noreferrer" 
                        className="text-purple-600 hover:text-purple-700 text-sm flex items-center"
                      >
                        {connection.siteUrl}
                        <GlobeAltIcon className="w-3 h-3 ml-1" />
                      </a>
                    </div>
                    
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(connection.status)}`}>
                      {getStatusIcon(connection.status)}
                      <span className="ml-1 capitalize">{connection.status}</span>
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center text-sm text-gray-600">
                      <KeyIcon className="w-4 h-4 mr-2" />
                      Connected as: {connection.username}
                    </div>
                    
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Posts Published: {connection.postsPublished}</span>
                      <span className="text-gray-500">Last Sync: {new Date(connection.lastSync).toLocaleDateString()}</span>
                    </div>

                    <div className="flex space-x-2 pt-3">
                      <button className="flex-1 px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200">
                        <PencilIcon className="w-3 h-3 inline mr-1" />
                        Edit
                      </button>
                      <button className="flex-1 px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded hover:bg-purple-200">
                        Test Connection
                      </button>
                      <button 
                        onClick={() => removeConnection(connection.id)}
                        className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
                      >
                        <TrashIcon className="w-3 h-3 inline" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}