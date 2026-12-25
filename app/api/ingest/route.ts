import { NextResponse } from "next/server";
import { IngestSchema } from "@/lib/ingest-schema";
import { ingestPaper } from "@/lib/ingest";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = IngestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", issues: parsed.error.issues }, { status: 422 });
  }

  try {
    const result = await ingestPaper(parsed.data);
    return NextResponse.json(result, { status: result.status === "duplicate" ? 409 : 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Ingestion failed" }, { status: 500 });
  }
}