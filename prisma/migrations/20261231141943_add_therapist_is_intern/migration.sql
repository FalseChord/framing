-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_therapists" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isIntern" BOOLEAN NOT NULL DEFAULT false,
    "email" TEXT,
    "note" TEXT
);
INSERT INTO "new_therapists" ("email", "id", "isActive", "name", "note") SELECT "email", "id", "isActive", "name", "note" FROM "therapists";
DROP TABLE "therapists";
ALTER TABLE "new_therapists" RENAME TO "therapists";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
