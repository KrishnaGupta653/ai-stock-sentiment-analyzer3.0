// src/lib/services/portfolioService.ts
import * as XLSX from "xlsx";
import path from "path";
import fs from "fs";

export interface ExcelPortfolioRow {
  symbol: string;
  name: string;
  shares: number;
  purchasePrice: number;
  purchaseDate: string;
}

export class PortfolioService {
  private static PORTFOLIO_FILE_PATH = path.join(
    process.cwd(),
    "data",
    "portfolio.xlsx"
  );

  /**
   * Read portfolio from Excel file
   * Expected columns: Symbol, Name, Shares, PurchasePrice, PurchaseDate
   */
  static async readPortfolioFromExcel(): Promise<ExcelPortfolioRow[]> {
    try {
      console.log("📂 Reading portfolio from Excel:", this.PORTFOLIO_FILE_PATH);

      // Check if file exists
      if (!fs.existsSync(this.PORTFOLIO_FILE_PATH)) {
        console.warn("⚠️ Portfolio file not found. Returning empty portfolio.");
        return [];
      }

      // Read the Excel file using fs and buffer
      const fileBuffer = fs.readFileSync(this.PORTFOLIO_FILE_PATH);
      const workbook = XLSX.read(fileBuffer, { type: "buffer" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];

      // Convert to JSON
      const data: unknown[] = XLSX.utils.sheet_to_json(worksheet);

      console.log(`✅ Read ${data.length} holdings from Excel`);

      // Validate and transform data
      const portfolio: ExcelPortfolioRow[] = data.map((row, index) => {
        // Handle flexible column names (case-insensitive)
        const rowData = row as Record<string, unknown>;
        const symbol = rowData.Symbol || rowData.symbol || rowData.SYMBOL;
        const name =
          rowData.Name ||
          rowData.name ||
          rowData.NAME ||
          rowData["Company Name"] ||
          rowData["Stock Name"];
        const shares = parseFloat(
          String(
            rowData.Shares ||
              rowData.shares ||
              rowData.SHARES ||
              rowData.Quantity ||
              0
          )
        );
        const purchasePrice = parseFloat(
          String(
            rowData.PurchasePrice ||
              rowData["Purchase Price"] ||
              rowData.purchasePrice ||
              rowData["Buy Price"] ||
              rowData.Price ||
              0
          )
        );
        const purchaseDate =
          rowData.PurchaseDate ||
          rowData["Purchase Date"] ||
          rowData.purchaseDate ||
          rowData.Date ||
          new Date().toISOString().split("T")[0];

        if (!symbol) {
          throw new Error(`Row ${index + 2}: Symbol is required`);
        }

        if (shares <= 0) {
          throw new Error(`Row ${index + 2}: Shares must be greater than 0`);
        }

        if (purchasePrice <= 0) {
          throw new Error(
            `Row ${index + 2}: Purchase price must be greater than 0`
          );
        }

        return {
          symbol: symbol.toString().toUpperCase().trim(),
          name: name?.toString().trim() || symbol.toString().toUpperCase(),
          shares,
          purchasePrice,
          purchaseDate: this.formatDate(purchaseDate),
        };
      });

      return portfolio;
    } catch (error) {
      console.error("❌ Error reading portfolio from Excel:", error);
      throw new Error(
        `Failed to read portfolio: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Create a sample portfolio Excel file
   */
  static async createSamplePortfolio(): Promise<void> {
    const sampleData = [
      {
        Symbol: "AAPL",
        Name: "Apple Inc.",
        Shares: 10,
        PurchasePrice: 145.5,
        PurchaseDate: "2024-01-15",
      },
      {
        Symbol: "MSFT",
        Name: "Microsoft Corporation",
        Shares: 5,
        PurchasePrice: 375.0,
        PurchaseDate: "2024-02-01",
      },
      {
        Symbol: "GOOGL",
        Name: "Alphabet Inc.",
        Shares: 8,
        PurchasePrice: 125.0,
        PurchaseDate: "2024-01-20",
      },
      {
        Symbol: "TSLA",
        Name: "Tesla Inc.",
        Shares: 3,
        PurchasePrice: 220.0,
        PurchaseDate: "2024-03-10",
      },
      {
        Symbol: "NVDA",
        Name: "NVIDIA Corporation",
        Shares: 6,
        PurchasePrice: 450.0,
        PurchaseDate: "2024-02-15",
      },
    ];

    // Create data directory if it doesn't exist
    const dataDir = path.join(process.cwd(), "data");
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    // Create workbook and worksheet
    const worksheet = XLSX.utils.json_to_sheet(sampleData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Portfolio");

    // Set column widths for better readability
    worksheet["!cols"] = [
      { wch: 10 }, // Symbol
      { wch: 30 }, // Name
      { wch: 10 }, // Shares
      { wch: 15 }, // PurchasePrice
      { wch: 15 }, // PurchaseDate
    ];

    // Write to file
    XLSX.writeFile(workbook, this.PORTFOLIO_FILE_PATH);
    console.log("✅ Sample portfolio created at:", this.PORTFOLIO_FILE_PATH);
  }

  /**
   * Add a new stock to the portfolio
   */
  static async addStock(stock: ExcelPortfolioRow): Promise<void> {
    try {
      const portfolio = await this.readPortfolioFromExcel();

      // Check if stock already exists
      const existingIndex = portfolio.findIndex(
        (h) => h.symbol === stock.symbol
      );

      if (existingIndex >= 0) {
        // Update existing holding
        portfolio[existingIndex] = {
          ...portfolio[existingIndex],
          shares: portfolio[existingIndex].shares + stock.shares,
        };
        console.log(`📝 Updated existing holding: ${stock.symbol}`);
      } else {
        // Add new holding
        portfolio.push(stock);
        console.log(`➕ Added new holding: ${stock.symbol}`);
      }

      await this.writePortfolioToExcel(portfolio);
    } catch (error) {
      console.error("❌ Error adding stock:", error);
      throw error;
    }
  }

  /**
   * Remove a stock from the portfolio
   */
  static async removeStock(symbol: string): Promise<void> {
    try {
      const portfolio = await this.readPortfolioFromExcel();
      const filtered = portfolio.filter(
        (h) => h.symbol !== symbol.toUpperCase()
      );

      if (filtered.length === portfolio.length) {
        throw new Error(`Stock ${symbol} not found in portfolio`);
      }

      await this.writePortfolioToExcel(filtered);
      console.log(`🗑️ Removed holding: ${symbol}`);
    } catch (error) {
      console.error("❌ Error removing stock:", error);
      throw error;
    }
  }

  /**
   * Update a stock in the portfolio
   */
  static async updateStock(
    symbol: string,
    updates: Partial<ExcelPortfolioRow>
  ): Promise<void> {
    try {
      const portfolio = await this.readPortfolioFromExcel();
      const index = portfolio.findIndex(
        (h) => h.symbol === symbol.toUpperCase()
      );

      if (index < 0) {
        throw new Error(`Stock ${symbol} not found in portfolio`);
      }

      portfolio[index] = {
        ...portfolio[index],
        ...updates,
        symbol: symbol.toUpperCase(), // Ensure symbol doesn't change
      };

      await this.writePortfolioToExcel(portfolio);
      console.log(`📝 Updated holding: ${symbol}`);
    } catch (error) {
      console.error("❌ Error updating stock:", error);
      throw error;
    }
  }

  /**
   * Write portfolio to Excel file
   */
  public static async writePortfolioToExcel(
    portfolio: ExcelPortfolioRow[]
  ): Promise<void> {
    const worksheet = XLSX.utils.json_to_sheet(portfolio);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Portfolio");

    // Set column widths
    worksheet["!cols"] = [
      { wch: 10 }, // Symbol
      { wch: 30 }, // Name
      { wch: 10 }, // Shares
      { wch: 15 }, // PurchasePrice
      { wch: 15 }, // PurchaseDate
    ];

    // Write using buffer and fs
    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
    fs.writeFileSync(this.PORTFOLIO_FILE_PATH, buffer);
  }

  /**
   * Import portfolio from uploaded Excel data (replaces entire portfolio)
   */
  static async importPortfolio(holdings: ExcelPortfolioRow[]): Promise<void> {
    await this.writePortfolioToExcel(holdings);
    console.log(`✅ Imported ${holdings.length} holdings to portfolio`);
  }

  /**
   * Format date to YYYY-MM-DD
   */
  private static formatDate(date: unknown): string {
    if (!date) return new Date().toISOString().split("T")[0];

    // If it's already a string in correct format
    if (typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return date;
    }

    // If it's an Excel date number
    if (typeof date === "number") {
      const excelDate = XLSX.SSF.parse_date_code(date);
      return `${excelDate.y}-${String(excelDate.m).padStart(2, "0")}-${String(
        excelDate.d
      ).padStart(2, "0")}`;
    }

    // Try to parse as Date
    try {
      const parsedDate = new Date(String(date));
      if (!isNaN(parsedDate.getTime())) {
        return parsedDate.toISOString().split("T")[0];
      }
      return new Date().toISOString().split("T")[0];
    } catch {
      return new Date().toISOString().split("T")[0];
    }
  }

  /**
   * Export portfolio to Excel (download)
   */
  static async exportPortfolio(): Promise<Buffer> {
    const portfolio = await this.readPortfolioFromExcel();
    const worksheet = XLSX.utils.json_to_sheet(portfolio);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Portfolio");

    worksheet["!cols"] = [
      { wch: 10 },
      { wch: 30 },
      { wch: 10 },
      { wch: 15 },
      { wch: 15 },
    ];

    return XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
  }
}
