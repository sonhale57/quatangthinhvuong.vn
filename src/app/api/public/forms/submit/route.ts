import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const submitSchema = z.object({
  formCode: z.string().default("b2b-consult"),
  contactName: z.string().min(2),
  contactPhone: z.string().min(8),
  companyName: z.string().optional().default(""),
  quantityRange: z.string().optional().default(""),
  collectionRef: z.string().optional().default(""),
  note: z.string().optional().default(""),
  sourceUrl: z.string().optional().default("/"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = submitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Vui lòng điền đầy đủ Họ tên và Số điện thoại hợp lệ." },
        { status: 400 }
      );
    }

    let form = await prisma.form.findUnique({
      where: { code: parsed.data.formCode },
    });

    if (!form) {
      form = await prisma.form.create({
        data: {
          code: parsed.data.formCode,
          nameVi: "Tư Vấn Đặt Hàng Doanh Nghiệp B2B",
          nameEn: "Corporate B2B Consultation Form",
          fieldsSchema: [],
          isActive: true,
        },
      });
    }

    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "";

    const submission = await prisma.formSubmission.create({
      data: {
        formId: form.id,
        contactName: parsed.data.contactName.trim(),
        contactPhone: parsed.data.contactPhone.trim(),
        companyName: parsed.data.companyName.trim() || null,
        quantityRange: parsed.data.quantityRange || null,
        collectionRef: parsed.data.collectionRef || null,
        note: parsed.data.note.trim() || null,
        sourceUrl: parsed.data.sourceUrl,
        ipAddress: ip || null,
        status: "NEW",
      },
    });

    return NextResponse.json({ id: submission.id, success: true }, { status: 201 });
  } catch (err) {
    console.error("Form submit error:", err);
    return NextResponse.json({ error: "Không thể gửi yêu cầu lúc này." }, { status: 500 });
  }
}
