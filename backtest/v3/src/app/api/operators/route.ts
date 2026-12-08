import { NextResponse } from "next/server";
import { OPERATORS, OP_CATEGORIES } from "@/lib/engine/operators";

export async function GET() {
  return NextResponse.json({
    categories: OP_CATEGORIES,
    operators: OPERATORS.map((o) => ({
      name: o.name,
      aliases: o.aliases,
      signature: o.signature,
      category: o.category,
      description: o.description,
      example: o.example,
      minArgs: o.minArgs,
      maxArgs: o.maxArgs,
    })),
  });
}
