/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowRight,
  Menu,
  X,
  Clock,
  MapPin,
  Mail,
  BookOpen,
  Users,
  Heart,
  Check,
  Calendar,
  FileText,
  Phone,
} from 'lucide-react';

import heroWorshipImg from './assets/images/hero_worship_sanctuary_1795113194673.jpg';
import heroPraiseImg from './assets/images/hero_community_praise_1795113193642.jpg';
import pastorSpeakingImg from './assets/images/about_pastor_speaking_1795113194485.jpg';
import VisitPage from './components/VisitPage';
import GivePage from './components/GivePage';
import BlogPage from './components/BlogPage';
import AdminPage from './components/AdminPage';
import SocialLinks from './components/SocialLinks';
import ProgramFlyerVisual from './components/ProgramFlyerVisual';
import {
  BlogMessage,
  loadBlogMessages,
  saveCustomBlogMessages,
} from './data/blogMessages';
import {
  UpcomingProgram,
  loadUpcomingPrograms,
  saveUpcomingProgramsState,
} from './data/upcomingPrograms';
import {
  forwardVisitToSheetWebhook,
  loadVisitSubmissions,
  saveVisitSubmissions,
  type VisitSubmission,
} from './data/visitSubmissions';

const LOGO_SRC = '/assets/aistudio/ChatGPT_Image_Jul_19__2026__03_21_53_PM_e592cf6d.png';

type PageView = 'home' | 'visit' | 'give' | 'blog' | 'admin';

interface HeroSlide {
  src: string;
  alt: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    src: heroWorshipImg,
    alt: 'Lavishing Love Church congregation worshipping together in warm morning light',
  },
  {
    src: heroPraiseImg,
    alt: 'Sunday worship gathering singing in the sanctuary',
  },
];

const HOME_SECTION_LINKS = [
  { label: 'Who We Are', id: 'about' },
  { label: 'Services', id: 'services' },
  { label: 'Programs', id: 'programs' },
];

function getInitialPageFromHash(): PageView {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash.replace('#', '');
  if (hash === 'visit') return 'visit';
  if (hash === 'give') return 'give';
  if (hash === 'admin') return 'admin';
  if (hash === 'blog' || hash.startsWith('blog/')) return 'blog';
  return 'home';
}

function getInitialBlogIdFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash.replace('#', '');
  if (hash.startsWith('blog/')) {
    return hash.slice('blog/'.length) || null;
  }
  return null;
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageView>(getInitialPageFromHash);
  const [blogMessages, setBlogMessages] = useState<BlogMessage[]>(loadBlogMessages);
  const [selectedBlogId, setSelectedBlogId] = useState<string | null>(getInitialBlogIdFromHash);
  const [upcomingPrograms, setUpcomingPrograms] = useState<UpcomingProgram[]>(loadUpcomingPrograms);
  const [visitSubmissions, setVisitSubmissions] = useState<VisitSubmission[]>(loadVisitSubmissions);

  const [selectedVisitService, setSelectedVisitService] = useState(
    'Main Worship — Sunday, 8:00 AM'
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeServiceCard, setActiveServiceCard] = useState<'sunday' | 'tuesday' | 'saturday'>('sunday');

  // Volunteer modal state
  const [volunteerModalOpen, setVolunteerModalOpen] = useState(false);
  const [connectName, setConnectName] = useState('');
  const [connectPhone, setConnectPhone] = useState('');
  const [connectArea, setConnectArea] = useState('Hospitality & Ushering');
  const [connectError, setConnectError] = useState('');
  const [connectSuccess, setConnectSuccess] = useState(false);

  const navigateToPage = useCallback((page: PageView, sectionId?: string) => {
    setMobileMenuOpen(false);
    setCurrentPage(page);

    if (page === 'visit') {
      window.history.pushState(null, '', '#visit');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (page === 'give') {
      window.history.pushState(null, '', '#give');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (page === 'admin') {
      window.history.pushState(null, '', '#admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (page === 'blog') {
      window.history.pushState(null, '', sectionId ? `#blog/${sectionId}` : '#blog');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Navigating to Home (optionally to a section)
    if (sectionId) {
      window.history.pushState(null, '', `#${sectionId}`);
      requestAnimationFrame(() => {
        setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }, 40);
      });
    } else {
      window.history.pushState(null, '', '#top');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const openVisitWithService = (serviceLabel?: string) => {
    if (serviceLabel) {
      setSelectedVisitService(serviceLabel);
    }
    navigateToPage('visit');
  };

  const openBlogPage = useCallback(
    (options?: { messageId?: string }) => {
      if (options?.messageId) {
        setSelectedBlogId(options.messageId);
      }
      navigateToPage('blog', options?.messageId);
    },
    [navigateToPage]
  );

  const handlePublishBlogMessage = (newMsg: BlogMessage) => {
    setBlogMessages((prev) => {
      const updated = [newMsg, ...prev];
      saveCustomBlogMessages(updated);
      return updated;
    });
  };

  const handleDeleteBlogMessage = (id: string) => {
    setBlogMessages((prev) => {
      const updated = prev.filter((m) => m.id !== id);
      saveCustomBlogMessages(updated);
      setSelectedBlogId(updated[0]?.id || null);
      return updated;
    });
  };

  const handlePublishProgram = (newProgram: UpcomingProgram) => {
    setUpcomingPrograms((prev) => {
      const updated = [newProgram, ...prev];
      saveUpcomingProgramsState(updated);
      return updated;
    });
  };

  const handleDeleteProgram = (id: string) => {
    setUpcomingPrograms((prev) => {
      const updated = prev.filter((p) => p.id !== id);
      saveUpcomingProgramsState(updated);
      return updated;
    });
  };

  const handleRecordVisit = async (submission: VisitSubmission) => {
    setVisitSubmissions((prev) => {
      const updated = [submission, ...prev];
      saveVisitSubmissions(updated);
      return updated;
    });
    void forwardVisitToSheetWebhook(submission);
  };

  const handleDeleteVisit = (id: string) => {
    setVisitSubmissions((prev) => {
      const updated = prev.filter((v) => v.id !== id);
      saveVisitSubmissions(updated);
      return updated;
    });
  };

  const visibleHomeSectionLinks =
    upcomingPrograms.length > 0
      ? HOME_SECTION_LINKS
      : HOME_SECTION_LINKS.filter((link) => link.id !== 'programs');

  // Sync browser back / forward navigation
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash === 'visit') {
        setCurrentPage('visit');
        window.scrollTo({ top: 0 });
      } else if (hash === 'give') {
        setCurrentPage('give');
        window.scrollTo({ top: 0 });
      } else if (hash === 'admin') {
        setCurrentPage('admin');
        window.scrollTo({ top: 0 });
      } else if (hash === 'blog' || hash.startsWith('blog/')) {
        setCurrentPage('blog');
        if (hash.startsWith('blog/')) {
          setSelectedBlogId(hash.slice('blog/'.length) || null);
        }
        window.scrollTo({ top: 0 });
      } else {
        setCurrentPage('home');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Hero slideshow timer
  useEffect(() => {
    if (currentPage !== 'home') return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(interval);
  }, [currentPage]);

  // Navbar scroll elevation & active section tracking on Home
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    if (currentPage !== 'home') {
      setActiveSection('');
      return () => window.removeEventListener('scroll', handleScroll);
    }

    const sections = HOME_SECTION_LINKS.map((l) => document.getElementById(l.id)).filter(
      Boolean
    ) as HTMLElement[];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-30% 0px -55% 0px' }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => {
      window.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, [currentPage]);

  const handleOpenVolunteer = () => {
    setVolunteerModalOpen(true);
    setConnectSuccess(false);
    setConnectError('');
    setConnectName('');
    setConnectPhone('');
    setConnectArea('Hospitality & Ushering');
  };

  const handleConnectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!connectName.trim() || !connectPhone.trim()) {
      setConnectError('Please provide both your name and phone number or email.');
      return;
    }
    setConnectError('');
    setConnectSuccess(true);
  };

  return (
    <div id="top" className="min-h-screen bg-white text-ink font-sans selection:bg-crimson selection:text-white flex flex-col">
      {/* Professional Navigation Bar — 3-Zone Top Bar Contract */}
      <header
        className={`sticky top-0 z-50 transition-all duration-200 ${
          scrolled
            ? 'bg-white/98 backdrop-blur-md shadow-[0_6px_24px_-8px_rgba(36,18,22,0.10)] border-b border-hairline'
            : 'bg-white/95 backdrop-blur-sm border-b border-hairline/70'
        }`}
      >
        {/* Fine royal crimson-to-gold brand hairline */}
        <div
          aria-hidden="true"
          className="h-[2.5px] w-full bg-gradient-to-r from-crimson via-gold to-crimson"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-8 h-16 lg:h-20">
            {/* Zone 1: Brand Logo + Single-Line Wordmark */}
            <button
              type="button"
              onClick={() => navigateToPage('home')}
              className="flex items-center gap-3 shrink-0 whitespace-nowrap group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-crimson"
            >
              <img
                src={LOGO_SRC}
                alt="Lavishing Love Church emblem"
                className="h-11 w-11 sm:h-13 sm:w-13 object-contain mix-blend-multiply shrink-0 transition-transform duration-200 group-hover:scale-[1.03]"
              />
              <span className="font-serif text-xl sm:text-[26px] font-bold tracking-[-0.01em] leading-none whitespace-nowrap">
                <span className="text-crimson">Lavishing</span>{' '}
                <span className="text-gold-deep">Love Church</span>
              </span>
            </button>

            {/* Zone 2: Clean Single-Line Navigation Links */}
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-9"
            >
              {visibleHomeSectionLinks.map((link) => {
                const isActive = currentPage === 'home' && activeSection === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => navigateToPage('home', link.id)}
                    className={`group relative py-2 text-[15px] font-medium tracking-[0.01em] whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-crimson ${
                      isActive
                        ? 'text-crimson'
                        : 'text-ink-body hover:text-crimson'
                    }`}
                  >
                    {link.label}
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 right-0 bottom-0 h-[2px] bg-gradient-to-r from-crimson to-gold transition-transform duration-200 origin-left ${
                        isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                    />
                  </button>
                );
              })}

              {/* Blog Dedicated Page Link */}
              <button
                type="button"
                onClick={() => openBlogPage()}
                className={`group relative py-2 text-[15px] font-medium tracking-[0.01em] whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-crimson ${
                  currentPage === 'blog'
                    ? 'text-crimson'
                    : 'text-ink-body hover:text-crimson'
                }`}
              >
                Blog
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 bottom-0 h-[2px] bg-gradient-to-r from-crimson to-gold transition-transform duration-200 origin-left ${
                    currentPage === 'blog'
                      ? 'scale-x-100'
                      : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </button>

              {/* Visit Dedicated Page Link */}
              <button
                type="button"
                onClick={() => openVisitWithService()}
                className={`group relative py-2 text-[15px] font-medium tracking-[0.01em] whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-crimson ${
                  currentPage === 'visit'
                    ? 'text-crimson'
                    : 'text-ink-body hover:text-crimson'
                }`}
              >
                Visit
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 bottom-0 h-[2px] bg-gradient-to-r from-crimson to-gold transition-transform duration-200 origin-left ${
                    currentPage === 'visit'
                      ? 'scale-x-100'
                      : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </button>
            </nav>

            {/* Zone 3: Single Primary Action -> Opens Give Page */}
            <div className="hidden lg:flex items-center shrink-0">
              <button
                type="button"
                onClick={() => navigateToPage('give')}
                className={`inline-flex items-center justify-center px-7 py-2.5 rounded-md text-sm font-semibold tracking-[0.02em] whitespace-nowrap shrink-0 transition-all duration-200 shadow-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                  currentPage === 'give'
                    ? 'bg-crimson-deep text-gold-light ring-2 ring-gold/60'
                    : 'bg-crimson text-white hover:bg-crimson-deep'
                }`}
              >
                Give
              </button>
            </div>

            {/* Mobile Menu Toggle */}
            <div className="flex items-center lg:hidden shrink-0">
              <button
                type="button"
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-md text-ink hover:bg-alabaster transition-colors focus-visible:outline-2 focus-visible:outline-crimson"
              >
                {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-hairline shadow-lg">
            <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col gap-1">
              {visibleHomeSectionLinks.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => navigateToPage('home', link.id)}
                  className="text-left py-3 text-base font-medium text-ink hover:text-crimson border-b border-hairline/60 transition-colors cursor-pointer"
                >
                  {link.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => openBlogPage()}
                className={`text-left py-3 text-base font-medium border-b border-hairline/60 transition-colors cursor-pointer ${
                  currentPage === 'blog' ? 'text-crimson font-semibold' : 'text-ink hover:text-crimson'
                }`}
              >
                Message Blog
              </button>
              <button
                type="button"
                onClick={() => openVisitWithService()}
                className={`text-left py-3 text-base font-medium border-b border-hairline/60 transition-colors cursor-pointer ${
                  currentPage === 'visit' ? 'text-crimson font-semibold' : 'text-ink hover:text-crimson'
                }`}
              >
                Visit
              </button>
              <div className="pt-4">
                <button
                  type="button"
                  onClick={() => navigateToPage('give')}
                  className="w-full inline-flex items-center justify-center bg-crimson text-white px-6 py-3 rounded-md text-sm font-semibold tracking-wide hover:bg-crimson-deep transition-colors cursor-pointer"
                >
                  Give
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Active Page Content */}
      <main className="flex-1">
        {currentPage === 'visit' && (
          <VisitPage
            initialService={selectedVisitService}
            onRecordVisit={handleRecordVisit}
            onBackHome={() => navigateToPage('home')}
            onOpenGive={() => navigateToPage('give')}
          />
        )}

        {currentPage === 'give' && (
          <GivePage
            onBackHome={() => navigateToPage('home')}
            onOpenVisit={() => openVisitWithService()}
          />
        )}

        {currentPage === 'blog' && (
          <BlogPage
            messages={blogMessages}
            selectedMessageId={selectedBlogId}
            onSelectMessage={(id) => {
              setSelectedBlogId(id);
              window.history.replaceState(null, '', `#blog/${id}`);
            }}
            onBackHome={() => navigateToPage('home')}
            onOpenVisit={() => openVisitWithService()}
            onOpenGive={() => navigateToPage('give')}
          />
        )}

        {currentPage === 'admin' && (
          <AdminPage
            messages={blogMessages}
            onPublishMessage={handlePublishBlogMessage}
            onDeleteMessage={handleDeleteBlogMessage}
            onViewBlog={(messageId) => openBlogPage(messageId ? { messageId } : undefined)}
            programs={upcomingPrograms}
            onPublishProgram={handlePublishProgram}
            onDeleteProgram={handleDeleteProgram}
            onViewPrograms={() => navigateToPage('home', 'programs')}
            visitSubmissions={visitSubmissions}
            onDeleteVisit={handleDeleteVisit}
            onOpenVisitPage={() => openVisitWithService()}
            onBackHome={() => navigateToPage('home')}
          />
        )}

        {currentPage === 'home' && (
          <>
            {/* Hero Section — Fitted to Landing Viewport */}
            <section className="relative w-full h-[calc(100svh-4.25rem)] lg:h-[calc(100svh-5.2rem)] min-h-[520px] max-h-[820px] overflow-hidden bg-obsidian flex items-center">
              <div className="absolute inset-0">
                {HERO_SLIDES.map((slide, index) => (
                  <div
                    key={slide.src}
                    className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                      index === currentSlide ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    }`}
                  >
                    <img
                      src={slide.src}
                      alt={slide.alt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                ))}
              </div>

              {/* Measured wine-tinted scrim ensuring WCAG AA/AAA text legibility */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#16080B]/90 via-[#16080B]/62 to-[#16080B]/25"
              />

              <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
                <div className="max-w-2xl">
                  <p className="text-gold-light text-xs sm:text-sm font-medium tracking-[0.14em] mb-3 sm:mb-4">
                    Lavishing Love Church · Rivers State, Nigeria.
                  </p>

                  <h1 className="font-serif font-semibold text-white text-[clamp(2.15rem,4.3vw,3.9rem)] leading-[1.06] tracking-[-0.015em] mb-4 sm:mb-5">
                    Bringing Hearts Closer to{' '}
                    <span className="italic text-gold-light">God&apos;s Love</span>{' '}
                    and Purpose.
                  </h1>

                  <p className="text-sm sm:text-base lg:text-[17px] text-[#F3EAE5] font-normal leading-relaxed max-w-xl mb-6 sm:mb-8">
                    At Lavishing Love Church, we are a family committed to loving God, impacting lives, building faith, and raising people to fulfil their God-given destinies.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                    <button
                      type="button"
                      onClick={() => openVisitWithService()}
                      className="inline-flex items-center justify-center gap-2 bg-crimson text-white px-6 py-3 sm:px-7 sm:py-3.5 rounded-md text-sm sm:text-[15px] font-semibold whitespace-nowrap shrink-0 hover:bg-crimson-deep transition-colors duration-200 shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-light cursor-pointer"
                    >
                      Plan Your Visit
                      <ArrowRight size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => openBlogPage({ messageId: blogMessages[0]?.id })}
                      className="inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm border border-gold-light/45 text-white px-5 py-3 sm:px-6 sm:py-3.5 rounded-md text-sm sm:text-[15px] font-medium whitespace-nowrap shrink-0 hover:bg-white/18 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-light cursor-pointer"
                    >
                      <BookOpen size={15} className="text-gold-light shrink-0" />
                      Read Latest Message
                    </button>
                  </div>
                </div>
              </div>

              {/* Subtle slide selector controls */}
              <div className="absolute bottom-5 right-4 sm:bottom-7 sm:right-8 z-20 flex items-center gap-2.5">
                {HERO_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.src}
                    type="button"
                    aria-label={`View slide ${idx + 1}`}
                    onClick={() => setCurrentSlide(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === currentSlide
                        ? 'w-9 bg-gold-light'
                        : 'w-5 bg-white/35 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
            </section>

            {/* About / Who We Are Section */}
            <section id="about" className="py-24 lg:py-32 bg-white overflow-hidden">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid lg:grid-cols-2 gap-14 lg:gap-20 items-center">
                  {/* Editorial Pastor Portrait */}
                  <div className="relative pt-4 pr-4 sm:pt-6 sm:pr-6">
                    <div className="aspect-[3/4] bg-alabaster relative z-10 w-full sm:w-[86%] overflow-hidden shadow-xl">
                      <img
                        src={pastorSpeakingImg}
                        alt="Pastor Segun Makinde teaching from scripture at Lavishing Love Church"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#16080B]/90 via-[#16080B]/45 to-transparent pointer-events-none"
                      />
                      <div className="absolute bottom-0 left-0 right-0 p-6">
                        <p className="text-xs font-medium text-gold-light tracking-[0.12em] mb-1">
                          Lead Pastor
                        </p>
                        <h3 className="font-serif text-2xl font-semibold text-white">
                          Pastor Segun Makinde
                        </h3>
                      </div>
                    </div>

                    {/* Subtle brand geometric frames in logo gold & crimson tint */}
                    <div
                      aria-hidden="true"
                      className="absolute -bottom-10 -left-6 w-48 h-48 bg-crimson-soft z-0 hidden md:block"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute top-0 right-2 w-44 h-44 border border-gold/60 z-0 hidden md:block"
                    />
                  </div>

                  {/* Brand-blended editorial copy */}
                  <div className="pt-6 lg:pt-0">
                    <p className="text-gold-deep font-semibold text-sm tracking-[0.14em] mb-3">
                      About Our Church
                    </p>
                    <h2 className="font-serif font-semibold text-ink text-4xl sm:text-5xl lg:text-[54px] leading-[1.08] mb-7">
                      A Beacon of <span className="text-crimson">God&apos;s Love</span> and Wisdom.
                    </h2>

                    <div className="space-y-5 text-base sm:text-[17px] text-ink-body leading-[1.75] mb-10">
                      <p>
                        Since our founding, Lavishing Love Church has grown into a warm center of spiritual renewal, devoted to living out the reality of Christ in everyday life. We believe in building a spiritual family where every person is known, cared for, and rooted in truth.
                      </p>
                      <p>
                        Under the faithful guidance of our lead pastor, Pastor Makinde Oluwasegun, we disciple believers to walk in grace, wisdom, and purpose—serving across Rivers State and beyond with the compassion of the Gospel.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Weekly Services Section */}
            <section id="services" className="py-24 lg:py-32 bg-alabaster border-y border-hairline/80">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
                  <div className="max-w-2xl">
                    <p className="text-gold-deep font-semibold text-sm tracking-[0.14em] mb-3">
                      Gather With Us
                    </p>
                    <h2 className="font-serif font-semibold text-ink text-4xl sm:text-5xl lg:text-[52px] leading-[1.08]">
                      Weekly Worship and Fellowship
                    </h2>
                  </div>
                  <p className="text-ink-body text-[15px] max-w-md leading-relaxed">
                    Whether it is your first Sunday or you are looking for midweek scripture study, there is a place prepared for you.
                  </p>
                </div>

                <div
                  className="grid md:grid-cols-3 gap-7 items-stretch"
                  onMouseLeave={() => setActiveServiceCard('sunday')}
                >
                  {[
                    {
                      key: 'sunday' as const,
                      number: '01',
                      title: 'Main Worship',
                      day: 'Sundays',
                      time: '8:00 AM',
                      description:
                        'Our primary weekly service. Gather with the whole church family for heartfelt worship, communion, testimonies, and a message from our Senior Pastor.',
                      cta: 'Join us this Sunday',
                      serviceValue: 'Main Worship — Sunday, 8:00 AM',
                      Icon: Heart,
                    },
                    {
                      key: 'tuesday' as const,
                      number: '02',
                      title: 'Rhema Hour',
                      day: 'Tuesdays',
                      time: '5:00 PM',
                      description:
                        'A focused midweek study through scripture. Refuel your spirit, ask honest questions, and deepen your biblical foundation.',
                      cta: 'Plan to attend',
                      serviceValue: 'Rhema Hour — Tuesday, 5:00 PM',
                      Icon: BookOpen,
                    },
                    {
                      key: 'saturday' as const,
                      number: '03',
                      title: 'Showers Of Mercy',
                      day: 'Saturdays',
                      time: '7:00 AM',
                      description:
                        'A refreshing Saturday morning gathering of fervent prayer, worship, and the Word—seeking God’s mercy, renewal, and grace for every household.',
                      cta: 'Plan to attend',
                      serviceValue: 'Showers Of Mercy — Saturday, 7:00 AM',
                      Icon: Users,
                    },
                  ].map(({ key, number, title, day, time, description, cta, serviceValue, Icon }) => {
                    const isHighlighted = activeServiceCard === key;
                    return (
                      <div
                        key={key}
                        onMouseEnter={() => setActiveServiceCard(key)}
                        onFocus={() => setActiveServiceCard(key)}
                        className={`p-9 flex flex-col justify-between relative overflow-hidden border transition-all duration-200 ${
                          isHighlighted
                            ? 'bg-crimson border-crimson text-white shadow-lg'
                            : 'bg-white border-hairline text-ink'
                        }`}
                      >
                        <div
                          aria-hidden="true"
                          className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-gold-light via-gold to-gold-light transition-opacity duration-200 ${
                            isHighlighted ? 'opacity-100' : 'opacity-0'
                          }`}
                        />
                        <div>
                          <div className="flex items-center justify-between mb-8">
                            <span
                              className={`font-serif text-2xl font-semibold tabular-nums transition-colors duration-200 ${
                                isHighlighted ? 'text-gold-light' : 'text-gold-deep'
                              }`}
                            >
                              {number}
                            </span>
                            <Icon
                              size={22}
                              className={`transition-colors duration-200 ${
                                isHighlighted ? 'text-gold-light' : 'text-crimson'
                              }`}
                            />
                          </div>
                          <h3
                            className={`font-serif text-3xl font-semibold mb-3 transition-colors duration-200 ${
                              isHighlighted ? 'text-white' : 'text-ink'
                            }`}
                          >
                            {title}
                          </h3>
                          <div
                            className={`flex items-center gap-2 text-sm font-medium mb-5 transition-colors duration-200 ${
                              isHighlighted ? 'text-gold-light' : 'text-crimson'
                            }`}
                          >
                            <Clock
                              size={15}
                              className={`shrink-0 transition-colors duration-200 ${
                                isHighlighted ? 'text-gold-light' : 'text-gold-deep'
                              }`}
                            />
                            <span>{day}</span>
                            <span
                              aria-hidden="true"
                              className={`transition-colors duration-200 ${
                                isHighlighted ? 'text-gold-light' : 'text-gold'
                              }`}
                            >
                              ·
                            </span>
                            <span className="tabular-nums">{time}</span>
                          </div>
                          <p
                            className={`text-[15px] leading-relaxed mb-8 transition-colors duration-200 ${
                              isHighlighted ? 'text-[#F5E7EA]' : 'text-ink-body'
                            }`}
                          >
                            {description}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => openVisitWithService(serviceValue)}
                          className={`inline-flex items-center gap-2 text-sm font-semibold transition-colors duration-200 cursor-pointer w-fit ${
                            isHighlighted
                              ? 'text-gold-light hover:text-white'
                              : 'text-crimson hover:text-gold-deep'
                          }`}
                        >
                          {cta} <ArrowRight size={15} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Upcoming Programs Section */}
            {upcomingPrograms.length > 0 && (
              <section id="programs" className="py-24 lg:py-32 bg-white">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
                  <div className="max-w-2xl">
                    <p className="text-gold-deep font-semibold text-sm tracking-[0.14em] mb-3">
                      Church Calendar
                    </p>
                    <h2 className="font-serif font-semibold text-ink text-4xl sm:text-5xl lg:text-[52px] leading-[1.08]">
                      Upcoming Programs
                    </h2>
                  </div>
                  <p className="text-ink-body text-[15px] max-w-md leading-relaxed">
                    Mark your calendar for upcoming special services, celebrations, and gatherings across our church family.
                  </p>
                </div>

                {upcomingPrograms[0] && (
                  <div className="bg-alabaster border border-hairline p-6 sm:p-10 lg:p-12 grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                    {/* Flyer / Visual Column */}
                    <div className="lg:col-span-5">
                      <ProgramFlyerVisual program={upcomingPrograms[0]} aspectClass="aspect-[4/5]" />
                    </div>

                    {/* Program Details Column */}
                    <div className="lg:col-span-7">
                      <p className="text-gold-deep text-xs sm:text-sm font-semibold tracking-[0.12em] mb-3 tabular-nums">
                        {upcomingPrograms[0].category} · {upcomingPrograms[0].date} ·{' '}
                        {upcomingPrograms[0].time}
                      </p>

                      <h3 className="font-serif text-3xl sm:text-4xl lg:text-[46px] font-semibold text-ink leading-[1.08] mb-4">
                        {upcomingPrograms[0].title}
                      </h3>

                      <p className="text-base sm:text-[17px] text-ink-body leading-relaxed mb-7 max-w-2xl">
                        {upcomingPrograms[0].description}
                      </p>

                      <div className="border-t border-hairline pt-6 mb-8 space-y-3 text-sm text-ink-body">
                        <div className="flex items-start gap-3">
                          <Calendar size={17} className="text-crimson shrink-0 mt-0.5" />
                          <span className="tabular-nums">
                            <strong className="text-ink font-semibold">When:</strong>{' '}
                            {upcomingPrograms[0].date} at {upcomingPrograms[0].time}
                          </span>
                        </div>
                        <div className="flex items-start gap-3">
                          <MapPin size={17} className="text-gold-deep shrink-0 mt-0.5" />
                          <span>
                            <strong className="text-ink font-semibold">Venue:</strong>{' '}
                            {upcomingPrograms[0].venue}
                          </span>
                        </div>
                        {upcomingPrograms[0].contactPhone && (
                          <div className="flex items-center gap-3">
                            <Phone size={17} className="text-crimson shrink-0" />
                            <span className="tabular-nums">
                              <strong className="text-ink font-semibold">Contact:</strong>{' '}
                              <a
                                href={`tel:${upcomingPrograms[0].contactPhone.replace(/[^+\d]/g, '')}`}
                                className="text-crimson hover:text-gold-deep font-medium transition-colors"
                              >
                                {upcomingPrograms[0].contactPhone}
                              </a>
                            </span>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          openVisitWithService(
                            `${upcomingPrograms[0].title} — ${upcomingPrograms[0].date}, ${upcomingPrograms[0].time}`
                          )
                        }
                        className="inline-flex items-center justify-center gap-2.5 bg-crimson text-white px-8 py-4 rounded-md text-[15px] font-semibold hover:bg-crimson-deep transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
                      >
                        Plan to Attend
                        <ArrowRight size={17} />
                      </button>
                    </div>
                  </div>
                )}

                {upcomingPrograms.length > 1 && (
                  <div className="mt-10 grid md:grid-cols-2 lg:grid-cols-3 gap-7">
                    {upcomingPrograms.slice(1).map((program) => (
                      <div
                        key={program.id}
                        className="bg-alabaster border border-hairline flex flex-col justify-between overflow-hidden"
                      >
                        <div>
                          {program.flyerImage && (
                            <ProgramFlyerVisual program={program} aspectClass="aspect-[4/3]" />
                          )}
                          <div className="p-7">
                            <p className="text-xs font-semibold text-gold-deep mb-2 tabular-nums">
                              {program.category} · {program.date} · {program.time}
                            </p>
                            <h4 className="font-serif text-2xl font-semibold text-ink mb-2.5">
                              {program.title}
                            </h4>
                            <p className="text-sm text-ink-body leading-relaxed line-clamp-3 mb-4">
                              {program.description}
                            </p>
                            <p className="text-xs text-ink-muted flex items-start gap-2">
                              <MapPin size={14} className="text-crimson shrink-0 mt-0.5" />
                              <span>{program.venue}</span>
                            </p>
                          </div>
                        </div>
                        <div className="px-7 pb-7 pt-2">
                          <button
                            type="button"
                            onClick={() =>
                              openVisitWithService(
                                `${program.title} — ${program.date}, ${program.time}`
                              )
                            }
                            className="inline-flex items-center gap-2 text-sm font-semibold text-crimson hover:text-gold-deep transition-colors cursor-pointer"
                          >
                            Plan to Attend <ArrowRight size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
            )}

            {/* Latest Messages Section */}
            <section
              id="messages"
              className={`py-24 lg:py-32 border-t border-hairline/80 ${
                upcomingPrograms.length > 0 ? 'bg-alabaster' : 'bg-white'
              }`}
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row justify-between md:items-end mb-12 gap-6">
                  <div>
                    <p className="text-gold-deep font-semibold text-sm tracking-[0.14em] mb-3">
                      Word &amp; Teachings
                    </p>
                    <h2 className="font-serif font-semibold text-ink text-4xl sm:text-5xl lg:text-[52px] leading-[1.08]">
                      Latest Messages
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => openBlogPage()}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-crimson hover:text-gold-deep transition-colors border-b border-crimson/40 hover:border-gold-deep pb-1 w-fit cursor-pointer"
                  >
                    Open Message Blog <ArrowRight size={16} />
                  </button>
                </div>

                {/* Written Message Blog Showcase */}
                {blogMessages[0] && (
                  <div
                    className={`border border-hairline p-8 sm:p-11 lg:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-10 ${
                      upcomingPrograms.length > 0 ? 'bg-white' : 'bg-alabaster'
                    }`}
                  >
                    <div className="max-w-2xl">
                      <p className="text-gold-deep text-xs sm:text-sm font-semibold tracking-[0.12em] mb-3">
                        {blogMessages[0].series} · {blogMessages[0].scripture} · {blogMessages[0].readTime}
                      </p>
                      <h3 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-semibold text-ink leading-[1.08] mb-4">
                        {blogMessages[0].title}
                      </h3>
                      {blogMessages[0].scriptureText && (
                        <p className="font-serif italic text-lg sm:text-xl text-ink/90 leading-relaxed mb-4">
                          &ldquo;{blogMessages[0].scriptureText}&rdquo;
                        </p>
                      )}
                      <p className="text-sm sm:text-base text-ink-body leading-relaxed line-clamp-3 mb-4">
                        {blogMessages[0].paragraphs[0]}
                      </p>
                      <p className="text-xs sm:text-sm text-ink-muted font-medium">
                        {blogMessages[0].speaker} · {blogMessages[0].date}
                      </p>
                    </div>

                    <div className="shrink-0">
                      <button
                        type="button"
                        onClick={() => openBlogPage({ messageId: blogMessages[0].id })}
                        className="inline-flex items-center justify-center gap-2.5 bg-crimson text-white px-7 py-4 rounded-md text-sm font-semibold hover:bg-crimson-deep transition-colors whitespace-nowrap cursor-pointer shadow-sm"
                      >
                        <FileText size={16} />
                        Read Full Message
                      </button>
                    </div>
                  </div>
                )}

                {blogMessages.length > 1 && (
                  <div className="mt-8 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {blogMessages.slice(1, 4).map((msg) => (
                      <button
                        key={msg.id}
                        type="button"
                        onClick={() => openBlogPage({ messageId: msg.id })}
                        className="text-left bg-white border border-hairline hover:border-crimson p-7 transition-colors group cursor-pointer"
                      >
                        <p className="text-xs font-medium text-gold-deep mb-2">
                          {msg.series} · {msg.scripture} · {msg.readTime}
                        </p>
                        <h4 className="font-serif text-2xl font-semibold text-ink group-hover:text-crimson transition-colors mb-2">
                          {msg.title}
                        </h4>
                        <p className="text-sm text-ink-body line-clamp-2 leading-relaxed mb-4">
                          {msg.paragraphs[0]}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {msg.speaker} · {msg.date}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Plan Your Visit Invitation Strip -> Opens Dedicated Visit Page */}
            <section
              className={`py-20 lg:py-24 border-t border-hairline/80 ${
                upcomingPrograms.length > 0 ? 'bg-white' : 'bg-alabaster'
              }`}
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div
                  className={`border border-hairline p-8 sm:p-12 lg:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-10 ${
                    upcomingPrograms.length > 0 ? 'bg-alabaster' : 'bg-white'
                  }`}
                >
                  <div className="max-w-2xl">
                    <p className="text-gold-deep font-semibold text-sm tracking-[0.14em] mb-3">
                      Plan Your Visit
                    </p>
                    <h2 className="font-serif font-semibold text-ink text-3xl sm:text-4xl lg:text-5xl leading-[1.08] mb-4">
                      We Would Love to Welcome You Home This Sunday.
                    </h2>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-body mt-4">
                      <span className="inline-flex items-center gap-2">
                        <MapPin size={16} className="text-crimson shrink-0" />
                        33 Cypo Avenue, Etche, Rivers State
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <Calendar size={16} className="text-gold-deep shrink-0" />
                        Sundays at 8:00 AM
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0">
                    <button
                      type="button"
                      onClick={() => openVisitWithService()}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-crimson text-white px-8 py-4 rounded-md text-[15px] font-semibold whitespace-nowrap hover:bg-crimson-deep transition-colors duration-200 shadow-sm cursor-pointer"
                    >
                      Let Us Know You&apos;re Coming
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Partner / Give & Serve Section -> Opens Dedicated Give Page */}
            <section className="py-24 lg:py-28 bg-obsidian text-white relative overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute top-0 right-0 w-1/2 h-full bg-crimson/18 blur-[140px] pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="absolute bottom-0 left-0 w-1/3 h-2/3 bg-gold/10 blur-[140px] pointer-events-none"
              />

              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
                  <div className="lg:col-span-7">
                    <p className="text-gold-light font-semibold text-sm tracking-[0.14em] mb-3">
                      Generosity &amp; Partnership
                    </p>
                    <h2 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-semibold text-white leading-[1.08] mb-5">
                      Partner With Us in Expanding the Kingdom.
                    </h2>
                    <p className="text-[#DACDC8] text-base sm:text-lg leading-relaxed max-w-xl mb-9">
                      Your faithful generosity sustains local outreach, discipleship, and compassionate mission work across Rivers State, and around the world.
                    </p>

                    <div className="flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => navigateToPage('give')}
                        className="inline-flex items-center justify-center gap-2.5 bg-crimson text-white px-8 py-4 rounded-md text-[15px] font-semibold hover:bg-[#990A2A] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Give Online
                        <ArrowRight size={17} />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateToPage('give')}
                        className="inline-flex items-center justify-center border border-gold-light/45 text-gold-light px-7 py-4 rounded-md text-[15px] font-medium hover:bg-white/8 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Ways to Give
                      </button>
                    </div>
                  </div>

                  {/* Serve Action Card */}
                  <div className="lg:col-span-5">
                    <button
                      type="button"
                      onClick={handleOpenVolunteer}
                      className="w-full text-left bg-white/[0.04] hover:bg-white/[0.08] border border-white/12 hover:border-gold-light/45 p-8 rounded-md transition-colors duration-200 group cursor-pointer"
                    >
                      <div className="flex items-center justify-between mb-5">
                        <Heart className="text-gold-light" size={26} />
                        <ArrowRight
                          size={18}
                          className="text-white/40 group-hover:text-gold-light transition-colors"
                        />
                      </div>
                      <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-white mb-2.5">
                        Serve as a Volunteer
                      </h3>
                      <p className="text-[#C8B9B4] text-sm sm:text-[15px] leading-relaxed">
                        Use your gifts in worship, hospitality, media, or children&apos;s ministry to serve the church family.
                      </p>
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Quiet Branded Footer */}
      <footer className="bg-[#110608] text-[#BFB0AB] border-t border-white/8 pt-16 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 mb-14">
            <div className="lg:col-span-5">
              <button
                type="button"
                onClick={() => navigateToPage('home')}
                className="flex items-center gap-3.5 mb-5 cursor-pointer text-left"
              >
                <div className="h-12 w-12 rounded-md bg-white p-1 flex items-center justify-center shrink-0">
                  <img
                    src={LOGO_SRC}
                    alt="Lavishing Love Church logo"
                    className="h-full w-full object-contain"
                  />
                </div>
                <span className="font-serif text-2xl font-bold tracking-tight text-white">
                  Lavishing <span className="text-gold-light">Love Church</span>
                </span>
              </button>
              <p className="text-sm text-[#A99A95] leading-relaxed max-w-sm mb-6">
                A Christ-centered church family in Rivers State dedicated to experiencing God&apos;s love, growing in wisdom, and serving our community with grace.
              </p>
              <SocialLinks variant="dark" />
            </div>

            <div className="lg:col-span-3">
              <h4 className="font-serif text-lg font-semibold text-white mb-4">
                Explore
              </h4>
              <ul className="space-y-3 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToPage('home', 'about')}
                    className="hover:text-gold-light transition-colors cursor-pointer"
                  >
                    Who We Are
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToPage('home', 'services')}
                    className="hover:text-gold-light transition-colors cursor-pointer"
                  >
                    Weekly Services
                  </button>
                </li>
                {upcomingPrograms.length > 0 && (
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateToPage('home', 'programs')}
                      className="hover:text-gold-light transition-colors cursor-pointer"
                    >
                      Upcoming Programs
                    </button>
                  </li>
                )}
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToPage('home', 'messages')}
                    className="hover:text-gold-light transition-colors cursor-pointer"
                  >
                    Latest Messages
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openBlogPage()}
                    className="hover:text-gold-light transition-colors cursor-pointer"
                  >
                    Message Blog
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openVisitWithService()}
                    className="hover:text-gold-light transition-colors cursor-pointer"
                  >
                    Plan Your Visit
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToPage('give')}
                    className="hover:text-gold-light transition-colors cursor-pointer"
                  >
                    Give
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToPage('admin')}
                    className="hover:text-gold-light transition-colors cursor-pointer"
                  >
                    Admin
                  </button>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-4">
              <h4 className="font-serif text-lg font-semibold text-white mb-4">
                Contact Us
              </h4>
              <ul className="space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <MapPin size={18} className="text-gold-light shrink-0 mt-0.5" />
                  <span className="leading-relaxed">
                    33 Cypo Avenue Off Seaside Road, Etche, Rivers State
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone size={18} className="text-gold-light shrink-0" />
                  <a
                    href="tel:+2348120064277"
                    className="hover:text-gold-light transition-colors tabular-nums"
                  >
                    +234 812 006 4277
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <Mail size={18} className="text-gold-light shrink-0" />
                  <a
                    href="mailto:lavishinglovechurch@gmail.com"
                    className="hover:text-gold-light transition-colors"
                  >
                    lavishinglovechurch@gmail.com
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-[#8E7F7A]">
            <p>
              &copy; {new Date().getFullYear()} Lavishing Love Church. All rights reserved.
            </p>
            <p>Sundays 8:00 AM · Rivers State, Nigeria</p>
          </div>
        </div>
      </footer>

      {/* Volunteer Modal */}
      {volunteerModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="connect-modal-title"
          className="fixed inset-0 z-50 bg-obsidian/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setVolunteerModalOpen(false)}
        >
          <div
            className="bg-white border border-hairline max-w-md w-full p-7 sm:p-8 shadow-2xl rounded-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-xs font-semibold text-gold-deep tracking-wide">
                  Serve Teams
                </p>
                <h3
                  id="connect-modal-title"
                  className="font-serif text-3xl font-semibold text-ink mt-1"
                >
                  Serve as a Volunteer
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setVolunteerModalOpen(false)}
                className="p-2 text-ink-muted hover:text-crimson transition-colors cursor-pointer"
              >
                <X size={22} />
              </button>
            </div>

            {connectSuccess ? (
              <div className="py-4">
                <div className="w-11 h-11 rounded-full bg-crimson-soft text-crimson flex items-center justify-center mb-4">
                  <Check size={20} />
                </div>
                <p className="text-ink font-semibold mb-1">Thank you, {connectName}!</p>
                <p className="text-sm text-ink-body leading-relaxed mb-6">
                  Our team coordinator will reach out via {connectPhone} with details for{' '}
                  <span className="font-medium text-ink">{connectArea}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => setVolunteerModalOpen(false)}
                  className="bg-crimson text-white px-6 py-2.5 rounded-md text-sm font-semibold hover:bg-crimson-deep transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleConnectSubmit} className="space-y-4">
                {connectError && (
                  <p className="text-sm text-crimson bg-crimson-soft p-3 rounded-md">
                    {connectError}
                  </p>
                )}
                <div>
                  <label htmlFor="connect-name" className="block text-sm font-medium text-ink mb-1">
                    Full Name
                  </label>
                  <input
                    id="connect-name"
                    type="text"
                    value={connectName}
                    onChange={(e) => setConnectName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 text-sm border border-hairline rounded-md focus:outline-none focus:border-crimson"
                  />
                </div>
                <div>
                  <label htmlFor="connect-phone" className="block text-sm font-medium text-ink mb-1">
                    Phone or Email
                  </label>
                  <input
                    id="connect-phone"
                    type="text"
                    value={connectPhone}
                    onChange={(e) => setConnectPhone(e.target.value)}
                    placeholder="+234 800 000 0000"
                    className="w-full px-3.5 py-2.5 text-sm border border-hairline rounded-md focus:outline-none focus:border-crimson"
                  />
                </div>
                <div>
                  <label htmlFor="connect-area" className="block text-sm font-medium text-ink mb-1">
                    Ministry Team
                  </label>
                  <select
                    id="connect-area"
                    value={connectArea}
                    onChange={(e) => setConnectArea(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-hairline rounded-md focus:outline-none focus:border-crimson"
                  >
                    <option value="Hospitality & Ushering">Hospitality &amp; Ushering</option>
                    <option value="Choir & Worship Team">Choir &amp; Worship Team</option>
                    <option value="Media & Production">Media &amp; Production</option>
                    <option value="Children's Ministry">Children&apos;s Ministry</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full bg-crimson text-white py-3 rounded-md text-sm font-semibold hover:bg-crimson-deep transition-colors cursor-pointer"
                >
                  Submit Request
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
