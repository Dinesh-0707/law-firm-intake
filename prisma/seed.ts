import { config } from "dotenv";
config({ path: ".env.local" });

import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../generated/prisma/client";

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! }, { schema: "law_intake" });
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.conflictRecord.deleteMany();
  await prisma.clauseLibrary.deleteMany();

  await prisma.conflictRecord.createMany({
    data: [
      { name: "James Okafor", role: "CLIENT" },
      { name: "Priya Deshmukh", role: "CLIENT" },
      { name: "Northgate Freight Ltd", role: "CLIENT" },
      { name: "Riverside Property Group", role: "ADVERSE_PARTY" },
      { name: "Coastal Insurance plc", role: "ADVERSE_PARTY" },
      { name: "XyzCorp Holdings", role: "RELATED_PARTY" },
    ],
  });

  await prisma.clauseLibrary.createMany({
    data: [
      {
        docType: "nda",
        title: "Definitions",
        body: '"Confidential Information" means any information disclosed by either party, whether orally, in writing, or by any other means, that is designated as confidential or that reasonably should be understood to be confidential given the nature of the information and the circumstances of disclosure.',
        isDefault: true,
        sortOrder: 1,
      },
      {
        docType: "nda",
        title: "Governing Law",
        body: "This Agreement is governed by the laws of England and Wales, and the parties submit to the exclusive jurisdiction of its courts.",
        isDefault: true,
        sortOrder: 2,
      },
      {
        docType: "nda",
        title: "Term",
        body: "The obligations under this Agreement shall survive for a period of 2 years from the Effective Date, unless otherwise agreed in writing by both parties.",
        isDefault: true,
        sortOrder: 3,
      },
      {
        docType: "nda",
        title: "Confidentiality Scope",
        body: "Each party agrees to use Confidential Information solely for the purpose of evaluating the proposed business relationship, and not to disclose it to any third party without the prior written consent of the disclosing party.",
        isDefault: true,
        sortOrder: 4,
      },
    ],
  });

  console.log("Seeded conflict records and NDA clause library.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
