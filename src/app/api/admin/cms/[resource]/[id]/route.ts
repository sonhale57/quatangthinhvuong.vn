import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { slugify } from "@/lib/utils";

const RESOURCE_PERM_MAP: Record<string, string> = {
  products: "products",
  posts: "posts",
  pages: "pages",
  services: "services",
  categories: "categories",
  forms: "forms",
  submissions: "forms",
  users: "users",
  faqs: "settings",
  testimonials: "settings",
  partners: "settings",
};

export async function PUT(
  request: Request,
  context: { params: Promise<{ resource: string; id: string }> }
) {
  const { resource, id } = await context.params;
  const permModule = RESOURCE_PERM_MAP[resource];
  if (!permModule) return NextResponse.json({ error: "Unknown resource" }, { status: 404 });

  const { errorResponse } = await requireAuth(`${permModule}.edit`);
  if (errorResponse) return errorResponse;

  const itemId = Number(id);
  const body = await request.json();

  try {
    let updated: unknown;
    switch (resource) {
      case "products":
        updated = await prisma.product.update({
          where: { id: itemId },
          data: {
            categoryId: body.categoryId ? Number(body.categoryId) : null,
            slug: body.slug ? slugify(body.slug) : undefined,
            comboCode: body.comboCode,
            nameVi: body.nameVi,
            nameEn: body.nameEn,
            shortNameVi: body.shortNameVi,
            shortNameEn: body.shortNameEn,
            price: body.price !== undefined ? Number(body.price) : undefined,
            jarSpecVi: body.jarSpecVi,
            jarSpecEn: body.jarSpecEn,
            designDescVi: body.designDescVi,
            designDescEn: body.designDescEn,
            itemsVi: body.itemsVi,
            itemsEn: body.itemsEn,
            heroBg: body.heroBg,
            accentColor: body.accentColor,
            themeKey: body.themeKey,
            imageUrl: body.imageUrl ?? null,
            isFeaturedHero: body.isFeaturedHero,
            status: body.status,
            seoTitleVi: body.seoTitleVi ?? null,
            seoTitleEn: body.seoTitleEn ?? null,
            seoDescVi: body.seoDescVi ?? null,
            seoDescEn: body.seoDescEn ?? null,
            answerCapsuleVi: body.answerCapsuleVi ?? null,
            answerCapsuleEn: body.answerCapsuleEn ?? null,
            noIndex: body.noIndex,
            includeInLlms: body.includeInLlms,
            sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : undefined,
          },
        });
        break;
      case "posts":
        updated = await prisma.post.update({
          where: { id: itemId },
          data: {
            categoryId: body.categoryId ? Number(body.categoryId) : null,
            slug: body.slug ? slugify(body.slug) : undefined,
            titleVi: body.titleVi,
            titleEn: body.titleEn,
            excerptVi: body.excerptVi,
            excerptEn: body.excerptEn,
            contentVi: body.contentVi,
            contentEn: body.contentEn,
            coverImage: body.coverImage ?? null,
            coverTheme: body.coverTheme,
            readTimeMinutes: body.readTimeMinutes !== undefined ? Number(body.readTimeMinutes) : undefined,
            status: body.status,
            seoTitleVi: body.seoTitleVi ?? null,
            seoTitleEn: body.seoTitleEn ?? null,
            seoDescVi: body.seoDescVi ?? null,
            seoDescEn: body.seoDescEn ?? null,
            answerCapsuleVi: body.answerCapsuleVi ?? null,
            answerCapsuleEn: body.answerCapsuleEn ?? null,
            noIndex: body.noIndex,
            includeInLlms: body.includeInLlms,
          },
        });
        break;
      case "pages":
        updated = await prisma.page.update({
          where: { id: itemId },
          data: {
            slug: body.slug ? slugify(body.slug) : undefined,
            titleVi: body.titleVi,
            titleEn: body.titleEn,
            contentVi: body.contentVi,
            contentEn: body.contentEn,
            template: body.template,
            status: body.status,
            seoTitleVi: body.seoTitleVi ?? null,
            seoTitleEn: body.seoTitleEn ?? null,
            seoDescVi: body.seoDescVi ?? null,
            seoDescEn: body.seoDescEn ?? null,
            answerCapsuleVi: body.answerCapsuleVi ?? null,
            answerCapsuleEn: body.answerCapsuleEn ?? null,
            noIndex: body.noIndex,
            includeInLlms: body.includeInLlms,
          },
        });
        break;
      case "services":
        updated = await prisma.service.update({
          where: { id: itemId },
          data: {
            categoryId: body.categoryId ? Number(body.categoryId) : null,
            slug: body.slug ? slugify(body.slug) : undefined,
            titleVi: body.titleVi,
            titleEn: body.titleEn,
            summaryVi: body.summaryVi,
            summaryEn: body.summaryEn,
            contentVi: body.contentVi,
            contentEn: body.contentEn,
            icon: body.icon,
            status: body.status,
            seoTitleVi: body.seoTitleVi ?? null,
            seoTitleEn: body.seoTitleEn ?? null,
            seoDescVi: body.seoDescVi ?? null,
            seoDescEn: body.seoDescEn ?? null,
            answerCapsuleVi: body.answerCapsuleVi ?? null,
            answerCapsuleEn: body.answerCapsuleEn ?? null,
            includeInLlms: body.includeInLlms,
            sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : undefined,
          },
        });
        break;
      case "categories":
        updated = await prisma.category.update({
          where: { id: itemId },
          data: {
            type: body.type,
            slug: body.slug ? slugify(body.slug) : undefined,
            nameVi: body.nameVi,
            nameEn: body.nameEn,
            descriptionVi: body.descriptionVi ?? null,
            descriptionEn: body.descriptionEn ?? null,
            sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : undefined,
            isActive: body.isActive,
          },
        });
        break;
      case "forms":
        updated = await prisma.form.update({
          where: { id: itemId },
          data: {
            nameVi: body.nameVi,
            nameEn: body.nameEn,
            descriptionVi: body.descriptionVi ?? null,
            descriptionEn: body.descriptionEn ?? null,
            notifyEmail: body.notifyEmail ?? null,
            isActive: body.isActive,
          },
        });
        break;
      case "submissions":
        updated = await prisma.formSubmission.update({
          where: { id: itemId },
          data: {
            status: body.status,
            internalNotes: body.internalNotes ?? null,
          },
        });
        break;
      case "users": {
        const data: Record<string, unknown> = {
          fullName: body.fullName,
          roleId: body.roleId ? Number(body.roleId) : undefined,
          isActive: body.isActive,
        };
        if (body.password && String(body.password).length >= 8) {
          data.passwordHash = await bcrypt.hash(String(body.password), 12);
        }
        updated = await prisma.user.update({
          where: { id: itemId },
          data,
          select: { id: true, email: true, fullName: true, roleId: true, isActive: true },
        });
        break;
      }
      case "faqs":
        updated = await prisma.faq.update({
          where: { id: itemId },
          data: {
            questionVi: body.questionVi,
            questionEn: body.questionEn,
            answerVi: body.answerVi,
            answerEn: body.answerEn,
            sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : undefined,
            isActive: body.isActive,
          },
        });
        break;
      default:
        return NextResponse.json({ error: "Update not supported" }, { status: 400 });
    }

    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error(`PUT /api/admin/cms/${resource}/${id} error:`, err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update item" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ resource: string; id: string }> }
) {
  const { resource, id } = await context.params;
  const permModule = RESOURCE_PERM_MAP[resource];
  if (!permModule) return NextResponse.json({ error: "Unknown resource" }, { status: 404 });

  const { user, errorResponse } = await requireAuth(`${permModule}.delete`);
  if (errorResponse) return errorResponse;

  const itemId = Number(id);

  try {
    switch (resource) {
      case "products":
        await prisma.product.delete({ where: { id: itemId } });
        break;
      case "posts":
        await prisma.post.delete({ where: { id: itemId } });
        break;
      case "pages":
        await prisma.page.delete({ where: { id: itemId } });
        break;
      case "services":
        await prisma.service.delete({ where: { id: itemId } });
        break;
      case "categories":
        await prisma.category.delete({ where: { id: itemId } });
        break;
      case "forms":
        await prisma.form.delete({ where: { id: itemId } });
        break;
      case "submissions":
        await prisma.formSubmission.delete({ where: { id: itemId } });
        break;
      case "users":
        if (itemId === user.id) {
          return NextResponse.json({ error: "Không thể tự xóa tài khoản đang đăng nhập." }, { status: 400 });
        }
        await prisma.user.delete({ where: { id: itemId } });
        break;
      case "faqs":
        await prisma.faq.delete({ where: { id: itemId } });
        break;
      default:
        return NextResponse.json({ error: "Delete not supported" }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete item" },
      { status: 400 }
    );
  }
}
