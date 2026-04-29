-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Candidate" (
    "id" SERIAL NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "normalizedPhone" TEXT NOT NULL,
    "address" TEXT,
    "cvOriginalName" TEXT,
    "cvMimeType" TEXT,
    "cvSizeBytes" INTEGER,
    "cvStoragePath" TEXT,
    "educationEntryId" INTEGER,
    "experienceEntryId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Candidate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EducationCatalog" (
    "id" SERIAL NOT NULL,
    "value" TEXT NOT NULL,
    "normalizedValue" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EducationCatalog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExperienceCatalog" (
    "id" SERIAL NOT NULL,
    "value" TEXT NOT NULL,
    "normalizedValue" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ExperienceCatalog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Candidate_email_key" ON "Candidate"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Candidate_normalizedPhone_key" ON "Candidate"("normalizedPhone");

-- CreateIndex
CREATE UNIQUE INDEX "EducationCatalog_normalizedValue_key" ON "EducationCatalog"("normalizedValue");

-- CreateIndex
CREATE UNIQUE INDEX "ExperienceCatalog_normalizedValue_key" ON "ExperienceCatalog"("normalizedValue");

-- AddForeignKey
ALTER TABLE "Candidate" ADD CONSTRAINT "Candidate_educationEntryId_fkey" FOREIGN KEY ("educationEntryId") REFERENCES "EducationCatalog"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Candidate" ADD CONSTRAINT "Candidate_experienceEntryId_fkey" FOREIGN KEY ("experienceEntryId") REFERENCES "ExperienceCatalog"("id") ON DELETE SET NULL ON UPDATE CASCADE;
