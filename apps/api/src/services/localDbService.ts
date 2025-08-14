/**
 * Local Development Database Service
 * Uses in-memory storage when Docker/PostgreSQL is not available
 */

interface InMemoryStore {
  projects: any[];
  connections: any[];
  jobs: any[];
  publishedPosts: any[];
}

class LocalDbService {
  private store: InMemoryStore = {
    projects: [],
    connections: [],
    jobs: [],
    publishedPosts: []
  };

  // Projects
  async createProject(data: any) {
    const project = {
      id: this.store.projects.length + 1,
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.store.projects.push(project);
    return project;
  }

  async getProjects() {
    return this.store.projects;
  }

  async getProject(id: number) {
    return this.store.projects.find(p => p.id === id);
  }

  async updateProject(id: number, data: any) {
    const index = this.store.projects.findIndex(p => p.id === id);
    if (index !== -1) {
      this.store.projects[index] = {
        ...this.store.projects[index],
        ...data,
        updatedAt: new Date().toISOString()
      };
      return this.store.projects[index];
    }
    return null;
  }

  // Connections
  async createConnection(data: any) {
    const connection = {
      id: `${data.type}_${Date.now()}`,
      ...data,
      createdAt: new Date().toISOString()
    };
    this.store.connections.push(connection);
    return connection;
  }

  async getConnections() {
    return this.store.connections;
  }

  async updateConnection(id: string, data: any) {
    const index = this.store.connections.findIndex(c => c.id === id);
    if (index !== -1) {
      this.store.connections[index] = {
        ...this.store.connections[index],
        ...data,
        updatedAt: new Date().toISOString()
      };
      return this.store.connections[index];
    }
    return null;
  }

  async deleteConnection(id: string) {
    const index = this.store.connections.findIndex(c => c.id === id);
    if (index !== -1) {
      this.store.connections.splice(index, 1);
      return true;
    }
    return false;
  }

  // Published Posts
  async createPublishedPost(data: any) {
    const post = {
      id: this.store.publishedPosts.length + 1,
      ...data,
      publishedAt: new Date().toISOString()
    };
    this.store.publishedPosts.push(post);
    return post;
  }

  async getPublishedPosts() {
    return this.store.publishedPosts;
  }

  async deletePublishedPost(id: number) {
    const index = this.store.publishedPosts.findIndex(p => p.id === id);
    if (index !== -1) {
      this.store.publishedPosts.splice(index, 1);
      return true;
    }
    return false;
  }

  // Initialize with sample data
  initialize() {
    if (this.store.projects.length === 0) {
      // Add sample projects
      this.store.projects.push({
        id: 1,
        name: 'Research: best wireless headphones',
        seedKeyword: 'best wireless headphones',
        tone: 'professional',
        targetWordCount: 1200,
        status: 'completed',
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      });

      this.store.projects.push({
        id: 2,
        name: 'Research: how to start a blog',
        seedKeyword: 'how to start a blog',
        tone: 'casual',
        targetWordCount: 1500,
        status: 'researching',
        createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      });
    }

    if (this.store.publishedPosts.length === 0) {
      // Add sample published posts
      this.store.publishedPosts.push({
        id: 1,
        projectId: 1,
        title: "Best Wireless Headphones for 2024: Complete Buyer's Guide",
        slug: "best-wireless-headphones-2024",
        seedKeyword: "best wireless headphones",
        wordCount: 2150,
        publishedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        wpUrl: "https://yourblog.com/best-wireless-headphones-2024",
        wpPostId: 123,
        status: "published",
        tone: "professional",
        views: 1250
      });
    }
  }
}

export const localDb = new LocalDbService();

// Initialize with sample data when imported
localDb.initialize();