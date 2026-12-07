import { NextResponse } from "next/server";
import { IntegrationProvider } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { encryptSecret } from "@/lib/crypto";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAuth("integrations.view");
  if (errorResponse) return errorResponse;

  const rows = await prisma.integrationConfig.findMany({
    orderBy: { id: "asc" },
  });

  const integrations = rows.map((r) => ({
    id: r.id,
    provider: r.provider,
    isEnabled: r.isEnabled,
    publicConfigJson: r.publicConfigJson,
    hasSecrets: Boolean(r.encryptedSecrets),
    lastCheckedAt: r.lastCheckedAt,
    lastCheckStatus: r.lastCheckStatus,
    lastCheckMessage: r.lastCheckMessage,
  }));

  return NextResponse.json({ integrations });
}

export async function PUT(request: Request) {
  const { errorResponse } = await requireAuth("integrations.edit");
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const { provider, isEnabled, publicConfigJson, serviceAccountJson } = body as {
      provider: IntegrationProvider;
      isEnabled: boolean;
      publicConfigJson: Record<string, string>;
      serviceAccountJson?: string;
    };

    if (!Object.values(IntegrationProvider).includes(provider)) {
      return NextResponse.json({ error: "Invalid provider" }, { status: 400 });
    }

    let encryptedSecrets: string | undefined;
    if (serviceAccountJson && serviceAccountJson.trim().length > 0) {
      // Validate valid JSON before encrypting
      const parsed = JSON.parse(serviceAccountJson);
      if (!parsed.client_email || !parsed.private_key) {
        return NextResponse.json(
          { error: "Service Account JSON phải chứa client_email và private_key." },
          { status: 400 }
        );
      }
      encryptedSecrets = encryptSecret(serviceAccountJson.trim());
    }

    const updated = await prisma.integrationConfig.upsert({
      where: { provider },
      update: {
        isEnabled: Boolean(isEnabled),
        publicConfigJson: publicConfigJson || {},
        ...(encryptedSecrets ? { encryptedSecrets } : {}),
      },
      create: {
        provider,
        isEnabled: Boolean(isEnabled),
        publicConfigJson: publicConfigJson || {},
        encryptedSecrets: encryptedSecrets ?? null,
      },
    });

    return NextResponse.json({
      integration: {
        id: updated.id,
        provider: updated.provider,
        isEnabled: updated.isEnabled,
        publicConfigJson: updated.publicConfigJson,
        hasSecrets: Boolean(updated.encryptedSecrets),
        lastCheckedAt: updated.lastCheckedAt,
        lastCheckStatus: updated.lastCheckStatus,
        lastCheckMessage: updated.lastCheckMessage,
      },
    });
  } catch (err) {
    console.error("Save integration error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Không thể lưu cấu hình tích hợp." },
      { status: 500 }
    );
  }
}
