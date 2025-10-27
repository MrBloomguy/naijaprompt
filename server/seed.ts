
import { db } from "./db";
import { users, agents, agentReviews } from "../shared/schema";
import { nanoid } from "nanoid";

async function seed() {
  console.log("Starting database seed...");

  console.log("Creating creator users...");
  const creators: any = await db.insert(users).values([
    {
      id: nanoid(),
      email: "admin@naijaprompt.ng",
      firstName: "Admin",
      lastName: "NaijaPrompt",
      profileImageUrl: null,
      balance: "10000.00",
      referralCode: "ADMIN001",
      isCreator: true,
    },
  ]).returning();

  const creatorIds = creators.map((c: any) => c.id);
  console.log(`✓ Created ${creators.length} creator users`);

  console.log("Creating AI agents...");
  const agentsData = [
    // African AI Agents
    {
      id: nanoid(),
      title: "FlintAI",
      description: "FlintAI is an advanced AI assistant that helps with various tasks including conversations, problem-solving, and creative thinking. Experience intelligent conversations powered by cutting-edge AI technology.",
      category: "Personal",
      pricePerHour: "0.00",
      pricePerSession: "0.00",
      imageUrl: "/Group 23.png",
      agentUrl: "https://flintai.chat/",
      isPremium: false,
      isActive: true,
      isFeatured: true,
      creatorId: creatorIds[0],
      problemsSolved: 0,
      weeklyProblemsSolved: 0,
      responseTime: 1,
    },
    {
      id: nanoid(),
      title: "ChatATP",
      description: "ChatATP is an African-focused AI chatbot assistant designed to understand local context and provide relevant assistance. Get help with everyday tasks, questions, and conversations in a way that resonates with African users.",
      category: "Personal",
      pricePerHour: "0.00",
      pricePerSession: "0.00",
      imageUrl: "/Group 27.png",
      agentUrl: "https://chat-atp.com/home",
      isPremium: false,
      isActive: true,
      isFeatured: true,
      creatorId: creatorIds[0],
      problemsSolved: 0,
      weeklyProblemsSolved: 0,
      responseTime: 1,
    },
    {
      id: nanoid(),
      title: "LangEasy by Awarri",
      description: "LangEasy is Nigeria's first multilingual AI platform supporting African languages including Yoruba, Hausa, Igbo, and Pidgin. Translate, communicate, and preserve African languages with AI-powered assistance.",
      category: "Education",
      pricePerHour: "0.00",
      pricePerSession: "0.00",
      imageUrl: "/download.avif",
      agentUrl: "https://www.langeasy.ai/",
      isPremium: false,
      isActive: true,
      isFeatured: true,
      creatorId: creatorIds[0],
      problemsSolved: 0,
      weeklyProblemsSolved: 0,
      responseTime: 1,
    },
    {
      id: nanoid(),
      title: "Awadoc",
      description: "Your AI-powered healthcare assistant on WhatsApp. Get instant medical insights, symptom checking, and 24/7 health advice. Connect with verified doctors for consultations, medication orders, and lab tests.",
      category: "Health",
      pricePerHour: "0.00",
      pricePerSession: "0.00",
      imageUrl: "/Group 29.png",
      agentUrl: "https://www.awadoc.com/",
      isPremium: false,
      isActive: true,
      isFeatured: true,
      creatorId: creatorIds[0],
      problemsSolved: 0,
      weeklyProblemsSolved: 0,
      responseTime: 1,
    },
    {
      id: nanoid(),
      title: "Xara",
      description: "Xara is your AI banking assistant on WhatsApp. Send money, pay bills, track spending, and manage finances through simple chat conversations in English or Nigerian Pidgin. Banking made as easy as texting!",
      category: "Business",
      pricePerHour: "0.00",
      pricePerSession: "0.00",
      imageUrl: "/Group 30.png",
      agentUrl: "https://usexara.ai/",
      isPremium: false,
      isActive: true,
      isFeatured: true,
      creatorId: creatorIds[0],
      problemsSolved: 0,
      weeklyProblemsSolved: 0,
      responseTime: 1,
    },
    {
      id: nanoid(),
      title: "Lua",
      description: "Lua is an intelligent AI chat assistant designed to help with various tasks and conversations. Experience natural, helpful interactions powered by advanced AI technology. Get answers, assistance, and support whenever you need it.",
      category: "Personal",
      pricePerHour: "0.00",
      pricePerSession: "0.00",
      imageUrl: "/Group 31.png",
      agentUrl: "https://chat.heylua.ai/",
      isPremium: false,
      isActive: true,
      isFeatured: false,
      creatorId: creatorIds[0],
      problemsSolved: 0,
      weeklyProblemsSolved: 0,
      responseTime: 1,
    },
    // International AI Agents
    {
      id: nanoid(),
      title: "ChatGPT",
      description: "OpenAI's powerful conversational AI assistant. Get help with writing, analysis, coding, learning, and creative tasks. ChatGPT uses advanced language models to provide intelligent, context-aware responses.",
      category: "Personal",
      pricePerHour: "0.00",
      pricePerSession: "0.00",
      imageUrl: "/Group 33.png",
      agentUrl: "https://chat.openai.com/",
      isPremium: false,
      isActive: true,
      isFeatured: true,
      creatorId: creatorIds[0],
      problemsSolved: 0,
      weeklyProblemsSolved: 0,
      responseTime: 1,
    },
    {
      id: nanoid(),
      title: "Claude",
      description: "Anthropic's AI assistant designed to be helpful, harmless, and honest. Claude excels at tasks like analysis, writing, math, coding, and thoughtful conversations with a focus on safety and reliability.",
      category: "Personal",
      pricePerHour: "0.00",
      pricePerSession: "0.00",
      imageUrl: "/Group 34.png",
      agentUrl: "https://claude.ai/",
      isPremium: false,
      isActive: true,
      isFeatured: true,
      creatorId: creatorIds[0],
      problemsSolved: 0,
      weeklyProblemsSolved: 0,
      responseTime: 1,
    },
    {
      id: nanoid(),
      title: "Google Gemini",
      description: "Google's most capable AI model. Gemini can understand and generate text, code, images, and more. Get help with research, creative projects, productivity, and complex problem-solving.",
      category: "Personal",
      pricePerHour: "0.00",
      pricePerSession: "0.00",
      imageUrl: "/Group 35.png",
      agentUrl: "https://gemini.google.com/",
      isPremium: false,
      isActive: true,
      isFeatured: true,
      creatorId: creatorIds[0],
      problemsSolved: 0,
      weeklyProblemsSolved: 0,
      responseTime: 1,
    },
    {
      id: nanoid(),
      title: "Microsoft Copilot",
      description: "Microsoft's AI assistant integrated across Windows, Edge, and Microsoft 365. Get productivity help, creative inspiration, and intelligent assistance powered by advanced AI technology.",
      category: "Work",
      pricePerHour: "0.00",
      pricePerSession: "0.00",
      imageUrl: "/Group 39.png",
      agentUrl: "https://copilot.microsoft.com/",
      isPremium: false,
      isActive: true,
      isFeatured: false,
      creatorId: creatorIds[0],
      problemsSolved: 0,
      weeklyProblemsSolved: 0,
      responseTime: 1,
    },
    {
      id: nanoid(),
      title: "Grok",
      description: "X's AI assistant with real-time knowledge and a unique personality. Grok provides witty, informative responses and has access to up-to-date information from the X platform.",
      category: "Personal",
      pricePerHour: "0.00",
      pricePerSession: "0.00",
      imageUrl: "/Group 41.png",
      agentUrl: "https://x.ai/",
      isPremium: false,
      isActive: true,
      isFeatured: false,
      creatorId: creatorIds[0],
      problemsSolved: 0,
      weeklyProblemsSolved: 0,
      responseTime: 1,
    },
  ];

  const createdAgents: any = await db.insert(agents).values(agentsData).returning();
  console.log(`✓ Created ${createdAgents.length} AI agents`);

  console.log("Creating regular users...");
  const regularUsers: any = await db.insert(users).values([
    {
      id: nanoid(),
      email: "john@example.com",
      firstName: "John",
      lastName: "Doe",
      profileImageUrl: null,
      balance: "1500.00",
      referralCode: "JOHN123",
      isCreator: false,
    },
    {
      id: nanoid(),
      email: "jane@example.com",
      firstName: "Jane",
      lastName: "Smith",
      profileImageUrl: null,
      balance: "2000.00",
      referralCode: "JANE456",
      isCreator: false,
    },
  ]).returning();
  console.log(`✓ Created ${regularUsers.length} regular users`);

  console.log("Creating agent reviews...");
  const reviewsData = [];
  const reviewTexts = [
    "Excellent service! Very helpful and responsive.",
    "Amazing agent, solved my problem quickly.",
    "Great experience, highly recommend!",
    "Professional and knowledgeable.",
    "Very satisfied with the results.",
  ];

  for (const agent of createdAgents) {
    const numReviews = Math.floor(Math.random() * 3) + 1;
    for (let i = 0; i < numReviews; i++) {
      reviewsData.push({
        id: nanoid(),
        userId: regularUsers[i % regularUsers.length].id,
        agentId: agent.id,
        rating: Math.floor(Math.random() * 2) + 4,
        review: reviewTexts[Math.floor(Math.random() * reviewTexts.length)],
      });
    }
  }

  await db.insert(agentReviews).values(reviewsData);
  console.log(`✓ Created ${reviewsData.length} agent reviews`);

  console.log("\n✅ Database seed completed successfully!");
  console.log(`   - ${creators.length} creators`);
  console.log(`   - ${regularUsers.length} regular users`);
  console.log(`   - ${createdAgents.length} agents`);
  console.log(`   - ${reviewsData.length} reviews`);

  process.exit(0);
}

seed().catch((error) => {
  console.error("❌ Seed failed:", error);
  process.exit(1);
});
