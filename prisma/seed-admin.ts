import "dotenv/config";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { hashPassword, verifyPassword } from "../src/lib/auth/password";
import { getPrismaClient } from "../src/lib/prisma";

const ADMIN_EMAIL = "admin@gmail.com";
const passwordSchema = z.string().min(16).max(256);

class SeedConfigurationError extends Error {}

async function seedAdmin() {
  const parsedPassword = passwordSchema.safeParse(
    process.env.ADMIN_INITIAL_PASSWORD,
  );

  if (!parsedPassword.success) {
    throw new SeedConfigurationError(
      "ADMIN_INITIAL_PASSWORD must be set and contain between 16 and 256 characters.",
    );
  }

  let prisma: ReturnType<typeof getPrismaClient> | undefined;

  try {
    prisma = getPrismaClient();

    const existingAdmin = await prisma.adminUser.findUnique({
      where: { email: ADMIN_EMAIL },
    });

    if (existingAdmin) {
      console.info(
        "Administrator account already exists; password was not changed.",
      );
      return;
    }

    const passwordHash = await hashPassword(parsedPassword.data);

    try {
      const createdAdmin = await prisma.adminUser.create({
        data: { email: ADMIN_EMAIL, passwordHash },
        select: { email: true, passwordHash: true },
      });

      if (
        createdAdmin.email !== ADMIN_EMAIL ||
        !(await verifyPassword(parsedPassword.data, createdAdmin.passwordHash))
      ) {
        throw new Error("New administrator account verification failed.");
      }

      console.info("Administrator account created and password hash verified.");
    } catch (error: unknown) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        const accountAfterConflict = await prisma.adminUser.findUnique({
          where: { email: ADMIN_EMAIL },
        });

        if (accountAfterConflict) {
          console.info(
            "Administrator account already exists; password was not changed.",
          );
          return;
        }
      }

      throw error;
    }
  } finally {
    await prisma?.$disconnect();
  }
}

seedAdmin().catch((error: unknown) => {
  if (error instanceof SeedConfigurationError) {
    console.error(error.message);
  } else {
    console.error(
      "Administrator seed failed. Check DATABASE_URL, database availability, and applied migrations.",
    );
  }

  process.exitCode = 1;
});
