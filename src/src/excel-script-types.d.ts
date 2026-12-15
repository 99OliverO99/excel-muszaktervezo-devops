
declare namespace ExcelScript {
  interface Workbook {
    getWorksheet(name: string): Worksheet;
    getWorksheets(): Worksheet[];
    addWorksheet(name: string): Worksheet;
  }

  interface Worksheet {
    getName(): string;
    getRange(address: string): Range;
    getUsedRange(): Range;
    getTables(): Table[];
    addTable(address: string, hasHeaders: boolean): Table;
    delete(): void;
  }

  interface Range {
    getValues(): (string | number | boolean)[][];
    setValues(values: (string | number | boolean)[][]): void;
    clear(): void;
    getFormat(): RangeFormat;
    getRowCount(): number;
    getColumnCount(): number;
  }

  interface RangeFormat {
    getFont(): RangeFont;
    autofitColumns(): void;
    autofitRows(): void;
  }

  interface RangeFont {
    setBold(value: boolean): void;
  }

  interface Table {
    getName(): string;
    delete(): void;
  }
}
