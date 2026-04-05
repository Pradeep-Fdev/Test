import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';

export interface SheetValidationRule {
  /** Name of the sheet to validate */
  sheetName: string;
  /** Required column headers (case-insensitive match) */
  requiredHeaders: string[];
  /** Optional: per-column allowed values (case-insensitive match). Key = header name */
  allowedValues?: Record<string, string[]>;
}

export interface CellError {
  row: number;
  column: string;
  message: string;
}

export interface SheetValidationResult {
  sheetName: string;
  valid: boolean;
  missingHeaders: string[];
  cellErrors: CellError[];
}

export interface ExcelValidationResult {
  valid: boolean;
  missingSheets: string[];
  sheets: SheetValidationResult[];
}

@Injectable({
  providedIn: 'root',
})
export class ExcelValidationService {
  /**
   * Validate an Excel file against a set of sheet rules.
   * Returns a promise that resolves with detailed validation results.
   */
  validate(file: File, rules: SheetValidationRule[]): Promise<ExcelValidationResult> {
    return this.readFile(file).then((workbook) => this.validateWorkbook(workbook, rules));
  }

  /** Parse a File into an XLSX workbook */
  private async readFile(file: File): Promise<XLSX.WorkBook> {
    try {
      const buffer = await file.arrayBuffer();
      return XLSX.read(new Uint8Array(buffer), { type: 'array' });
    } catch {
      throw new Error('Unable to parse the file. Please upload a valid Excel file.');
    }
  }

  /** Core validation logic applied to a parsed workbook */
  private validateWorkbook(
    workbook: XLSX.WorkBook,
    rules: SheetValidationRule[],
  ): ExcelValidationResult {
    const sheetNames = new Set(workbook.SheetNames.map((n) => n.toLowerCase()));

    const missingSheets = rules
      .filter((r) => !sheetNames.has(r.sheetName.toLowerCase()))
      .map((r) => r.sheetName);

    const sheetResults: SheetValidationResult[] = rules
      .filter((r) => sheetNames.has(r.sheetName.toLowerCase()))
      .map((rule) => this.validateSheet(workbook, rule));

    return {
      valid: missingSheets.length === 0 && sheetResults.every((s) => s.valid),
      missingSheets,
      sheets: sheetResults,
    };
  }

  /** Validate a single sheet against its rule */
  private validateSheet(workbook: XLSX.WorkBook, rule: SheetValidationRule): SheetValidationResult {
    const actual = workbook.SheetNames.find(
      (n) => n.toLowerCase() === rule.sheetName.toLowerCase(),
    );
    if (!actual) {
      return { sheetName: rule.sheetName, valid: false, missingHeaders: [], cellErrors: [] };
    }
    const sheet = workbook.Sheets[actual];
    const rows: Record<string, string>[] = XLSX.utils.sheet_to_json(sheet, { defval: '' });

    const headers = rows.length > 0 ? Object.keys(rows[0]).map((h) => h.trim()) : [];
    const headersLower = headers.map((h) => h.toLowerCase());

    const missingHeaders = rule.requiredHeaders.filter(
      (rh) => !headersLower.includes(rh.toLowerCase()),
    );

    const cellErrors: CellError[] = [];

    if (rule.allowedValues) {
      for (const [header, allowed] of Object.entries(rule.allowedValues)) {
        const headerLower = header.toLowerCase();
        if (!headersLower.includes(headerLower)) continue;

        const actualHeader = headers[headersLower.indexOf(headerLower)];
        const allowedLower = new Set(allowed.map((v) => v.toLowerCase()));

        rows.forEach((row, idx) => {
          const cellValue = String(row[actualHeader] ?? '').trim();
          if (cellValue === '') return; // skip empty cells
          if (!allowedLower.has(cellValue.toLowerCase())) {
            cellErrors.push({
              row: idx + 2, // +2 because row 1 is the header, and idx is 0-based
              column: actualHeader,
              message: `Invalid value "${cellValue}". Allowed: ${allowed.join(', ')}`,
            });
          }
        });
      }
    }

    return {
      sheetName: rule.sheetName,
      valid: missingHeaders.length === 0 && cellErrors.length === 0,
      missingHeaders,
      cellErrors,
    };
  }
}
