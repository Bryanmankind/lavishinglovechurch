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

export function formatSqlDatetime(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function escapeCsvCell(value: string | boolean | number): string {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildVisitCsv(submissions: VisitSubmission[]): string {
  const headerLine = VISIT_CSV_HEADERS.join(',');
  if (submissions.length === 0) {
    const sampleRow = [
      'visit-sample-001',
      'Adaeze Okafor',
      'adaeze@example.com',
      '+2348000000000',
      'Main Worship — Sunday, 8:00 AM',
      '2',
      'false',
      'Looking forward to worshipping with you.',
      formatSqlDatetime(new Date()),
    ]
      .map(escapeCsvCell)
      .join(',');
    return `${headerLine}\n${sampleRow}\n`;
  }

  const rows = submissions.map((row) =>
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
  const csvContent = buildVisitCsv(submissions);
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
