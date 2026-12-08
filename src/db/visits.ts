import { desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { visitSubmissions, type VisitSubmissionRow } from './schema.ts';

export interface VisitRecordDTO {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  preferred_service: string;
  guests: string;
  bringing_children: boolean;
  prayer_note: string;
  submitted_at: string;
}

export interface CreateVisitInput {
  submissionCode: string;
  fullName: string;
  email: string;
  phone: string;
  preferredService: string;
  guests: string;
  bringingChildren: boolean;
  prayerNote: string;
  submittedAt: string;
  createdByUid?: string | null;
}

function mapVisitRowToDTO(row: VisitSubmissionRow): VisitRecordDTO {
  return {
    id: row.submissionCode,
    full_name: row.fullName,
    email: row.email,
    phone: row.phone,
    preferred_service: row.preferredService,
    guests: row.guests,
    bringing_children: row.bringingChildren,
    prayer_note: row.prayerNote,
    submitted_at: row.submittedAt,
  };
}

export async function listVisitSubmissions(): Promise<VisitRecordDTO[]> {
  try {
    const rows = await db
      .select()
      .from(visitSubmissions)
      .orderBy(desc(visitSubmissions.createdAt), desc(visitSubmissions.id));
    return rows.map(mapVisitRowToDTO);
  } catch (error) {
    console.error('Database query failed in listVisitSubmissions:', error);
    throw new Error('Unable to load visit submissions right now.', {
      cause: error,
    });
  }
}

export async function createVisitSubmission(
  input: CreateVisitInput
): Promise<VisitRecordDTO> {
  try {
    const inserted = await db
      .insert(visitSubmissions)
      .values({
        submissionCode: input.submissionCode,
        fullName: input.fullName,
        email: input.email,
        phone: input.phone,
        preferredService: input.preferredService,
        guests: input.guests,
        bringingChildren: input.bringingChildren,
        prayerNote: input.prayerNote,
        submittedAt: input.submittedAt,
        createdByUid: input.createdByUid ?? null,
      })
      .returning();

    return mapVisitRowToDTO(inserted[0]);
  } catch (error) {
    console.error('Database query failed in createVisitSubmission:', error);
    throw new Error('Unable to save your visit details right now.', {
      cause: error,
    });
  }
}

export async function deleteVisitSubmissionByCode(
  submissionCode: string
): Promise<boolean> {
  try {
    const deleted = await db
      .delete(visitSubmissions)
      .where(eq(visitSubmissions.submissionCode, submissionCode))
      .returning({ id: visitSubmissions.id });
    return deleted.length > 0;
  } catch (error) {
    console.error('Database query failed in deleteVisitSubmissionByCode:', error);
    throw new Error('Unable to delete the selected visit submission.', {
      cause: error,
    });
  }
}
