import express, { Request, Response } from 'express';
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertAgentSchema, insertAgentReviewSchema, insertAgentCommentSchema } from "@shared/schema";
import { upload, processImage, getFileUrl } from "./upload";
import { sendNotificationToUser } from "./websocket";
import { analyticsService } from "./analytics";
import path from "path";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve static files from uploads directory
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Agent routes
  app.get('/api/agents', async (req, res) => {
    try {
      const { category, featured, search, limit, offset, sortBy } = req.query;
      const agents = await storage.getAgents({
        category: category as string,
        featured: featured === 'true',
        search: search as string,
        limit: limit ? parseInt(limit as string) : undefined,
        offset: offset ? parseInt(offset as string) : undefined,
        sortBy: sortBy as 'newest' | 'rating' | 'problems_solved' | 'popular',
      });
      res.json(agents);
    } catch (error) {
      console.error("Error fetching agents:", error);
      res.status(500).json({ message: "Failed to fetch agents" });
    }
  });

  app.get('/api/agents/:id', async (req, res) => {
    try {
      const agent = await storage.getAgent(req.params.id);
      if (!agent) {
        return res.status(404).json({ message: "Agent not found" });
      }
      res.json(agent);
    } catch (error) {
      console.error("Error fetching agent:", error);
      res.status(500).json({ message: "Failed to fetch agent" });
    }
  });

  app.post('/api/agents', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertAgentSchema.parse({
        ...req.body,
        creatorId: req.user.claims.sub,
      });
      const agent = await storage.createAgent(validatedData);
      res.status(201).json(agent);
    } catch (error) {
      console.error("Error creating agent:", error);
      res.status(500).json({ message: "Failed to create agent" });
    }
  });

  app.put('/api/agents/:id', isAuthenticated, async (req: any, res) => {
    try {
      const agent = await storage.getAgent(req.params.id);
      if (!agent || agent.creatorId !== req.user.claims.sub) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      const updates = insertAgentSchema.partial().parse(req.body);
      const updatedAgent = await storage.updateAgent(req.params.id, updates);
      res.json(updatedAgent);
    } catch (error) {
      console.error("Error updating agent:", error);
      res.status(500).json({ message: "Failed to update agent" });
    }
  });

  app.delete('/api/agents/:id', isAuthenticated, async (req: any, res) => {
    try {
      const agent = await storage.getAgent(req.params.id);
      if (!agent || agent.creatorId !== req.user.claims.sub) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      await storage.deleteAgent(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting agent:", error);
      res.status(500).json({ message: "Failed to delete agent" });
    }
  });

  // Agent interactions
  app.post('/api/agents/:id/interact', isAuthenticated, async (req: any, res) => {
    try {
      const { type } = req.body;
      if (!['like', 'bookmark', 'follow'].includes(type)) {
        return res.status(400).json({ message: "Invalid interaction type" });
      }

      await storage.toggleAgentInteraction(req.user.claims.sub, req.params.id, type);
      const interactions = await storage.getAgentInteractions(req.params.id);
      res.json(interactions);
    } catch (error) {
      console.error("Error toggling interaction:", error);
      res.status(500).json({ message: "Failed to toggle interaction" });
    }
  });

  app.get('/api/agents/:id/interactions', async (req, res) => {
    try {
      const interactions = await storage.getAgentInteractions(req.params.id);
      res.json(interactions);
    } catch (error) {
      console.error("Error fetching interactions:", error);
      res.status(500).json({ message: "Failed to fetch interactions" });
    }
  });

  // Reviews
  app.post('/api/agents/:id/reviews', isAuthenticated, async (req: any, res) => {
    try {
      const reviewData = insertAgentReviewSchema.parse({
        ...req.body,
        userId: req.user.claims.sub,
        agentId: req.params.id,
      });
      const review = await storage.createAgentReview(reviewData);
      res.status(201).json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  app.get('/api/agents/:id/reviews', async (req, res) => {
    try {
      const reviews = await storage.getAgentReviews(req.params.id);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  app.get('/api/agents/:id/rating', async (req, res) => {
    try {
      const rating = await storage.getAgentRating(req.params.id);
      res.json(rating);
    } catch (error) {
      console.error("Error fetching rating:", error);
      res.status(500).json({ message: "Failed to fetch rating" });
    }
  });

  // Solver Meter
  app.get('/api/solver-meter', async (req, res) => {
    try {
      const { limit } = req.query;
      const limitNumber = limit && typeof limit === 'string' ? parseInt(limit) : 10;
      const topAgents = await storage.getTopAgentsByProblemsSolved(limitNumber);
      res.json(topAgents);
    } catch (error) {
      console.error("Error fetching solver meter:", error);
      res.status(500).json({ message: "Failed to fetch solver meter data" });
    }
  });

  // Creator dashboard
  app.get('/api/creator/agents', isAuthenticated, async (req: any, res) => {
    try {
      const agents = await storage.getCreatorAgents(req.user.claims.sub);
      res.json(agents);
    } catch (error) {
      console.error("Error fetching creator agents:", error);
      res.status(500).json({ message: "Failed to fetch creator agents" });
    }
  });

  app.get('/api/creator/stats', isAuthenticated, async (req: any, res) => {
    try {
      const stats = await storage.getCreatorStats(req.user.claims.sub);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching creator stats:", error);
      res.status(500).json({ message: "Failed to fetch creator stats" });
    }
  });

  // Referral processing
  app.post('/api/referrals/process', isAuthenticated, async (req: any, res) => {
    try {
      const { referrerCode } = req.body;
      if (referrerCode) {
        await storage.processReferral(referrerCode, req.user.claims.sub);
      }
      res.json({ message: "Referral processed successfully" });
    } catch (error) {
      console.error("Error processing referral:", error);
      res.status(500).json({ message: "Failed to process referral" });
    }
  });

  app.get('/api/referrals', isAuthenticated, async (req: any, res) => {
    try {
      const referrals = await storage.getUserReferrals(req.user.claims.sub);
      res.json(referrals);
    } catch (error) {
      console.error("Error fetching referrals:", error);
      res.status(500).json({ message: "Failed to fetch referrals" });
    }
  });

  // Search endpoint
  app.get('/api/search', async (req, res) => {
    try {
      const { q } = req.query;
      if (!q) {
        return res.status(400).json({ message: "Search query required" });
      }

      const agents = await storage.getAgents({
        search: q as string,
        limit: 20,
      });
      res.json(agents);
    } catch (error) {
      console.error("Error searching:", error);
      res.status(500).json({ message: "Failed to search" });
    }
  });

  // Wallet endpoints
  app.get('/api/wallet/transactions', isAuthenticated, async (req: any, res) => {
    try {
      const transactions = await storage.getUserTransactions(req.user.claims.sub);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.post('/api/wallet/deposit', isAuthenticated, async (req: any, res) => {
    try {
      const { amount, reference } = req.body;
      await storage.addWalletTransaction(
        req.user.claims.sub,
        "deposit",
        amount,
        "Wallet deposit",
        reference
      );
      res.json({ message: "Deposit successful" });
    } catch (error) {
      console.error("Error processing deposit:", error);
      res.status(500).json({ message: "Failed to process deposit" });
    }
  });

  // Notifications
  app.get('/api/notifications', isAuthenticated, async (req: any, res) => {
    try {
      const notifications = await storage.getUserNotifications(req.user.claims.sub);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.put('/api/notifications/:id/read', isAuthenticated, async (req: any, res) => {
    try {
      await storage.markNotificationAsRead(req.params.id, req.user.claims.sub);
      res.json({ message: "Notification marked as read" });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  // Agent requests
  app.post('/api/agents/:id/request', isAuthenticated, async (req: any, res) => {
    try {
      const { message, scheduledAt, duration } = req.body;
      const request = await storage.createAgentRequest(
        req.user.claims.sub,
        req.params.id,
        message,
        scheduledAt ? new Date(scheduledAt) : undefined,
        duration
      );
      res.json(request);
    } catch (error) {
      console.error("Error creating agent request:", error);
      res.status(500).json({ message: "Failed to create agent request" });
    }
  });

  app.get('/api/requests', isAuthenticated, async (req: any, res) => {
    try {
      const requests = await storage.getUserRequests(req.user.claims.sub);
      res.json(requests);
    } catch (error) {
      console.error("Error fetching requests:", error);
      res.status(500).json({ message: "Failed to fetch requests" });
    }
  });

  app.put('/api/requests/:id/status', isAuthenticated, async (req: any, res) => {
    try {
      const { status } = req.body;
      await storage.updateRequestStatus(req.params.id, status);
      res.json({ message: "Request status updated" });
    } catch (error) {
      console.error("Error updating request status:", error);
      res.status(500).json({ message: "Failed to update request status" });
    }
  });

  // Upvotes
  app.post('/api/agents/:id/upvote', isAuthenticated, async (req: any, res) => {
    try {
      const hasUpvoted = await storage.hasUserUpvoted(req.user.claims.sub, req.params.id);

      if (hasUpvoted) {
        await storage.removeAgentUpvote(req.user.claims.sub, req.params.id);
      } else {
        await storage.addAgentUpvote({
          userId: req.user.claims.sub,
          agentId: req.params.id
        });
      }

      const count = await storage.getAgentUpvotes(req.params.id);
      res.json({ upvoted: !hasUpvoted, count: count.count });
    } catch (error) {
      console.error("Error toggling upvote:", error);
      res.status(500).json({ message: "Failed to toggle upvote" });
    }
  });

  app.get('/api/agents/:id/upvotes', async (req, res) => {
    try {
      const count = await storage.getAgentUpvotes(req.params.id);
      res.json({ count });
    } catch (error) {
      console.error("Error fetching upvotes:", error);
      res.status(500).json({ message: "Failed to fetch upvotes" });
    }
  });

  app.get('/api/agents/:id/upvoted', isAuthenticated, async (req: any, res) => {
    try {
      const upvoted = await storage.getUserUpvoted(req.user.claims.sub, req.params.id);
      res.json({ upvoted });
    } catch (error) {
      console.error("Error checking upvote status:", error);
      res.status(500).json({ message: "Failed to check upvote status" });
    }
  });

  // Comments
  app.post('/api/agents/:id/comments', isAuthenticated, async (req: any, res) => {
    try {
      const commentData = insertAgentCommentSchema.parse({
        ...req.body,
        userId: req.user.claims.sub,
        agentId: req.params.id,
      });
      const comment = await storage.createAgentComment(commentData);
      res.status(201).json(comment);
    } catch (error) {
      console.error("Error creating comment:", error);
      res.status(500).json({ message: "Failed to create comment" });
    }
  });

  app.get('/api/agents/:id/comments', async (req, res) => {
    try {
      const comments = await storage.getAgentComments(req.params.id);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  app.put('/api/comments/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { content } = req.body;
      const comment = await storage.updateAgentComment(req.params.id, req.user.claims.sub, content);
      res.json(comment);
    } catch (error) {
      console.error("Error updating comment:", error);
      res.status(500).json({ message: "Failed to update comment" });
    }
  });

  app.delete('/api/comments/:id', isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteAgentComment(req.params.id, req.user.claims.sub);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting comment:", error);
      res.status(500).json({ message: "Failed to delete comment" });
    }
  });

  // User profile endpoints
  app.get('/api/user/stats', isAuthenticated, async (req: any, res) => {
    try {
      const stats = {
        activeSessions: 0,
        totalSpent: '0.00',
        agentsUsed: 0,
        messagesSent: 0
      };
      res.json(stats);
    } catch (error) {
      console.error("Error fetching user stats:", error);
      res.status(500).json({ message: "Failed to fetch user stats" });
    }
  });

  app.get('/api/user/recent-activity', isAuthenticated, async (req: any, res) => {
    try {
      const activities = [];
      res.json(activities);
    } catch (error) {
      console.error("Error fetching recent activity:", error);
      res.status(500).json({ message: "Failed to fetch recent activity" });
    }
  });

  // File upload endpoints
  app.post('/api/upload/avatar', isAuthenticated, upload.single('avatar'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const processedPath = await processImage(req.file.path, { width: 200, height: 200 });
      const filename = path.basename(processedPath);
      const fileUrl = getFileUrl(filename);

      // Update user profile with new avatar
      await db
        .update(users)
        .set({ profileImageUrl: fileUrl })
        .where(eq(users.id, req.user.claims.sub));

      res.json({ url: fileUrl });
    } catch (error) {
      console.error("Error uploading avatar:", error);
      res.status(500).json({ message: "Failed to upload avatar" });
    }
  });

  app.post('/api/upload/agent-image', isAuthenticated, upload.single('image'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const processedPath = await processImage(req.file.path, { width: 400, height: 300 });
      const filename = path.basename(processedPath);
      const fileUrl = getFileUrl(filename);

      res.json({ url: fileUrl });
    } catch (error) {
      console.error("Error uploading agent image:", error);
      res.status(500).json({ message: "Failed to upload agent image" });
    }
  });

  // Chat
  app.get('/api/chat/:agentId/messages', isAuthenticated, async (req: any, res) => {
    try {
      const messages = await storage.getChatMessages(
        req.user.claims.sub,
        req.params.agentId
      );
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post('/api/chat/:agentId/send', isAuthenticated, async (req: any, res) => {
    try {
      const { message } = req.body;
      const newMessage = await storage.sendChatMessage(
        req.user.claims.sub,
        req.params.agentId,
        message
      );
      res.json(newMessage);
    } catch (error) {
      console.error("Error sending message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  // Analytics endpoints
  app.get('/api/analytics/overview', isAuthenticated, async (req: any, res) => {
    try {
      const analytics = await analyticsService.getFullAnalytics();
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // Leaderboards endpoints
  app.get('/api/leaderboards', async (req, res) => {
    try {
      const leaderboards = {
        topAgents: await storage.getTopAgentsByProblemsSolved(25),
        topCreators: await storage.getTopCreators(25),
        achievements: await storage.getAchievements()
      };
      res.json(leaderboards);
    } catch (error) {
      console.error("Error fetching leaderboards:", error);
      res.status(500).json({ message: "Failed to fetch leaderboards" });
    }
  });

  // Competitions endpoints
  app.get('/api/competitions', async (req, res) => {
    try {
      const competitions = {
        active: await storage.getActiveCompetitions(),
        past: await storage.getPastCompetitions()
      };
      res.json(competitions);
    } catch (error) {
      console.error("Error fetching competitions:", error);
      res.status(500).json({ message: "Failed to fetch competitions" });
    }
  });

  // Enhanced search with real-time suggestions
  app.get('/api/search/suggestions', async (req, res) => {
    try {
      const { q } = req.query;
      if (!q) {
        return res.json([]);
      }

      const suggestions = await storage.getSearchSuggestions(q as string);
      res.json(suggestions);
    } catch (error) {
      console.error("Error fetching search suggestions:", error);
      res.status(500).json({ message: "Failed to fetch suggestions" });
    }
  });

  app.get('/api/analytics/user-metrics', isAuthenticated, async (req: any, res) => {
    try {
      const metrics = await analyticsService.getUserMetrics();
      res.json(metrics);
    } catch (error) {
      console.error("Error fetching user metrics:", error);
      res.status(500).json({ message: "Failed to fetch user metrics" });
    }
  });

  app.get('/api/analytics/agent-metrics', isAuthenticated, async (req: any, res) => {
    try {
      const metrics = await analyticsService.getAgentMetrics();
      res.json(metrics);
    } catch (error) {
      console.error("Error fetching agent metrics:", error);
      res.status(500).json({ message: "Failed to fetch agent metrics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}