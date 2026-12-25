import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminApi } from "@/lib/auth/authorization";
import { deleteMediaAsset, MediaServiceError } from "@/lib/media/service";

type MediaRouteContext = {
  params: Promise<{ id: string }>;
};

export async function DELETE(
  request: NextRequest,
  context: MediaRouteContext,
) {
  const authorization = await authorizeAdminApi(request, true);
  if (authorization.response) {
    return authorization.response;
  }

  const { id } = await context.params;
  try {
    await deleteMediaAsset(id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (error instanceof MediaServiceError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    return NextResponse.json(
      { error: "The media asset could not be deleted." },
      { status: 500 },
    );
  }
}
