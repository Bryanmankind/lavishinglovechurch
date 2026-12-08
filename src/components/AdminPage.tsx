import React, { useState, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  Clock,
  Copy,
  Download,
  FileSpreadsheet,
  FileUp,
  ImagePlus,
  MapPin,
  Phone,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { BlogMessage, estimateReadTime } from '../data/blogMessages';
import {
  THANKSGIVING_FLYER_SRC,
  UpcomingProgram,
} from '../data/upcomingPrograms';
import {
  downloadVisitCsv,
  downloadVisitExcel,
  getVisitSheetsWebhookUrl,
  GOOGLE_APPS_SCRIPT_TEMPLATE,
  isValidHttpUrl,
  saveVisitSheetsWebhookUrl,
  VISIT_CSV_HEADERS,
  VisitSubmission,
} from '../data/visitSubmissions';

interface AdminPageProps {
  messages: BlogMessage[];
  onPublishMessage: (msg: BlogMessage) => void;
  onDeleteMessage: (id: string) => void;
  onViewBlog: (messageId?: string) => void;
  programs: UpcomingProgram[];
  onPublishProgram: (program: UpcomingProgram) => void;
  onDeleteProgram: (id: string) => void;
  onViewPrograms: () => void;
  visitSubmissions: VisitSubmission[];
  onDeleteVisit: (id: string) => void;
  onOpenVisitPage: () => void;
  onBackHome: () => void;
}

type AdminTab = 'messages' | 'programs' | 'visits';

const SERIES_OPTIONS = [
  'Church Extract',
  'Faith & Spirit',
  'Kingdom Living',
  'Devotion',
  'Sunday Teaching',
  'Rhema Hour',
  'Showers Of Mercy',
];

const PROGRAM_CATEGORIES = [
  'Special Sunday Service',
  'Conference & Revival',
  'Prayer & Fasting',
  'Youth & Young Adults',
  'Outreach & Missions',
  'Midweek Special',
];

function slugifyTitle(title: string, fallback = 'item'): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${base || fallback}-${Date.now().toString(36)}`;
}

function splitParagraphs(rawText: string): string[] {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];
  const doubleBreak = normalized
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (doubleBreak.length > 1) return doubleBreak;
  return normalized
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      if (!src) {
        reject(new Error('Unable to read image'));
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxDim = 1000;
        let width = img.naturalWidth || maxDim;
        let height = img.naturalHeight || maxDim;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = src;
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

export default function AdminPage({
  messages,
  onPublishMessage,
  onDeleteMessage,
  onViewBlog,
  programs,
  onPublishProgram,
  onDeleteProgram,
  onViewPrograms,
  visitSubmissions,
  onDeleteVisit,
  onOpenVisitPage,
  onBackHome,
}: AdminPageProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('messages');
  const [sheetsOpen, setSheetsOpen] = useState(false);
  const [webhookInput, setWebhookInput] = useState(getVisitSheetsWebhookUrl);
  const [webhookStatus, setWebhookStatus] = useState('');
  const [copiedScript, setCopiedScript] = useState(false);

  // Message Blog Composer State
  const [title, setTitle] = useState('');
  const [scripture, setScripture] = useState('');
  const [scriptureText, setScriptureText] = useState('');
  const [speaker, setSpeaker] = useState('Pst. Segun Makinde');
  const [series, setSeries] = useState('Church Extract');
  const [bodyText, setBodyText] = useState('');
  const [declaration, setDeclaration] = useState('');
  const [closingNote, setClosingNote] = useState('');
  const [formError, setFormError] = useState('');
  const [importedFileName, setImportedFileName] = useState('');
  const [publishNotice, setPublishNotice] = useState<{
    type: 'message' | 'program';
    id: string;
    title: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Upcoming Program Composer State
  const [programTitle, setProgramTitle] = useState('');
  const [programCategory, setProgramCategory] = useState(PROGRAM_CATEGORIES[0]);
  const [programDate, setProgramDate] = useState('');
  const [programTime, setProgramTime] = useState('');
  const [programVenue, setProgramVenue] = useState(
    '33 Cypo Avenue, Off Seaside Road, Etche, Rivers State, Nigeria'
  );
  const [programContact, setProgramContact] = useState('+234 812 006 4277');
  const [programDescription, setProgramDescription] = useState('');
  const [programFlyer, setProgramFlyer] = useState<string>('');
  const [programFlyerName, setProgramFlyerName] = useState<string>('');
  const [programError, setProgramError] = useState('');
  const flyerInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (!content.trim()) {
        setFormError('The selected text file appears to be empty.');
        return;
      }
      setFormError('');
      setImportedFileName(file.name);

      const lines = content.replace(/\r\n/g, '\n').split('\n');
      const firstNonEmpty = lines.find((l) => l.trim().length > 0) || '';
      if (!title.trim()) {
        if (firstNonEmpty.startsWith('#')) {
          setTitle(firstNonEmpty.replace(/^#+\s*/, '').trim());
        } else {
          const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
          setTitle(cleanName);
        }
      }
      setBodyText(content.trim());
    };
    reader.onerror = () => {
      setFormError('Could not read the selected file. Please paste the message text below.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleFlyerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProgramError('Please select a PNG, JPG, or WEBP flyer image.');
      e.target.value = '';
      return;
    }

    try {
      const dataUrl = await compressImageToDataUrl(file);
      setProgramError('');
      setProgramFlyer(dataUrl);
      setProgramFlyerName(file.name);
    } catch {
      setProgramError('Unable to load that image file. Please try another PNG or JPG flyer.');
    }
    e.target.value = '';
  };

  const resetComposer = () => {
    setTitle('');
    setScripture('');
    setScriptureText('');
    setSpeaker('Pst. Segun Makinde');
    setSeries('Church Extract');
    setBodyText('');
    setDeclaration('');
    setClosingNote('');
    setImportedFileName('');
    setFormError('');
  };

  const resetProgramComposer = () => {
    setProgramTitle('');
    setProgramCategory(PROGRAM_CATEGORIES[0]);
    setProgramDate('');
    setProgramTime('');
    setProgramVenue('33 Cypo Avenue, Off Seaside Road, Etche, Rivers State, Nigeria');
    setProgramContact('+234 812 006 4277');
    setProgramDescription('');
    setProgramFlyer('');
    setProgramFlyerName('');
    setProgramError('');
  };

  const handlePublishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Please enter a topic or message title.');
      return;
    }
    const parsedParagraphs = splitParagraphs(bodyText);
    if (parsedParagraphs.length === 0) {
      setFormError('Please enter or import the message text before publishing.');
      return;
    }

    const today = new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });

    const newMessage: BlogMessage = {
      id: slugifyTitle(title.trim(), 'message'),
      title: title.trim(),
      scripture: scripture.trim() || 'Scripture Reflection',
      scriptureText: scriptureText.trim() || undefined,
      speaker: speaker.trim() || 'Pst. Segun Makinde',
      series,
      date: today,
      readTime: estimateReadTime(parsedParagraphs),
      paragraphs: parsedParagraphs,
      declaration: declaration.trim() || undefined,
      closingNote:
        closingNote.trim() ||
        'Prepared for the Lavishing Love Church family. Remain blessed as you walk in the Word.',
      isCustom: true,
    };

    onPublishMessage(newMessage);
    setPublishNotice({ type: 'message', id: newMessage.id, title: newMessage.title });
    resetComposer();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePublishProgramSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!programTitle.trim()) {
      setProgramError('Please enter the upcoming program title.');
      return;
    }
    if (!programDate.trim() || !programTime.trim()) {
      setProgramError('Please provide both the program date and start time.');
      return;
    }
    if (!programDescription.trim()) {
      setProgramError('Please add a brief description so guests know what to expect.');
      return;
    }

    const newProgram: UpcomingProgram = {
      id: slugifyTitle(programTitle.trim(), 'program'),
      title: programTitle.trim(),
      category: programCategory,
      date: programDate.trim(),
      time: programTime.trim(),
      venue:
        programVenue.trim() ||
        '33 Cypo Avenue, Off Seaside Road, Etche, Rivers State, Nigeria',
      description: programDescription.trim(),
      flyerImage: programFlyer || undefined,
      contactPhone: programContact.trim() || '+234 812 006 4277',
      isCustom: true,
    };

    onPublishProgram(newProgram);
    setPublishNotice({ type: 'program', id: newProgram.id, title: newProgram.title });
    resetProgramComposer();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const previewParagraphs = splitParagraphs(bodyText);
  const wordCount = bodyText.trim() ? bodyText.trim().split(/\s+/).length : 0;

  return (
    <div className="bg-alabaster min-h-[calc(100vh-5.25rem)]">
      {/* Admin Header Band */}
      <section className="bg-white border-b border-hairline py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted hover:text-crimson transition-colors mb-7 cursor-pointer"
          >
            <ArrowLeft size={16} />
            Back to Home
          </button>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-3xl">
              <p className="text-gold-deep font-semibold text-sm tracking-[0.14em] mb-3">
                Church Administration
              </p>
              <h1 className="font-serif font-semibold text-ink text-4xl sm:text-5xl lg:text-[54px] leading-[1.06] mb-4">
                Publishing{' '}
                <span className="text-crimson italic">Studio.</span>
              </h1>
              <p className="text-base sm:text-lg text-ink-body leading-relaxed max-w-2xl">
                Publish written teachings to the Message Blog or add upcoming church programs and flyers to showcase on the homepage.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {activeTab === 'messages' && (
                <button
                  type="button"
                  onClick={() => onViewBlog()}
                  className="inline-flex items-center justify-center gap-2 bg-white border border-hairline hover:border-crimson text-ink hover:text-crimson px-6 py-3.5 rounded-md text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <BookOpen size={16} className="text-crimson" />
                  View Published Blog ({messages.length})
                </button>
              )}
              {activeTab === 'programs' && (
                <button
                  type="button"
                  onClick={onViewPrograms}
                  className="inline-flex items-center justify-center gap-2 bg-white border border-hairline hover:border-crimson text-ink hover:text-crimson px-6 py-3.5 rounded-md text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Calendar size={16} className="text-crimson" />
                  View Upcoming Programs ({programs.length})
                </button>
              )}
              {activeTab === 'visits' && (
                <button
                  type="button"
                  onClick={() => downloadVisitExcel(visitSubmissions)}
                  className="inline-flex items-center justify-center gap-2 bg-crimson hover:bg-crimson-deep text-white px-6 py-3.5 rounded-md text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FileSpreadsheet size={16} />
                  {visitSubmissions.length > 0
                    ? `Download Excel (${visitSubmissions.length})`
                    : 'Download Excel Template'}
                </button>
              )}
            </div>
          </div>

          {/* Studio Workspace Segmented Tabs */}
          <div className="mt-8 inline-flex flex-wrap items-center gap-1 p-1 bg-alabaster border border-hairline rounded-md">
            <button
              type="button"
              onClick={() => {
                setActiveTab('messages');
                setPublishNotice(null);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'messages'
                  ? 'bg-crimson text-white shadow-sm'
                  : 'text-ink-body hover:text-crimson'
              }`}
            >
              <BookOpen size={15} />
              <span>Message Blog ({messages.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('programs');
                setPublishNotice(null);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'programs'
                  ? 'bg-crimson text-white shadow-sm'
                  : 'text-ink-body hover:text-crimson'
              }`}
            >
              <Calendar size={15} />
              <span>Upcoming Programs ({programs.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('visits');
                setPublishNotice(null);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'visits'
                  ? 'bg-crimson text-white shadow-sm'
                  : 'text-ink-body hover:text-crimson'
              }`}
            >
              <Users size={15} />
              <span>Visit Requests ({visitSubmissions.length})</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Publishing & Management Workspace */}
      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {publishNotice && (
            <div
              role="status"
              className="bg-white border border-gold/60 px-6 py-4 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3 text-sm text-ink">
                <span className="w-7 h-7 rounded-full bg-crimson-soft text-crimson flex items-center justify-center shrink-0">
                  <Check size={15} />
                </span>
                <span>
                  &ldquo;{publishNotice.title}&rdquo; has been published to{' '}
                  {publishNotice.type === 'message'
                    ? 'the church blog.'
                    : 'Upcoming Programs.'}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  publishNotice.type === 'message'
                    ? onViewBlog(publishNotice.id)
                    : onViewPrograms()
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-crimson hover:text-gold-deep whitespace-nowrap cursor-pointer"
              >
                {publishNotice.type === 'message'
                  ? 'Open in Published Blog'
                  : 'View on Homepage'}{' '}
                <ArrowRight size={14} />
              </button>
            </div>
          )}

          {activeTab === 'messages' && (
            <div className="grid lg:grid-cols-12 gap-10 items-start">
              {/* Left: Message Composer Form */}
              <div className="lg:col-span-7 bg-white border border-hairline p-7 sm:p-10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-hairline pb-6 mb-6">
                  <div>
                    <h2 className="font-serif text-3xl font-semibold text-ink">
                      Publish a Text Message
                    </h2>
                    <p className="text-sm text-ink-muted mt-1">
                      Paste your teaching below or import a{' '}
                      <span className="font-medium text-ink">.txt</span> /{' '}
                      <span className="font-medium text-ink">.md</span> file directly.
                    </p>
                  </div>

                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".txt,.md,text/plain"
                      onChange={handleFileImport}
                      className="sr-only"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 bg-gold-soft border border-gold/60 text-ink px-4 py-2.5 rounded-md text-xs font-semibold hover:bg-gold/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <FileUp size={15} className="text-gold-deep" />
                      Import .txt / .md File
                    </button>
                  </div>
                </div>

                {importedFileName && (
                  <div className="mb-5 px-4 py-3 bg-alabaster border border-hairline rounded-md flex items-center justify-between text-xs text-ink-body">
                    <span>
                      Loaded text from <strong className="text-ink">{importedFileName}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setImportedFileName('')}
                      className="text-crimson font-semibold hover:underline cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                )}

                {formError && (
                  <div
                    role="alert"
                    className="mb-6 p-4 text-sm text-crimson bg-crimson-soft border border-crimson/20 rounded-md"
                  >
                    {formError}
                  </div>
                )}

                <form onSubmit={handlePublishSubmit} noValidate className="space-y-5">
                  <div>
                    <label
                      htmlFor="admin-blog-title"
                      className="block text-sm font-medium text-ink mb-1.5"
                    >
                      Topic / Message Title *
                    </label>
                    <input
                      id="admin-blog-title"
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., Divinely Equipped"
                      className="w-full px-4 py-3 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="admin-blog-speaker"
                        className="block text-sm font-medium text-ink mb-1.5"
                      >
                        Speaker
                      </label>
                      <input
                        id="admin-blog-speaker"
                        type="text"
                        value={speaker}
                        onChange={(e) => setSpeaker(e.target.value)}
                        placeholder="Pst. Segun Makinde"
                        className="w-full px-4 py-3 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="admin-blog-series"
                        className="block text-sm font-medium text-ink mb-1.5"
                      >
                        Category / Series
                      </label>
                      <select
                        id="admin-blog-series"
                        value={series}
                        onChange={(e) => setSeries(e.target.value)}
                        className="w-full px-4 py-3 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors"
                      >
                        {SERIES_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="admin-blog-scripture"
                        className="block text-sm font-medium text-ink mb-1.5"
                      >
                        Scripture Text Reference
                      </label>
                      <input
                        id="admin-blog-scripture"
                        type="text"
                        value={scripture}
                        onChange={(e) => setScripture(e.target.value)}
                        placeholder="e.g., Ephesians 1:3 (KJV)"
                        className="w-full px-4 py-3 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="admin-blog-scripture-quote"
                        className="block text-sm font-medium text-ink mb-1.5"
                      >
                        Scripture Verse Quote (Optional)
                      </label>
                      <input
                        id="admin-blog-scripture-quote"
                        type="text"
                        value={scriptureText}
                        onChange={(e) => setScriptureText(e.target.value)}
                        placeholder="Blessed be the God and Father..."
                        className="w-full px-4 py-3 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="admin-blog-body"
                        className="block text-sm font-medium text-ink"
                      >
                        Full Message Body *
                      </label>
                      <span className="text-xs text-ink-muted tabular-nums">
                        {wordCount} words · {estimateReadTime(previewParagraphs)}
                      </span>
                    </div>
                    <textarea
                      id="admin-blog-body"
                      rows={10}
                      value={bodyText}
                      onChange={(e) => setBodyText(e.target.value)}
                      placeholder="Write or paste the message paragraphs here. Leave a blank line between paragraphs for clean editorial spacing..."
                      className="w-full px-4 py-3.5 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors leading-relaxed"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-blog-declaration"
                      className="block text-sm font-medium text-ink mb-1.5"
                    >
                      Say These Words / Declaration (Optional)
                    </label>
                    <input
                      id="admin-blog-declaration"
                      type="text"
                      value={declaration}
                      onChange={(e) => setDeclaration(e.target.value)}
                      placeholder="e.g., I am spiritually equipped. I am mentally equipped. I am financially equipped."
                      className="w-full px-4 py-3 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-blog-closing"
                      className="block text-sm font-medium text-ink mb-1.5"
                    >
                      Closing Blessing / Note (Optional)
                    </label>
                    <textarea
                      id="admin-blog-closing"
                      rows={3}
                      value={closingNote}
                      onChange={(e) => setClosingNote(e.target.value)}
                      placeholder="Final encouragement or ministry note..."
                      className="w-full px-4 py-3 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors resize-none"
                    />
                  </div>

                  <div className="pt-2 flex flex-wrap items-center gap-4">
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 bg-crimson text-white px-8 py-4 rounded-md text-sm font-semibold hover:bg-crimson-deep transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Publish Message to Blog
                      <ArrowRight size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={resetComposer}
                      className="text-sm font-medium text-ink-muted hover:text-crimson transition-colors cursor-pointer"
                    >
                      Clear Draft
                    </button>
                  </div>
                </form>
              </div>

              {/* Right: Live Preview + Published Posts Manager */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white border border-hairline p-7 sm:p-9">
                  <p className="text-gold-deep text-xs font-semibold tracking-[0.14em] mb-4">
                    Live Blog Preview
                  </p>

                  <p className="text-xs text-ink-muted mb-2">
                    {series} · {scripture.trim() || 'Scripture Reference'} ·{' '}
                    {estimateReadTime(previewParagraphs)}
                  </p>

                  <h3 className="font-serif text-3xl font-semibold text-ink leading-tight mb-2">
                    {title.trim() || 'Your Message Title'}
                  </h3>
                  <p className="text-sm font-medium text-crimson mb-6">
                    {speaker.trim() || 'Pst. Segun Makinde'}
                  </p>

                  {scriptureText.trim() && (
                    <div className="bg-gold-soft/80 border border-gold/30 p-4 mb-6">
                      <p className="font-serif italic text-base text-ink leading-relaxed">
                        &ldquo;{scriptureText.trim()}&rdquo;
                      </p>
                    </div>
                  )}

                  <div className="space-y-4 text-sm text-ink-body leading-[1.75] max-h-[280px] overflow-y-auto pr-1">
                    {previewParagraphs.length > 0 ? (
                      previewParagraphs.map((para, i) => <p key={i}>{para}</p>)
                    ) : (
                      <p className="text-ink-muted italic">
                        As you type or import a text file, your message paragraphs will preview here with clean editorial typography.
                      </p>
                    )}
                  </div>

                  {declaration.trim() && (
                    <div className="mt-6 bg-crimson-soft border border-crimson/20 p-4">
                      <p className="text-xs font-semibold text-crimson mb-1">
                        Say these words
                      </p>
                      <p className="text-sm font-semibold text-ink">
                        {declaration.trim()}
                      </p>
                    </div>
                  )}
                </div>

                {/* Manage Published Messages */}
                <div className="bg-white border border-hairline p-7 sm:p-8">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-serif text-2xl font-semibold text-ink">
                      Published Posts ({messages.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => onViewBlog()}
                      className="text-xs font-semibold text-crimson hover:text-gold-deep whitespace-nowrap cursor-pointer"
                    >
                      Open Public Blog &rarr;
                    </button>
                  </div>

                  <div className="divide-y divide-hairline border-y border-hairline">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className="py-3.5 flex items-center justify-between gap-4"
                      >
                        <button
                          type="button"
                          onClick={() => onViewBlog(msg.id)}
                          className="text-left min-w-0 cursor-pointer group"
                        >
                          <p className="font-serif text-lg font-semibold text-ink group-hover:text-crimson truncate">
                            {msg.title}
                          </p>
                          <p className="text-xs text-ink-muted truncate">
                            {msg.speaker} · {msg.date}
                          </p>
                        </button>

                        {msg.isCustom ? (
                          <button
                            type="button"
                            onClick={() => onDeleteMessage(msg.id)}
                            aria-label={`Delete ${msg.title}`}
                            className="p-2 text-ink-muted hover:text-crimson transition-colors shrink-0 cursor-pointer"
                          >
                            <Trash2 size={16} />
                          </button>
                        ) : (
                          <span className="text-xs text-gold-deep font-medium shrink-0">
                            Featured
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'programs' && (
            <div className="grid lg:grid-cols-12 gap-10 items-start">
              {/* Left: Upcoming Program Composer Form */}
              <div className="lg:col-span-7 bg-white border border-hairline p-7 sm:p-10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-hairline pb-6 mb-6">
                  <div>
                    <h2 className="font-serif text-3xl font-semibold text-ink">
                      Add an Upcoming Program
                    </h2>
                    <p className="text-sm text-ink-muted mt-1">
                      Share special services, conferences, or outreach events with an optional flyer image.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={flyerInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/*"
                      onChange={handleFlyerUpload}
                      className="sr-only"
                    />
                    <button
                      type="button"
                      onClick={() => flyerInputRef.current?.click()}
                      className="inline-flex items-center gap-2 bg-gold-soft border border-gold/60 text-ink px-4 py-2.5 rounded-md text-xs font-semibold hover:bg-gold/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ImagePlus size={15} className="text-gold-deep" />
                      Upload Program Flyer
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProgramError('');
                        setProgramFlyer(THANKSGIVING_FLYER_SRC);
                        setProgramFlyerName('thanksgiving servce.png');
                      }}
                      className="inline-flex items-center gap-1.5 bg-white border border-hairline hover:border-crimson text-ink-body hover:text-crimson px-3.5 py-2.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Use Thanksgiving Flyer
                    </button>
                  </div>
                </div>

                {programFlyerName && (
                  <div className="mb-5 px-4 py-3 bg-alabaster border border-hairline rounded-md flex items-center justify-between gap-3 text-xs text-ink-body">
                    <span className="truncate">
                      Attached flyer: <strong className="text-ink">{programFlyerName}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setProgramFlyer('');
                        setProgramFlyerName('');
                      }}
                      className="inline-flex items-center gap-1 text-crimson font-semibold hover:underline shrink-0 cursor-pointer"
                    >
                      <X size={13} />
                      Remove
                    </button>
                  </div>
                )}

                {programError && (
                  <div
                    role="alert"
                    className="mb-6 p-4 text-sm text-crimson bg-crimson-soft border border-crimson/20 rounded-md"
                  >
                    {programError}
                  </div>
                )}

                <form onSubmit={handlePublishProgramSubmit} noValidate className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="admin-program-title"
                        className="block text-sm font-medium text-ink mb-1.5"
                      >
                        Program Title *
                      </label>
                      <input
                        id="admin-program-title"
                        type="text"
                        value={programTitle}
                        onChange={(e) => setProgramTitle(e.target.value)}
                        placeholder="e.g., Thanksgiving Service"
                        className="w-full px-4 py-3 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="admin-program-category"
                        className="block text-sm font-medium text-ink mb-1.5"
                      >
                        Program Category
                      </label>
                      <select
                        id="admin-program-category"
                        value={programCategory}
                        onChange={(e) => setProgramCategory(e.target.value)}
                        className="w-full px-4 py-3 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors"
                      >
                        {PROGRAM_CATEGORIES.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="admin-program-date"
                        className="block text-sm font-medium text-ink mb-1.5"
                      >
                        Date *
                      </label>
                      <input
                        id="admin-program-date"
                        type="text"
                        value={programDate}
                        onChange={(e) => setProgramDate(e.target.value)}
                        placeholder="e.g., Sunday, December 13, 2026"
                        className="w-full px-4 py-3 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="admin-program-time"
                        className="block text-sm font-medium text-ink mb-1.5"
                      >
                        Time *
                      </label>
                      <input
                        id="admin-program-time"
                        type="text"
                        value={programTime}
                        onChange={(e) => setProgramTime(e.target.value)}
                        placeholder="e.g., 8:00 AM"
                        className="w-full px-4 py-3 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="admin-program-venue"
                        className="block text-sm font-medium text-ink mb-1.5"
                      >
                        Venue / Address
                      </label>
                      <input
                        id="admin-program-venue"
                        type="text"
                        value={programVenue}
                        onChange={(e) => setProgramVenue(e.target.value)}
                        placeholder="33 Cypo Avenue, Off Seaside Road, Etche, Rivers State"
                        className="w-full px-4 py-3 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="admin-program-contact"
                        className="block text-sm font-medium text-ink mb-1.5"
                      >
                        Contact Number
                      </label>
                      <input
                        id="admin-program-contact"
                        type="text"
                        value={programContact}
                        onChange={(e) => setProgramContact(e.target.value)}
                        placeholder="+234 812 006 4277"
                        className="w-full px-4 py-3 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-program-description"
                      className="block text-sm font-medium text-ink mb-1.5"
                    >
                      Program Details / Invitation *
                    </label>
                    <textarea
                      id="admin-program-description"
                      rows={5}
                      value={programDescription}
                      onChange={(e) => setProgramDescription(e.target.value)}
                      placeholder="Share what God has in store for this gathering, guest ministers, or what members and first-time guests should prepare for..."
                      className="w-full px-4 py-3.5 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors leading-relaxed"
                    />
                  </div>

                  <div className="pt-2 flex flex-wrap items-center gap-4">
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 bg-crimson text-white px-8 py-4 rounded-md text-sm font-semibold hover:bg-crimson-deep transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Publish Upcoming Program
                      <ArrowRight size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={resetProgramComposer}
                      className="text-sm font-medium text-ink-muted hover:text-crimson transition-colors cursor-pointer"
                    >
                      Clear Draft
                    </button>
                  </div>
                </form>
              </div>

              {/* Right: Live Program Preview + Manage Programs */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white border border-hairline p-7 sm:p-9">
                  <p className="text-gold-deep text-xs font-semibold tracking-[0.14em] mb-4">
                    Live Program Preview
                  </p>

                  {programFlyer ? (
                    <div className="mb-5 bg-alabaster border border-hairline overflow-hidden aspect-[4/5] flex items-center justify-center">
                      <img
                        src={programFlyer}
                        alt={programTitle.trim() || 'Uploaded program flyer preview'}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  ) : (
                    <div className="mb-5 bg-obsidian text-white p-6 border border-hairline">
                      <p className="text-xs font-medium text-gold-light tracking-wide mb-2">
                        {programCategory}
                      </p>
                      <p className="font-serif text-2xl font-semibold leading-snug mb-1">
                        {programTitle.trim() || 'Upcoming Church Program'}
                      </p>
                      <p className="text-xs text-[#DFD1CC] tabular-nums">
                        {programDate.trim() || 'Date TBA'} · {programTime.trim() || 'Time TBA'}
                      </p>
                    </div>
                  )}

                  <p className="text-xs text-gold-deep font-semibold mb-2 tabular-nums">
                    {programCategory} · {programDate.trim() || 'Date TBA'} ·{' '}
                    {programTime.trim() || 'Time TBA'}
                  </p>

                  <h3 className="font-serif text-3xl font-semibold text-ink leading-tight mb-3">
                    {programTitle.trim() || 'Your Program Title'}
                  </h3>

                  <p className="text-sm text-ink-body leading-relaxed mb-5">
                    {programDescription.trim() ||
                      'Your invitation message and program details will preview here before publishing to the church homepage.'}
                  </p>

                  <div className="border-t border-hairline pt-4 space-y-2 text-xs text-ink-muted">
                    <div className="flex items-start gap-2">
                      <MapPin size={14} className="text-crimson shrink-0 mt-0.5" />
                      <span>
                        {programVenue.trim() ||
                          '33 Cypo Avenue, Off Seaside Road, Etche, Rivers State'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 tabular-nums">
                      <Clock size={14} className="text-gold-deep shrink-0" />
                      <span>
                        {programDate.trim() || 'Date TBA'} at {programTime.trim() || 'Time TBA'}
                      </span>
                    </div>
                    {programContact.trim() && (
                      <div className="flex items-center gap-2 tabular-nums">
                        <Phone size={14} className="text-crimson shrink-0" />
                        <span>{programContact.trim()}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Manage Published Programs */}
                <div className="bg-white border border-hairline p-7 sm:p-8">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-serif text-2xl font-semibold text-ink">
                      Upcoming Programs ({programs.length})
                    </h3>
                    <button
                      type="button"
                      onClick={onViewPrograms}
                      className="text-xs font-semibold text-crimson hover:text-gold-deep whitespace-nowrap cursor-pointer"
                    >
                      View on Homepage &rarr;
                    </button>
                  </div>

                  {programs.length === 0 ? (
                    <div className="py-6 border-y border-hairline text-sm text-ink-muted">
                      No upcoming programs are currently displayed on the homepage. Use the form to add a new program.
                    </div>
                  ) : (
                    <div className="divide-y divide-hairline border-y border-hairline">
                      {programs.map((program) => (
                        <div
                          key={program.id}
                          className="py-3.5 flex items-center justify-between gap-4"
                        >
                          <button
                            type="button"
                            onClick={onViewPrograms}
                            className="text-left min-w-0 cursor-pointer group flex items-center gap-3.5"
                          >
                            {program.flyerImage && (
                              <img
                                src={program.flyerImage}
                                alt={`${program.title} flyer`}
                                referrerPolicy="no-referrer"
                                className="w-11 h-14 object-cover border border-hairline bg-alabaster shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              <p className="font-serif text-lg font-semibold text-ink group-hover:text-crimson truncate">
                                {program.title}
                              </p>
                              <p className="text-xs text-ink-muted truncate tabular-nums">
                                {program.date} · {program.time}
                              </p>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteProgram(program.id)}
                            aria-label={`Remove ${program.title}`}
                            title={`Remove ${program.title} from homepage`}
                            className="p-2 text-ink-muted hover:text-crimson transition-colors shrink-0 cursor-pointer"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'visits' && (
            <div className="bg-white border border-hairline p-7 sm:p-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-hairline pb-6 mb-6">
                <div>
                  <h2 className="font-serif text-3xl font-semibold text-ink">
                    Plan Your Visit Submissions
                  </h2>
                  <p className="text-sm text-ink-muted mt-1">
                    Download guest registrations directly as an Excel spreadsheet (.xlsx) or CSV file with{' '}
                    <span className="font-mono text-xs text-ink">YYYY-MM-DD HH:mm:ss</span>{' '}
                    timestamps.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => downloadVisitExcel(visitSubmissions)}
                    className="inline-flex items-center gap-2 bg-crimson text-white px-5 py-3 rounded-md text-xs sm:text-sm font-semibold hover:bg-crimson-deep transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileSpreadsheet size={15} />
                    {visitSubmissions.length > 0
                      ? 'Download Excel (.xlsx)'
                      : 'Download Excel Template'}
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadVisitCsv(visitSubmissions)}
                    className="inline-flex items-center gap-2 bg-white border border-hairline hover:border-crimson text-ink hover:text-crimson px-4 py-3 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download size={15} />
                    {visitSubmissions.length > 0 ? 'Download CSV' : 'CSV Template'}
                  </button>
                  <button
                    type="button"
                    onClick={onOpenVisitPage}
                    className="inline-flex items-center gap-1.5 bg-white border border-hairline hover:border-crimson text-ink-body hover:text-crimson px-4 py-3 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Open Visit Form
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <p className="text-xs text-ink-muted">
                  Columns:{' '}
                  <span className="font-mono text-ink">
                    {VISIT_CSV_HEADERS.join(', ')}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => setSheetsOpen((prev) => !prev)}
                  className="text-xs font-semibold text-crimson hover:text-gold-deep transition-colors cursor-pointer"
                >
                  {sheetsOpen
                    ? 'Hide Live Google Sheet Setup'
                    : 'Auto-Send to Google Sheets / Excel?'}
                </button>
              </div>

              {sheetsOpen && (
                <div className="mb-8 bg-alabaster border border-hairline p-6 space-y-4">
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-ink">
                      Optional: Auto-Append Every Visit to a Google Sheet
                    </h3>
                    <p className="text-xs sm:text-sm text-ink-body mt-1 leading-relaxed">
                      In Google Sheets, open <strong>Extensions &rarr; Apps Script</strong>, paste the script below, deploy as a <strong>Web App (Anyone can access)</strong>, and paste your Web App URL in <code className="font-mono text-xs bg-white px-1.5 py-0.5 border border-hairline">VITE_SHEETS_WEBHOOK_URL</code> or below.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="url"
                      value={webhookInput}
                      onChange={(e) => {
                        setWebhookInput(e.target.value);
                        setWebhookStatus('');
                      }}
                      placeholder="https://script.google.com/macros/s/.../exec"
                      className="flex-1 px-4 py-2.5 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const trimmed = webhookInput.trim();
                        if (trimmed && !isValidHttpUrl(trimmed)) {
                          setWebhookStatus('Please enter a valid https:// Google Apps Script URL.');
                          return;
                        }
                        saveVisitSheetsWebhookUrl(trimmed);
                        setWebhookStatus(
                          trimmed
                            ? 'Spreadsheet webhook URL saved in this browser.'
                            : 'Spreadsheet webhook URL cleared.'
                        );
                      }}
                      className="bg-crimson hover:bg-crimson-deep text-white px-5 py-2.5 rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Save Sheet URL
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (navigator.clipboard) {
                          navigator.clipboard
                            .writeText(GOOGLE_APPS_SCRIPT_TEMPLATE)
                            .catch(() => {});
                        }
                        setCopiedScript(true);
                        setTimeout(() => setCopiedScript(false), 2400);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 bg-white border border-hairline hover:border-crimson text-ink px-4 py-2.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Copy size={14} />
                      {copiedScript ? 'Script Copied' : 'Copy Apps Script'}
                    </button>
                  </div>

                  {webhookStatus && (
                    <p className="text-xs font-medium text-crimson">{webhookStatus}</p>
                  )}
                </div>
              )}

              {visitSubmissions.length === 0 ? (
                <div className="bg-alabaster border border-hairline p-8 text-center">
                  <p className="font-serif text-2xl font-semibold text-ink mb-2">
                    No Visit Submissions Recorded Yet
                  </p>
                  <p className="text-sm text-ink-body max-w-xl mx-auto mb-6">
                    Whenever guests submit the Plan Your Visit form, their details appear here right away so you can export them to Excel (.xlsx) or CSV in one click.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => downloadVisitExcel([])}
                      className="inline-flex items-center gap-2 bg-crimson hover:bg-crimson-deep text-white px-5 py-2.5 rounded-md text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <FileSpreadsheet size={14} />
                      Download Excel (.xlsx) Template
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadVisitCsv([])}
                      className="inline-flex items-center gap-2 bg-white border border-hairline hover:border-crimson text-ink px-5 py-2.5 rounded-md text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Download size={14} className="text-crimson" />
                      Download CSV Template
                    </button>
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto border border-hairline">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-alabaster border-b border-hairline text-xs font-semibold text-ink-muted">
                        <th className="py-3 px-4">Guest</th>
                        <th className="py-3 px-4">Contact</th>
                        <th className="py-3 px-4">Gathering</th>
                        <th className="py-3 px-4">Party</th>
                        <th className="py-3 px-4">Submitted At</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-hairline">
                      {visitSubmissions.map((entry) => (
                        <tr key={entry.id} className="hover:bg-alabaster/50">
                          <td className="py-3.5 px-4 align-top">
                            <p className="font-semibold text-ink">{entry.full_name}</p>
                            {entry.prayer_note && (
                              <p className="text-xs text-ink-muted mt-0.5 max-w-xs line-clamp-2">
                                {entry.prayer_note}
                              </p>
                            )}
                          </td>
                          <td className="py-3.5 px-4 align-top text-xs text-ink-body">
                            <p>{entry.email}</p>
                            {entry.phone && (
                              <p className="text-ink-muted tabular-nums mt-0.5">{entry.phone}</p>
                            )}
                          </td>
                          <td className="py-3.5 px-4 align-top text-xs text-ink-body">
                            {entry.preferred_service}
                          </td>
                          <td className="py-3.5 px-4 align-top text-xs text-ink-body tabular-nums">
                            {entry.guests} {entry.guests === '1' ? 'guest' : 'guests'}
                            {entry.bringing_children ? ' · Kids check-in' : ''}
                          </td>
                          <td className="py-3.5 px-4 align-top font-mono text-xs text-ink-muted tabular-nums whitespace-nowrap">
                            {entry.submitted_at}
                          </td>
                          <td className="py-3.5 px-4 align-top text-right">
                            <button
                              type="button"
                              onClick={() => onDeleteVisit(entry.id)}
                              aria-label={`Remove visit submission from ${entry.full_name}`}
                              className="p-1.5 text-ink-muted hover:text-crimson transition-colors cursor-pointer"
                            >
                              <Trash2 size={15} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
