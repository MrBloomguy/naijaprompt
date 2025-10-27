import { db } from "./db";
import { users, agents, agentReviews } from "../shared/schema";
import { nanoid } from "nanoid";

async function seed() {
  console.log("Starting database seed...");

  console.log("Creating creator users...");
  const creators: any = await db.insert(users).values([
    {
      id: nanoid(),
      email: "adewale@naijaprompt.ng",
      firstName: "Adewale",
      lastName: "Okonkwo",
      profileImageUrl: null,
      balance: "5000.00",
      referralCode: "ADEWALE123",
      isCreator: true,
    },
    {
      id: nanoid(),
      email: "chioma@naijaprompt.ng",
      firstName: "Chioma",
      lastName: "Nwosu",
      profileImageUrl: null,
      balance: "8500.00",
      referralCode: "CHIOMA456",
      isCreator: true,
    },
    {
      id: nanoid(),
      email: "ibrahim@naijaprompt.ng",
      firstName: "Ibrahim",
      lastName: "Bello",
      profileImageUrl: null,
      balance: "3200.00",
      referralCode: "IBRAHIM789",
      isCreator: true,
    },
    {
      id: nanoid(),
      email: "blessing@naijaprompt.ng",
      firstName: "Blessing",
      lastName: "Okeke",
      profileImageUrl: null,
      balance: "4700.00",
      referralCode: "BLESSING321",
      isCreator: true,
    },
    {
      id: nanoid(),
      email: "emeka@naijaprompt.ng",
      firstName: "Emeka",
      lastName: "Obi",
      profileImageUrl: null,
      balance: "6100.00",
      referralCode: "EMEKA654",
      isCreator: true,
    },
  ]).returning();

  const creatorIds = creators.map((c: any) => c.id);
  console.log(`✓ Created ${creators.length} creator users`);

  console.log("Creating AI agents...");
  const agentsData = [
    {
      id: nanoid(),
      title: "NaijaStudy AI",
      description: "Your personal study companion for WAEC, JAMB, and university courses. Get explanations, practice questions, and study plans tailored to Nigerian curriculum.",
      category: "Education",
      pricePerHour: "500.00",
      pricePerSession: "300.00",
      imageUrl: "/Grittyflint-Logo-Logomark-.-color-2_1757590887427-Bg8S3rD6.png",
      agentUrl: "https://naijastudy.ai",
      isPremium: false,
      isActive: true,
      isFeatured: true,
      creatorId: creatorIds[0],
      problemsSolved: 245,
      weeklyProblemsSolved: 35,
      responseTime: 1,
    },
    {
      id: nanoid(),
      title: "Lagos Business Advisor",
      description: "AI-powered business consultant specializing in Nigerian market analysis, business registration, tax compliance, and growth strategies for SMEs.",
      category: "Business",
      pricePerHour: "2500.00",
      pricePerSession: "1500.00",
      imageUrl: "/attached_assets/FlintAI-logo_1761578594250.png",
      agentUrl: "https://businessadvisor.ng",
      isPremium: true,
      isActive: true,
      isFeatured: true,
      creatorId: creatorIds[1],
      problemsSolved: 189,
      weeklyProblemsSolved: 28,
      responseTime: 2,
    },
    {
      id: nanoid(),
      title: "Naira Investment Bot",
      description: "Smart investment assistant for Nigerian stocks, bonds, and cryptocurrency. Track NSE performance, get portfolio advice, and investment recommendations.",
      category: "Investment",
      pricePerHour: "1800.00",
      pricePerSession: "1200.00",
      imageUrl: "/attached_assets/chatatp_1761578407456.png",
      agentUrl: "https://nairainvest.ai",
      isPremium: true,
      isActive: true,
      isFeatured: true,
      creatorId: creatorIds[2],
      problemsSolved: 312,
      weeklyProblemsSolved: 42,
      responseTime: 1,
    },
    {
      id: nanoid(),
      title: "Naija Content Writer",
      description: "AI content creator for blogs, social media, and marketing materials. Understands Nigerian culture, pidgin English, and local trends. SEO-optimized content.",
      category: "Writing",
      pricePerHour: "1000.00",
      pricePerSession: "600.00",
      imageUrl: "/attached_assets/Lua_1761579382706.jpeg",
      agentUrl: "https://contentwriter.ng",
      isPremium: false,
      isActive: true,
      isFeatured: true,
      creatorId: creatorIds[1],
      problemsSolved: 378,
      weeklyProblemsSolved: 52,
      responseTime: 1,
    },
    {
      id: nanoid(),
      title: "Health Naija Bot",
      description: "Personal health assistant providing wellness tips, symptom checking, medication reminders, and health facility recommendations across Nigeria.",
      category: "Health",
      pricePerHour: "900.00",
      pricePerSession: "600.00",
      imageUrl: "/attached_assets/awadoc_1761578407457.jpeg",
      agentUrl: "https://healthnaija.ai",
      isPremium: false,
      isActive: true,
      isFeatured: false,
      creatorId: creatorIds[2],
      problemsSolved: 267,
      weeklyProblemsSolved: 38,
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