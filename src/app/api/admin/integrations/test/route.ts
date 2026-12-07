import { NextResponse } from "next/server";
import { IntegrationProvider } from "@prisma/client";
import { requireAuth } from "@/lib/rbac";
import { verifyGoogleIntegration } from "@/lib/google/service";

export async function POST(request: Request) {
  const { errorResponse } = await requireAuth("integrations.view");
  if (errorResponse) return errorResponse;

  try {
    const { provider } = (await request.json()) as { provider: IntegrationProvider };
    if (!Object.values(IntegrationProvider).includes(provider)) {
      return NextResponse.json({ error: "Invalid provider" }, { status: 400 });
    }

    const result = await verifyGoogleIntegration(provider);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Test connection failed" },
      { status: 500 }
    );
  }
}
