import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminApi } from "@/lib/auth/authorization";
import { revalidatePublicContent } from "@/lib/content";
import {
  adminResourceErrorResponse,
  deleteAdminResource,
  getAdminResource,
  isPublicContentResource,
  isAdminResource,
  parseRequestBody,
  updateAdminResource,
} from "@/lib/admin/resources";

type ResourceItemRouteContext = {
  params: Promise<{ resource: string; id: string }>;
};

function notFoundResponse() {
  return NextResponse.json({ error: "The requested resource was not found." }, {
    status: 404,
  });
}

export async function GET(
  request: NextRequest,
  context: ResourceItemRouteContext,
) {
  const authorization = await authorizeAdminApi(request);
  if (authorization.response) {
    return authorization.response;
  }

  const { resource, id } = await context.params;
  if (!isAdminResource(resource)) {
    return notFoundResponse();
  }

  try {
    return NextResponse.json(await getAdminResource(resource, id), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return adminResourceErrorResponse(error);
  }
}

export async function PATCH(
  request: NextRequest,
  context: ResourceItemRouteContext,
) {
  const authorization = await authorizeAdminApi(request, true);
  if (authorization.response) {
    return authorization.response;
  }

  const { resource, id } = await context.params;
  if (!isAdminResource(resource)) {
    return notFoundResponse();
  }

  try {
    const body = await parseRequestBody(request);
    const result = await updateAdminResource(resource, id, body);
    if (isPublicContentResource(resource)) {
      revalidatePublicContent();
    }
    return NextResponse.json(result);
  } catch (error) {
    return adminResourceErrorResponse(error);
  }
}

export async function DELETE(
  request: NextRequest,
  context: ResourceItemRouteContext,
) {
  const authorization = await authorizeAdminApi(request, true);
  if (authorization.response) {
    return authorization.response;
  }

  const { resource, id } = await context.params;
  if (!isAdminResource(resource)) {
    return notFoundResponse();
  }

  try {
    await deleteAdminResource(resource, id);
    if (isPublicContentResource(resource)) {
      revalidatePublicContent();
    }
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return adminResourceErrorResponse(error);
  }
}
