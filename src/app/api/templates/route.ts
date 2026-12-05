import { NextRequest, NextResponse } from "next/server";
import { Prisma, PrismaClient, type Template } from "@prisma/client";
import { getSession } from "@/lib/auth/session";
import { findUndeclaredFields } from "@/lib/letters/templateFields";
import { encodeRequiredFields, decodeRequiredFields } from "@/lib/letters/requiredFields";

const prisma = new PrismaClient();

function serializeTemplate(template: Template) {
  return {
    ...template,
    requiredFields: decodeRequiredFields(template.requiredFields),
    optionalFields: decodeRequiredFields(template.optionalFields),
    attachmentOptions: decodeRequiredFields(template.attachmentOptions),
  };
}

export async function GET() {
  const templates = await prisma.template.findMany({
    orderBy: [{ category: "asc" }, { variantLabel: "asc" }],
  });
  return NextResponse.json(templates.map(serializeTemplate));
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session.userId) {
    return NextResponse.json({ error: "尚未選擇操作者" }, { status: 401 });
  }

  const { category, variantLabel, subject, body, requiredFields, optionalFields, attachmentOptions } = await request.json();
  if (!category || !subject || !body) {
    return NextResponse.json({ error: "類別、標題、內文為必填" }, { status: 400 });
  }

  const declaredFields: string[] = requiredFields ?? [];
  // Only fields the template actually declares can be optional.
  const declaredOptionalFields = ((optionalFields ?? []) as string[]).filter((f) => declaredFields.includes(f));
  const declaredVariantLabel: string = variantLabel?.trim() ? variantLabel.trim() : "不適用";

  let template: Template;
  try {
    template = await prisma.template.create({
      data: {
        category,
        variantLabel: declaredVariantLabel,
        subject,
        body,
        requiredFields: encodeRequiredFields(declaredFields),
        optionalFields: encodeRequiredFields(declaredOptionalFields),
        attachmentOptions: encodeRequiredFields(attachmentOptions ?? []),
        updatedById: session.userId,
      },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json(
        { error: "這個類別已經有同名的變體了，請換個名稱或改用編輯" },
        { status: 400 }
      );
    }
    throw err;
  }

  const undeclaredFields = findUndeclaredFields(`${subject}\n${body}`, declaredFields);
  return NextResponse.json({ template: serializeTemplate(template), undeclaredFields }, { status: 201 });
}
