import {
  users,
  agents,
  agentInteractions,
  agentReviews,
  agentSessions,
  referrals,
  type User,
  type UpsertUser,
  type Agent,
  type InsertAgent,
  type AgentInteraction,
  type AgentReview,
  type InsertAgentReview,
  type AgentSession,
  type InsertAgentSession,
  type Referral,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and, or, ilike, count } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Agent operations
  createAgent(agent: InsertAgent): Promise<Agent>;
  getAgent(id: string): Promise<Agent | undefined>;
  getAgents(filters?: {
    category?: string;
    featured?: boolean;
    search?: string;
    limit?: number;
    offset?: number;
    sortBy?: 'newest' | 'rating' | 'problems_solved' | 'popular';
  }): Promise<Agent[]>;
  updateAgent(id: string, updates: Partial<InsertAgent>): Promise<Agent>;
  deleteAgent(id: string): Promise<void>;
  
  // Agent interactions
  toggleAgentInteraction(userId: string, agentId: string, type: 'like' | 'bookmark' | 'follow'): Promise<void>;
  getAgentInteractions(agentId: string): Promise<{ likes: number; bookmarks: number; follows: number }>;
  getUserAgentInteraction(userId: string, agentId: string, type: string): Promise<AgentInteraction | undefined>;
  
  // Reviews
  createAgentReview(review: InsertAgentReview): Promise<AgentReview>;
  getAgentReviews(agentId: string): Promise<AgentReview[]>;
  getAgentRating(agentId: string): Promise<{ rating: number; count: number }>;
  
  // Sessions
  createAgentSession(session: InsertAgentSession): Promise<AgentSession>;
  updateAgentSession(id: string, updates: Partial<InsertAgentSession>): Promise<AgentSession>;
  
  // Solver Meter
  getTopAgentsByProblemsSolved(limit?: number): Promise<Agent[]>;
  
  // Referrals
  processReferral(referrerCode: string, newUserId: string): Promise<void>;
  getUserReferrals(userId: string): Promise<Referral[]>;
  
  // Creator dashboard
  getCreatorAgents(creatorId: string): Promise<Agent[]>;
  getCreatorStats(creatorId: string): Promise<{
    totalAgents: number;
    totalEarnings: string;
    totalProblemsSolved: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async createAgent(agent: InsertAgent): Promise<Agent> {
    const [newAgent] = await db
      .insert(agents)
      .values(agent)
      .returning();
    return newAgent;
  }

  async getAgent(id: string): Promise<Agent | undefined> {
    const [agent] = await db.select().from(agents).where(eq(agents.id, id));
    return agent;
  }

  async getAgents(filters: {
    category?: string;
    featured?: boolean;
    search?: string;
    limit?: number;
    offset?: number;
    sortBy?: 'newest' | 'rating' | 'problems_solved' | 'popular';
  } = {}): Promise<Agent[]> {
    let query = db.select().from(agents).where(eq(agents.isActive, true));

    const conditions = [];
    
    if (filters.category) {
      conditions.push(eq(agents.category, filters.category));
    }
    
    if (filters.featured) {
      conditions.push(eq(agents.isFeatured, true));
    }
    
    if (filters.search) {
      conditions.push(
        or(
          ilike(agents.title, `%${filters.search}%`),
          ilike(agents.description, `%${filters.search}%`)
        )
      );
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    // Apply sorting
    switch (filters.sortBy) {
      case 'newest':
        query = query.orderBy(desc(agents.createdAt));
        break;
      case 'problems_solved':
        query = query.orderBy(desc(agents.weeklyProblemsSolved));
        break;
      case 'popular':
        query = query.orderBy(desc(agents.problemsSolved));
        break;
      default:
        query = query.orderBy(desc(agents.createdAt));
    }

    if (filters.limit) {
      query = query.limit(filters.limit);
    }
    
    if (filters.offset) {
      query = query.offset(filters.offset);
    }

    return await query;
  }

  async updateAgent(id: string, updates: Partial<InsertAgent>): Promise<Agent> {
    const [agent] = await db
      .update(agents)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(agents.id, id))
      .returning();
    return agent;
  }

  async deleteAgent(id: string): Promise<void> {
    await db.delete(agents).where(eq(agents.id, id));
  }

  async toggleAgentInteraction(userId: string, agentId: string, type: 'like' | 'bookmark' | 'follow'): Promise<void> {
    const existing = await db
      .select()
      .from(agentInteractions)
      .where(
        and(
          eq(agentInteractions.userId, userId),
          eq(agentInteractions.agentId, agentId),
          eq(agentInteractions.type, type)
        )
      );

    if (existing.length > 0) {
      await db
        .delete(agentInteractions)
        .where(eq(agentInteractions.id, existing[0].id));
    } else {
      await db
        .insert(agentInteractions)
        .values({ userId, agentId, type });
    }
  }

  async getAgentInteractions(agentId: string): Promise<{ likes: number; bookmarks: number; follows: number }> {
    const results = await db
      .select({
        type: agentInteractions.type,
        count: count(),
      })
      .from(agentInteractions)
      .where(eq(agentInteractions.agentId, agentId))
      .groupBy(agentInteractions.type);

    const interactions = { likes: 0, bookmarks: 0, follows: 0 };
    results.forEach(result => {
      if (result.type === 'like') interactions.likes = result.count;
      if (result.type === 'bookmark') interactions.bookmarks = result.count;
      if (result.type === 'follow') interactions.follows = result.count;
    });

    return interactions;
  }

  async getUserAgentInteraction(userId: string, agentId: string, type: string): Promise<AgentInteraction | undefined> {
    const [interaction] = await db
      .select()
      .from(agentInteractions)
      .where(
        and(
          eq(agentInteractions.userId, userId),
          eq(agentInteractions.agentId, agentId),
          eq(agentInteractions.type, type)
        )
      );
    return interaction;
  }

  async createAgentReview(review: InsertAgentReview): Promise<AgentReview> {
    const [newReview] = await db
      .insert(agentReviews)
      .values(review)
      .returning();
    return newReview;
  }

  async getAgentReviews(agentId: string): Promise<AgentReview[]> {
    return await db
      .select()
      .from(agentReviews)
      .where(eq(agentReviews.agentId, agentId))
      .orderBy(desc(agentReviews.createdAt));
  }

  async getAgentRating(agentId: string): Promise<{ rating: number; count: number }> {
    const result = await db
      .select({
        avgRating: sql<number>`avg(${agentReviews.rating})`,
        count: count(),
      })
      .from(agentReviews)
      .where(eq(agentReviews.agentId, agentId));

    return {
      rating: result[0]?.avgRating || 0,
      count: result[0]?.count || 0,
    };
  }

  async createAgentSession(session: InsertAgentSession): Promise<AgentSession> {
    const [newSession] = await db
      .insert(agentSessions)
      .values(session)
      .returning();
    return newSession;
  }

  async updateAgentSession(id: string, updates: Partial<InsertAgentSession>): Promise<AgentSession> {
    const [session] = await db
      .update(agentSessions)
      .set(updates)
      .where(eq(agentSessions.id, id))
      .returning();
    return session;
  }

  async getTopAgentsByProblemsSolved(limit: number = 10): Promise<Agent[]> {
    return await db
      .select()
      .from(agents)
      .where(eq(agents.isActive, true))
      .orderBy(desc(agents.weeklyProblemsSolved))
      .limit(limit);
  }

  async processReferral(referrerCode: string, newUserId: string): Promise<void> {
    const [referrer] = await db
      .select()
      .from(users)
      .where(eq(users.referralCode, referrerCode));

    if (referrer) {
      // Create referral record
      await db.insert(referrals).values({
        referrerId: referrer.id,
        referredUserId: newUserId,
        bonus: "500.00",
        status: "paid",
      });

      // Add bonus to referrer
      await db
        .update(users)
        .set({
          balance: sql`${users.balance} + 500`,
        })
        .where(eq(users.id, referrer.id));

      // Add signup bonus to new user
      await db
        .update(users)
        .set({
          balance: sql`${users.balance} + 1000`,
          referredBy: referrer.id,
        })
        .where(eq(users.id, newUserId));
    } else {
      // Just add signup bonus
      await db
        .update(users)
        .set({
          balance: sql`${users.balance} + 1000`,
        })
        .where(eq(users.id, newUserId));
    }
  }

  async getUserReferrals(userId: string): Promise<Referral[]> {
    return await db
      .select()
      .from(referrals)
      .where(eq(referrals.referrerId, userId))
      .orderBy(desc(referrals.createdAt));
  }

  async getCreatorAgents(creatorId: string): Promise<Agent[]> {
    return await db
      .select()
      .from(agents)
      .where(eq(agents.creatorId, creatorId))
      .orderBy(desc(agents.createdAt));
  }

  async getCreatorStats(creatorId: string): Promise<{
    totalAgents: number;
    totalEarnings: string;
    totalProblemsSolved: number;
  }> {
    const agentStats = await db
      .select({
        totalAgents: count(),
        totalEarnings: sql<string>`sum(${agents.totalEarnings})`,
        totalProblemsSolved: sql<number>`sum(${agents.problemsSolved})`,
      })
      .from(agents)
      .where(eq(agents.creatorId, creatorId));

    return {
      totalAgents: agentStats[0]?.totalAgents || 0,
      totalEarnings: agentStats[0]?.totalEarnings || "0.00",
      totalProblemsSolved: agentStats[0]?.totalProblemsSolved || 0,
    };
  }
}

export const storage = new DatabaseStorage();
