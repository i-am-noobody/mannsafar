import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isSameOriginRequest } from "@/lib/auth/authorization";
import { getPrismaClient } from "@/lib/prisma";
import { publicContactSchema } from "@/lib/validation/contact";

const SUBMISSION_LIMIT = 3;
const WINDOW_MILLISECONDS = 60 * 60 * 1000;

function getSourceKey(request: NextRequest): string {
  const forwardedIp = request.headers
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  const address = forwardedIp || request.headers.get("x-real-ip") || "unknown";

  return createHash("sha256")
    .update(address.toLowerCase())
    .digest("hex");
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
      { error: "The message is too large to submit." },
      { status: 413 },
    );
  }

  let rawBody: unknown;
  try {
    const body = await request.text();
    if (body.length > 12_000) {
      return NextResponse.json(
        { error: "The message is too large to submit." },
        { status: 413 },
      );
    }
    rawBody = JSON.parse(body) as unknown;
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Enter a valid contact request." },
        { status: 400 },
      );
    }
    throw error;
  }

  const parsed = publicContactSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Check your details and consent, then try again." },
      { status: 400 },
    );
  }

  const { name, email, phone, message, privacyConsent } = parsed.data;
  const now = new Date();
  const windowStart = new Date(now.getTime() - WINDOW_MILLISECONDS);
  const sourceKey = getSourceKey(request);
  const prisma = getPrismaClient();

  const accepted = await prisma.$transaction(async (transaction) => {
    await transaction.contactSubmissionLimit.updateMany({
      where: {
        key: sourceKey,
        windowStartedAt: { lt: windowStart },
      },
      data: {
        submissions: 0,
        windowStartedAt: now,
      },
    });

    const limit = await transaction.contactSubmissionLimit.upsert({
      where: { key: sourceKey },
      create: {
        key: sourceKey,
        submissions: 1,
        windowStartedAt: now,
      },
      update: { submissions: { increment: 1 } },
    });

    if (limit.submissions > SUBMISSION_LIMIT) {
      return false;
    }

    await transaction.contactMessage.create({
      data: { name, email, phone, message, privacyConsent },
    });
    return true;
  });

  if (!accepted) {
    return NextResponse.json(
      { error: "Please wait before sending another message." },
      { status: 429 },
    );
  }

  return NextResponse.json({ success: true }, { status: 201 });
}
