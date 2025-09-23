import express, { Request, Response } from 'express';
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertAgentSchema, insertAgentReviewSchema, insertAgentCommentSchema, users } from "@shared/schema";
import { upload, processImage, getFileUrl } from "./upload";
import { sendNotificationToUser } from "./websocket";
import { analyticsService } from "./analytics";
import { flutterwaveService } from "./flutterwave";
import { db } from "./db";
import { eq } from "drizzle-orm";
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
      
      // Create notification for successful agent creation (non-blocking)
      try {
        const notification = await storage.addNotification({
          userId: req.user.claims.sub,
          title: "Agent Created Successfully!",
          message: `Your agent "${agent.title}" has been created and is now live in the marketplace.`,
          type: "agent_created",
          relatedId: agent.id,
          isRead: false,
        });
        
        // Send real-time notification
        sendNotificationToUser(req.user.claims.sub, notification);
      } catch (notificationError) {
        console.error("Error sending notification:", notificationError);
        // Continue with success response even if notification fails
      }
      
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
      
      // Create notification for successful agent update (non-blocking)
      try {
        const notification = await storage.addNotification({
          userId: req.user.claims.sub,
          title: "Agent Updated Successfully!",
          message: `Your agent "${updatedAgent.title}" has been updated and changes are now live.`,
          type: "agent_updated",
          relatedId: updatedAgent.id,
          isRead: false,
        });
        
        // Send real-time notification
        sendNotificationToUser(req.user.claims.sub, notification);
      } catch (notificationError) {
        console.error("Error sending notification:", notificationError);
        // Continue with success response even if notification fails
      }
      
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

  app.put('/api/user/update', isAuthenticated, async (req: any, res) => {
    try {
      const { firstName, lastName } = req.body;
      
      if (!firstName || !lastName) {
        return res.status(400).json({ message: "First name and last name are required" });
      }

      await db
        .update(users)
        .set({ 
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          updatedAt: new Date()
        })
        .where(eq(users.id, req.user.claims.sub));

      const updatedUser = await storage.getUser(req.user.claims.sub);
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Failed to update user" });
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

  // Clean up mock data (development only)
  app.post('/api/admin/clean-mock-data', async (req, res) => {
    try {
      if (process.env.NODE_ENV !== 'development') {
        return res.status(403).json({ message: "This endpoint is only available in development" });
      }
      
      const result = await storage.removeMockAgents();
      res.json(result);
    } catch (error) {
      console.error("Error cleaning mock data:", error);
      res.status(500).json({ message: "Failed to clean mock data: " + (error as Error).message });
    }
  });

  // Remove all agents (development only) - nuclear option
  app.post('/api/admin/remove-all-agents', async (req, res) => {
    try {
      if (process.env.NODE_ENV !== 'development') {
        return res.status(403).json({ message: "This endpoint is only available in development" });
      }
      
      const result = await db.delete(agents).returning();
      res.json({ message: `All agents removed successfully. Removed ${result.length} agents.` });
    } catch (error) {
      console.error("Error removing all agents:", error);
      res.status(500).json({ message: "Failed to remove all agents: " + (error as Error).message });
    }
  });

  // Flutterwave Payment Routes
  app.post('/api/payment/initialize', isAuthenticated, async (req: any, res) => {
    try {
      const { amount, agentId, sessionDuration } = req.body;
      const user = await storage.getUser(req.user.claims.sub);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const txRef = `NP_${Date.now()}_${req.user.claims.sub}`;
      
      const paymentData = {
        amount: parseFloat(amount),
        currency: 'NGN',
        email: user.email,
        phone_number: user.phoneNumber || '',
        name: `${user.firstName} ${user.lastName}`,
        tx_ref: txRef,
        callback_url: `${process.env.BASE_URL || 'http://localhost:5000'}/api/payment/callback`,
        return_url: `${process.env.BASE_URL || 'http://localhost:3000'}/payment/success`,
      };

      const response = await flutterwaveService.initializePayment(paymentData);
      
      // Store payment record
      await storage.createPaymentRecord({
        userId: req.user.claims.sub,
        agentId,
        amount: amount,
        currency: 'NGN',
        txRef,
        status: 'pending',
        sessionDuration: sessionDuration || null,
      });

      res.json(response);
    } catch (error) {
      console.error("Payment initialization error:", error);
      res.status(500).json({ message: "Failed to initialize payment" });
    }
  });

  app.post('/api/payment/callback', async (req, res) => {
    try {
      const { transaction_id, tx_ref, status } = req.body;

      if (status === 'successful') {
        // Verify payment
        const verification = await flutterwaveService.verifyPayment(transaction_id);
        
        if (verification.status === 'success' && verification.data.status === 'successful') {
          // Update payment record
          await storage.updatePaymentStatus(tx_ref, 'completed');
          
          // Add funds to user wallet
          const paymentRecord = await storage.getPaymentByTxRef(tx_ref);
          if (paymentRecord) {
            await storage.addWalletTransaction({
              userId: paymentRecord.userId,
              type: 'deposit',
              amount: paymentRecord.amount,
              status: 'completed',
              description: 'Flutterwave deposit',
              reference: tx_ref,
            });

            // Create agent session if applicable
            if (paymentRecord.agentId) {
              await storage.createAgentSession({
                userId: paymentRecord.userId,
                agentId: paymentRecord.agentId,
                duration: paymentRecord.sessionDuration,
                cost: paymentRecord.amount,
                paymentStatus: 'paid',
              });
            }
          }
        }
      } else {
        await storage.updatePaymentStatus(tx_ref, 'failed');
      }

      res.status(200).json({ message: 'Callback processed' });
    } catch (error) {
      console.error("Payment callback error:", error);
      res.status(500).json({ message: "Failed to process callback" });
    }
  });

  app.post('/api/payment/verify/:txRef', isAuthenticated, async (req: any, res) => {
    try {
      const { txRef } = req.params;
      const paymentRecord = await storage.getPaymentByTxRef(txRef);
      
      if (!paymentRecord || paymentRecord.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Payment not found" });
      }

      if (paymentRecord.status === 'completed') {
        return res.json({ status: 'completed', payment: paymentRecord });
      }

      // Get transaction ID from payment record for verification
      const verification = await flutterwaveService.verifyPayment(paymentRecord.transactionId);
      
      if (verification.status === 'success') {
        await storage.updatePaymentStatus(txRef, 'completed');
        res.json({ status: 'completed', payment: paymentRecord });
      } else {
        res.json({ status: paymentRecord.status, payment: paymentRecord });
      }
    } catch (error) {
      console.error("Payment verification error:", error);
      res.status(500).json({ message: "Failed to verify payment" });
    }
  });

  // Virtual Account Management
  app.post('/api/wallet/create-virtual-account', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const virtualAccountData = {
        email: user.email,
        is_permanent: true,
        tx_ref: `VA_${Date.now()}_${req.user.claims.sub}`,
        firstname: user.firstName,
        lastname: user.lastName,
        narration: `${user.firstName} ${user.lastName} - NaijaPrompt Wallet`,
      };

      const response = await flutterwaveService.createVirtualAccount(virtualAccountData);
      
      if (response.status === 'success') {
        // Store virtual account details
        await storage.storeVirtualAccount({
          userId: req.user.claims.sub,
          accountNumber: response.data.account_number,
          accountName: response.data.account_name,
          bankName: response.data.bank_name,
          reference: virtualAccountData.tx_ref,
        });
      }

      res.json(response);
    } catch (error) {
      console.error("Virtual account creation error:", error);
      res.status(500).json({ message: "Failed to create virtual account" });
    }
  });

  app.get('/api/wallet/virtual-account', isAuthenticated, async (req: any, res) => {
    try {
      const virtualAccount = await storage.getUserVirtualAccount(req.user.claims.sub);
      res.json(virtualAccount);
    } catch (error) {
      console.error("Error fetching virtual account:", error);
      res.status(500).json({ message: "Failed to fetch virtual account" });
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