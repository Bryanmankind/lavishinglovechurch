import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Copy,
  Heart,
  Landmark,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';

interface GivePageProps {
  onBackHome: () => void;
  onOpenVisit: () => void;
}

const FUNDS = [
  {
    id: 'Tithe',
    description: 'Honoring God faithfully with the first tenth of our increase.',
  },
  {
    id: 'Offering',
    description: 'Supporting weekly worship, pastoral care, and local ministry.',
  },
  {
    id: 'Building Fund',
    description: 'Expanding our sanctuary and community spaces in Rivers State.',
  },
  {
    id: 'Missions',
    description: 'Reaching underserved communities and global outreach partners.',
  },
] as const;

type FundName = (typeof FUNDS)[number]['id'];

const PRESET_AMOUNTS = ['10,000', '25,000', '50,000', '100,000'];

export default function GivePage({ onBackHome, onOpenVisit }: GivePageProps) {
  const [selectedFund, setSelectedFund] = useState<FundName>('Tithe');
  const [frequency, setFrequency] = useState<'One-Time' | 'Monthly'>('One-Time');
  const [amount, setAmount] = useState('25,000');
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [formError, setFormError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeFundDetails = FUNDS.find((f) => f.id === selectedFund) || FUNDS[0];

  const handleCopy = (value: string, key: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2400);
  };

  const handleGiveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount.replace(/,/g, '').trim());
    if (!numeric || Number.isNaN(numeric) || numeric <= 0) {
      setFormError('Please enter a valid giving amount greater than zero.');
      return;
    }
    if (!donorName.trim()) {
      setFormError('Please enter your name for your giving record.');
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(donorEmail.trim())) {
      setFormError('Please enter a valid email address for confirmation.');
      return;
    }
    setFormError('');
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-alabaster min-h-[calc(100vh-5.25rem)]">
      {/* Editorial Crimson-Obsidian Hero Header */}
      <section className="bg-obsidian text-white relative overflow-hidden py-14 lg:py-20">
        <div
          aria-hidden="true"
          className="absolute top-0 right-0 w-1/2 h-full bg-crimson/20 blur-[140px] pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 w-1/3 h-2/3 bg-gold/12 blur-[140px] pointer-events-none"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#D5C6C1] hover:text-gold-light transition-colors mb-7 cursor-pointer"
          >
            <ArrowLeft size={16} />
            Back to Home
          </button>

          <div className="grid lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <p className="text-gold-light font-semibold text-sm tracking-[0.14em] mb-3">
                Generosity &amp; Stewardship
              </p>
              <h1 className="font-serif font-semibold text-white text-4xl sm:text-5xl lg:text-[58px] leading-[1.06] mb-5">
                Partner With Us in Expanding{' '}
                <span className="italic text-gold-light">the Kingdom.</span>
              </h1>
              <p className="text-[#DDD0CB] text-base sm:text-lg leading-relaxed max-w-2xl">
                Every seed sown through Lavishing Love Church strengthens local outreach, supports families in need, and carries the message of Christ across Rivers State and beyond.
              </p>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <p className="font-serif italic text-xl text-gold-light leading-snug">
                &ldquo;God loves a cheerful giver.&rdquo;
              </p>
              <p className="text-xs text-[#BDAFA9] tracking-wide mt-1.5">
                2 Corinthians 9:7
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Giving Workspace */}
      <section className="py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left: Interactive Giving Form */}
            <div className="lg:col-span-7 bg-white border border-hairline p-7 sm:p-10">
              {submitted ? (
                <div className="py-4">
                  <div className="w-13 h-13 rounded-full bg-crimson-soft text-crimson flex items-center justify-center mb-6">
                    <Check size={26} />
                  </div>
                  <p className="text-gold-deep text-sm font-semibold tracking-[0.12em] mb-2">
                    Giving Reference Ready
                  </p>
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-ink mb-3">
                    Thank You for Your Generosity, {donorName}.
                  </h2>
                  <p className="text-ink-body text-base leading-relaxed mb-6">
                    Your <strong className="text-ink font-semibold">{frequency}</strong> gift of{' '}
                    <strong className="text-crimson font-semibold tabular-nums">
                      NGN {amount}
                    </strong>{' '}
                    to <strong className="text-ink font-semibold">{selectedFund}</strong> has been logged for{' '}
                    <span className="text-ink font-medium">{donorEmail}</span>.
                  </p>

                  <div className="bg-alabaster border border-hairline p-5 mb-7 space-y-2.5 text-sm">
                    <p className="font-semibold text-ink">
                      Complete via Direct Bank Transfer
                    </p>
                    <p className="text-ink-body">
                      Bank: <strong className="text-ink">Monipoint</strong> · Account Name:{' '}
                      <strong className="text-ink">Lavishing Love Church</strong>
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <span className="font-semibold text-crimson text-lg tabular-nums">
                        3000192112
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy('3000192112', 'receipt-acct')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-hairline rounded-md text-xs font-semibold text-ink hover:border-crimson transition-colors cursor-pointer"
                      >
                        {copiedKey === 'receipt-acct' ? (
                          <>
                            <Check size={14} className="text-crimson" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy size={14} className="text-gold-deep" /> Copy Account Number
                          </>
                        )}
                      </button>
                    </div>
                    <p className="text-xs text-ink-muted pt-1">
                      For donations of any amount, send a text to{' '}
                      <a href="tel:+2348120064277" className="text-crimson font-medium hover:underline">
                        +234 812 006 4277
                      </a>{' '}
                      to receive our e-message.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setDonorName('');
                        setDonorEmail('');
                      }}
                      className="bg-crimson text-white px-7 py-3 rounded-md text-sm font-semibold hover:bg-crimson-deep transition-colors cursor-pointer"
                    >
                      Give Again
                    </button>
                    <button
                      type="button"
                      onClick={onBackHome}
                      className="text-sm font-semibold text-crimson hover:text-gold-deep transition-colors cursor-pointer"
                    >
                      Return to Home
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleGiveSubmit} noValidate className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-hairline pb-5">
                    <div>
                      <h2 className="font-serif text-3xl font-semibold text-ink">
                        Make a Gift
                      </h2>
                      <p className="text-sm text-ink-muted mt-1">
                        Choose a ministry fund and enter your amount below.
                      </p>
                    </div>

                    {/* Frequency segmented control */}
                    <div className="inline-flex bg-alabaster border border-hairline p-1 rounded-md self-start">
                      {(['One-Time', 'Monthly'] as const).map((freq) => (
                        <button
                          key={freq}
                          type="button"
                          onClick={() => setFrequency(freq)}
                          className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                            frequency === freq
                              ? 'bg-crimson text-white'
                              : 'text-ink-body hover:text-crimson'
                          }`}
                        >
                          {freq}
                        </button>
                      ))}
                    </div>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="p-4 text-sm text-crimson bg-crimson-soft border border-crimson/20 rounded-md"
                    >
                      {formError}
                    </div>
                  )}

                  {/* Fund Selector */}
                  <div>
                    <span className="block text-sm font-medium text-ink mb-2.5">
                      Select Fund
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {FUNDS.map((fund) => (
                        <button
                          key={fund.id}
                          type="button"
                          onClick={() => setSelectedFund(fund.id)}
                          className={`px-3 py-2.5 text-sm font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                            selectedFund === fund.id
                              ? 'bg-crimson text-white border-crimson'
                              : 'bg-white text-ink-body border-hairline hover:border-gold-deep hover:text-crimson'
                          }`}
                        >
                          {fund.id}
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-ink-muted mt-2.5">
                      {activeFundDetails.description}
                    </p>
                  </div>

                  {/* Amount Presets & Input */}
                  <div>
                    <label
                      htmlFor="give-amount-input"
                      className="block text-sm font-medium text-ink mb-2.5"
                    >
                      Amount (NGN)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-3">
                      {PRESET_AMOUNTS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setAmount(preset)}
                          className={`py-2.5 text-sm font-semibold tabular-nums rounded-md border transition-colors cursor-pointer ${
                            amount === preset
                              ? 'bg-gold-soft border-gold text-ink'
                              : 'bg-alabaster/60 border-hairline text-ink-body hover:border-gold'
                          }`}
                        >
                          ₦{preset}
                        </button>
                      ))}
                    </div>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gold-deep font-semibold text-sm">
                        NGN
                      </span>
                      <input
                        id="give-amount-input"
                        type="text"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="25,000"
                        className="w-full pl-14 pr-4 py-3.5 text-base font-semibold tabular-nums text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors"
                      />
                    </div>
                  </div>

                  {/* Donor Details */}
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="donor-name"
                        className="block text-sm font-medium text-ink mb-1.5"
                      >
                        Full Name *
                      </label>
                      <input
                        id="donor-name"
                        type="text"
                        value={donorName}
                        onChange={(e) => setDonorName(e.target.value)}
                        placeholder="Chinedu Eze"
                        className="w-full px-4 py-3 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="donor-email"
                        className="block text-sm font-medium text-ink mb-1.5"
                      >
                        Email Address *
                      </label>
                      <input
                        id="donor-email"
                        type="email"
                        value={donorEmail}
                        onChange={(e) => setDonorEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-4 py-3 text-sm text-ink bg-white border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 bg-crimson text-white px-8 py-4 rounded-md text-sm font-semibold hover:bg-crimson-deep transition-colors duration-200 cursor-pointer"
                  >
                    Continue · Give NGN {amount || '0'} ({selectedFund})
                    <ArrowRight size={16} />
                  </button>
                </form>
              )}
            </div>

            {/* Right: Direct Transfer & Ways to Give */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-hairline p-7 sm:p-8">
                <div className="flex items-center gap-3 mb-5">
                  <Landmark size={20} className="text-crimson" />
                  <h3 className="font-serif text-2xl font-semibold text-ink">
                    Direct Bank Transfer
                  </h3>
                </div>
                <p className="text-sm text-ink-body leading-relaxed mb-6">
                  Transfer directly into our official church account below. Please include your fund (e.g., Tithe, Offering, or Building Fund) in the transfer narration.
                </p>

                <div className="space-y-4">
                  <div className="bg-alabaster border border-hairline p-5 rounded-md">
                    <p className="text-xs font-semibold text-gold-deep tracking-wide">
                      Official Church Account · Monipoint
                    </p>
                    <p className="text-sm font-medium text-ink mt-1">Lavishing Love Church</p>
                    <div className="flex items-center justify-between gap-3 mt-2.5">
                      <span className="text-2xl font-bold text-crimson tabular-nums tracking-wide">
                        3000192112
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy('3000192112', 'monipoint')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-hairline rounded text-xs font-semibold text-ink hover:border-crimson transition-colors cursor-pointer"
                      >
                        {copiedKey === 'monipoint' ? (
                          <>
                            <Check size={13} className="text-crimson" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy size={13} className="text-gold-deep" /> Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="bg-gold-soft/70 border border-gold/35 p-4 rounded-md">
                    <div className="flex items-start gap-3">
                      <MessageSquare size={17} className="text-gold-deep shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-ink mb-1">
                          Build With Us · E-Message Confirmation
                        </p>
                        <p className="text-xs text-ink-body leading-relaxed mb-2.5">
                          For donations of any amount, kindly send a text to the number below to receive our e-message.
                        </p>
                        <div className="flex items-center justify-between gap-3">
                          <a
                            href="tel:+2348120064277"
                            className="text-sm font-bold text-crimson hover:text-gold-deep tabular-nums transition-colors"
                          >
                            +234 812 006 4277
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopy('+2348120064277', 'sms')}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-hairline rounded text-xs font-semibold text-ink hover:border-crimson transition-colors cursor-pointer"
                          >
                            {copiedKey === 'sms' ? (
                              <>
                                <Check size={12} className="text-crimson" /> Copied
                              </>
                            ) : (
                              <>
                                <Copy size={12} className="text-gold-deep" /> Copy
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-hairline p-7 sm:p-8 space-y-5">
                <div className="flex items-start gap-3.5">
                  <Building2 size={19} className="text-gold-deep shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-ink">In-Person During Worship</p>
                    <p className="text-sm text-ink-body mt-1 leading-relaxed">
                      Giving envelopes and POS terminals are available at the hospitality desk during every Sunday, Tuesday, and Saturday gathering at 33 Cypo Avenue Off Seaside Road, Etche, Rivers State.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 pt-4 border-t border-hairline">
                  <ShieldCheck size={19} className="text-crimson shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-ink">Faithful Stewardship</p>
                    <p className="text-sm text-ink-body mt-1 leading-relaxed">
                      All contributions are stewarded transparently by our finance committee toward ministry operations, benevolence, and community outreach.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-crimson text-white p-7 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-gold-light tracking-wide">
                    New to Lavishing Love?
                  </p>
                  <p className="font-serif text-xl font-semibold mt-0.5">
                    Worship With Us This Sunday
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenVisit}
                  className="inline-flex items-center gap-1.5 bg-white text-crimson hover:bg-alabaster px-5 py-2.5 rounded-md text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Heart size={15} />
                  Plan Visit
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
