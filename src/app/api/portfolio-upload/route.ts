import { NextRequest, NextResponse } from "next/server";
import { PortfolioService } from "@/lib/services/portfolioService";
import * as XLSX from "xlsx";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Validate file type
    if (!file.name.endsWith(".xlsx") && !file.name.endsWith(".xls")) {
      return NextResponse.json(
        {
          error:
            "Invalid file type. Please upload an Excel file (.xlsx or .xls)",
        },
        { status: 400 }
      );
    }

    console.log(`📤 Processing Excel upload: ${file.name}`);

    // Read file buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Parse Excel file
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data: unknown[] = XLSX.utils.sheet_to_json(worksheet);

    if (!data || data.length === 0) {
      return NextResponse.json(
        { error: "Excel file is empty or has no data" },
        { status: 400 }
      );
    }

    console.log(`✅ Parsed ${data.length} rows from Excel`);

    // Validate required columns
    const firstRow = data[0] as Record<string, unknown>;
    const hasSymbol =
      "Symbol" in firstRow || "symbol" in firstRow || "SYMBOL" in firstRow;
    const hasShares =
      "Shares" in firstRow || "shares" in firstRow || "SHARES" in firstRow;

    if (!hasSymbol || !hasShares) {
      return NextResponse.json(
        {
          error:
            "Invalid Excel format. Required columns: Symbol, Name, Shares, PurchasePrice, PurchaseDate",
          found: Object.keys(firstRow),
        },
        { status: 400 }
      );
    }

    // Validate data
    const validations = data
      .map((row, index) => {
        const rowData = row as Record<string, unknown>;
        const symbol = String(
          rowData.Symbol || rowData.symbol || rowData.SYMBOL || ""
        ).trim();
        const shares = parseFloat(
          String(rowData.Shares || rowData.shares || rowData.SHARES || 0)
        );

        const errors: string[] = [];

        if (!symbol || symbol.length === 0) {
          errors.push(`Row ${index + 2}: Missing symbol`);
        } else if (!/^[A-Z]{1,5}$/.test(symbol.toUpperCase())) {
          errors.push(
            `Row ${
              index + 2
            }: Invalid symbol format '${symbol}' (must be 1-5 uppercase letters)`
          );
        }

        if (isNaN(shares) || shares <= 0) {
          errors.push(
            `Row ${index + 2}: Invalid shares value (must be positive number)`
          );
        }

        return errors;
      })
      .flat();

    if (validations.length > 0) {
      return NextResponse.json(
        {
          error: "Data validation failed",
          details: validations,
        },
        { status: 400 }
      );
    }

    // Save to Excel file (overwrite existing portfolio.xlsx)
    await PortfolioService.writePortfolioToExcel(
      data.map((row) => {
        const rowData = row as Record<string, unknown>;
        return {
          symbol: String(
            rowData.Symbol || rowData.symbol || rowData.SYMBOL || ""
          ).toUpperCase(),
          name: String(rowData.Name || rowData.name || rowData.NAME || ""),
          shares: parseFloat(
            String(rowData.Shares || rowData.shares || rowData.SHARES || 0)
          ),
          purchasePrice: parseFloat(
            String(
              rowData.PurchasePrice ||
                rowData["Purchase Price"] ||
                rowData.purchasePrice ||
                0
            )
          ),
          purchaseDate: String(
            rowData.PurchaseDate ||
              rowData["Purchase Date"] ||
              rowData.purchaseDate ||
              new Date().toISOString().split("T")[0]
          ),
        };
      })
    );

    console.log(
      `✅ Successfully uploaded and saved ${data.length} portfolio holdings`
    );

    return NextResponse.json({
      success: true,
      message: `Successfully imported ${data.length} holdings`,
      count: data.length,
    });
  } catch (error) {
    console.error("❌ Portfolio upload error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to upload portfolio",
      },
      { status: 500 }
    );
  }
}
