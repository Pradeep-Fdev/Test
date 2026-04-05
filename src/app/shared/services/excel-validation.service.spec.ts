import { TestBed } from '@angular/core/testing';
import * as XLSX from 'xlsx';
import { ExcelValidationService, SheetValidationRule } from './excel-validation.service';

function createExcelFile(sheets: Record<string, Record<string, string>[]>): File {
  const workbook = XLSX.utils.book_new();
  for (const [name, data] of Object.entries(sheets)) {
    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(workbook, ws, name);
  }
  const buf = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' });
  return new File([buf], 'test.xlsx', {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

describe('ExcelValidationService', () => {
  let service: ExcelValidationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ExcelValidationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should pass validation when all sheets, headers and values are correct', async () => {
    const file = createExcelFile({
      Projects: [{ Name: 'Alpha', Status: 'Active' }],
    });
    const rules: SheetValidationRule[] = [
      {
        sheetName: 'Projects',
        requiredHeaders: ['Name', 'Status'],
        allowedValues: { Status: ['Active', 'Closed'] },
      },
    ];
    const result = await service.validate(file, rules);
    expect(result.valid).toBeTrue();
    expect(result.missingSheets).toEqual([]);
    expect(result.sheets[0].missingHeaders).toEqual([]);
    expect(result.sheets[0].cellErrors).toEqual([]);
  });

  it('should report missing sheets', async () => {
    const file = createExcelFile({ Foo: [{ A: '1' }] });
    const rules: SheetValidationRule[] = [{ sheetName: 'Projects', requiredHeaders: ['Name'] }];
    const result = await service.validate(file, rules);
    expect(result.valid).toBeFalse();
    expect(result.missingSheets).toEqual(['Projects']);
  });

  it('should report missing headers', async () => {
    const file = createExcelFile({ Projects: [{ Name: 'X' }] });
    const rules: SheetValidationRule[] = [
      { sheetName: 'Projects', requiredHeaders: ['Name', 'Status', 'Budget'] },
    ];
    const result = await service.validate(file, rules);
    expect(result.valid).toBeFalse();
    expect(result.sheets[0].missingHeaders).toEqual(['Status', 'Budget']);
  });

  it('should report invalid cell values', async () => {
    const file = createExcelFile({
      Projects: [
        { Name: 'A', Status: 'Active' },
        { Name: 'B', Status: 'Unknown' },
      ],
    });
    const rules: SheetValidationRule[] = [
      {
        sheetName: 'Projects',
        requiredHeaders: ['Name', 'Status'],
        allowedValues: { Status: ['Active', 'Closed'] },
      },
    ];
    const result = await service.validate(file, rules);
    expect(result.valid).toBeFalse();
    expect(result.sheets[0].cellErrors.length).toBe(1);
    expect(result.sheets[0].cellErrors[0].row).toBe(3);
    expect(result.sheets[0].cellErrors[0].column).toBe('Status');
  });

  it('should perform case-insensitive matching on sheet names and headers', async () => {
    const file = createExcelFile({ projects: [{ name: 'X', status: 'active' }] });
    const rules: SheetValidationRule[] = [
      {
        sheetName: 'Projects',
        requiredHeaders: ['Name', 'Status'],
        allowedValues: { Status: ['Active', 'Closed'] },
      },
    ];
    const result = await service.validate(file, rules);
    expect(result.valid).toBeTrue();
  });

  it('should skip empty cells when checking allowed values', async () => {
    const file = createExcelFile({
      Projects: [
        { Name: 'A', Status: 'Active' },
        { Name: 'B', Status: '' },
      ],
    });
    const rules: SheetValidationRule[] = [
      {
        sheetName: 'Projects',
        requiredHeaders: ['Name', 'Status'],
        allowedValues: { Status: ['Active', 'Closed'] },
      },
    ];
    const result = await service.validate(file, rules);
    expect(result.valid).toBeTrue();
  });
});
