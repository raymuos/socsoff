import { papers } from "@/lib/data-old";

export async function GET() {
    return Response.json(papers);
}