/*
  Warnings:

  - You are about to drop the column `address` on the `agency` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `agency` table. All the data in the column will be lost.
  - Added the required column `name_english` to the `agency` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "bill" ADD COLUMN "CashBook_number" TEXT;
ALTER TABLE "bill" ADD COLUMN "HO_number" TEXT;
ALTER TABLE "bill" ADD COLUMN "Page_Number" TEXT;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_agency" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name_english" TEXT NOT NULL,
    "name_marathi" TEXT,
    "short_code" TEXT,
    "type" TEXT NOT NULL,
    "parent_agency_id" INTEGER,
    "address_english" TEXT,
    "address_marathi" TEXT,
    "city" TEXT,
    "state" TEXT,
    "pincode" TEXT,
    "contact_person" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "license_type" TEXT,
    "registration_number" TEXT,
    "gst_number" TEXT,
    "pan_number" TEXT,
    "bank_name" TEXT,
    "bank_account_number" TEXT,
    "bank_ifsc" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "agency_parent_agency_id_fkey" FOREIGN KEY ("parent_agency_id") REFERENCES "agency" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION
);
INSERT INTO "new_agency" ("city", "contact_person", "created_at", "email", "id", "is_active", "parent_agency_id", "phone", "pincode", "short_code", "state", "type", "updated_at") SELECT "city", "contact_person", "created_at", "email", "id", "is_active", "parent_agency_id", "phone", "pincode", "short_code", "state", "type", "updated_at" FROM "agency";
DROP TABLE "agency";
ALTER TABLE "new_agency" RENAME TO "agency";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
