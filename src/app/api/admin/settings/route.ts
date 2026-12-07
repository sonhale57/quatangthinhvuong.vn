import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { getAllSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAuth("settings.view");
  if (errorResponse) return errorResponse;

  const settings = await getAllSiteSettings();
  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  const { errorResponse } = await requireAuth("settings.edit");
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const { group, key, valueJson } = body as {
      group: string;
      key: string;
      valueJson: Record<string, unknown>;
    };

    if (!group || !key || !valueJson) {
      return NextResponse.json({ error: "Missing group, key, or valueJson" }, { status: 400 });
    }

    const updated = await prisma.siteSetting.upsert({
      where: { key },
      update: { group, valueJson: valueJson as never },
      create: { group, key, valueJson: valueJson as never },
    });

    return NextResponse.json({ setting: updated });
  } catch (err) {
    console.error("Save settings error:", err);
    return NextResponse.json({ error: "Không thể lưu cấu hình." }, { status: 500 });
  }
}
