import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import axios from 'axios';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { 
  GlobeAltIcon, 
  PhotoIcon, 
  ChatBubbleLeftRightIcon, 
  MagnifyingGlassIcon,
  CpuChipIcon,
  ChartBarIcon
} from '@heroicons/react/24/solid';

import ConnectionCard from '../../components/settings/ConnectionCard';
import ConnectionModal from '../../components/settings/ConnectionModal';

interface Connection {
  id: string;
  type: string;
  title: string;
  description: string;
  status: 'connected' | 'disconnected' | 'testing' | 'error';
  lastTested?: string;
  config: Record<string, any>;
  errorMessage?: string;
}

export default function Settings() {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingConnection, setEditingConnection] = useState<Connection | null>(null);
  const [selectedType, setSelectedType] = useState<string>('');

  useEffect(() => {
    loadConnections();
  }, []);

  const loadConnections = async () => {
    try {
      const response = await axios.get('/api/settings/connections');
      if (response.data.success) {
        setConnections(response.data.data || []);
      }
    } catch (error) {
      console.error('Failed to load connections:', error);
    }
  };

  const connectionTypes = {
    wordpress: {
      title: 'WordPress',
      description: 'Connect to your WordPress site for automated publishing',
      icon: <GlobeAltIcon className="h-6 w-6 text-blue-600" />,
      fields: [
        { key: 'url', label: 'Site URL', type: 'url' as const, placeholder: 'https://yourblog.com', required: true },
        { key: 'username', label: 'Username', type: 'text' as const, placeholder: 'admin', required: true },
        { key: 'appPassword', label: 'Application Password', type: 'password' as const, required: true, 
          description: 'Create in WP Admin > Users > Profile > Application Passwords' }
      ]
    },
    openai: {
      title: 'OpenAI',
      description: 'AI content generation and text processing',
      icon: <CpuChipIcon className="h-6 w-6 text-green-600" />,
      fields: [
        { key: 'apiKey', label: 'API Key', type: 'password' as const, placeholder: 'sk-...', required: true },
        { key: 'model', label: 'Default Model', type: 'select' as const, required: true,
          options: [
            { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo (Faster, Cheaper)' },
            { value: 'gpt-4', label: 'GPT-4 (Higher Quality)' },
            { value: 'gpt-4-turbo', label: 'GPT-4 Turbo (Balanced)' }
          ]
        }
      ]
    },
    perplexity: {
      title: 'Perplexity AI',
      description: 'Alternative AI provider with web search capabilities',
      icon: <ChatBubbleLeftRightIcon className="h-6 w-6 text-purple-600" />,
      fields: [
        { key: 'apiKey', label: 'API Key', type: 'password' as const, placeholder: 'pplx-...', required: true },
        { key: 'model', label: 'Default Model', type: 'select' as const, required: true,
          options: [
            { value: 'llama-3.1-sonar-large-128k-online', label: 'Sonar Large (Online)' },
            { value: 'llama-3.1-sonar-small-128k-online', label: 'Sonar Small (Online)' }
          ]
        }
      ]
    },
    huggingface: {
      title: 'Hugging Face',
      description: 'Free AI image generation and model hosting',
      icon: <PhotoIcon className="h-6 w-6 text-yellow-600" />,
      fields: [
        { key: 'apiKey', label: 'API Token', type: 'password' as const, placeholder: 'hf_...', required: true },
        { key: 'defaultModel', label: 'Default Image Model', type: 'select' as const, required: true,
          options: [
            { value: 'stabilityai/stable-diffusion-2-1', label: 'Stable Diffusion 2.1' },
            { value: 'black-forest-labs/FLUX.1-dev', label: 'FLUX.1 Dev' },
            { value: 'kandinsky-community/kandinsky-2-2-decoder', label: 'Kandinsky 2.2' }
          ]
        }
      ]
    },
    dataforseo: {
      title: 'DataForSEO',
      description: 'Professional SERP and keyword data (Premium)',
      icon: <MagnifyingGlassIcon className="h-6 w-6 text-indigo-600" />,
      fields: [
        { key: 'login', label: 'Login', type: 'text' as const, placeholder: 'your_login', required: true },
        { key: 'password', label: 'Password', type: 'password' as const, required: true },
        { key: 'endpoint', label: 'API Endpoint', type: 'select' as const, required: true,
          options: [
            { value: 'live', label: 'Live API (Pay per request)' },
            { value: 'sandbox', label: 'Sandbox (Free testing)' }
          ]
        }
      ]
    },
    moz: {
      title: 'Moz',
      description: 'Domain Authority and SEO metrics (Premium)',
      icon: <ChartBarIcon className="h-6 w-6 text-orange-600" />,
      fields: [
        { key: 'accessId', label: 'Access ID', type: 'text' as const, placeholder: 'mozscape-...', required: true },
        { key: 'secretKey', label: 'Secret Key', type: 'password' as const, required: true }
      ]
    }
  };

  const handleTest = async (connectionId: string) => {
    try {
      setConnections(prev => prev.map(conn => 
        conn.id === connectionId ? { ...conn, status: 'testing' as const } : conn
      ));

      const response = await axios.post(`/api/settings/connections/${connectionId}/test`);
      
      if (response.data.success) {
        setConnections(prev => prev.map(conn => 
          conn.id === connectionId 
            ? { ...conn, status: 'connected' as const, lastTested: new Date().toISOString(), errorMessage: undefined }
            : conn
        ));
      } else {
        throw new Error(response.data.error || 'Connection test failed');
      }
    } catch (error: any) {
      setConnections(prev => prev.map(conn => 
        conn.id === connectionId 
          ? { 
              ...conn, 
              status: 'error' as const, 
              errorMessage: error.response?.data?.error || error.message || 'Connection test failed' 
            }
          : conn
      ));
    }
  };

  const handleSave = async (config: Record<string, any>) => {
    try {
      const connectionData = {
        type: selectedType,
        config,
        ...(editingConnection && { id: editingConnection.id })
      };

      const url = editingConnection 
        ? `/api/settings/connections/${editingConnection.id}`
        : '/api/settings/connections';
      
      const method = editingConnection ? 'put' : 'post';
      
      await axios[method](url, connectionData);
      await loadConnections();
    } catch (error) {
      console.error('Save error:', error);
      throw error;
    }
  };

  const handleEdit = (connection: Connection) => {
    setEditingConnection(connection);
    setSelectedType(connection.type);
    setIsModalOpen(true);
  };

  const handleDelete = async (connectionId: string) => {
    if (!confirm('Are you sure you want to delete this connection?')) return;

    try {
      await axios.delete(`/api/settings/connections/${connectionId}`);
      await loadConnections();
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  const handleAdd = (type: string) => {
    setEditingConnection(null);
    setSelectedType(type);
    setIsModalOpen(true);
  };

  const getConnectionByType = (type: string) => 
    connections.find(conn => conn.type === type);

  return (
    <>
      <Head>
        <title>Settings - Content Machine</title>
      </Head>

      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center space-x-4 mb-4">
              <Link href="/" className="text-gray-500 hover:text-gray-700">
                <ArrowLeftIcon className="h-5 w-5" />
              </Link>
              <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
            </div>
            <p className="text-gray-600">
              Configure API connections and system preferences for your Content Machine.
            </p>
          </div>

          {/* API Connections Section */}
          <div className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">API Connections</h2>
                <p className="text-sm text-gray-600 mt-1">
                  Connect your services to enable automated content research and publishing.
                </p>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Object.entries(connectionTypes).map(([type, config]) => {
                const connection = getConnectionByType(type);
                return (
                  <ConnectionCard
                    key={type}
                    title={config.title}
                    description={config.description}
                    status={connection?.status || 'disconnected'}
                    lastTested={connection?.lastTested}
                    onTest={() => connection ? handleTest(connection.id) : Promise.resolve()}
                    onEdit={() => connection ? handleEdit(connection) : handleAdd(type)}
                    onDelete={() => connection ? handleDelete(connection.id) : {}}
                    isConfigured={!!connection}
                    icon={config.icon}
                    errorMessage={connection?.errorMessage}
                  />
                );
              })}
            </div>
          </div>

          {/* System Status */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">System Status</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {connections.filter(c => c.status === 'connected').length}
                </div>
                <div className="text-sm text-gray-500">Connected</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {connections.filter(c => c.status === 'error').length}
                </div>
                <div className="text-sm text-gray-500">Failed</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-600">
                  {connections.length}
                </div>
                <div className="text-sm text-gray-500">Total APIs</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {Math.round((connections.filter(c => c.status === 'connected').length / Math.max(connections.length, 1)) * 100)}%
                </div>
                <div className="text-sm text-gray-500">Health</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Connection Modal */}
      {selectedType && (
        <ConnectionModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingConnection(null);
            setSelectedType('');
          }}
          onSave={handleSave}
          title={connectionTypes[selectedType as keyof typeof connectionTypes]?.title || ''}
          fields={connectionTypes[selectedType as keyof typeof connectionTypes]?.fields || []}
          initialData={editingConnection?.config || {}}
          isEditing={!!editingConnection}
        />
      )}
    </>
  );
}