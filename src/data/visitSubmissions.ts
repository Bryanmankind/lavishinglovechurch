export interface VisitSubmission {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  preferred_service: string;
  guests: string;
  bringing_children: boolean;
  prayer_note: string;
  submitted_at: string; // YYYY-MM-DD HH:mm:ss
}

const STORAGE_KEY = 'llc_visit_submissions_v1';
const WEBHOOK_STORAGE_KEY = 'llc_visit_sheets_webhook_v1';

export const VISIT_CSV_HEADERS = [
  'id',
  'full_name',
  'email',
  'phone',
  'preferred_service',
  'guests',
  'bringing_children',
  'prayer_note',
  'submitted_at',
] as const;

export const VISIT_EXCEL_HEADERS = [
  'Visit ID',
  'Full Name',
  'Email Address',
  'Phone Number',
  'Preferred Gathering',
  'Guests',
  'Children Check-In',
  'Prayer Note / Questions',
  'Submitted At',
] as const;

export const GOOGLE_APPS_SCRIPT_TEMPLATE = `function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["id","full_name","email","phone","preferred_service","guests","bringing_children","prayer_note","submitted_at"]);
  }
  sheet.appendRow([
    data.id || "",
    data.full_name || "",
    data.email || "",
    data.phone || "",
    data.preferred_service || "",
    data.guests || "1",
    data.bringing_children ? "Yes" : "No",
    data.prayer_note || "",
    data.submitted_at || ""
  ]);
  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}`;

export function formatSqlDatetime(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function loadVisitSubmissions(): VisitSubmission[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as VisitSubmission[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        typeof item.id === 'string' &&
        typeof item.full_name === 'string' &&
        typeof item.email === 'string'
    );
  } catch {
    return [];
  }
}

export function saveVisitSubmissions(submissions: VisitSubmission[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function isValidHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getVisitSheetsWebhookUrl(): string {
  const envUrl =
    typeof import.meta !== 'undefined' &&
    import.meta.env &&
    typeof import.meta.env.VITE_SHEETS_WEBHOOK_URL === 'string'
      ? import.meta.env.VITE_SHEETS_WEBHOOK_URL.trim()
      : '';
  if (envUrl && isValidHttpUrl(envUrl)) {
    return envUrl;
  }
  if (typeof window === 'undefined') return '';
  try {
    const stored = window.localStorage.getItem(WEBHOOK_STORAGE_KEY)?.trim() || '';
    return stored && isValidHttpUrl(stored) ? stored : '';
  } catch {
    return '';
  }
}

export function saveVisitSheetsWebhookUrl(url: string): void {
  if (typeof window === 'undefined') return;
  try {
    const trimmed = url.trim();
    if (!trimmed) {
      window.localStorage.removeItem(WEBHOOK_STORAGE_KEY);
    } else if (isValidHttpUrl(trimmed)) {
      window.localStorage.setItem(WEBHOOK_STORAGE_KEY, trimmed);
    }
  } catch {
    // Ignore storage errors gracefully
  }
}

export async function forwardVisitToSheetWebhook(
  submission: VisitSubmission
): Promise<boolean> {
  const webhookUrl = getVisitSheetsWebhookUrl();
  if (!webhookUrl) return false;
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(submission),
    });
    return true;
  } catch {
    return false;
  }
}

