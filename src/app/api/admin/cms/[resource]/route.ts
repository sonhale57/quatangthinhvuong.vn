import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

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

export async function GET(
  request: Request,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  const permModule = RESOURCE_PERM_MAP[resource];
  if (!permModule) {
    return NextResponse.json({ error: "Unknown CMS resource" }, { status: 404 });
  }

  const { errorResponse } = await requireAuth(`${permModule}.view`);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") || 10)));
  const search = (searchParams.get("search") || "").trim();
  const status = (searchParams.get("status") || "").trim();
  const type = (searchParams.get("type") || "").trim();
  const skip = (page - 1) * pageSize;

  try {
    let items: unknown[] = [];
    let total = 0;

    switch (resource) {
      case "products": {
        const where: Record<string, unknown> = {};
        if (status && status !== "ALL") where.status = status;
        if (search) {
          where.OR = [
            { nameVi: { contains: search } },
            { nameEn: { contains: search } },
            { comboCode: { contains: search } },
          ];
        }
        [items, total] = await Promise.all([
          prisma.product.findMany({
            where,
            include: { category: { select: { id: true, nameVi: true, nameEn: true } } },
            orderBy: [{ sortOrder: "asc" }, { id: "desc" }],
            skip,
            take: pageSize,
          }),
          prisma.product.count({ where }),
        ]);
        break;
      }
      case "posts": {
        const where: Record<string, unknown> = {};
        if (status && status !== "ALL") where.status = status;
        if (search) {
          where.OR = [
            { titleVi: { contains: search } },
            { titleEn: { contains: search } },
            { slug: { contains: search } },
          ];
        }
        [items, total] = await Promise.all([
          prisma.post.findMany({
            where,
            include: {
              category: { select: { id: true, nameVi: true, nameEn: true } },
              author: { select: { id: true, fullName: true } },
            },
            orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
            skip,
            take: pageSize,
          }),
          prisma.post.count({ where }),
        ]);
        break;
      }
      case "pages": {
        const where: Record<string, unknown> = {};
        if (status && status !== "ALL") where.status = status;
        if (search) {
          where.OR = [
            { titleVi: { contains: search } },
            { titleEn: { contains: search } },
            { slug: { contains: search } },
          ];
        }
        [items, total] = await Promise.all([
          prisma.page.findMany({ where, orderBy: { id: "desc" }, skip, take: pageSize }),
          prisma.page.count({ where }),
        ]);
        break;
      }
      case "services": {
        const where: Record<string, unknown> = {};
        if (status && status !== "ALL") where.status = status;
        if (search) {
          where.OR = [{ titleVi: { contains: search } }, { titleEn: { contains: search } }];
        }
        [items, total] = await Promise.all([
          prisma.service.findMany({
            where,
            include: { category: { select: { id: true, nameVi: true, nameEn: true } } },
            orderBy: [{ sortOrder: "asc" }, { id: "desc" }],
            skip,
            take: pageSize,
          }),
          prisma.service.count({ where }),
        ]);
        break;
      }
      case "categories": {
        const where: Record<string, unknown> = {};
        if (type && type !== "ALL") where.type = type;
        if (search) {
          where.OR = [
            { nameVi: { contains: search } },
            { nameEn: { contains: search } },
            { slug: { contains: search } },
          ];
        }
        [items, total] = await Promise.all([
          prisma.category.findMany({
            where,
            orderBy: [{ type: "asc" }, { sortOrder: "asc" }],
            skip,
            take: pageSize,
          }),
          prisma.category.count({ where }),
        ]);
        break;
      }
      case "forms": {
        const where: Record<string, unknown> = search
          ? { OR: [{ nameVi: { contains: search } }, { code: { contains: search } }] }
          : {};
        [items, total] = await Promise.all([
          prisma.form.findMany({
            where,
            include: { _count: { select: { submissions: true } } },
            orderBy: { id: "desc" },
            skip,
            take: pageSize,
          }),
          prisma.form.count({ where }),
        ]);
        break;
      }
      case "submissions": {
        const where: Record<string, unknown> = {};
        if (status && status !== "ALL") where.status = status;
        if (search) {
          where.OR = [
            { contactName: { contains: search } },
            { contactPhone: { contains: search } },
            { companyName: { contains: search } },
          ];
        }
        [items, total] = await Promise.all([
          prisma.formSubmission.findMany({
            where,
            include: { form: { select: { code: true, nameVi: true } } },
            orderBy: { createdAt: "desc" },
            skip,
            take: pageSize,
          }),
          prisma.formSubmission.count({ where }),
        ]);
        break;
      }
      case "users": {
        const where: Record<string, unknown> = search
          ? { OR: [{ fullName: { contains: search } }, { email: { contains: search } }] }
          : {};
        const [rawUsers, count] = await Promise.all([
          prisma.user.findMany({
            where,
            select: {
              id: true,
              email: true,
              fullName: true,
              avatarUrl: true,
              roleId: true,
              isActive: true,
              lastLoginAt: true,
              createdAt: true,
              role: { select: { id: true, code: true, nameVi: true, nameEn: true } },
            },
            orderBy: { id: "desc" },
            skip,
            take: pageSize,
          }),
          prisma.user.count({ where }),
        ]);
        items = rawUsers;
        total = count;
        break;
      }
      case "faqs": {
        [items, total] = await Promise.all([
          prisma.faq.findMany({ orderBy: { sortOrder: "asc" }, skip, take: pageSize }),
          prisma.faq.count(),
        ]);
        break;
      }
      case "testimonials": {
        [items, total] = await Promise.all([
          prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" }, skip, take: pageSize }),
          prisma.testimonial.count(),
        ]);
        break;
      }
      case "partners": {
        [items, total] = await Promise.all([
          prisma.partnerLogo.findMany({ orderBy: { sortOrder: "asc" }, skip, take: pageSize }),
          prisma.partnerLogo.count(),
        ]);
        break;
      }
    }

    return NextResponse.json({
      items,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    });
  } catch (err) {
    console.error(`GET /api/admin/cms/${resource} error:`, err);
    return NextResponse.json({ error: "Database query failed" }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  const permModule = RESOURCE_PERM_MAP[resource];
  if (!permModule) {
    return NextResponse.json({ error: "Unknown CMS resource" }, { status: 404 });
  }

  const { user, errorResponse } = await requireAuth(`${permModule}.create`);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    let created: unknown;

    switch (resource) {
      case "products": {
        created = await prisma.product.create({
          data: {
            categoryId: body.categoryId ? Number(body.categoryId) : null,
            slug: body.slug ? slugify(body.slug) : slugify(body.nameVi || `product-${Date.now()}`),
            comboCode: body.comboCode || "COMBO",
            nameVi: body.nameVi,
            nameEn: body.nameEn || body.nameVi,
            shortNameVi: body.shortNameVi || body.nameVi,
            shortNameEn: body.shortNameEn || body.nameEn || body.nameVi,
            price: Number(body.price || 0),
            jarSpecVi: body.jarSpecVi || "",
            jarSpecEn: body.jarSpecEn || body.jarSpecVi || "",
            designDescVi: body.designDescVi || "",
            designDescEn: body.designDescEn || body.designDescVi || "",
            itemsVi: Array.isArray(body.itemsVi) ? body.itemsVi : [],
            itemsEn: Array.isArray(body.itemsEn) ? body.itemsEn : Array.isArray(body.itemsVi) ? body.itemsVi : [],
            heroBg: body.heroBg || "#8B1E24",
            accentColor: body.accentColor || "#E5C168",
            themeKey: body.themeKey || "peacock-red",
            imageUrl: body.imageUrl || null,
            isFeaturedHero: body.isFeaturedHero ?? true,
            status: body.status || "PUBLISHED",
            seoTitleVi: body.seoTitleVi || null,
            seoTitleEn: body.seoTitleEn || null,
            seoDescVi: body.seoDescVi || null,
            seoDescEn: body.seoDescEn || null,
            answerCapsuleVi: body.answerCapsuleVi || null,
            answerCapsuleEn: body.answerCapsuleEn || null,
            noIndex: Boolean(body.noIndex),
            includeInLlms: body.includeInLlms ?? true,
            sortOrder: Number(body.sortOrder || 0),
          },
        });
        break;
      }
      case "posts": {
        created = await prisma.post.create({
          data: {
            categoryId: body.categoryId ? Number(body.categoryId) : null,
            authorId: user.id,
            slug: body.slug ? slugify(body.slug) : slugify(body.titleVi || `post-${Date.now()}`),
            titleVi: body.titleVi,
            titleEn: body.titleEn || body.titleVi,
            excerptVi: body.excerptVi || "",
            excerptEn: body.excerptEn || body.excerptVi || "",
            contentVi: body.contentVi || "",
            contentEn: body.contentEn || body.contentVi || "",
            coverImage: body.coverImage || null,
            coverTheme: body.coverTheme || "vermilion",
            readTimeMinutes: Number(body.readTimeMinutes || 4),
            status: body.status || "PUBLISHED",
            publishedAt: body.status === "PUBLISHED" ? new Date() : null,
            seoTitleVi: body.seoTitleVi || null,
            seoTitleEn: body.seoTitleEn || null,
            seoDescVi: body.seoDescVi || null,
            seoDescEn: body.seoDescEn || null,
            answerCapsuleVi: body.answerCapsuleVi || null,
            answerCapsuleEn: body.answerCapsuleEn || null,
            noIndex: Boolean(body.noIndex),
            includeInLlms: body.includeInLlms ?? true,
          },
        });
        break;
      }
      case "pages": {
        created = await prisma.page.create({
          data: {
            slug: body.slug ? slugify(body.slug) : slugify(body.titleVi || `page-${Date.now()}`),
            titleVi: body.titleVi,
            titleEn: body.titleEn || body.titleVi,
            contentVi: body.contentVi || "",
            contentEn: body.contentEn || body.contentVi || "",
            template: body.template || "DEFAULT",
            status: body.status || "PUBLISHED",
            seoTitleVi: body.seoTitleVi || null,
            seoTitleEn: body.seoTitleEn || null,
            seoDescVi: body.seoDescVi || null,
            seoDescEn: body.seoDescEn || null,
            answerCapsuleVi: body.answerCapsuleVi || null,
            answerCapsuleEn: body.answerCapsuleEn || null,
            noIndex: Boolean(body.noIndex),
            includeInLlms: body.includeInLlms ?? true,
          },
        });
        break;
      }
      case "services": {
        created = await prisma.service.create({
          data: {
            categoryId: body.categoryId ? Number(body.categoryId) : null,
            slug: body.slug ? slugify(body.slug) : slugify(body.titleVi || `service-${Date.now()}`),
            titleVi: body.titleVi,
            titleEn: body.titleEn || body.titleVi,
            summaryVi: body.summaryVi || "",
            summaryEn: body.summaryEn || body.summaryVi || "",
            contentVi: body.contentVi || "",
            contentEn: body.contentEn || body.contentVi || "",
            icon: body.icon || "Sparkles",
            status: body.status || "PUBLISHED",
            seoTitleVi: body.seoTitleVi || null,
            seoTitleEn: body.seoTitleEn || null,
            seoDescVi: body.seoDescVi || null,
            seoDescEn: body.seoDescEn || null,
            answerCapsuleVi: body.answerCapsuleVi || null,
            answerCapsuleEn: body.answerCapsuleEn || null,
            includeInLlms: body.includeInLlms ?? true,
            sortOrder: Number(body.sortOrder || 0),
          },
        });
        break;
      }
      case "categories": {
        created = await prisma.category.create({
          data: {
            type: body.type || "PRODUCT",
            parentId: body.parentId ? Number(body.parentId) : null,
            slug: body.slug ? slugify(body.slug) : slugify(body.nameVi || `cat-${Date.now()}`),
            nameVi: body.nameVi,
            nameEn: body.nameEn || body.nameVi,
            descriptionVi: body.descriptionVi || null,
            descriptionEn: body.descriptionEn || null,
            sortOrder: Number(body.sortOrder || 0),
            isActive: body.isActive ?? true,
          },
        });
        break;
      }
      case "forms": {
        created = await prisma.form.create({
          data: {
            code: slugify(body.code || body.nameVi || `form-${Date.now()}`),
            nameVi: body.nameVi,
            nameEn: body.nameEn || body.nameVi,
            descriptionVi: body.descriptionVi || null,
            descriptionEn: body.descriptionEn || null,
            fieldsSchema: Array.isArray(body.fieldsSchema) ? body.fieldsSchema : [],
            notifyEmail: body.notifyEmail || null,
            isActive: body.isActive ?? true,
          },
        });
        break;
      }
      case "users": {
        const hash = await bcrypt.hash(String(body.password || "ChangeMe@2026!"), 12);
        created = await prisma.user.create({
          data: {
            email: String(body.email).trim().toLowerCase(),
            passwordHash: hash,
            fullName: body.fullName,
            roleId: Number(body.roleId),
            isActive: body.isActive ?? true,
          },
          select: { id: true, email: true, fullName: true, roleId: true, isActive: true },
        });
        break;
      }
      case "faqs": {
        created = await prisma.faq.create({
          data: {
            questionVi: body.questionVi,
            questionEn: body.questionEn || body.questionVi,
            answerVi: body.answerVi,
            answerEn: body.answerEn || body.answerVi,
            sortOrder: Number(body.sortOrder || 0),
            isActive: body.isActive ?? true,
          },
        });
        break;
      }
      default:
        return NextResponse.json({ error: "Create not supported for this resource" }, { status: 400 });
    }

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error(`POST /api/admin/cms/${resource} error:`, err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create item" },
      { status: 400 }
    );
  }
}
