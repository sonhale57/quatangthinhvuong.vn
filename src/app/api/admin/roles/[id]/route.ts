import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAuth("roles.edit");
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const roleId = Number(id);
  const body = await request.json();

  try {
    const permissionIds: number[] = Array.isArray(body.permissionIds)
      ? body.permissionIds.map(Number)
      : [];

    await prisma.$transaction([
      prisma.role.update({
        where: { id: roleId },
        data: {
          nameVi: body.nameVi,
          nameEn: body.nameEn,
          description: body.description ?? null,
        },
      }),
      prisma.rolePermission.deleteMany({ where: { roleId } }),
      ...(permissionIds.length
        ? [
            prisma.rolePermission.createMany({
              data: permissionIds.map((permissionId) => ({ roleId, permissionId })),
            }),
          ]
        : []),
    ]);

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update role" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAuth("roles.delete");
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const roleId = Number(id);

  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (role.isSystem) {
    return NextResponse.json({ error: "Không thể xóa vai trò hệ thống." }, { status: 400 });
  }

  await prisma.role.delete({ where: { id: roleId } });
  return NextResponse.json({ success: true });
}
