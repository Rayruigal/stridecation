-- CreateEnum
CREATE TYPE "RegStatus" AS ENUM ('OPEN', 'FILLING_FAST', 'LOTTERY_OPEN', 'LOTTERY_CLOSED', 'OPENS_SOON', 'SOLD_OUT', 'CANCELLED');

-- CreateEnum
CREATE TYPE "TierStatus" AS ENUM ('UPCOMING', 'OPEN', 'SOLD', 'CLOSED');

-- CreateEnum
CREATE TYPE "FillProvenance" AS ENUM ('REPORTED', 'ESTIMATED', 'INFERRED', 'CROWDSOURCED');

-- CreateEnum
CREATE TYPE "ChangeKind" AS ENUM ('PRICE', 'CAPACITY', 'STATUS', 'DEADLINE', 'LOTTERY');

-- CreateEnum
CREATE TYPE "NotifKind" AS ENUM ('PRICE', 'CAPACITY', 'DEADLINE', 'LOTTERY', 'SYSTEM');

-- CreateEnum
CREATE TYPE "SignalKind" AS ENUM ('REGISTERED', 'PRICE_PAID', 'SOLD_OUT_SEEN');

-- CreateEnum
CREATE TYPE "PostKind" AS ENUM ('GENERAL', 'STAY', 'SHAKEOUT');

-- CreateEnum
CREATE TYPE "TrainingLevel" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');

