import thanksgivingServceImg from '../assets/images/thanksgiving_servce.png';

export interface UpcomingProgram {
  id: string;
  title: string;
  category: string;
  date: string;
  time: string;
  venue: string;
  description: string;
  flyerImage?: string;
  contactPhone?: string;
  isFeatured?: boolean;
  isCustom?: boolean;
}

const STORAGE_KEY = 'llc_upcoming_programs_v1';
const DISMISSED_DEFAULT_KEY = 'llc_removed_default_programs_v1';

export const THANKSGIVING_FLYER_SRC = thanksgivingServceImg;

export const DEFAULT_UPCOMING_PROGRAMS: UpcomingProgram[] = [
  {
    id: 'thanksgiving-service-dec-2026',
    title: 'Thanksgiving Service',
    category: 'Special Sunday Service',
    date: 'Sunday, December 13, 2026',
    time: '8:00 AM',
    venue: '33 Cypo Avenue, Off Seaside Road, Etche, Rivers State, Nigeria',
    description:
      'Join the Lavishing Love Church family this coming Sunday for our annual Thanksgiving Service—a joyful morning of heartfelt gratitude, vibrant praise, testimonies, and the Word.',
    flyerImage: THANKSGIVING_FLYER_SRC,
    contactPhone: '+234 812 006 4277',
    isFeatured: true,
  },
];

function getDismissedDefaultIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(DISMISSED_DEFAULT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

export function loadUpcomingPrograms(): UpcomingProgram[] {
  if (typeof window === 'undefined') return DEFAULT_UPCOMING_PROGRAMS;
  const dismissedIds = new Set(getDismissedDefaultIds());
  const activeDefaults = DEFAULT_UPCOMING_PROGRAMS.filter(
    (item) => !dismissedIds.has(item.id)
  );

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return activeDefaults;
    const customPrograms = JSON.parse(raw) as UpcomingProgram[];
    if (!Array.isArray(customPrograms)) return activeDefaults;
    const validCustom = customPrograms.filter(
      (item) =>
        item &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.date === 'string' &&
        typeof item.time === 'string'
    );
    return [
      ...validCustom.map((p) => ({
        ...p,
        flyerImage:
          p.flyerImage ||
          (p.title.toLowerCase().includes('thanksgiving')
            ? THANKSGIVING_FLYER_SRC
            : undefined),
        isCustom: true,
      })),
      ...activeDefaults,
    ];
  } catch {
    return activeDefaults;
  }
}

export function saveUpcomingProgramsState(allPrograms: UpcomingProgram[]): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const customOnly = allPrograms.filter((program) => program.isCustom);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(customOnly));

    const presentIds = new Set(allPrograms.map((p) => p.id));
    const dismissedDefaults = DEFAULT_UPCOMING_PROGRAMS.filter(
      (d) => !presentIds.has(d.id)
    ).map((d) => d.id);
    window.localStorage.setItem(
      DISMISSED_DEFAULT_KEY,
      JSON.stringify(dismissedDefaults)
    );
    return true;
  } catch {
    return false;
  }
}
