import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminApi } from "@/lib/auth/authorization";

export async function GET(request: NextRequest) {
  const authorization = await authorizeAdminApi(request);
  if (authorization.response) {
    return authorization.response;
  }

  return NextResponse.json(
    { admin: authorization.admin },
    { headers: { "Cache-Control": "no-store" } },
  );
}
