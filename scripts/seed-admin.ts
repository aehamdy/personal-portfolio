import mongoose from "mongoose";

import AdminModel from "@/features/admin/models/admin.model";
import {
  normalizeAdminEmail,
  hashAdminPassword,
  validateAdminPassword,
} from "@/features/admin/utils/admin-auth.utils";
import { connectToDatabase } from "@/lib/db/connection";

async function seedAdmin() {
  const emailValue = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!emailValue || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be defined in .env.");
  }

  const email = normalizeAdminEmail(emailValue);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("ADMIN_EMAIL must be a valid email address.");
  }

  if (!validateAdminPassword(password)) {
    throw new Error("ADMIN_PASSWORD must be between 12 and 128 characters.");
  }

  await connectToDatabase();

  const existingAdmin = await AdminModel.exists({ email });

  if (existingAdmin) {
    console.log(`Admin account already exists: ${email}`);
    return;
  }

  const passwordHash = await hashAdminPassword(password);

  await AdminModel.create({
    email,
    passwordHash,
    isActive: true,
    lastLoginAt: null,
  });

  console.log(`Admin account created successfully: ${email}`);
}

seedAdmin()
  .catch((error: unknown) => {
    console.error("Failed to seed admin account:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
