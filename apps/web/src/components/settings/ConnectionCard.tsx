import { useState } from 'react';
import { CheckCircleIcon, XCircleIcon, Cog6ToothIcon, TrashIcon, PencilIcon } from '@heroicons/react/24/outline';

interface ConnectionCardProps {
  title: string;
  description: string;
  status: 'connected' | 'disconnected' | 'testing' | 'error';
  lastTested?: string;
  onTest: () => Promise<void>;
  onEdit: () => void;
  onDelete: () => void;
  isConfigured: boolean;
  icon: React.ReactNode;
  errorMessage?: string;
}

export default function ConnectionCard({
  title,
  description,
  status,
  lastTested,
  onTest,
  onEdit,
  onDelete,
  isConfigured,
  icon,
  errorMessage
}: ConnectionCardProps) {
  const [isTestingLocal, setIsTestingLocal] = useState(false);

  const handleTest = async () => {
    setIsTestingLocal(true);
    try {
      await onTest();
    } finally {
      setIsTestingLocal(false);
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
      case 'connected': return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      case 'error': return <XCircleIcon className="h-5 w-5 text-red-500" />;
      case 'testing': return <Cog6ToothIcon className="h-5 w-5 text-yellow-500 animate-spin" />;
      default: return <div className="h-5 w-5 rounded-full bg-gray-300" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'connected': return 'Connected';
      case 'error': return 'Connection Failed';
      case 'testing': return 'Testing...';
      default: return 'Not Configured';
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
              {icon}
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            <p className="text-sm text-gray-500 mt-1">{description}</p>
            
            <div className="flex items-center mt-3 space-x-4">
              <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
                {getStatusIcon(status)}
                <span>{getStatusText(status)}</span>
              </div>
              
              {lastTested && status === 'connected' && (
                <span className="text-xs text-gray-500">
                  Last tested: {new Date(lastTested).toLocaleString()}
                </span>
              )}
            </div>

            {errorMessage && status === 'error' && (
              <div className="mt-2 text-xs text-red-600 bg-red-50 p-2 rounded">
                {errorMessage}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleTest}
            disabled={!isConfigured || isTestingLocal || status === 'testing'}
            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isTestingLocal || status === 'testing' ? (
              <Cog6ToothIcon className="h-4 w-4 animate-spin mr-1" />
            ) : null}
            Test
          </button>
          
          <button
            onClick={onEdit}
            className="inline-flex items-center p-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <PencilIcon className="h-4 w-4" />
          </button>
          
          {isConfigured && (
            <button
              onClick={onDelete}
              className="inline-flex items-center p-2 border border-red-300 shadow-sm text-sm leading-4 font-medium rounded-md text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              <TrashIcon className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}