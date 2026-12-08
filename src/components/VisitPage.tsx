import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Heart,
  Mail,
  MapPin,
  Phone,
  Users,
} from 'lucide-react';
import SocialLinks from './SocialLinks';
import { formatSqlDatetime, VisitSubmission } from '../data/visitSubmissions';

interface VisitPageProps {
  initialService: string;
  onRecordVisit?: (submission: VisitSubmission) => Promise<void> | void;
  onBackHome: () => void;
  onOpenGive: () => void;
}

const SERVICE_OPTIONS = [
  'Main Worship — Sunday, 8:00 AM',
  'Rhema Hour — Tuesday, 5:00 PM',
  'Showers Of Mercy — Saturday, 7:00 AM',
];

export default function VisitPage({
  initialService,
  onRecordVisit,
  onBackHome,
  onOpenGive,
}: VisitPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState(initialService || SERVICE_OPTIONS[0]);
  const [guests, setGuests] = useState('1');
  const [bringingChildren, setBringingChildren] = useState(false);
  const [prayerNote, setPrayerNote] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (initialService) {
      setService(initialService);
    }
  }, [initialService]);

  const serviceOptions =
    initialService && !SERVICE_OPTIONS.includes(initialService)
      ? [initialService, ...SERVICE_OPTIONS]
      : SERVICE_OPTIONS;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!fullName.trim()) {
      setError('Please enter your full name so our hospitality team can welcome you.');
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await onRecordVisit?.({
        id: `visit-${Date.now().toString(36)}`,
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        preferred_service: service,
        guests,
        bringing_children: bringingChildren,
        prayer_note: prayerNote.trim(),
        submitted_at: formatSqlDatetime(new Date()),
      });
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'We could not save your visit details right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-alabaster min-h-[calc(100vh-5.25rem)]">
      {/* Page Header Band */}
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

          <div className="max-w-3xl">
            <p className="text-gold-deep font-semibold text-sm tracking-[0.14em] mb-3">
              Plan Your Visit
            </p>
            <h1 className="font-serif font-semibold text-ink text-4xl sm:text-5xl lg:text-[56px] leading-[1.06] mb-5">
              Let Us Know You&apos;re{' '}
              <span className="text-crimson italic">Coming.</span>
            </h1>
            <p className="text-base sm:text-lg text-ink-body leading-relaxed max-w-2xl">
              Visiting a church for the first time can feel unfamiliar. Share a few details below so our welcome hosts can greet you at the entrance, assist with children&apos;s check-in, and save you a comfortable seat.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content Split */}
      <section className="py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Form Column */}
            <div className="lg:col-span-7 bg-white border border-hairline p-7 sm:p-10">
              {submitted ? (
                <div className="py-6">
                  <div className="w-13 h-13 rounded-full bg-crimson-soft text-crimson flex items-center justify-center mb-6">
                    <Check size={26} />
                  </div>
                  <p className="text-gold-deep text-sm font-semibold tracking-[0.12em] mb-2">
                    Visit Confirmed
                  </p>
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-ink mb-4">
                    We Look Forward to Welcoming You, {fullName}.
                  </h2>
                  <p className="text-ink-body text-base leading-relaxed mb-6">
                    Our hospitality team has noted your visit for{' '}
                    <strong className="text-ink font-semibold">{service}</strong> ({guests}{' '}
                    {guests === '1' ? 'guest' : 'guests'}
                    {bringingChildren ? ', with children check-in' : ''}). We have sent arrival and parking notes to{' '}
                    <span className="text-crimson font-medium">{email}</span>.
                  </p>

                  <div className="bg-alabaster border border-hairline p-5 mb-8 space-y-2 text-sm text-ink-body">
                    <p className="font-semibold text-ink">Where to Meet Our Hosts</p>
                    <p>
                      Look for the Welcome Desk just inside the main lobby at 33 Cypo Avenue Off Seaside Road, Etche, Rivers State—we will take care of everything from there.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={onBackHome}
                      className="inline-flex items-center gap-2 bg-crimson text-white px-7 py-3 rounded-md text-sm font-semibold hover:bg-crimson-deep transition-colors cursor-pointer"
                    >
                      Return to Home
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setFullName('');
                        setEmail('');
                        setPhone('');
                        setPrayerNote('');
                        setBringingChildren(false);
                      }}
                      className="text-sm font-semibold text-crimson hover:text-gold-deep transition-colors cursor-pointer"
                    >
                      Register another guest
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <div className="border-b border-hairline pb-5">
                    <h2 className="font-serif text-3xl font-semibold text-ink">
                      Your Visit Details
                    </h2>
                    <p className="text-sm text-ink-muted mt-1">
                      Takes less than a minute. We respect your privacy and will only follow up regarding your visit.
                    </p>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="p-4 text-sm text-crimson bg-crimson-soft border border-crimson/20 rounded-md"
                    >
                      {error}
                    </div>
                  )}

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="page-visit-name"
                        className="block text-sm font-medium text-ink mb-1.5"
                      >
                        Full Name *
                      </label>
                      <input
                        id="page-visit-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Adaeze Okafor"
                        className="w-full px-4 py-3 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="page-visit-email"
                        className="block text-sm font-medium text-ink mb-1.5"
                      >
                        Email Address *
                      </label>
                      <input
                        id="page-visit-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-4 py-3 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="page-visit-phone"
                        className="block text-sm font-medium text-ink mb-1.5"
                      >
                        Phone Number (Optional)
                      </label>
                      <input
                        id="page-visit-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+234 800 000 0000"
                        className="w-full px-4 py-3 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="page-visit-guests"
                        className="block text-sm font-medium text-ink mb-1.5"
                      >
                        Number of Guests
                      </label>
                      <select
                        id="page-visit-guests"
                        value={guests}
                        onChange={(e) => setGuests(e.target.value)}
                        className="w-full px-4 py-3 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors"
                      >
                        <option value="1">1 person (Just me)</option>
                        <option value="2">2 people</option>
                        <option value="3">3 people</option>
                        <option value="4+">4+ family / group</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="page-visit-service"
                      className="block text-sm font-medium text-ink mb-1.5"
                    >
                      Preferred Gathering
                    </label>
                    <select
                      id="page-visit-service"
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="w-full px-4 py-3 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors"
                    >
                      {serviceOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <label className="flex items-start gap-3 cursor-pointer select-none pt-1">
                    <input
                      type="checkbox"
                      checked={bringingChildren}
                      onChange={(e) => setBringingChildren(e.target.checked)}
                      className="mt-1 h-4 w-4 accent-crimson rounded"
                    />
                    <span className="text-sm text-ink-body leading-relaxed">
                      I am bringing children and would like quick assistance with Children&apos;s Church check-in.
                    </span>
                  </label>

                  <div>
                    <label
                      htmlFor="page-visit-note"
                      className="block text-sm font-medium text-ink mb-1.5"
                    >
                      Prayer Request or Questions (Optional)
                    </label>
                    <textarea
                      id="page-visit-note"
                      rows={4}
                      value={prayerNote}
                      onChange={(e) => setPrayerNote(e.target.value)}
                      placeholder="Let us know how we can pray for you or make your visit more comfortable..."
                      className="w-full px-4 py-3 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors resize-none"
                    />
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-4">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2 bg-crimson text-white px-8 py-4 rounded-md text-sm font-semibold hover:bg-crimson-deep disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-200 cursor-pointer"
                    >
                      {submitting ? 'Saving Your Visit...' : 'Confirm Your Visit'}
                      <ArrowRight size={16} />
                    </button>
                    <span className="text-xs text-ink-muted">
                      Doors open 30 minutes before every service.
                    </span>
                  </div>
                </form>
              )}
            </div>

            {/* Visitor Guide Column */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-hairline p-7 sm:p-8">
                <h3 className="font-serif text-2xl font-semibold text-ink mb-6">
                  Location &amp; Gathering Times
                </h3>
                <div className="space-y-5 text-sm">
                  <div className="flex items-start gap-3.5">
                    <MapPin size={19} className="text-crimson shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-ink">Etche Main Sanctuary</p>
                      <p className="text-ink-body mt-0.5 leading-relaxed">
                        33 Cypo Avenue Off Seaside Road, Etche, Rivers State
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5">
                    <Calendar size={19} className="text-gold-deep shrink-0 mt-0.5" />
                    <div className="space-y-1.5 text-ink-body">
                      <p className="font-semibold text-ink">Weekly Gatherings</p>
                      <p>Main Worship · Sundays, 8:00 AM</p>
                      <p>Rhema Hour · Tuesdays, 5:00 PM</p>
                      <p>Showers Of Mercy · Saturdays, 7:00 AM</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5">
                    <Phone size={19} className="text-gold-deep shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-ink">Church Contact</p>
                      <a
                        href="tel:+2348120064277"
                        className="text-crimson hover:text-gold-deep transition-colors mt-0.5 inline-block tabular-nums"
                      >
                        +234 812 006 4277
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5">
                    <Mail size={19} className="text-crimson shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-ink">Hospitality Desk</p>
                      <a
                        href="mailto:lavishinglovechurch@gmail.com"
                        className="text-crimson hover:text-gold-deep transition-colors mt-0.5 inline-block"
                      >
                        lavishinglovechurch@gmail.com
                      </a>
                    </div>
                  </div>
                </div>
                <div className="border-t border-hairline mt-6 pt-6">
                  <p className="text-xs font-semibold text-gold-deep tracking-wide mb-3">
                    Connect With Us Online
                  </p>
                  <SocialLinks variant="light" />
                </div>
              </div>

              <div className="bg-white border border-hairline p-7 sm:p-8">
                <h3 className="font-serif text-2xl font-semibold text-ink mb-5">
                  What to Expect
                </h3>
                <ul className="space-y-4 text-sm text-ink-body leading-relaxed">
                  <li className="flex items-start gap-3">
                    <Heart size={17} className="text-gold-deep shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-ink font-semibold">Come as you are.</strong> Whether you prefer traditional attire or casual wear, you will fit right in.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Clock size={17} className="text-crimson shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-ink font-semibold">90-minute Sunday worship.</strong> Expect uplifting praise, biblical teaching, and time to connect afterward.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Users size={17} className="text-gold-deep shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-ink font-semibold">Caring Kids Ministry.</strong> Safe, joyful classes run alongside Sunday morning worship for children ages 2–12.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="bg-obsidian text-white p-7 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-gold-light tracking-wide">
                    Kingdom Partnership
                  </p>
                  <p className="font-serif text-xl font-semibold mt-0.5">
                    Looking to Give Online?
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenGive}
                  className="bg-crimson hover:bg-[#990A2A] text-white px-5 py-2.5 rounded-md text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  Give Page
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
