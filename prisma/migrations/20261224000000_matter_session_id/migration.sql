-- Matter.sessionId was in schema.prisma but missing from the migrations.
ALTER TABLE "Matter" ADD COLUMN "sessionId" TEXT;
CREATE UNIQUE INDEX "Matter_sessionId_key" ON "Matter"("sessionId");
