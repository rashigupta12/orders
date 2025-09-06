import { relations } from "drizzle-orm"
import { bigint, boolean, integer, pgEnum, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core"

// --- Business Logic Tables ---

// Enums
export const orderStatusEnum = pgEnum("order_status", ["CREATED", "PROCESSING", "DELIVERED", "CANCELED"])
export const userRolesEnum = pgEnum("user_role", ["ADMIN", "SALESPERSON"])

// Update the users table to include email and verification fields
export const users = pgTable("users", {
  id: bigint("id", { mode: "bigint" }).primaryKey().generatedByDefaultAsIdentity(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(), // Add email field
  passwordHash: text("password_hash").notNull(),
  role: userRolesEnum("role").notNull().default("SALESPERSON"),
  isEmailVerified: boolean("is_email_verified").default(false).notNull(), // Email verification status
  isFirstLogin: boolean("is_first_login").default(true).notNull(), // Track first login
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  flag: text("flag").default("1")
})

// Add OTP verification table
export const otpVerifications = pgTable("otp_verifications", {
  id: bigint("id", { mode: "bigint" }).primaryKey().generatedByDefaultAsIdentity(),
  userId: bigint("user_id", { mode: "bigint" }).notNull().references(() => users.id, { onDelete: "cascade" }),
  otp: text("otp").notNull(),
  expiresAt: timestamp("expires_at", { mode: "date" }).notNull(),
  isUsed: boolean("is_used").default(false).notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
})


// Extended user details
export const userDetails = pgTable("user_details", {
  userId: bigint("user_id", { mode: "bigint" }).notNull().primaryKey().references(() => users.id, { onDelete: "cascade" }),
  fullName: text("full_name"),
  phoneNumber: text("phone_number"),
  aadharCardNumber: text("aadhar_card_number"),
})

// --- NextAuth.js Tables ---

// These tables are required for NextAuth.js to handle sessions and accounts.
export const accounts = pgTable("accounts", {
  userId: bigint("user_id", { mode: "bigint" }).notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").$type<"oauth" | "oidc" | "email">().notNull(),
  provider: text("provider").notNull(),
  providerAccountId: text("provider_account_id").notNull(),
  refreshToken: text("refresh_token"),
  accessToken: text("access_token"),
  expiresAt: integer("expires_at"),
  tokenType: text("token_type"),
  scope: text("scope"),
  idToken: text("id_token"),
  sessionState: text("session_state"),
}, (account) => ({
  compoundKey: primaryKey(account.provider, account.providerAccountId),
}));

export const sessions = pgTable("sessions", {
  sessionToken: text("session_token").notNull().primaryKey(),
  userId: bigint("user_id", { mode: "bigint" }).notNull().references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable("verification_tokens", {
  identifier: text("identifier").notNull(),
  token: text("token").notNull(),
  expires: timestamp("expires", { mode: "date" }).notNull(),
}, (vt) => ({
  compoundKey: primaryKey(vt.identifier, vt.token),
}));

// Customers table
export const customers = pgTable("customers", {
  id: bigint("id", { mode: "bigint" }).primaryKey().generatedByDefaultAsIdentity(),
  name: text("name").notNull(),
  address: text("address"),
  phoneNumber: text("phone_number"),
  email: text("email"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
})

// Customer visiting cards table
export const customerVisitingCards = pgTable("customer_visiting_cards", {
  id: bigint("id", { mode: "bigint" }).primaryKey().generatedByDefaultAsIdentity(),
  customerId: bigint("customer_id", { mode: "bigint" })
    .notNull()
    .references(() => customers.id, { onDelete: "cascade" }),
  imageUrl: text("image_url").notNull(),
  uploadedAt: timestamp("uploaded_at", { mode: "date" }).defaultNow().notNull(),
})

// Products table
export const products = pgTable("products", {
  id: bigint("id", { mode: "bigint" }).primaryKey().generatedByDefaultAsIdentity(),
  name: text("name").notNull(),
  description: text("description"),
  mainImageUrl: text("main_image_url").notNull().unique(),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
})

// Orders table with unique order number
export const orders = pgTable("orders", {
  id: bigint("id", { mode: "bigint" }).primaryKey().generatedByDefaultAsIdentity(),
  orderNumber: text("order_number").notNull().unique(),
  customerId: bigint("customer_id", { mode: "bigint" })
    .notNull()
    .references(() => customers.id, { onDelete: "cascade" }),
  salespersonId: bigint("salesperson_id", { mode: "bigint" })
    .notNull()
    .references(() => users.id, { onDelete: "set null" }), // Links to the user who created the order
  notes: text("notes"),
  audioUrl: text("audio_url"),
  status: orderStatusEnum("status").default("CREATED").notNull(),
  billNumber: text("bill_number"),
  transportName: text("transport_name"),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
})

// Junction table for orders and products.
export const orderItems = pgTable("order_items", {
  id: bigint("id", { mode: "bigint" }).primaryKey().generatedByDefaultAsIdentity(),
  orderId: bigint("order_id", { mode: "bigint" })
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: bigint("product_id", { mode: "bigint" })
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  quantity: integer("quantity").notNull(),
  remark: text("remark"), // e.g., "size 32 only"
})

// Table for bill photos
export const billPhotos = pgTable("bill_photos", {
  id: bigint("id", { mode: "bigint" }).primaryKey().generatedByDefaultAsIdentity(),
  orderId: bigint("order_id", { mode: "bigint" })
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  imageUrl: text("image_url").notNull(),
  uploadedAt: timestamp("uploaded_at", { mode: "date" }).defaultNow().notNull(),
})

// --- Relations ---

export const otpVerificationsRelations = relations(otpVerifications, ({ one }) => ({
  user: one(users, {
    fields: [otpVerifications.userId],
    references: [users.id],
  }),
}))

// Update users relations
export const usersRelations = relations(users, ({ one, many }) => ({
  details: one(userDetails, {
    fields: [users.id],
    references: [userDetails.userId],
  }),
  accounts: many(accounts),
  sessions: many(sessions),
  otpVerifications: many(otpVerifications), // Add OTP relation
}))

// Add types
export type OtpVerification = typeof otpVerifications.$inferSelect
export type NewOtpVerification = typeof otpVerifications.$inferInsert


export const userDetailsRelations = relations(userDetails, ({ one }) => ({
  user: one(users, {
    fields: [userDetails.userId],
    references: [users.id],
  }),
}))

export const customersRelations = relations(customers, ({ many }) => ({
  visitingCards: many(customerVisitingCards),
  orders: many(orders),
}))

export const customerVisitingCardsRelations = relations(customerVisitingCards, ({ one }) => ({
  customer: one(customers, {
    fields: [customerVisitingCards.customerId],
    references: [customers.id],
  }),
}))

export const productsRelations = relations(products, ({ many }) => ({
  orderItems: many(orderItems),
}))

export const ordersRelations = relations(orders, ({ one, many }) => ({
  customer: one(customers, {
    fields: [orders.customerId],
    references: [customers.id],
  }),
  salesperson: one(users, {
    fields: [orders.salespersonId],
    references: [users.id],
  }),
  items: many(orderItems),
  billPhotos: many(billPhotos),
}))

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}))

export const billPhotosRelations = relations(billPhotos, ({ one }) => ({
  order: one(orders, {
    fields: [billPhotos.orderId],
    references: [orders.id],
  }),
}))

// --- Type definitions ---
export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert

export type UserDetail = typeof userDetails.$inferSelect
export type NewUserDetail = typeof userDetails.$inferInsert

export type Customer = typeof customers.$inferSelect
export type NewCustomer = typeof customers.$inferInsert

export type CustomerVisitingCard = typeof customerVisitingCards.$inferSelect
export type NewCustomerVisitingCard = typeof customerVisitingCards.$inferInsert

export type Product = typeof products.$inferSelect
export type NewProduct = typeof products.$inferInsert

export type Order = typeof orders.$inferSelect
export type NewOrder = typeof orders.$inferInsert

export type OrderItem = typeof orderItems.$inferSelect
export type NewOrderItem = typeof orderItems.$inferInsert

export type BillPhoto = typeof billPhotos.$inferSelect
export type NewBillPhoto = typeof billPhotos.$inferInsert

export type OrderStatus = "CREATED" | "PROCESSING" | "DELIVERED" | "CANCELED"
export type UserRole = "ADMIN" | "SALESPERSON"
