import "dotenv/config";
import { prisma } from "../config/prisma.js";

try {
  const count = await prisma.user.count();
  console.log(`Database connected. Users: ${count}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
