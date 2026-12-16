-- Create enums
CREATE TYPE "FulfilmentMethod" AS ENUM ('HOME_DELIVERY', 'STORE_PICKUP');
CREATE TYPE "ShoppingListStatus" AS ENUM ('RECEIVED', 'CONTACTED', 'FULFILLED', 'CANCELLED');
CREATE TYPE "AdminRole" AS ENUM ('OWNER', 'MANAGER', 'CATALOGUE_EDITOR');

-- Catalogue
CREATE TABLE "Category" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "description" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");
CREATE INDEX "Category_active_sortOrder_idx" ON "Category"("active", "sortOrder");

CREATE TABLE "Product" (
  "id" TEXT NOT NULL,
  "sku" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "variant" TEXT,
  "packSizes" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "unitType" TEXT,
  "searchKeywords" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "vegetarianVerified" BOOLEAN NOT NULL DEFAULT false,
  "active" BOOLEAN NOT NULL DEFAULT false,
  "categoryId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Product_sku_key" ON "Product"("sku");
CREATE INDEX "Product_categoryId_active_idx" ON "Product"("categoryId", "active");
CREATE INDEX "Product_active_vegetarianVerified_idx" ON "Product"("active", "vegetarianVerified");
CREATE INDEX "Product_name_idx" ON "Product"("name");
ALTER TABLE "Product" ADD CONSTRAINT "Product_categoryId_fkey"
  FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Shopping-list records
CREATE TABLE "ShoppingList" (
  "id" TEXT NOT NULL,
  "customerName" TEXT NOT NULL,
  "customerMobile" TEXT NOT NULL,
  "fulfilment" "FulfilmentMethod" NOT NULL,
  "status" "ShoppingListStatus" NOT NULL DEFAULT 'RECEIVED',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ShoppingList_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ShoppingList_createdAt_idx" ON "ShoppingList"("createdAt");
CREATE INDEX "ShoppingList_status_createdAt_idx" ON "ShoppingList"("status", "createdAt");

CREATE TABLE "ShoppingListItem" (
  "id" TEXT NOT NULL,
  "shoppingListId" TEXT NOT NULL,
  "productId" TEXT,
  "productName" TEXT NOT NULL,
  "selectedPackSize" TEXT,
  "quantity" INTEGER NOT NULL,
  "preferredBrandNote" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ShoppingListItem_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ShoppingListItem_shoppingListId_idx" ON "ShoppingListItem"("shoppingListId");
CREATE INDEX "ShoppingListItem_productId_idx" ON "ShoppingListItem"("productId");
ALTER TABLE "ShoppingListItem" ADD CONSTRAINT "ShoppingListItem_shoppingListId_fkey"
  FOREIGN KEY ("shoppingListId") REFERENCES "ShoppingList"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ShoppingListItem" ADD CONSTRAINT "ShoppingListItem_productId_fkey"
  FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Store configuration and admin identities (passwords remain with the auth provider)
CREATE TABLE "StoreSetting" (
  "key" TEXT NOT NULL,
  "value" TEXT NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "StoreSetting_pkey" PRIMARY KEY ("key")
);

CREATE TABLE "AdminAccount" (
  "id" TEXT NOT NULL,
  "authProviderUserId" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "role" "AdminRole" NOT NULL DEFAULT 'CATALOGUE_EDITOR',
  "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "AdminAccount_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "AdminAccount_authProviderUserId_key" ON "AdminAccount"("authProviderUserId");
CREATE UNIQUE INDEX "AdminAccount_email_key" ON "AdminAccount"("email");
CREATE INDEX "AdminAccount_active_role_idx" ON "AdminAccount"("active", "role");
