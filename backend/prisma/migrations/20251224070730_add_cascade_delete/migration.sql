-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_BorrowRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "readerId" TEXT NOT NULL,
    "bookCopyId" TEXT NOT NULL,
    "borrowDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dueDate" DATETIME NOT NULL,
    "returnDate" DATETIME,
    "actualReturnDate" DATETIME,
    "renewCount" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'BORROWED',
    "fineAmount" REAL NOT NULL DEFAULT 0.0,
    "finePaid" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "BorrowRecord_readerId_fkey" FOREIGN KEY ("readerId") REFERENCES "Reader" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "BorrowRecord_bookCopyId_fkey" FOREIGN KEY ("bookCopyId") REFERENCES "BookCopy" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_BorrowRecord" ("actualReturnDate", "bookCopyId", "borrowDate", "createdAt", "dueDate", "fineAmount", "finePaid", "id", "notes", "readerId", "renewCount", "returnDate", "status", "updatedAt") SELECT "actualReturnDate", "bookCopyId", "borrowDate", "createdAt", "dueDate", "fineAmount", "finePaid", "id", "notes", "readerId", "renewCount", "returnDate", "status", "updatedAt" FROM "BorrowRecord";
DROP TABLE "BorrowRecord";
ALTER TABLE "new_BorrowRecord" RENAME TO "BorrowRecord";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
