import express from 'express';
import { APIResponse } from '../types';
import { logger } from '../utils/logger';

const router = express.Router();

// Mock data for development - in production, this would come from database
let publishedPosts: any[] = [
  {
    id: 1,
    projectId: 1,
    title: "Best Wireless Headphones for 2024: Complete Buyer's Guide",
    slug: "best-wireless-headphones-2024",
    seedKeyword: "best wireless headphones",
    wordCount: 2150,
    publishedAt: "2024-01-15T10:30:00Z",
    wpUrl: "https://example.com/best-wireless-headphones-2024",
    wpPostId: 123,
    status: "published",
    tone: "professional",
    featuredImage: "https://example.com/wp-content/uploads/headphones-hero.jpg",
    seoScore: 85,
    views: 1250
  },
  {
    id: 2,
    projectId: 2,
    title: "How to Start a Blog in 2024: Step-by-Step Guide",
    slug: "how-to-start-blog-2024",
    seedKeyword: "how to start a blog",
    wordCount: 1800,
    publishedAt: "2024-01-10T14:20:00Z",
    wpUrl: "https://example.com/how-to-start-blog-2024",
    wpPostId: 124,
    status: "published",
    tone: "casual",
    featuredImage: "https://example.com/wp-content/uploads/blog-start.jpg",
    seoScore: 78,
    views: 890
  }
];

/**
 * GET /api/publishing/history - Get publishing history with stats
 */
router.get('/history', async (req, res) => {
  try {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const stats = {
      totalPosts: publishedPosts.length,
      totalWords: publishedPosts.reduce((sum, post) => sum + post.wordCount, 0),
      avgWordsPerPost: publishedPosts.length > 0 
        ? Math.round(publishedPosts.reduce((sum, post) => sum + post.wordCount, 0) / publishedPosts.length)
        : 0,
      publishedThisMonth: publishedPosts.filter(post => {
        const postDate = new Date(post.publishedAt);
        return postDate.getMonth() === currentMonth && postDate.getFullYear() === currentYear;
      }).length,
      totalViews: publishedPosts.reduce((sum, post) => sum + (post.views || 0), 0)
    };

    const response: APIResponse = {
      success: true,
      data: {
        posts: publishedPosts,
        stats
      }
    };

    res.json(response);
  } catch (error) {
    logger.error('Publishing history error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch publishing history' });
  }
});

/**
 * DELETE /api/publishing/posts/:id - Delete a published post
 */
router.delete('/posts/:id', async (req, res) => {
  try {
    const postId = parseInt(req.params.id);
    
    const postIndex = publishedPosts.findIndex(post => post.id === postId);
    if (postIndex === -1) {
      return res.status(404).json({ 
        success: false, 
        error: 'Post not found' 
      });
    }

    const post = publishedPosts[postIndex];
    
    // In production, this would also delete from WordPress
    // try {
    //   await wordpressService.deletePost(post.wpPostId);
    // } catch (wpError) {
    //   logger.warn('Failed to delete from WordPress:', wpError);
    // }

    publishedPosts.splice(postIndex, 1);

    logger.info(`Deleted published post: ${post.title}`);

    res.json({ 
      success: true, 
      message: 'Post deleted successfully' 
    });
  } catch (error) {
    logger.error('Delete post error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete post' });
  }
});

/**
 * GET /api/publishing/posts/:id - Get individual post details
 */
router.get('/posts/:id', async (req, res) => {
  try {
    const postId = parseInt(req.params.id);
    
    const post = publishedPosts.find(post => post.id === postId);
    if (!post) {
      return res.status(404).json({ 
        success: false, 
        error: 'Post not found' 
      });
    }

    const response: APIResponse = {
      success: true,
      data: post
    };

    res.json(response);
  } catch (error) {
    logger.error('Get post error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch post' });
  }
});

/**
 * PUT /api/publishing/posts/:id - Update post metadata
 */
router.put('/posts/:id', async (req, res) => {
  try {
    const postId = parseInt(req.params.id);
    const updates = req.body;
    
    const postIndex = publishedPosts.findIndex(post => post.id === postId);
    if (postIndex === -1) {
      return res.status(404).json({ 
        success: false, 
        error: 'Post not found' 
      });
    }

    publishedPosts[postIndex] = {
      ...publishedPosts[postIndex],
      ...updates,
      updatedAt: new Date().toISOString()
    };

    logger.info(`Updated post metadata: ${publishedPosts[postIndex].title}`);

    res.json({ 
      success: true, 
      message: 'Post updated successfully',
      data: publishedPosts[postIndex]
    });
  } catch (error) {
    logger.error('Update post error:', error);
    res.status(500).json({ success: false, error: 'Failed to update post' });
  }
});

/**
 * POST /api/publishing/posts - Create new published post record
 */
router.post('/posts', async (req, res) => {
  try {
    const postData = req.body;
    
    const newPost = {
      id: publishedPosts.length + 1,
      ...postData,
      publishedAt: new Date().toISOString()
    };

    publishedPosts.push(newPost);

    logger.info(`Created new published post record: ${newPost.title}`);

    const response: APIResponse = {
      success: true,
      data: newPost,
      message: 'Post record created successfully'
    };

    res.status(201).json(response);
  } catch (error) {
    logger.error('Create post record error:', error);
    res.status(500).json({ success: false, error: 'Failed to create post record' });
  }
});

export default router;