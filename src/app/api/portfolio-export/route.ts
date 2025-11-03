import { NextResponse } from "next/server";
import { PortfolioService } from "@/lib/services/portfolioService";

export async function GET() {
  try {
    console.log("📥 Generating portfolio Excel export...");

    const excelBuffer = await PortfolioService.exportPortfolio();

    const response = new NextResponse(excelBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="portfolio-${
          new Date().toISOString().split("T")[0]
        }.xlsx"`,
      },
    });

    console.log("✅ Portfolio export ready for download");
    return response;
  } catch (error) {
    console.error("❌ Portfolio export error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to export portfolio",
      },
      { status: 500 }
    );
  }
}
