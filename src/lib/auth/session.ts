import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { getPrismaClient } from "@/lib/prisma";

export const ADMIN_SESSION_COOKIE = "mansafar_admin_session";
export const ADMIN_SESSION_DURATION_SECONDS = 8 * 60 * 60;

export type AdminIdentity = {
  id: string;
  email: string;
};

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function isValidToken(token: string): boolean {
  return /^[A-Za-z0-9_-]{43}$/.test(token);
}

export async function createAdminSession(
  adminUserId: string,
): Promise<{ token: string; expiresAt: Date }> {
  const prisma = getPrismaClient();
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(
    Date.now() + ADMIN_SESSION_DURATION_SECONDS * 1000,
  );

  await prisma.$transaction([
    prisma.adminSession.deleteMany({
      where: { expiresAt: { lte: new Date() } },
    }),
    prisma.adminSession.create({
      data: {
        adminUserId,
        tokenHash: hashToken(token),
        expiresAt,
      },
    }),
  ]);

  return { token, expiresAt };
}

export async function getAdminBySessionToken(
  token: string | undefined,
): Promise<AdminIdentity | null> {
  if (!token || !isValidToken(token)) {
    return null;
  }

  const prisma = getPrismaClient();
  const session = await prisma.adminSession.findUnique({
    where: { tokenHash: hashToken(token) },
    select: {
      expiresAt: true,
      adminUser: { select: { id: true, email: true } },
    },
  });

  if (!session || session.expiresAt <= new Date()) {
    return null;
  }

  return session.adminUser;
}

export async function getAdminFromCookies(): Promise<AdminIdentity | null> {
  const cookieStore = await cookies();
  return getAdminBySessionToken(
    cookieStore.get(ADMIN_SESSION_COOKIE)?.value,
  );
}

export async function deleteAdminSession(
  token: string | undefined,
): Promise<void> {
  if (!token || !isValidToken(token)) {
    return;
  }

  const prisma = getPrismaClient();
  await prisma.adminSession.deleteMany({
    where: { tokenHash: hashToken(token) },
  });
}
