import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAuth("roles.view");
  if (errorResponse) return errorResponse;

  const [roles, permissions] = await Promise.all([
    prisma.role.findMany({
      include: {
        permissions: { include: { permission: true } },
        _count: { select: { users: true } },
      },
      orderBy: { id: "asc" },
    }),
    prisma.permission.findMany({
      orderBy: [{ module: "asc" }, { id: "asc" }],
    }),
  ]);

  return NextResponse.json({
    roles: roles.map((r) => ({
      id: r.id,
      code: r.code,
      nameVi: r.nameVi,
      nameEn: r.nameEn,
      description: r.description,
      isSystem: r.isSystem,
      usersCount: r._count.users,
      permissionIds: r.permissions.map((p) => p.permissionId),
    })),
    permissions,
  });
}

export async function POST(request: Request) {
  const { errorResponse } = await requireAuth("roles.create");
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const role = await prisma.role.create({
      data: {
        code: String(body.code).trim().toLowerCase().replace(/[^a-z0-9_]/g, "_"),
        nameVi: String(body.nameVi || "").trim(),
        nameEn: String(body.nameEn || body.nameVi || "").trim(),
        description: body.description || null,
        permissions: {
          create: Array.isArray(body.permissionIds)
            ? body.permissionIds.map((pid: number) => ({ permissionId: Number(pid) }))
            : [],
        },
      },
    });
    return NextResponse.json({ role }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create role" },
      { status: 400 }
    );
  }
}
