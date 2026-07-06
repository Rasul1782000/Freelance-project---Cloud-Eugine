import { PrismaClient } from '@prisma/client';
async function main() {
const p = new PrismaClient();
const tests: Record<string, () => Promise<any>> = {
  users: () => p.user.findMany({ take: 1 }),
  trainerProfiles: () => p.trainerProfile.findMany({ take: 1 }),
  trainerVerifications: () => p.trainerVerification.findMany({ take: 1 }),
  trainingSessions: () => p.trainingSession.findMany({ take: 1 }),
  fitnessCategories: () => p.fitnessCategory.findMany({ take: 1 }),
  payments: () => p.payment.findMany({ take: 1 }),
  platformCommissions: () => p.platformCommission.findMany({ take: 1 }),
};
for (const [name, fn] of Object.entries(tests)) {
  try {
    const r = await fn();
    console.log(`OK ${name}: ${r.length} rows`);
  } catch (e: any) {
    console.log(`FAIL ${name}: ${e.message}`);
  }
}
await p.$disconnect();
}
main();
