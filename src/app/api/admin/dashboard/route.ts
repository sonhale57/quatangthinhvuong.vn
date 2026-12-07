import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { fetchGoogleRealtimeDashboard } from "@/lib/google/service";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAuth("dashboard.view");
  if (errorResponse) return errorResponse;

  try {
    const [productsCount, postsCount, servicesCount, pagesCount, newLeadsCount, totalLeadsCount, recentLeads, googleData] =
      await Promise.all([
        prisma.product.count(),
        prisma.post.count(),
        prisma.service.count(),
        prisma.page.count(),
        prisma.formSubmission.count({ where: { status: "NEW" } }),
        prisma.formSubmission.count(),
        prisma.formSubmission.findMany({
          orderBy: { createdAt: "desc" },
          take: 5,
        }),
        fetchGoogleRealtimeDashboard(),
      ]);

    return NextResponse.json({
      cmsCounts: {
        products: productsCount,
        posts: postsCount,
        services: servicesCount,
        pages: pagesCount,
        newLeads: newLeadsCount,
        totalLeads: totalLeadsCount,
      },
      recentLeads,
      google: googleData,
    });
  } catch (err) {
    console.error("Dashboard API error:", err);
    return NextResponse.json({ error: "Failed to load dashboard data" }, { status: 500 });
  }
}