-- CreateTable
CREATE TABLE "RaceSeries" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "sport" TEXT NOT NULL DEFAULT 'marathon',
    "name" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "countryCode" VARCHAR(2) NOT NULL,
    "region" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "elevGainM" INTEGER,
    "elevProfile" JSONB,
    "blurb" TEXT,
    "weatherTypical" TEXT,
    "stayHint" TEXT,
    "tags" TEXT[],
    "website" TEXT,
    "hasScene" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RaceSeries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RaceEdition" (
    "id" TEXT NOT NULL,
    "seriesId" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "timezone" TEXT NOT NULL,
    "distanceKm" DOUBLE PRECISION NOT NULL DEFAULT 42.195,
    "regStatus" "RegStatus" NOT NULL DEFAULT 'OPENS_SOON',
    "fillPct" INTEGER NOT NULL DEFAULT 0,
    "fillProvenance" "FillProvenance" NOT NULL DEFAULT 'ESTIMATED',
    "currentPriceCents" INTEGER,
    "currency" VARCHAR(3) NOT NULL DEFAULT 'EUR',
    "tripEstCents" INTEGER,
    "registrationUrl" TEXT,
    "sourceConfig" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RaceEdition_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PriceTier" (
    "id" TEXT NOT NULL,
    "editionId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "priceCents" INTEGER NOT NULL,
    "status" "TierStatus" NOT NULL DEFAULT 'UPCOMING',
    "deadline" TIMESTAMP(3),
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "PriceTier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RaceSnapshot" (
    "id" TEXT NOT NULL,
    "editionId" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "capturedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "regStatus" "RegStatus",
    "fillPct" INTEGER,
    "fillProvenance" "FillProvenance",
    "tiers" JSONB,
    "raw" JSONB NOT NULL,

    CONSTRAINT "RaceSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RaceChangeEvent" (
    "id" TEXT NOT NULL,
    "editionId" TEXT NOT NULL,
    "kind" "ChangeKind" NOT NULL,
    "detectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "before" JSONB NOT NULL,
    "after" JSONB NOT NULL,
    "message" TEXT NOT NULL,
    "dedupeKey" TEXT NOT NULL,

    CONSTRAINT "RaceChangeEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FanoutJob" (
    "id" TEXT NOT NULL,
    "changeEventId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processedAt" TIMESTAMP(3),

    CONSTRAINT "FanoutJob_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RegistrationSignal" (
    "id" TEXT NOT NULL,
    "editionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" "SignalKind" NOT NULL,
    "priceCents" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RegistrationSignal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "image" TEXT,
    "homeAirport" VARCHAR(3),
    "locale" TEXT NOT NULL DEFAULT 'en',
    "consentEmailAlerts" BOOLEAN NOT NULL DEFAULT false,
    "emailVerified" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Follow" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "editionId" TEXT NOT NULL,
    "alertsOn" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Follow_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DocumentRequirement" (
    "id" TEXT NOT NULL,
    "editionId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "description" TEXT,
    "dueDaysBeforeRace" INTEGER NOT NULL DEFAULT 30,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "DocumentRequirement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserDocumentStatus" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "requirementId" TEXT NOT NULL,
    "done" BOOLEAN NOT NULL DEFAULT false,
    "doneAt" TIMESTAMP(3),

    CONSTRAINT "UserDocumentStatus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "editionId" TEXT,
    "changeEventId" TEXT,
    "kind" "NotifKind" NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "actionLabel" TEXT,
    "actionUrl" TEXT,
    "emailedAt" TIMESTAMP(3),
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrainingPlan" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "editionId" TEXT NOT NULL,
    "level" "TrainingLevel" NOT NULL DEFAULT 'INTERMEDIATE',
    "goalTime" TEXT,
    "weeks" INTEGER NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TrainingPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrainingSession" (
    "id" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "title" TEXT NOT NULL,
    "detail" TEXT,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "TrainingSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Post" (
    "id" TEXT NOT NULL,
    "seriesId" TEXT NOT NULL,
    "editionId" TEXT,
    "userId" TEXT NOT NULL,
    "kind" "PostKind" NOT NULL DEFAULT 'GENERAL',
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Post_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Reply" (
    "id" TEXT NOT NULL,
    "postId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Reply_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Meetup" (
    "id" TEXT NOT NULL,
    "editionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "detail" TEXT,
    "location" TEXT,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Meetup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MeetupRSVP" (
    "id" TEXT NOT NULL,
    "meetupId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "MeetupRSVP_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Report" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "targetType" TEXT NOT NULL,
    "targetId" TEXT NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),

    CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Account" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "providerAccountId" TEXT NOT NULL,
    "refresh_token" TEXT,
    "access_token" TEXT,
    "expires_at" INTEGER,
    "token_type" TEXT,
    "scope" TEXT,
    "id_token" TEXT,
    "session_state" TEXT,

    CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "sessionToken" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VerificationToken" (
    "identifier" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "RaceSeries_slug_key" ON "RaceSeries"("slug");

-- CreateIndex
CREATE INDEX "RaceSeries_region_idx" ON "RaceSeries"("region");

-- CreateIndex
CREATE INDEX "RaceEdition_date_idx" ON "RaceEdition"("date");

-- CreateIndex
CREATE INDEX "RaceEdition_regStatus_date_idx" ON "RaceEdition"("regStatus", "date");

-- CreateIndex
CREATE UNIQUE INDEX "RaceEdition_seriesId_year_key" ON "RaceEdition"("seriesId", "year");

-- CreateIndex
CREATE INDEX "PriceTier_editionId_idx" ON "PriceTier"("editionId");

-- CreateIndex
CREATE INDEX "RaceSnapshot_editionId_capturedAt_idx" ON "RaceSnapshot"("editionId", "capturedAt");

-- CreateIndex
CREATE INDEX "RaceChangeEvent_editionId_detectedAt_idx" ON "RaceChangeEvent"("editionId", "detectedAt");

-- CreateIndex
CREATE UNIQUE INDEX "RaceChangeEvent_editionId_dedupeKey_key" ON "RaceChangeEvent"("editionId", "dedupeKey");

-- CreateIndex
CREATE UNIQUE INDEX "FanoutJob_changeEventId_key" ON "FanoutJob"("changeEventId");

-- CreateIndex
CREATE INDEX "FanoutJob_status_createdAt_idx" ON "FanoutJob"("status", "createdAt");

-- CreateIndex
CREATE INDEX "RegistrationSignal_editionId_createdAt_idx" ON "RegistrationSignal"("editionId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "RegistrationSignal_editionId_userId_kind_key" ON "RegistrationSignal"("editionId", "userId", "kind");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "Follow_editionId_idx" ON "Follow"("editionId");

-- CreateIndex
CREATE UNIQUE INDEX "Follow_userId_editionId_key" ON "Follow"("userId", "editionId");

-- CreateIndex
CREATE INDEX "DocumentRequirement_editionId_idx" ON "DocumentRequirement"("editionId");

-- CreateIndex
CREATE UNIQUE INDEX "UserDocumentStatus_userId_requirementId_key" ON "UserDocumentStatus"("userId", "requirementId");

-- CreateIndex
CREATE INDEX "Notification_userId_createdAt_idx" ON "Notification"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "Notification_userId_readAt_idx" ON "Notification"("userId", "readAt");

-- CreateIndex
CREATE UNIQUE INDEX "Notification_userId_changeEventId_key" ON "Notification"("userId", "changeEventId");

-- CreateIndex
CREATE UNIQUE INDEX "TrainingPlan_userId_editionId_key" ON "TrainingPlan"("userId", "editionId");

-- CreateIndex
CREATE INDEX "TrainingSession_planId_date_idx" ON "TrainingSession"("planId", "date");

-- CreateIndex
CREATE INDEX "Post_seriesId_createdAt_idx" ON "Post"("seriesId", "createdAt");

-- CreateIndex
CREATE INDEX "Reply_postId_createdAt_idx" ON "Reply"("postId", "createdAt");

-- CreateIndex
CREATE INDEX "Meetup_editionId_startsAt_idx" ON "Meetup"("editionId", "startsAt");

-- CreateIndex
CREATE UNIQUE INDEX "MeetupRSVP_meetupId_userId_key" ON "MeetupRSVP"("meetupId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "Account_provider_providerAccountId_key" ON "Account"("provider", "providerAccountId");

-- CreateIndex
CREATE UNIQUE INDEX "Session_sessionToken_key" ON "Session"("sessionToken");

-- CreateIndex
CREATE UNIQUE INDEX "VerificationToken_token_key" ON "VerificationToken"("token");

-- CreateIndex
CREATE UNIQUE INDEX "VerificationToken_identifier_token_key" ON "VerificationToken"("identifier", "token");

-- AddForeignKey
ALTER TABLE "RaceEdition" ADD CONSTRAINT "RaceEdition_seriesId_fkey" FOREIGN KEY ("seriesId") REFERENCES "RaceSeries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PriceTier" ADD CONSTRAINT "PriceTier_editionId_fkey" FOREIGN KEY ("editionId") REFERENCES "RaceEdition"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RaceSnapshot" ADD CONSTRAINT "RaceSnapshot_editionId_fkey" FOREIGN KEY ("editionId") REFERENCES "RaceEdition"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RaceChangeEvent" ADD CONSTRAINT "RaceChangeEvent_editionId_fkey" FOREIGN KEY ("editionId") REFERENCES "RaceEdition"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FanoutJob" ADD CONSTRAINT "FanoutJob_changeEventId_fkey" FOREIGN KEY ("changeEventId") REFERENCES "RaceChangeEvent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RegistrationSignal" ADD CONSTRAINT "RegistrationSignal_editionId_fkey" FOREIGN KEY ("editionId") REFERENCES "RaceEdition"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RegistrationSignal" ADD CONSTRAINT "RegistrationSignal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Follow" ADD CONSTRAINT "Follow_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Follow" ADD CONSTRAINT "Follow_editionId_fkey" FOREIGN KEY ("editionId") REFERENCES "RaceEdition"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentRequirement" ADD CONSTRAINT "DocumentRequirement_editionId_fkey" FOREIGN KEY ("editionId") REFERENCES "RaceEdition"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserDocumentStatus" ADD CONSTRAINT "UserDocumentStatus_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserDocumentStatus" ADD CONSTRAINT "UserDocumentStatus_requirementId_fkey" FOREIGN KEY ("requirementId") REFERENCES "DocumentRequirement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_editionId_fkey" FOREIGN KEY ("editionId") REFERENCES "RaceEdition"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_changeEventId_fkey" FOREIGN KEY ("changeEventId") REFERENCES "RaceChangeEvent"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrainingPlan" ADD CONSTRAINT "TrainingPlan_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrainingPlan" ADD CONSTRAINT "TrainingPlan_editionId_fkey" FOREIGN KEY ("editionId") REFERENCES "RaceEdition"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrainingSession" ADD CONSTRAINT "TrainingSession_planId_fkey" FOREIGN KEY ("planId") REFERENCES "TrainingPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Post" ADD CONSTRAINT "Post_seriesId_fkey" FOREIGN KEY ("seriesId") REFERENCES "RaceSeries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Post" ADD CONSTRAINT "Post_editionId_fkey" FOREIGN KEY ("editionId") REFERENCES "RaceEdition"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Post" ADD CONSTRAINT "Post_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reply" ADD CONSTRAINT "Reply_postId_fkey" FOREIGN KEY ("postId") REFERENCES "Post"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reply" ADD CONSTRAINT "Reply_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Meetup" ADD CONSTRAINT "Meetup_editionId_fkey" FOREIGN KEY ("editionId") REFERENCES "RaceEdition"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Meetup" ADD CONSTRAINT "Meetup_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MeetupRSVP" ADD CONSTRAINT "MeetupRSVP_meetupId_fkey" FOREIGN KEY ("meetupId") REFERENCES "Meetup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MeetupRSVP" ADD CONSTRAINT "MeetupRSVP_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Account" ADD CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
