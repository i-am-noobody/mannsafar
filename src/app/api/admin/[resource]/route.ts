import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminApi } from "@/lib/auth/authorization";
import {
  adminResourceErrorResponse,
  createAdminResource,
  isAdminResource,
  listAdminResource,
  parseRequestBody,
  updateAdminResource,
} from "@/lib/admin/resources";

type ResourceRouteContext = {
  params: Promise<{ resource: string }>;
};

function notFoundResponse() {
  return NextResponse.json({ error: "The requested resource was not found." }, {
    status: 404,
  });
}

export async function GET(
  request: NextRequest,
  context: ResourceRouteContext,
) {
  const authorization = await authorizeAdminApi(request);
  if (authorization.response) {
    return authorization.response;
  }

  const { resource } = await context.params;
  if (!isAdminResource(resource)) {
    return notFoundResponse();
  }

  const page = Number(request.nextUrl.searchParams.get("page") ?? "1");
  const pageSize = Number(request.nextUrl.searchParams.get("pageSize") ?? "20");

  try {
    return NextResponse.json(
      await listAdminResource(resource, page, pageSize),
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return adminResourceErrorResponse(error);
  }
}

export async function POST(
  request: NextRequest,
  context: ResourceRouteContext,
) {
  const authorization = await authorizeAdminApi(request, true);
  if (authorization.response) {
    return authorization.response;
  }

  const { resource } = await context.params;
  if (!isAdminResource(resource)) {
    return notFoundResponse();
  }

  try {
    const body = await parseRequestBody(request);
    const result = await createAdminResource(resource, body);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return adminResourceErrorResponse(error);
  }
}

export async function PATCH(
  request: NextRequest,
  context: ResourceRouteContext,
) {
  const authorization = await authorizeAdminApi(request, true);
  if (authorization.response) {
    return authorization.response;
  }

  const { resource } = await context.params;
  if (!isAdminResource(resource)) {
    return notFoundResponse();
  }

  try {
    const body = await parseRequestBody(request);
    const result = await updateAdminResource(resource, undefined, body);
    return NextResponse.json(result);
  } catch (error) {
    return adminResourceErrorResponse(error);
  }
}
