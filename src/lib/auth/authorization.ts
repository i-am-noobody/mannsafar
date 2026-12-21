import { NextRequest, NextResponse } from "next/server";
import {
  getAdminBySessionToken,
  type AdminIdentity,
  ADMIN_SESSION_COOKIE,
} from "@/lib/auth/session";

type AuthorizationResult =
  | { admin: AdminIdentity; response?: never }
  | { admin?: never; response: NextResponse };

export function isSameOriginRequest(request: NextRequest): boolean {
  const origin = request.headers.get("origin");

  if (!origin) {
    return false;
  }

  try {
    return new URL(origin).origin === request.nextUrl.origin;
  } catch (error) {
    if (error instanceof TypeError) {
      return false;
    }

    throw error;
  }
}

export async function authorizeAdminApi(
  request: NextRequest,
  mutating = false,
): Promise<AuthorizationResult> {
  if (mutating && !isSameOriginRequest(request)) {
    return {
      response: NextResponse.json(
        { error: "This request must come from the same website." },
        { status: 403 },
      ),
    };
  }

  const admin = await getAdminBySessionToken(
    request.cookies.get(ADMIN_SESSION_COOKIE)?.value,
  );

  if (!admin) {
    return {
      response: NextResponse.json(
        { error: "Authentication is required." },
        { status: 401 },
      ),
    };
  }

  return { admin };
}
