import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  deleteAdminSession,
} from "@/lib/auth/session";
import { isSameOriginRequest } from "@/lib/auth/authorization";

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "This request must come from the same website." },
      { status: 403 },
    );
  }

  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  await deleteAdminSession(token);

  const response = NextResponse.json({ success: true });
  response.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    expires: new Date(0),
    maxAge: 0,
  });
  return response;
}
