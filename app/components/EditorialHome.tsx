"use client"

import { useState, useRef, type FormEvent, type MouseEvent } from "react"
import Link from "next/link"
import "../home-editorial.css"

type PillarKey = "all" | "align" | "empower" | "drive"

const VALID_TOPICS = new Set([
  "General 2PM Suite Inquiry",
  "Areas of Expertise Inquiry",
  "Leadership Development",
  "Team Performance & Organizational Effectiveness",
  "Strategy, Growth & Business Performance",
  "Professional Development",
  "Executive Advisory & Consulting",
  "Executive Communications & Thought Leadership",
  "Core Programs (Align Leaders / Empower Teams / Drive Results)",
  "Executive Facilitation",
  "Leadership Offsites",
  "Team Vision, Values and Brand Workshops",
  "Annual Business Planning Offsite",
  "Five-Year Vision Workshops",
  "Innovation Workshops",
  "Executive Retreats",
])

const INQUIRY_EMAIL = "angie@2pmsuite.com"

interface EditorialHomeProps {
  fontClassName?: string
}

export function EditorialHome({ fontClassName = "" }: EditorialHomeProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activePillar, setActivePillar] = useState<PillarKey>("all")

  const [contactName, setContactName] = useState("")
  const [contactEmail, setContactEmail] = useState("")
  const [contactOrg, setContactOrg] = useState("")
  const [contactTopic, setContactTopic] = useState("General 2PM Suite Inquiry")
  const [contactMessage, setContactMessage] = useState("")
  const [feedback, setFeedback] = useState<{ text: string; color: string }>({
    text: "",
    color: "var(--ink-muted)",
  })

  const programsRef = useRef<HTMLElement | null>(null)
  const inquireRef = useRef<HTMLElement | null>(null)

  const currentYear = new Date().getFullYear()

  const closeMobileMenu = () => setMobileMenuOpen(false)

  const handlePillarJump = (e: MouseEvent<HTMLAnchorElement>, target: PillarKey) => {
    setActivePillar(target)
    if (programsRef.current) {
      e.preventDefault()
      programsRef.current.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  const handlePrefill = (e: MouseEvent<HTMLAnchorElement>, value: string) => {
    if (VALID_TOPICS.has(value)) {
      setContactTopic(value)
    }
    if (inquireRef.current) {
      e.preventDefault()
      inquireRef.current.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  const getPillarCardClass = (pillar: Exclude<PillarKey, "all">) => {
    if (activePillar === "all") return "pillar-card"
    if (activePillar === pillar) return "pillar-card is-spotlight"
    return "pillar-card is-hidden"
  }

  const handleReset = () => {
    setContactName("")
    setContactEmail("")
    setContactOrg("")
    setContactTopic("General 2PM Suite Inquiry")
    setContactMessage("")
    setFeedback({ text: "", color: "var(--ink-muted)" })
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const name = contactName.trim()
    const email = contactEmail.trim()
    const org = contactOrg.trim()
    const topic = contactTopic.trim() || "General 2PM Suite Inquiry"
    const message = contactMessage.trim()

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
      setFeedback({
        color: "#a33b4a",
        text: "Please provide your name, a valid email address, and a brief message.",
      })
      return
    }

    const subject = `2PM Suite Inquiry: ${topic}`
    const bodyLines = [
      `Name: ${name}`,
      `Email: ${email}`,
      ...(org ? [`Organization / Practice: ${org}`] : []),
      `Area of Interest: ${topic}`,
      "",
      "Message:",
      message,
    ]
    const mailtoUrl = `mailto:${INQUIRY_EMAIL}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(bodyLines.join("\r\n"))}`

    window.location.href = mailtoUrl

    setFeedback({
      color: "var(--teal-700)",
      text: `Opening your email client to send your inquiry to ${INQUIRY_EMAIL}.`,
    })
  }

  return (
    <div className={`home-editorial ${fontClassName}`.trim()}>
      {/* ==================== SITE NAVIGATION ==================== */}
      <header className="site-header">
        <div className="container nav-inner">
          <a href="#top" className="brand-mark" aria-label="2PM Suite Home">
            <span className="brand-logo-frame">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/2pm-logo.png" alt="2PM Suite™ logo" />
            </span>
            <span className="brand-text">
              <span className="brand-name">2PM Suite™</span>
              <span className="brand-sub">Practice Excellence</span>
            </span>
          </a>

          <button
            type="button"
            className="mobile-menu-btn"
            id="mobileMenuBtn"
            aria-label="Toggle navigation"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M3 5.5H17M3 10H17M3 14.5H17"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </button>

          <nav
            className={`site-nav${mobileMenuOpen ? " is-open" : ""}`}
            id="siteNav"
            aria-label="Primary"
          >
            <a href="#expertise" className="nav-link" onClick={closeMobileMenu}>
              Expertise
            </a>
            <a href="#programs" className="nav-link" onClick={closeMobileMenu}>
              Programs
            </a>
            <a href="#facilitation" className="nav-link" onClick={closeMobileMenu}>
              Facilitation
            </a>
            <a href="#founder" className="nav-link" onClick={closeMobileMenu}>
              About
            </a>
            <Link href="/platform" className="nav-link" onClick={closeMobileMenu}>
              Platform
            </Link>
            <a href="#inquire" className="nav-link nav-link--cta" onClick={closeMobileMenu}>
              Inquire
            </a>
          </nav>
        </div>
      </header>

      <main id="top">
        {/* ==================== EDITORIAL HERO ==================== */}
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-content">
              <span className="section-path">
                <span className="path-accent">2PM SUITE™</span>
                <span>/</span>
                <span>LEADERSHIP &amp; ORGANIZATIONAL PERFORMANCE</span>
              </span>

              <h1 className="display-title">
                Leadership, teams, and strategy—<em>aligned for lasting results.</em>
              </h1>

              <p className="lead-copy">
                Partnering with leaders and organizations to strengthen leadership, optimize team
                performance, and align strategy with execution to drive lasting business results.
              </p>

              <div className="hero-actions">
                <a href="#expertise" className="btn btn-primary">
                  Explore Solutions
                  <span aria-hidden="true">&rarr;</span>
                </a>
                <a href="#inquire" className="btn btn-secondary">
                  Start a Conversation
                </a>
              </div>

              <div className="hero-signature">
                <span>
                  <strong>2PM Suite™</strong> &middot; Practice Excellence &middot; Founded by{" "}
                  <a
                    href="https://angielatif.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-link"
                  >
                    Angie Latif
                  </a>
                </span>
              </div>
            </div>

            <aside className="suite-summary-card" aria-label="2PM Suite Overview">
              <div className="suite-card-brand">
                <div className="suite-card-logo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/assets/2pm-logo.png" alt="2PM emblem" />
                </div>
                <div>
                  <div className="suite-card-title">2PM Suite™</div>
                  <div className="suite-card-sub">Practice Excellence</div>
                </div>
              </div>

              <p className="suite-card-quote">
                “Exceptional results come from the alignment of leadership, teams, and strategy.”
              </p>

              <div className="suite-pillars-mini">
                <a
                  href="#programs"
                  className="suite-pillar-row"
                  onClick={(e) => handlePillarJump(e, "align")}
                >
                  <span>
                    <span className="suite-pillar-num">01</span> Align Leaders
                  </span>
                  <span className="suite-pillar-arrow" aria-hidden="true">
                    &rarr;
                  </span>
                </a>
                <a
                  href="#programs"
                  className="suite-pillar-row"
                  onClick={(e) => handlePillarJump(e, "empower")}
                >
                  <span>
                    <span className="suite-pillar-num">02</span> Empower Teams
                  </span>
                  <span className="suite-pillar-arrow" aria-hidden="true">
                    &rarr;
                  </span>
                </a>
                <a
                  href="#programs"
                  className="suite-pillar-row"
                  onClick={(e) => handlePillarJump(e, "drive")}
                >
                  <span>
                    <span className="suite-pillar-num">03</span> Drive Results
                  </span>
                  <span className="suite-pillar-arrow" aria-hidden="true">
                    &rarr;
                  </span>
                </a>
              </div>
            </aside>
          </div>
        </section>

        {/* ==================== AREAS OF EXPERTISE ==================== */}
        <section className="section-block section-block--bordered" id="expertise">
          <div className="container">
            <div className="section-header">
              <div className="section-header-left">
                <span className="section-path">
                  <span className="path-accent">SOLUTIONS</span>
                  <span>/</span>
                  <span>AREAS OF EXPERTISE</span>
                </span>
                <h2 className="section-heading">Areas of expertise</h2>
              </div>
              <a href="#inquire" className="text-link">
                Discuss your goals <span aria-hidden="true">&rarr;</span>
              </a>
            </div>

            <div className="expertise-grid">
              {/* 01. Leadership Development */}
              <article className="expertise-card">
                <div className="expertise-top">
                  <span className="expertise-icon" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 6V2h5l-1.5 2L17 6h-5" />
                      <path d="M5 20l5-9 3.5 5 2.5-3.5L19 20" />
                    </svg>
                  </span>
                  <span className="expertise-num">01</span>
                </div>
                <h3 className="expertise-title">Leadership Development</h3>
                <p className="expertise-tagline">
                  Developing leaders to inspire, align, and execute.
                </p>
                <div className="expertise-rule" aria-hidden="true" />
                <p className="expertise-desc">
                  Develop leaders at every level by strengthening the mindset, skills, and
                  confidence needed to lead effectively.
                </p>
              </article>

              {/* 02. Team Performance & Organizational Effectiveness */}
              <article className="expertise-card">
                <div className="expertise-top">
                  <span className="expertise-icon" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M7 17c1-4.5 3.5-7.5 10-9.5" />
                      <path d="M14 6.5l3.2 1-1 3.2" />
                      <circle cx="7" cy="18.5" r="2" />
                      <circle cx="17" cy="15" r="2" />
                    </svg>
                  </span>
                  <span className="expertise-num">02</span>
                </div>
                <h3 className="expertise-title">
                  Team Performance &amp; Organizational Effectiveness
                </h3>
                <p className="expertise-tagline">
                  Building high-performing teams with clear roles, accountability, and
                  collaboration.
                </p>
                <div className="expertise-rule" aria-hidden="true" />
                <p className="expertise-desc">
                  Help teams build the trust, structure, and alignment needed to maximize
                  performance.
                </p>
              </article>

              {/* 03. Strategy, Growth & Business Performance */}
              <article className="expertise-card">
                <div className="expertise-top">
                  <span className="expertise-icon" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="11" cy="13" r="7" />
                      <circle cx="11" cy="13" r="3.5" />
                      <path d="M11 13l8-8" />
                      <path d="M16 5h3v3" />
                    </svg>
                  </span>
                  <span className="expertise-num">03</span>
                </div>
                <h3 className="expertise-title">Strategy, Growth &amp; Business Performance</h3>
                <p className="expertise-tagline">
                  Aligning strategy with execution to drive sustainable growth and business
                  performance.
                </p>
                <div className="expertise-rule" aria-hidden="true" />
                <p className="expertise-desc">
                  Partner with leaders to define organizational vision, establish strategic
                  priorities, and create practical plans that drive measurable results.
                </p>
              </article>

              {/* 04. Professional Development */}
              <article className="expertise-card">
                <div className="expertise-top">
                  <span className="expertise-icon" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="10" cy="8" r="3" />
                      <path d="M5 19c0-2.8 2.2-4.5 5-4.5 1.2 0 2.2.3 3 .9" />
                      <path d="M14 18l5-5" />
                      <path d="M16 13h3v3" />
                    </svg>
                  </span>
                  <span className="expertise-num">04</span>
                </div>
                <h3 className="expertise-title">Professional Development</h3>
                <p className="expertise-tagline">
                  Empowering professionals to grow, lead, and succeed throughout their careers.
                </p>
                <div className="expertise-rule" aria-hidden="true" />
                <p className="expertise-desc">
                  Equip professionals with the skills, confidence, and strategies needed to grow
                  throughout their careers and create meaningful career success.
                </p>
              </article>

              {/* 05. Executive Advisory & Consulting */}
              <article className="expertise-card">
                <div className="expertise-top">
                  <span className="expertise-icon" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="8" y="4" width="8" height="5" rx="2" />
                      <circle cx="8" cy="13.5" r="2.2" />
                      <circle cx="16" cy="13.5" r="2.2" />
                      <path d="M4.5 20c0-2 1.6-3.2 3.5-3.2s3.5 1.2 3.5 3.2" />
                      <path d="M12.5 20c0-2 1.6-3.2 3.5-3.2s3.5 1.2 3.5 3.2" />
                    </svg>
                  </span>
                  <span className="expertise-num">05</span>
                </div>
                <h3 className="expertise-title">Executive Advisory &amp; Consulting</h3>
                <p className="expertise-tagline">
                  Partnering with executives and leadership teams to drive organizational
                  performance.
                </p>
                <div className="expertise-rule" aria-hidden="true" />
                <p className="expertise-desc">
                  Solve complex organizational challenges, strengthen leadership effectiveness, and
                  drive organizational performance through strategic consulting, coaching, and
                  organizational development.
                </p>
              </article>

              {/* 06. Executive Communications & Thought Leadership */}
              <article className="expertise-card">
                <div className="expertise-top">
                  <span className="expertise-icon" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 10h3.5l7.5-4v12l-7.5-4H5a1.5 1.5 0 0 1-1.5-1.5v-1A1.5 1.5 0 0 1 5 10Z" />
                      <path d="M7.5 14l1.2 4.5h2.2L9.8 14" />
                      <path d="M18.5 9.5c1 1 1 4 0 5" />
                    </svg>
                  </span>
                  <span className="expertise-num">06</span>
                </div>
                <h3 className="expertise-title">
                  Executive Communications &amp; Thought Leadership
                </h3>
                <p className="expertise-tagline">
                  Develop impactful executive communications that inform, influence, and engage
                  audiences.
                </p>
                <div className="expertise-rule" aria-hidden="true" />
                <p className="expertise-desc">
                  Develop communications that inform, influence, and engage audiences—from speeches
                  and presentations to thought leadership and strategic messaging.
                </p>
              </article>
            </div>

            <div className="suite-callout">
              <div>
                <p className="suite-callout-title">One suite. Six areas. Infinite possibilities.</p>
                <p className="suite-callout-copy">
                  Integrated expertise across these six areas connects leaders, teams, and strategy
                  to unlock the full potential of organizations and the people within them.
                </p>
              </div>
              <a
                href="#inquire"
                className="btn btn-primary"
                onClick={(e) => handlePrefill(e, "Areas of Expertise Inquiry")}
              >
                Inquire About Solutions &rarr;
              </a>
            </div>
          </div>
        </section>

        {/* ==================== CORE PROGRAMS & APPROACH ==================== */}
        <section
          className="section-block section-block--bordered section-block--white"
          id="programs"
          ref={programsRef}
        >
          <div className="container">
            <div className="section-header" style={{ marginBottom: 24 }}>
              <div className="section-header-left">
                <span className="section-path">
                  <span className="path-accent">2PM SUITE™</span>
                  <span>/</span>
                  <span>CORE PROGRAMS</span>
                </span>
                <h2 className="section-heading">Three pillars of Practice Excellence</h2>
                <p className="section-subcopy">
                  Built around a simple premise: exceptional results come from the alignment of
                  leadership, teams, and strategy.
                </p>
              </div>
            </div>

            {/* Horizontal Underline Tab Bar */}
            <div className="tab-bar" role="tablist" aria-label="Filter core program pillars">
              {(
                [
                  ["all", "Overview"],
                  ["align", "Align Leaders"],
                  ["empower", "Empower Teams"],
                  ["drive", "Drive Results"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`tab-btn${activePillar === key ? " is-active" : ""}`}
                  role="tab"
                  aria-selected={activePillar === key}
                  onClick={() => setActivePillar(key)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="pillars-grid" id="pillarsGrid">
              <article className={getPillarCardClass("align")}>
                <div>
                  <span className="pillar-num">01</span>
                  <h3 style={{ marginTop: 14 }}>Align Leaders</h3>
                  <p style={{ marginTop: 10 }}>
                    Clarity of vision, purpose, and priorities creates the foundation for confident,
                    impactful leadership.
                  </p>
                </div>
                <div className="pillar-programs">
                  <div className="pillar-programs-heading">Signature Programs</div>
                  <ul className="program-list">
                    <li>The Leadership Collective</li>
                    <li>The Leadership Blueprint</li>
                    <li>Now Leave the Room</li>
                  </ul>
                </div>
              </article>

              <article className={getPillarCardClass("empower")}>
                <div>
                  <span className="pillar-num">02</span>
                  <h3 style={{ marginTop: 14 }}>Empower Teams</h3>
                  <p style={{ marginTop: 10 }}>
                    Cohesive teams, built around well-defined roles, shared purpose, and clear
                    expectations, are the engine of a high-performing organization.
                  </p>
                </div>
                <div className="pillar-programs">
                  <div className="pillar-programs-heading">Signature Programs</div>
                  <ul className="program-list">
                    <li>Team Architecture</li>
                    <li>The Unwritten Rules</li>
                    <li>The Reaction Paradox</li>
                  </ul>
                </div>
              </article>

              <article className={getPillarCardClass("drive")}>
                <div>
                  <span className="pillar-num">03</span>
                  <h3 style={{ marginTop: 14 }}>Drive Results</h3>
                  <p style={{ marginTop: 10 }}>
                    Sustainable success is achieved through smart strategy, disciplined execution,
                    and a relentless focus on excellence.
                  </p>
                </div>
                <div className="pillar-programs">
                  <div className="pillar-programs-heading">Signature Programs</div>
                  <ul className="program-list">
                    <li>The Power of Focus</li>
                    <li>Worth Knowing</li>
                    <li>By Design: The Art of Engagement</li>
                  </ul>
                </div>
              </article>
            </div>

            {/* 4-Step Approach */}
            <div className="approach-strip">
              <span className="section-path">
                <span className="path-accent">APPROACH</span>
                <span>/</span>
                <span>HOW VISION TURNS INTO ACTION</span>
              </span>
              <h3
                className="section-heading"
                style={{ marginTop: 10, fontSize: "clamp(1.5rem, 2.3vw, 1.95rem)" }}
              >
                Discover &rarr; Engage &rarr; Develop &rarr; Execute
              </h3>

              <div className="approach-grid">
                <div className="approach-step">
                  <span className="approach-step-num">01</span>
                  <h4>Discover</h4>
                  <p>
                    Deep insight into your business, people, and goals to uncover opportunities for
                    impact.
                  </p>
                </div>
                <div className="approach-step">
                  <span className="approach-step-num">02</span>
                  <h4>Engage</h4>
                  <p>
                    Engage leaders and teams, build alignment, and foster shared commitment.
                  </p>
                </div>
                <div className="approach-step">
                  <span className="approach-step-num">03</span>
                  <h4>Develop</h4>
                  <p>
                    Develop capabilities, strengthen systems, and equip leaders and teams to perform
                    at their best.
                  </p>
                </div>
                <div className="approach-step">
                  <span className="approach-step-num">04</span>
                  <h4>Execute</h4>
                  <p>
                    Execute with focus and discipline to deliver results and create sustainable,
                    long-term success.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== EXECUTIVE FACILITATION ==================== */}
        <section className="section-block section-block--bordered" id="facilitation">
          <div className="container">
            <div className="section-header" style={{ marginBottom: 32 }}>
              <div className="section-header-left">
                <span className="section-path">
                  <span className="path-accent">SOLUTIONS</span>
                  <span>/</span>
                  <span>EXECUTIVE FACILITATION</span>
                </span>
                <h2 className="section-heading">Executive facilitation</h2>
                <p className="section-subcopy">
                  Facilitating executive and leadership team sessions that build alignment,
                  accelerate decision-making, and translate strategy into measurable action.
                </p>
              </div>
            </div>

            <div className="facilitation-split">
              <div className="facilitation-card">
                <h3 className="facilitation-card-heading">Facilitated Sessions &amp; Workshops</h3>
                <p className="facilitation-card-sub">
                  Select a session to pre-fill an inquiry below.
                </p>

                <div className="facilitation-rows" role="list">
                  <div className="facilitation-row" role="listitem">
                    <div className="facilitation-row-left">
                      <span className="facilitation-icon" aria-hidden="true">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M12 6V2h5l-1.5 2L17 6h-5" />
                          <path d="M4 20l6-10 4 6 2.5-3.5L20 20H4Z" />
                        </svg>
                      </span>
                      <h4 className="facilitation-title">Leadership Offsites</h4>
                    </div>
                    <a
                      href="#inquire"
                      className="facilitation-inquire"
                      onClick={(e) => handlePrefill(e, "Leadership Offsites")}
                    >
                      Inquire &rarr;
                    </a>
                  </div>

                  <div className="facilitation-row" role="listitem">
                    <div className="facilitation-row-left">
                      <span className="facilitation-icon" aria-hidden="true">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="12" cy="8" r="2.8" />
                          <circle cx="6" cy="11" r="2" />
                          <circle cx="18" cy="11" r="2" />
                          <path d="M7.8 19c0-2.3 1.9-3.8 4.2-3.8s4.2 1.5 4.2 3.8" />
                          <path d="M3 19c0-1.8 1.3-3 3-3" />
                          <path d="M21 19c0-1.8-1.3-3-3-3" />
                        </svg>
                      </span>
                      <h4 className="facilitation-title">
                        Team Vision, Values and Brand Workshops
                      </h4>
                    </div>
                    <a
                      href="#inquire"
                      className="facilitation-inquire"
                      onClick={(e) =>
                        handlePrefill(e, "Team Vision, Values and Brand Workshops")
                      }
                    >
                      Inquire &rarr;
                    </a>
                  </div>

                  <div className="facilitation-row" role="listitem">
                    <div className="facilitation-row-left">
                      <span className="facilitation-icon" aria-hidden="true">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect x="3" y="5" width="18" height="16" rx="2" />
                          <path d="M16 3v4M8 3v4M3 10h18" />
                          <path d="M8 14h2m4 0h2m-8 4h2m4 0h2" />
                        </svg>
                      </span>
                      <h4 className="facilitation-title">Annual Business Planning Offsite</h4>
                    </div>
                    <a
                      href="#inquire"
                      className="facilitation-inquire"
                      onClick={(e) => handlePrefill(e, "Annual Business Planning Offsite")}
                    >
                      Inquire &rarr;
                    </a>
                  </div>

                  <div className="facilitation-row" role="listitem">
                    <div className="facilitation-row-left">
                      <span className="facilitation-icon" aria-hidden="true">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="7" cy="15" r="3.2" />
                          <circle cx="17" cy="15" r="3.2" />
                          <path d="M10.2 15h3.6" />
                          <path d="M5.2 12l2-5h3l1 4M18.8 12l-2-5h-3l-1 4" />
                        </svg>
                      </span>
                      <h4 className="facilitation-title">Five-Year Vision Workshops</h4>
                    </div>
                    <a
                      href="#inquire"
                      className="facilitation-inquire"
                      onClick={(e) => handlePrefill(e, "Five-Year Vision Workshops")}
                    >
                      Inquire &rarr;
                    </a>
                  </div>

                  <div className="facilitation-row" role="listitem">
                    <div className="facilitation-row-left">
                      <span className="facilitation-icon" aria-hidden="true">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M9 18h6" />
                          <path d="M10 21h4" />
                          <path d="M12 3a6.5 6.5 0 0 0-3.8 11.8c.6.5.9 1.2.9 2.2h5.8c0-1 .3-1.7.9-2.2A6.5 6.5 0 0 0 12 3Z" />
                        </svg>
                      </span>
                      <h4 className="facilitation-title">Innovation Workshops</h4>
                    </div>
                    <a
                      href="#inquire"
                      className="facilitation-inquire"
                      onClick={(e) => handlePrefill(e, "Innovation Workshops")}
                    >
                      Inquire &rarr;
                    </a>
                  </div>

                  <div className="facilitation-row" role="listitem">
                    <div className="facilitation-row-left">
                      <span className="facilitation-icon" aria-hidden="true">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="12" cy="12" r="9" />
                          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
                        </svg>
                      </span>
                      <h4 className="facilitation-title">Executive Retreats</h4>
                    </div>
                    <a
                      href="#inquire"
                      className="facilitation-inquire"
                      onClick={(e) => handlePrefill(e, "Executive Retreats")}
                    >
                      Inquire &rarr;
                    </a>
                  </div>
                </div>
              </div>

              <aside className="wash-panel">
                <h3>What these sessions focus on</h3>

                <div className="wash-item">
                  <h4>Alignment</h4>
                  <p>
                    Bringing executive and leadership teams together around shared direction and
                    priorities.
                  </p>
                </div>

                <div className="wash-item">
                  <h4>Decision-Making</h4>
                  <p>
                    Creating structured space to accelerate clear, committed leadership decisions.
                  </p>
                </div>

                <div className="wash-item">
                  <h4>Measurable Action</h4>
                  <p>
                    Translating organizational strategy into practical plans and measurable results.
                  </p>
                </div>

                <div style={{ paddingTop: 6 }}>
                  <a
                    href="#inquire"
                    className="btn btn-primary"
                    style={{ width: "100%" }}
                    onClick={(e) => handlePrefill(e, "Executive Facilitation")}
                  >
                    Inquire About Facilitation &rarr;
                  </a>
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* ==================== FOUNDER / ABOUT 2PM ==================== */}
        <section className="section-block section-block--bordered section-block--white" id="founder">
          <div className="container">
            <div className="section-header" style={{ marginBottom: 32 }}>
              <div className="section-header-left">
                <span className="section-path">
                  <span className="path-accent">ABOUT</span>
                  <span>/</span>
                  <span>FOUNDER</span>
                </span>
                <h2 className="section-heading">Built on executive practice</h2>
              </div>
            </div>

            <article className="founder-card">
              <div className="founder-portrait-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/angie-latif.jpg"
                  alt="Portrait of Angie Latif, Founder of 2PM Suite"
                />
              </div>
              <div>
                <h3 className="section-heading" style={{ fontSize: "1.9rem" }}>
                  <a href="https://angielatif.com" target="_blank" rel="noopener noreferrer">
                    Angie Latif
                  </a>
                </h3>
                <div className="founder-role">
                  Founder, 2PM Suite™ &middot; Leadership and Organizational Performance Coach
                </div>
                <div className="founder-bio">
                  <p>
                    Angie Latif brings extensive experience at the intersection of leadership,
                    talent, and business performance. Throughout her career at leading financial
                    institutions, she has partnered with senior executives, business leaders, and
                    teams to navigate growth, organizational change, and the evolving demands of
                    leadership.
                  </p>
                  <p>
                    Her background spans business strategy, practice management, human capital, and
                    organizational development, giving her a comprehensive perspective on the
                    relationship between people and performance.
                  </p>
                  <p>
                    Central to her approach is the belief that exceptional results come from the
                    alignment of leadership, teams, and strategy.
                  </p>
                  <p>
                    As founder of 2PM Suite, Angie brings this philosophy to life through innovative
                    programs, frameworks, and tools designed to strengthen leadership, empower
                    teams, and drive business performance.
                  </p>
                </div>
                <div className="founder-links">
                  <a
                    href="https://angielatif.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                  >
                    Connect with Angie &rarr;
                  </a>
                  <a
                    href="https://angielatif.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link"
                  >
                    Read Angie’s writing on Angielatif.com &#8599;
                  </a>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* ==================== INQUIRE / CONTACT ==================== */}
        <section className="section-block" id="inquire" ref={inquireRef}>
          <div className="container">
            <div className="section-header" style={{ marginBottom: 32 }}>
              <div className="section-header-left">
                <span className="section-path">
                  <span className="path-accent">CONNECT</span>
                  <span>/</span>
                  <span>INQUIRE</span>
                </span>
                <h2 className="section-heading">Start a conversation</h2>
                <p className="section-subcopy">
                  Share what you are focused on—whether an area of expertise, a core program, or an
                  executive facilitation session.
                </p>
              </div>
            </div>

            <div className="connect-grid">
              <div className="form-card">
                <h3>Send an inquiry</h3>
                <p className="form-subtitle">
                  Direct and personal. Every note is read and answered directly.
                </p>

                <form id="inquiryForm" onSubmit={handleSubmit} onReset={handleReset} noValidate>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label" htmlFor="contactName">
                        Your name
                      </label>
                      <input
                        type="text"
                        id="contactName"
                        name="name"
                        autoComplete="name"
                        className="input-field"
                        placeholder="Full name"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="contactEmail">
                        Email address
                      </label>
                      <input
                        type="email"
                        id="contactEmail"
                        name="email"
                        autoComplete="email"
                        className="input-field"
                        placeholder="name@organization.com"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="contactOrg">
                      Organization or practice (optional)
                    </label>
                    <input
                      type="text"
                      id="contactOrg"
                      name="organization"
                      autoComplete="organization"
                      className="input-field"
                      placeholder="Organization name"
                      value={contactOrg}
                      onChange={(e) => setContactOrg(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="contactTopic">
                      Area of interest
                    </label>
                    <select
                      id="contactTopic"
                      name="topic"
                      className="input-field"
                      value={contactTopic}
                      onChange={(e) => setContactTopic(e.target.value)}
                    >
                      <option value="General 2PM Suite Inquiry">General 2PM Suite™ Inquiry</option>
                      <optgroup label="Areas of Expertise">
                        <option value="Areas of Expertise Inquiry">All Areas of Expertise</option>
                        <option value="Leadership Development">Leadership Development</option>
                        <option value="Team Performance & Organizational Effectiveness">
                          Team Performance &amp; Organizational Effectiveness
                        </option>
                        <option value="Strategy, Growth & Business Performance">
                          Strategy, Growth &amp; Business Performance
                        </option>
                        <option value="Professional Development">Professional Development</option>
                        <option value="Executive Advisory & Consulting">
                          Executive Advisory &amp; Consulting
                        </option>
                        <option value="Executive Communications & Thought Leadership">
                          Executive Communications &amp; Thought Leadership
                        </option>
                      </optgroup>
                      <optgroup label="Core Programs">
                        <option value="Core Programs (Align Leaders / Empower Teams / Drive Results)">
                          Core Programs (Align Leaders / Empower Teams / Drive Results)
                        </option>
                      </optgroup>
                      <optgroup label="Executive Facilitation">
                        <option value="Executive Facilitation">
                          Executive Facilitation (General)
                        </option>
                        <option value="Leadership Offsites">Leadership Offsites</option>
                        <option value="Team Vision, Values and Brand Workshops">
                          Team Vision, Values and Brand Workshops
                        </option>
                        <option value="Annual Business Planning Offsite">
                          Annual Business Planning Offsite
                        </option>
                        <option value="Five-Year Vision Workshops">
                          Five-Year Vision Workshops
                        </option>
                        <option value="Innovation Workshops">Innovation Workshops</option>
                        <option value="Executive Retreats">Executive Retreats</option>
                      </optgroup>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="contactMessage">
                      Message
                    </label>
                    <textarea
                      id="contactMessage"
                      name="message"
                      className="input-field"
                      placeholder="Share a bit about your team, priorities, or questions..."
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-actions">
                    <button type="reset" className="btn btn-secondary">
                      Clear
                    </button>
                    <button type="submit" className="btn btn-primary">
                      Send inquiry
                    </button>
                  </div>
                  <div
                    className="form-feedback"
                    id="inquiryFeedback"
                    role="status"
                    aria-live="polite"
                    style={{ color: feedback.color }}
                  >
                    {feedback.text}
                  </div>
                </form>
              </div>

              <aside className="wash-panel">
                <h3>Ways to work together</h3>

                <div className="wash-item">
                  <h4>Six Areas of Expertise</h4>
                  <p>
                    Leadership Development, Team Performance &amp; Organizational Effectiveness,
                    Strategy &amp; Growth, Professional Development, Executive Advisory &amp;
                    Consulting, and Executive Communications.
                  </p>
                </div>

                <div className="wash-item">
                  <h4>Core Programs</h4>
                  <p>
                    Nine signature programs organized across three pillars: Align Leaders, Empower
                    Teams, and Drive Results.
                  </p>
                </div>

                <div className="wash-item">
                  <h4>Executive Facilitation</h4>
                  <p>
                    Leadership Offsites, Team Vision, Values and Brand Workshops, Annual Business
                    Planning Offsite, Five-Year Vision Workshops, Innovation Workshops, and
                    Executive Retreats.
                  </p>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>

      {/* ==================== EDITORIAL FOOTER ==================== */}
      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-col">
              <a href="#top" className="brand-mark" style={{ marginBottom: 14 }}>
                <span className="brand-logo-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/assets/2pm-logo.png" alt="2PM Suite™ logo" />
                </span>
                <span className="brand-text">
                  <span className="brand-name">2PM Suite™</span>
                  <span className="brand-sub">Leadership &amp; Organizational Performance</span>
                </span>
              </a>
              <p
                style={{
                  fontSize: 14,
                  color: "var(--ink-muted)",
                  maxWidth: "38ch",
                  margin: 0,
                }}
              >
                One suite. Six areas. Infinite possibilities.
              </p>
            </div>

            <div className="footer-col">
              <h4>Solutions</h4>
              <ul className="footer-links">
                <li>
                  <a href="#expertise">Areas of Expertise</a>
                </li>
                <li>
                  <a href="#programs">Core Programs</a>
                </li>
                <li>
                  <a href="#facilitation">Executive Facilitation</a>
                </li>
                <li>
                  <Link href="/platform">2PM Platform</Link>
                </li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>Connect</h4>
              <ul className="footer-links">
                <li>
                  <a href="https://angielatif.com" target="_blank" rel="noopener noreferrer">
                    About Angie
                  </a>
                </li>
                <li>
                  <a href="#inquire">Inquire</a>
                </li>
                <li>
                  <a href="https://angielatif.com" target="_blank" rel="noopener noreferrer">
                    Angielatif.com &#8599;
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>
              &copy; <span id="footerYear">{currentYear}</span> 2PM Suite™ &middot; Leadership
              &amp; Organizational Performance
            </span>
            <span className="footer-practice-label">Practice Excellence</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
