import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/client";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") ?? "25", 10);
    const offset = parseInt(searchParams.get("offset") ?? "0", 10);

    const admin = createAdminClient();

    const { data, error, count } = await admin
      .from("campaigns")
      .select(
        `
        id,
        title,
        status,
        budget_total,
        budget_currency,
        brand:brands!campaigns_brand_id_fkey(name),
        created_at
      `,
        { count: "exact" }
      )
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const campaigns = (data ?? []).map((c: any) => ({
      id: c.id,
      title: c.title,
      status: c.status,
      budget_total: Number(c.budget_total ?? 0),
      budget_currency: c.budget_currency,
      brand_name: c.brand?.name ?? null,
      created_at: c.created_at,
    }));

    return NextResponse.json({ data: campaigns, total: count ?? 0 });
  } catch (err) {
    console.error("API Error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}