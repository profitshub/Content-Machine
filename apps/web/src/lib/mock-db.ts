// Simple in-memory database for development
// In production, this would be replaced with a real database

interface WordPressConnection {
  id: string;
  siteName: string;
  siteUrl: string;
  username: string;
  applicationPassword: string;
  status: 'connected' | 'error' | 'testing';
  lastSync: string;
  postsPublished: number;
  connectionMethod: 'rest_api' | 'xmlrpc';
  capabilities: string[];
}

// Global in-memory storage
const mockDb = {
  wordpressConnections: [] as WordPressConnection[]
};

export const wordpressConnectionsDb = {
  getAll(): WordPressConnection[] {
    return mockDb.wordpressConnections;
  },

  getById(id: string): WordPressConnection | undefined {
    return mockDb.wordpressConnections.find(conn => conn.id === id);
  },

  create(connection: Omit<WordPressConnection, 'id'>): WordPressConnection {
    const newConnection: WordPressConnection = {
      id: Date.now().toString(),
      ...connection
    };
    mockDb.wordpressConnections.push(newConnection);
    return newConnection;
  },

  update(id: string, updates: Partial<WordPressConnection>): WordPressConnection | null {
    const index = mockDb.wordpressConnections.findIndex(conn => conn.id === id);
    if (index === -1) return null;
    
    mockDb.wordpressConnections[index] = { 
      ...mockDb.wordpressConnections[index], 
      ...updates,
      lastSync: new Date().toISOString()
    };
    return mockDb.wordpressConnections[index];
  },

  delete(id: string): boolean {
    console.log('DB delete called with ID:', id);
    console.log('Current connections:', mockDb.wordpressConnections);
    
    const index = mockDb.wordpressConnections.findIndex(conn => conn.id === id);
    console.log('Found index:', index);
    
    if (index === -1) return false;
    
    mockDb.wordpressConnections.splice(index, 1);
    console.log('After delete, connections:', mockDb.wordpressConnections);
    return true;
  },

  // Helper method to check if we have any data, and seed if empty
  ensureInitialized(): void {
    if (mockDb.wordpressConnections.length === 0) {
      // Only add sample data if completely empty
      console.log('Initializing mock WordPress connections database...');
    }
  }
};

// Initialize when the module loads
wordpressConnectionsDb.ensureInitialized();