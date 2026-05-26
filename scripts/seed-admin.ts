import { db, usersTable } from "@workspace/db";
import { createHash } from "crypto";

function hashPassword(password: string): string {
  const salt = "udyamsetu_salt_2024";
  return createHash("sha256").update(password + salt).digest("hex");
}

async function seedAdmin() {
  try {
    const adminEmail = "admin@gmail.com";
    const adminPassword = "admin@1234";

    const existingAdmin = await db.query.usersTable.findFirst({
      where: (users, { eq }) => eq(users.email, adminEmail),
    });

    if (existingAdmin) {
      console.log("Admin user already exists.");
      return;
    }

    await db.insert(usersTable).values({
      fullName: "System Admin",
      email: adminEmail,
      mobile: "0000000000",
      passwordHash: hashPassword(adminPassword),
      role: "admin",
      village: "HQ",
      taluka: "HQ",
      district: "HQ",
      pincode: "000000",
      address: "Admin Office",
    });

    console.log("Admin seeded successfully.");
  } catch (error) {
    console.error("Error seeding admin:", error);
  }
}

seedAdmin().then(() => process.exit(0)).catch(() => process.exit(1));
