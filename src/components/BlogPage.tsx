import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Search,
} from 'lucide-react';
import { BlogMessage } from '../data/blogMessages';

interface BlogPageProps {
  messages: BlogMessage[];
  selectedMessageId: string | null;
  onSelectMessage: (id: string) => void;
  onBackHome: () => void;
  onOpenVisit: () => void;
  onOpenGive: () => void;
}

export default function BlogPage({
  messages,
  selectedMessageId,
  onSelectMessage,
  onBackHome,
  onOpenVisit,
  onOpenGive,
}: BlogPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSeries, setActiveSeries] = useState<string>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const seriesTabs = [
    'All',
    ...Array.from(new Set(messages.map((m) => m.series).filter(Boolean))),
  ];

  const filteredMessages = messages.filter((msg) => {
    const matchesSeries = activeSeries === 'All' || msg.series === activeSeries;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return matchesSeries;
    return (
      matchesSeries &&
      (msg.title.toLowerCase().includes(q) ||
        msg.speaker.toLowerCase().includes(q) ||
        msg.scripture.toLowerCase().includes(q) ||
        msg.paragraphs.some((p) => p.toLowerCase().includes(q)))
    );
  });

  const activeMessage =
    messages.find((m) => m.id === selectedMessageId) ||
    filteredMessages[0] ||
    messages[0] ||
    null;

  const handleCopyMessage = (msg: BlogMessage) => {
    const formatted = [
      `LAVISHING LOVE CHURCH — ${msg.title.toUpperCase()}`,
      msg.scripture ? `Text: ${msg.scripture}` : '',
      msg.scriptureText ? `"${msg.scriptureText}"` : '',
      `Speaker: ${msg.speaker}`,
      '',
      ...msg.paragraphs,
      msg.declaration ? `\nSay these words:\n${msg.declaration}` : '',
      msg.closingNote ? `\n${msg.closingNote}` : '',
    ]
      .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
      .join('\n\n');

    if (navigator.clipboard) {
      navigator.clipboard.writeText(formatted).catch(() => {});
    }
    setCopiedId(msg.id);
    setTimeout(() => setCopiedId(null), 2400);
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
              Written Word &amp; Teachings
            </p>
            <h1 className="font-serif font-semibold text-ink text-4xl sm:text-5xl lg:text-[56px] leading-[1.06] mb-5">
              Message{' '}
              <span className="text-crimson italic">Blog.</span>
            </h1>
            <p className="text-base sm:text-lg text-ink-body leading-relaxed max-w-2xl">
              Read full sermon extracts, scriptures, and faith confessions from Lavishing Love Church.
            </p>
          </div>
        </div>
      </section>

      {/* Blog Library + Editorial Reader */}
      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Filter & Search Bar (shown when multiple messages or filtering) */}
          {(messages.length > 1 || searchQuery) && (
            <div className="bg-white border border-hairline p-4 sm:p-5 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {seriesTabs.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveSeries(tab)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      activeSeries === tab
                        ? 'bg-crimson text-white'
                        : 'bg-alabaster text-ink-body hover:text-crimson'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="relative w-full lg:w-72 shrink-0">
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none"
                />
                <input
                  type="search"
                  aria-label="Search blog messages"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search messages or scripture..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm text-ink bg-alabaster/70 border border-hairline rounded-md focus:outline-none focus:border-crimson transition-colors"
                />
              </div>
            </div>
          )}

          <div
            className={
              filteredMessages.length > 1
                ? 'grid lg:grid-cols-12 gap-8 lg:gap-10 items-start'
                : 'max-w-4xl mx-auto'
            }
          >
            {/* Left Column: Message Archive List (shown when more than 1 message) */}
            {filteredMessages.length > 1 && (
              <div className="lg:col-span-5 space-y-3">
                {filteredMessages.map((msg) => {
                  const isSelected = activeMessage?.id === msg.id;
                  return (
                    <div
                      key={msg.id}
                      className={`border transition-colors duration-200 ${
                        isSelected
                          ? 'bg-crimson border-crimson text-white shadow-md'
                          : 'bg-white border-hairline text-ink hover:border-gold-deep/60'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectMessage(msg.id)}
                        className="w-full text-left p-6 cursor-pointer"
                      >
                        <p
                          className={`text-xs font-medium mb-2 ${
                            isSelected ? 'text-gold-light' : 'text-gold-deep'
                          }`}
                        >
                          {msg.series} · {msg.scripture} · {msg.readTime}
                        </p>
                        <h2
                          className={`font-serif text-2xl sm:text-[26px] font-semibold leading-snug mb-2 ${
                            isSelected ? 'text-white' : 'text-ink'
                          }`}
                        >
                          {msg.title}
                        </h2>
                        <p
                          className={`text-sm line-clamp-2 leading-relaxed mb-3 ${
                            isSelected ? 'text-[#F4E6E9]' : 'text-ink-body'
                          }`}
                        >
                          {msg.paragraphs[0]}
                        </p>
                        <p
                          className={`text-xs ${
                            isSelected ? 'text-gold-light/90' : 'text-ink-muted'
                          }`}
                        >
                          {msg.speaker} · {msg.date}
                        </p>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Empty filter fallback */}
            {filteredMessages.length === 0 && (
              <div className="lg:col-span-12 bg-white border border-hairline p-8 text-center">
                <p className="font-serif text-2xl font-semibold text-ink mb-2">
                  No matching messages
                </p>
                <p className="text-sm text-ink-muted mb-5">
                  Try clearing your search to view published messages.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSeries('All');
                    setSearchQuery('');
                  }}
                  className="text-sm font-semibold text-crimson hover:text-gold-deep cursor-pointer"
                >
                  Show all messages
                </button>
              </div>
            )}

            {/* Editorial Reader */}
            {activeMessage && filteredMessages.length > 0 && (
              <div className={filteredMessages.length > 1 ? 'lg:col-span-7' : ''}>
                <article className="bg-white border border-hairline p-7 sm:p-11 lg:p-12">
                  <div className="border-b border-hairline pb-6 mb-8">
                    <p className="text-xs font-semibold text-gold-deep tracking-[0.08em] mb-2">
                      {activeMessage.series} · {activeMessage.date} · {activeMessage.readTime}
                    </p>
                    <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-semibold text-ink leading-[1.08] mb-2">
                      {activeMessage.title}
                    </h2>
                    <p className="text-sm font-medium text-crimson">
                      Speaker: {activeMessage.speaker}
                    </p>
                  </div>

                  {/* Scripture Anchor Block */}
                  <div className="bg-gold-soft/75 border border-gold/35 p-5 sm:p-6 mb-8">
                    <p className="text-xs font-semibold text-gold-deep tracking-wide mb-1.5">
                      Text: {activeMessage.scripture}
                    </p>
                    {activeMessage.scriptureText && (
                      <p className="font-serif italic text-xl sm:text-[22px] text-ink leading-relaxed">
                        &ldquo;{activeMessage.scriptureText}&rdquo;
                      </p>
                    )}
                  </div>

                  {/* Message Body Paragraphs */}
                  <div className="space-y-5 text-base sm:text-[17px] text-ink-body leading-[1.8] max-w-2xl mb-9">
                    {activeMessage.paragraphs.map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </div>

                  {/* Confession / Declaration Callout */}
                  {activeMessage.declaration && (
                    <div className="bg-crimson-soft border border-crimson/20 p-6 mb-8">
                      <p className="text-xs font-semibold text-crimson tracking-[0.08em] mb-2">
                        Say These Words
                      </p>
                      <p className="font-serif text-2xl font-semibold text-ink leading-snug">
                        {activeMessage.declaration}
                      </p>
                    </div>
                  )}

                  {/* Closing Note */}
                  {activeMessage.closingNote && (
                    <div className="border-t border-hairline pt-6 mb-8">
                      <p className="text-sm sm:text-[15px] italic text-ink-muted leading-relaxed">
                        {activeMessage.closingNote}
                      </p>
                    </div>
                  )}

                  {/* Actions Row */}
                  <div className="border-t border-hairline pt-6 flex flex-wrap items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => handleCopyMessage(activeMessage)}
                      className="inline-flex items-center gap-2 bg-alabaster border border-hairline hover:border-crimson text-ink px-4 py-2.5 rounded-md text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {copiedId === activeMessage.id ? (
                        <>
                          <Check size={14} className="text-crimson" /> Copied Full Text
                        </>
                      ) : (
                        <>
                          <Copy size={14} className="text-gold-deep" /> Copy Message Text
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-5 text-xs font-semibold">
                      <button
                        type="button"
                        onClick={onOpenVisit}
                        className="text-ink-body hover:text-crimson transition-colors cursor-pointer"
                      >
                        Plan Your Visit
                      </button>
                      <button
                        type="button"
                        onClick={onOpenGive}
                        className="text-crimson hover:text-gold-deep transition-colors cursor-pointer"
                      >
                        Support the Ministry &rarr;
                      </button>
                    </div>
                  </div>
                </article>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
