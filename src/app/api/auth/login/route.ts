import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSession, ADMIN_SESSION_COOKIE, ADMIN_SESSION_DURATION_SECONDS } from "@/lib/auth/session";
import { isSameOriginRequest } from "@/lib/auth/authorization";
import { verifyPassword } from "@/lib/auth/password";
import { getPrismaClient } from "@/lib/prisma";

const loginSchema = z
  .object({
    email: z.email().max(254).transform((email) => email.trim().toLowerCase()),
    password: z.string().min(1).max(256),
  })
  .strict();

const MAX_ATTEMPTS = 5;
const WINDOW_MILLISECONDS = 15 * 60 * 1000;
const DUMMY_HASH = [
  "scrypt",
  32_768,
  8,
  1,
  Buffer.alloc(16).toString("base64url"),
  Buffer.alloc(64).toString("base64url"),
].join("$");

function getAttemptKey(request: NextRequest, email: string): string {
  const forwardedIp = request.headers
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  const address = forwardedIp || request.headers.get("x-real-ip") || "unknown";

  return createHash("sha256")
    .update(`${address.toLowerCase()}\n${email}`)
    .digest("hex");
}

function rateLimitedResponse(): NextResponse {
  return NextResponse.json(
    { error: "Too many sign-in attempts. Try again in 15 minutes." },
    { status: 429, headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "This request must come from the same website." },
      { status: 403 },
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 12_000) {
    return NextResponse.json(
      { error: "The sign-in request is too large." },
      { status: 413 },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Enter a valid sign-in request." },
        { status: 400 },
      );
    }

    throw error;
  }

  const parsed = loginSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter a valid email address and password." },
      { status: 400 },
    );
  }

  const { email, password } = parsed.data;
  const prisma = getPrismaClient();
  const attemptKey = getAttemptKey(request, email);
  const now = new Date();
  const windowStart = new Date(now.getTime() - WINDOW_MILLISECONDS);
  const existingAttempt = await prisma.adminLoginAttempt.findUnique({
    where: { key: attemptKey },
  });

  if (
    existingAttempt &&
    ((existingAttempt.blockedUntil &&
      existingAttempt.blockedUntil > now) ||
      (existingAttempt.windowStartedAt > windowStart &&
        existingAttempt.attempts >= MAX_ATTEMPTS))
  ) {
    return rateLimitedResponse();
  }

  const admin = await prisma.adminUser.findUnique({
    where: { email },
    select: { id: true, email: true, passwordHash: true },
  });
  const passwordMatches = await verifyPassword(
    password,
    admin?.passwordHash ?? DUMMY_HASH,
  );

  if (!admin || !passwordMatches) {
    await prisma.adminLoginAttempt.updateMany({
      where: {
        key: attemptKey,
        windowStartedAt: { lt: windowStart },
      },
      data: {
        attempts: 0,
        windowStartedAt: now,
        blockedUntil: null,
      },
    });

    const attempt = await prisma.adminLoginAttempt.upsert({
      where: { key: attemptKey },
      create: {
        key: attemptKey,
        attempts: 1,
        windowStartedAt: now,
      },
      update: { attempts: { increment: 1 } },
    });

    if (attempt.attempts >= MAX_ATTEMPTS) {
      await prisma.adminLoginAttempt.update({
        where: { key: attemptKey },
        data: {
          blockedUntil: new Date(now.getTime() + WINDOW_MILLISECONDS),
        },
      });
      return rateLimitedResponse();
    }

    return NextResponse.json(
      { error: "The email or password is incorrect." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  await prisma.adminLoginAttempt.deleteMany({ where: { key: attemptKey } });
  const session = await createAdminSession(admin.id);
  const response = NextResponse.json(
    { admin: { id: admin.id, email: admin.email } },
    { headers: { "Cache-Control": "no-store" } },
  );

  response.cookies.set(ADMIN_SESSION_COOKIE, session.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    expires: session.expiresAt,
    maxAge: ADMIN_SESSION_DURATION_SECONDS,
  });

  return response;
}