function escapeCsvCell(value: string | boolean | number): string {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function getExportRowsOrSample(submissions: VisitSubmission[]): VisitSubmission[] {
  if (submissions.length > 0) return submissions;
  return [
    {
      id: 'visit-sample-001',
      full_name: 'Adaeze Okafor',
      email: 'adaeze@example.com',
      phone: '+2348000000000',
      preferred_service: 'Main Worship — Sunday, 8:00 AM',
      guests: '2',
      bringing_children: false,
      prayer_note: 'Looking forward to worshipping with you.',
      submitted_at: formatSqlDatetime(new Date()),
    },
  ];
}

export function buildVisitCsv(submissions: VisitSubmission[]): string {
  const headerLine = VISIT_CSV_HEADERS.join(',');
  const sourceRows = getExportRowsOrSample(submissions);

  const rows = sourceRows.map((row) =>
    [
      row.id,
      row.full_name,
      row.email,
      row.phone,
      row.preferred_service,
      row.guests,
      row.bringing_children,
      row.prayer_note,
      row.submitted_at,
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  return `${headerLine}\n${rows.join('\n')}\n`;
}

export function downloadVisitCsv(submissions: VisitSubmission[]): void {
  const csvContent = '\uFEFF' + buildVisitCsv(submissions);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download =
    submissions.length > 0
      ? `lavishing_love_visits_${stamp}.csv`
      : 'lavishing_love_visits_template.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// --- Zero-dependency OOXML (.xlsx) Excel Workbook Builder ---

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function columnLetter(colIndexZeroBased: number): string {
  let n = colIndexZeroBased + 1;
  let letters = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    letters = String.fromCharCode(65 + rem) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return letters;
}

function buildWorksheetXml(submissions: VisitSubmission[]): string {
  const sourceRows = getExportRowsOrSample(submissions);
  const allRows: string[][] = [
    [...VISIT_EXCEL_HEADERS],
    ...sourceRows.map((row) => [
      row.id,
      row.full_name,
      row.email,
      row.phone,
      row.preferred_service,
      row.guests,
      row.bringing_children ? 'Yes' : 'No',
      row.prayer_note,
      row.submitted_at,
    ]),
  ];

  const colWidths = [20, 24, 28, 18, 34, 10, 18, 40, 22];
  const colsXml = colWidths
    .map(
      (width, i) =>
        `<col min="${i + 1}" max="${i + 1}" width="${width}" customWidth="1"/>`
    )
    .join('');

  const rowsXml = allRows
    .map((cells, rowIdx) => {
      const rowNum = rowIdx + 1;
      const styleId = rowIdx === 0 ? '1' : '0';
      const cellsXml = cells
        .map((cellValue, colIdx) => {
          const ref = `${columnLetter(colIdx)}${rowNum}`;
          return `<c r="${ref}" t="inlineStr" s="${styleId}"><is><t xml:space="preserve">${escapeXml(
            String(cellValue ?? '')
          )}</t></is></c>`;
        })
        .join('');
      return `<row r="${rowNum}">${cellsXml}</row>`;
    })
    .join('');

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <cols>${colsXml}</cols>
  <sheetData>${rowsXml}</sheetData>
</worksheet>`;
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createUncompressedZip(
  files: Array<{ name: string; content: string }>
): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = encoder.encode(file.name);
    const dataBytes = encoder.encode(file.content);
    const checksum = crc32(dataBytes);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, checksum, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, checksum, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalSize = offset + centralSize + eocd.length;
  const archive = new Uint8Array(totalSize);
  let cursor = 0;
  for (const part of localParts) {
    archive.set(part, cursor);
    cursor += part.length;
  }
  for (const part of centralParts) {
    archive.set(part, cursor);
    cursor += part.length;
  }
  archive.set(eocd, cursor);
  return archive;
}

export function downloadVisitExcel(submissions: VisitSubmission[]): void {
  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

  const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Visit Submissions" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`;

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
  </fonts>
  <fills count="3">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFB80C32"/></patternFill></fill>
  </fills>
  <borders count="1">
    <border><left/><right/><top/><bottom/><diagonal/></border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="2">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>
  </cellXfs>
</styleSheet>`;

  const worksheetXml = buildWorksheetXml(submissions);
  const xlsxBytes = createUncompressedZip([
    { name: '[Content_Types].xml', content: contentTypesXml },
    { name: '_rels/.rels', content: relsXml },
    { name: 'xl/workbook.xml', content: workbookXml },
    { name: 'xl/_rels/workbook.xml.rels', content: workbookRelsXml },
    { name: 'xl/styles.xml', content: stylesXml },
    { name: 'xl/worksheets/sheet1.xml', content: worksheetXml },
  ]);

  const bufferCopy = new Uint8Array(xlsxBytes.byteLength);
  bufferCopy.set(xlsxBytes);
  const blob = new Blob([bufferCopy.buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download =
    submissions.length > 0
      ? `lavishing_love_visits_${stamp}.xlsx`
      : 'lavishing_love_visits_template.xlsx';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
