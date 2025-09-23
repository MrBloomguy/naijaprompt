import express, { Request, Response, Express } from 'express';
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated as requireAuth } from "./replitAuth";
import { insertAgentSchema, insertAgentReviewSchema, insertAgentCommentSchema, users, agents, agentInteractions, agentReviews, agentComments, agentUpvotes, agentRequests, notifications } from "@shared/schema";
import { upload, processImage, getFileUrl } from "./upload";
import { sendNotificationToUser } from "./websocket";
import { analyticsService } from "./analytics";
import { flutterwaveService } from "./flutterwave";
import { db } from "./db";
import { eq, and, desc, or } from "drizzle-orm";
import path from "path";
import { z } from "zod";
import crypto from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve static files from uploads directory
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', requireAuth, async (req: any, res) => {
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

  app.post('/api/agents', requireAuth, async (req: any, res) => {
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

  app.put('/api/agents/:id', requireAuth, async (req: any, res) => {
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

  app.delete('/api/agents/:id', requireAuth, async (req: any, res) => {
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

  // Agent interaction routes
  app.post("/api/agents/:id/interact", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { type } = req.body;
      const userId = req.user!.id;

      if (!["like", "bookmark", "follow"].includes(type)) {
        return res.status(400).json({ error: "Invalid interaction type" });
      }

      // Check if interaction already exists
      const existingInteraction = await db
        .select()
        .from(agentInteractions)
        .where(
          and(
            eq(agentInteractions.agentId, id),
            eq(agentInteractions.userId, userId),
            eq(agentInteractions.type, type)
          )
        )
        .limit(1);

      if (existingInteraction.length > 0) {
        // Remove interaction if it exists
        await db
          .delete(agentInteractions)
          .where(
            and(
              eq(agentInteractions.agentId, id),
              eq(agentInteractions.userId, userId),
              eq(agentInteractions.type, type)
            )
          );
      } else {
        // Add new interaction
        await db.insert(agentInteractions).values({
          id: crypto.randomUUID(),
          agentId: id,
          userId,
          type,
          createdAt: new Date(),
        });

        // Send notification to agent creator
        const agent = await db.select().from(agents).where(eq(agents.id, id)).limit(1);
        if (agent[0] && agent[0].creatorId !== userId) {
          await db.insert(notifications).values({
            id: crypto.randomUUID(),
            userId: agent[0].creatorId,
            type: "agent_interaction",
            title: `Agent ${type}d`,
            message: `Someone ${type}d your agent "${agent[0].title}"`,
            data: JSON.stringify({ agentId: id, interactionType: type }),
            createdAt: new Date(),
          });
        }
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error updating interaction:", error);
      res.status(500).json({ error: "Failed to update interaction" });
    }
  });

  app.get("/api/agents/:id/interactions", async (req, res) => {
    try {
      const { id } = req.params;

      const interactions = await db
        .select()
        .from(agentInteractions)
        .where(eq(agentInteractions.agentId, id));

      const likes = interactions.filter(i => i.type === "like").length;
      const bookmarks = interactions.filter(i => i.type === "bookmark").length;
      const follows = interactions.filter(i => i.type === "follow").length;

      res.json({ likes, bookmarks, follows });
    } catch (error) {
      console.error("Error fetching interactions:", error);
      res.status(500).json({ error: "Failed to fetch interactions" });
    }
  });

  // Reviews
  app.get('/api/agents/:id/rating', async (req, res) => {
    try {
      const { id } = req.params;

      const reviews = await db
        .select()
        .from(agentReviews)
        .where(eq(agentReviews.agentId, id));

      if (reviews.length === 0) {
        return res.json({ rating: 0, count: 0, averageRating: 0 });
      }

      const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
      const averageRating = totalRating / reviews.length;

      res.json({
        rating: averageRating,
        count: reviews.length,
        averageRating
      });
    } catch (error) {
      console.error("Error fetching rating:", error);
      res.status(500).json({ error: "Failed to fetch rating" });
    }
  });

  app.post("/api/agents/:id/reviews", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { rating, review } = req.body;
      const userId = req.user!.id;

      if (!rating || !review || rating < 1 || rating > 5) {
        return res.status(400).json({ error: "Invalid rating or review" });
      }

      // Check if user already reviewed this agent
      const existingReview = await db
        .select()
        .from(agentReviews)
        .where(
          and(
            eq(agentReviews.agentId, id),
            eq(agentReviews.userId, userId)
          )
        )
        .limit(1);

      if (existingReview.length > 0) {
        return res.status(400).json({ error: "You have already reviewed this agent" });
      }

      const reviewId = crypto.randomUUID();
      await db.insert(agentReviews).values({
        id: reviewId,
        agentId: id,
        userId,
        rating,
        content: review,
        createdAt: new Date(),
      });

      // Send notification to agent creator
      const agent = await db.select().from(agents).where(eq(agents.id, id)).limit(1);
      if (agent[0] && agent[0].creatorId !== userId) {
        await db.insert(notifications).values({
          id: crypto.randomUUID(),
          userId: agent[0].creatorId,
          type: "agent_review",
          title: "New Review",
          message: `Someone reviewed your agent "${agent[0].title}" with ${rating} stars`,
          data: JSON.stringify({ agentId: id, rating, reviewId }),
          createdAt: new Date(),
        });
      }

      res.status(201).json({ success: true });
    } catch (error) {
      console.error("Error creating review:", error);
      res.status(500).json({ error: "Failed to create review" });
    }
  });

  app.get('/api/agents/:id/reviews', async (req, res) => {
    try {
      const { id } = req.params;

      const reviews = await db
        .select({
          id: agentReviews.id,
          rating: agentReviews.rating,
          content: agentReviews.content,
          createdAt: agentReviews.createdAt,
          user: {
            id: users.id,
            displayName: users.displayName,
            profileImageUrl: users.profileImageUrl,
          }
        })
        .from(agentReviews)
        .leftJoin(users, eq(agentReviews.userId, users.id))
        .where(eq(agentReviews.agentId, id))
        .orderBy(desc(agentReviews.createdAt));

      res.json(reviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ error: "Failed to fetch reviews" });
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
  app.get('/api/creator/agents', requireAuth, async (req: any, res) => {
    try {
      const agents = await storage.getCreatorAgents(req.user.claims.sub);
      res.json(agents);
    } catch (error) {
      console.error("Error fetching creator agents:", error);
      res.status(500).json({ message: "Failed to fetch creator agents" });
    }
  });

  app.get('/api/creator/stats', requireAuth, async (req: any, res) => {
    try {
      const stats = await storage.getCreatorStats(req.user.claims.sub);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching creator stats:", error);
      res.status(500).json({ message: "Failed to fetch creator stats" });
    }
  });

  // Referral processing
  app.post('/api/referrals/process', requireAuth, async (req: any, res) => {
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

  app.get('/api/referrals', requireAuth, async (req: any, res) => {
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
  app.get('/api/wallet/transactions', requireAuth, async (req: any, res) => {
    try {
      const transactions = await storage.getUserTransactions(req.user.claims.sub);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.post('/api/wallet/deposit', requireAuth, async (req: any, res) => {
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

  // Notification routes
  app.get("/api/notifications", requireAuth, async (req, res) => {
    try {
      const userId = req.user!.id;

      const userNotifications = await db
        .select()
        .from(notifications)
        .where(eq(notifications.userId, userId))
        .orderBy(desc(notifications.createdAt))
        .limit(50);

      res.json(userNotifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ error: "Failed to fetch notifications" });
    }
  });

  app.put("/api/notifications/:id/read", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      // Verify notification belongs to user
      const notification = await db
        .select()
        .from(notifications)
        .where(eq(notifications.id, id))
        .limit(1);

      if (notification.length === 0 || notification[0].userId !== userId) {
        return res.status(404).json({ error: "Notification not found" });
      }

      await db
        .update(notifications)
        .set({ read: true })
        .where(eq(notifications.id, id));

      res.json({ success: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ error: "Failed to mark notification as read" });
    }
  });

  app.put("/api/notifications/read-all", requireAuth, async (req, res) => {
    try {
      const userId = req.user!.id;

      await db
        .update(notifications)
        .set({ read: true })
        .where(eq(notifications.userId, userId));

      res.json({ success: true });
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
      res.status(500).json({ error: "Failed to mark all notifications as read" });
    }
  });


  // Agent requests
  app.post('/api/agents/:id/request', requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { message } = req.body;
      const userId = req.user!.id;

      if (!message || message.trim().length === 0) {
        return res.status(400).json({ error: "Message is required" });
      }

      const requestId = crypto.randomUUID();
      await db.insert(agentRequests).values({
        id: requestId,
        agentId: id,
        userId,
        message: message.trim(),
        status: "pending",
        createdAt: new Date(),
      });

      // Send notification to agent creator
      const agent = await db.select().from(agents).where(eq(agents.id, id)).limit(1);
      if (agent[0]) {
        await db.insert(notifications).values({
          id: crypto.randomUUID(),
          userId: agent[0].creatorId,
          type: "agent_request",
          title: "New Agent Request",
          message: `Someone wants to work with your agent "${agent[0].title}"`,
          data: JSON.stringify({ agentId: id, requestId }),
          createdAt: new Date(),
        });
      }

      res.json({ success: true, requestId });
    } catch (error) {
      console.error("Error creating request:", error);
      res.status(500).json({ error: "Failed to create request" });
    }
  });

  app.get('/api/requests', requireAuth, async (req: any, res) => {
    try {
      const requests = await storage.getUserRequests(req.user.claims.sub);
      res.json(requests);
    } catch (error) {
      console.error("Error fetching requests:", error);
      res.status(500).json({ message: "Failed to fetch requests" });
    }
  });

  app.put('/api/requests/:id/status', requireAuth, async (req: any, res) => {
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
  app.post('/api/agents/:id/upvote', requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      // Check if user already upvoted
      const existingUpvote = await db
        .select()
        .from(agentUpvotes)
        .where(
          and(
            eq(agentUpvotes.agentId, id),
            eq(agentUpvotes.userId, userId)
          )
        )
        .limit(1);

      if (existingUpvote.length > 0) {
        // Remove upvote
        await db
          .delete(agentUpvotes)
          .where(
            and(
              eq(agentUpvotes.agentId, id),
              eq(agentUpvotes.userId, userId)
            )
          );
      } else {
        // Add upvote
        await db.insert(agentUpvotes).values({
          id: crypto.randomUUID(),
          agentId: id,
          userId,
          createdAt: new Date(),
        });

        // Send notification to agent creator
        const agent = await db.select().from(agents).where(eq(agents.id, id)).limit(1);
        if (agent[0] && agent[0].creatorId !== userId) {
          await db.insert(notifications).values({
            id: crypto.randomUUID(),
            userId: agent[0].creatorId,
            type: "agent_upvote",
            title: "Agent Upvoted",
            message: `Someone upvoted your agent "${agent[0].title}"`,
            data: JSON.stringify({ agentId: id }),
            createdAt: new Date(),
          });
        }
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error toggling upvote:", error);
      res.status(500).json({ error: "Failed to toggle upvote" });
    }
  });

  app.get('/api/agents/:id/upvotes', async (req, res) => {
    try {
      const { id } = req.params;

      const upvotes = await db
        .select()
        .from(agentUpvotes)
        .where(eq(agentUpvotes.agentId, id));

      res.json({ count: upvotes.length });
    } catch (error) {
      console.error("Error fetching upvotes:", error);
      res.status(500).json({ error: "Failed to fetch upvotes" });
    }
  });

  app.get('/api/agents/:id/upvoted', requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      const upvote = await db
        .select()
        .from(agentUpvotes)
        .where(
          and(
            eq(agentUpvotes.agentId, id),
            eq(agentUpvotes.userId, userId)
          )
        )
        .limit(1);

      res.json({ upvoted: upvote.length > 0 });
    } catch (error) {
      console.error("Error checking upvote status:", error);
      res.status(500).json({ error: "Failed to check upvote status" });
    }
  });

  // Comments
  app.post('/api/agents/:id/comments', requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { content } = req.body;
      const userId = req.user!.id;

      if (!content || content.trim().length === 0) {
        return res.status(400).json({ error: "Comment content is required" });
      }

      const commentId = crypto.randomUUID();
      await db.insert(agentComments).values({
        id: commentId,
        agentId: id,
        userId,
        content: content.trim(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Send notification to agent creator
      const agent = await db.select().from(agents).where(eq(agents.id, id)).limit(1);
      if (agent[0] && agent[0].creatorId !== userId) {
        await db.insert(notifications).values({
          id: crypto.randomUUID(),
          userId: agent[0].creatorId,
          type: "agent_comment",
          title: "New Comment",
          message: `Someone commented on your agent "${agent[0].title}"`,
          data: JSON.stringify({ agentId: id, commentId }),
          createdAt: new Date(),
        });
      }

      res.status(201).json({ success: true, commentId });
    } catch (error) {
      console.error("Error creating comment:", error);
      res.status(500).json({ error: "Failed to create comment" });
    }
  });

  app.get('/api/agents/:id/comments', async (req, res) => {
    try {
      const { id } = req.params;

      const comments = await db
        .select({
          id: agentComments.id,
          content: agentComments.content,
          createdAt: agentComments.createdAt,
          updatedAt: agentComments.updatedAt,
          userId: agentComments.userId,
          user: {
            id: users.id,
            firstName: users.firstName,
            profileImageUrl: users.profileImageUrl,
          }
        })
        .from(agentComments)
        .leftJoin(users, eq(agentComments.userId, users.id))
        .where(eq(agentComments.agentId, id))
        .orderBy(desc(agentComments.createdAt));

      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ error: "Failed to fetch comments" });
    }
  });

  app.put('/api/comments/:id', requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { content } = req.body;
      const userId = req.user!.id;

      if (!content || content.trim().length === 0) {
        return res.status(400).json({ error: "Comment content is required" });
      }

      // Check if user owns the comment
      const comment = await db
        .select()
        .from(agentComments)
        .where(eq(agentComments.id, id))
        .limit(1);

      if (comment.length === 0) {
        return res.status(404).json({ error: "Comment not found" });
      }

      if (comment[0].userId !== userId) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      await db
        .update(agentComments)
        .set({
          content: content.trim(),
          updatedAt: new Date(),
        })
        .where(eq(agentComments.id, id));

      res.json({ success: true });
    } catch (error) {
      console.error("Error updating comment:", error);
      res.status(500).json({ error: "Failed to update comment" });
    }
  });

  app.delete('/api/comments/:id', requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      // Check if user owns the comment
      const comment = await db
        .select()
        .from(agentComments)
        .where(eq(agentComments.id, id))
        .limit(1);

      if (comment.length === 0) {
        return res.status(404).json({ error: "Comment not found" });
      }

      if (comment[0].userId !== userId) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      await db.delete(agentComments).where(eq(agentComments.id, id));

      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting comment:", error);
      res.status(500).json({ error: "Failed to delete comment" });
    }
  });

  // User profile endpoints
  app.get('/api/user/stats', requireAuth, async (req: any, res) => {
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

  app.put('/api/user/update', requireAuth, async (req: any, res) => {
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

  app.get('/api/user/recent-activity', requireAuth, async (req: any, res) => {
    try {
      const activities = [];
      res.json(activities);
    } catch (error) {
      console.error("Error fetching recent activity:", error);
      res.status(500).json({ message: "Failed to fetch recent activity" });
    }
  });

  // File upload endpoints
  app.post('/api/upload/avatar', requireAuth, upload.single('avatar'), async (req: any, res) => {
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

  app.post('/api/upload/agent-image', requireAuth, upload.single('image'), async (req: any, res) => {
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
  app.get('/api/chat/:agentId/messages', requireAuth, async (req: any, res) => {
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

  app.post('/api/chat/:agentId/send', requireAuth, async (req: any, res) => {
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
  app.get('/api/analytics/overview', requireAuth, async (req: any, res) => {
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
  app.post('/api/payment/initialize', requireAuth, async (req: any, res) => {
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

  app.post('/api/payment/verify/:txRef', requireAuth, async (req: any, res) => {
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
  app.post('/api/wallet/create-virtual-account', requireAuth, async (req: any, res) => {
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

  app.get('/api/wallet/virtual-account', requireAuth, async (req: any, res) => {
    try {
      const virtualAccount = await storage.getUserVirtualAccount(req.user.claims.sub);
      res.json(virtualAccount);
    } catch (error) {
      console.error("Error fetching virtual account:", error);
      res.status(500).json({ message: "Failed to fetch virtual account" });
    }
  });

  app.get('/api/analytics/user-metrics', requireAuth, async (req: any, res) => {
    try {
      const metrics = await analyticsService.getUserMetrics();
      res.json(metrics);
    } catch (error) {
      console.error("Error fetching user metrics:", error);
      res.status(500).json({ message: "Failed to fetch user metrics" });
    }
  });

  app.get('/api/analytics/agent-metrics', requireAuth, async (req: any, res) => {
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