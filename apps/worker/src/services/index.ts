// Re-export services for worker use
// This file will import the actual service implementations

import axios from 'axios';

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3001';

// Service proxy that calls the API endpoints instead of direct service imports
export class WorkerServiceProxy {
  
  static async expandKeywords(seedKeyword: string, projectId: number) {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/keywords/expand/${projectId}`, {
        keyword: seedKeyword
      });
      return response.data;
    } catch (error) {
      console.error('Keyword expansion error:', error);
      throw error;
    }
  }
  
  static async collectSources(keyword: string, projectId: number) {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/sources/collect/${projectId}`, {
        keyword
      });
      return response.data;
    } catch (error) {
      console.error('Source collection error:', error);
      throw error;
    }
  }
  
  static async collectQuestions(keyword: string, projectId: number) {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/questions/mine/${projectId}`, {
        keyword
      });
      return response.data;
    } catch (error) {
      console.error('Question collection error:', error);
      throw error;
    }
  }
  
  static async generateOutline(data: any) {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/outlines/generate`, data);
      return response.data;
    } catch (error) {
      console.error('Outline generation error:', error);
      throw error;
    }
  }
  
  static async generateArticle(data: any) {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/articles/generate`, data);
      return response.data;
    } catch (error) {
      console.error('Article generation error:', error);
      throw error;
    }
  }
  
  static async generateImage(data: any) {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/images/generate`, data);
      return response.data;
    } catch (error) {
      console.error('Image generation error:', error);
      throw error;
    }
  }
  
  static async publishToWordPress(data: any) {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/publish/wordpress`, data);
      return response.data;
    } catch (error) {
      console.error('WordPress publish error:', error);
      throw error;
    }
  }
}