// Onboarding dropdown options with definitions

export interface OptionWithDefinition {
  value: string
  label: string
  definition: string
}

// Leadership Styles (7 options)
export const LEADERSHIP_STYLES: OptionWithDefinition[] = [
  {
    value: "authoritative",
    label: "Authoritative",
    definition: "Sets clear vision and direction, expects team to follow"
  },
  {
    value: "democratic",
    label: "Democratic",
    definition: "Involves team in decisions, values consensus"
  },
  {
    value: "transformational",
    label: "Transformational",
    definition: "Inspires change, focuses on big-picture vision"
  },
  {
    value: "laissez-faire",
    label: "Laissez-Faire",
    definition: "Hands-off approach, trusts team autonomy"
  },
  {
    value: "servant",
    label: "Servant",
    definition: "Prioritizes team needs, leads by supporting others"
  },
  {
    value: "situational",
    label: "Situational",
    definition: "Adapts style based on context and team needs"
  },
  {
    value: "transactional",
    label: "Transactional",
    definition: "Focus on structure, rewards, and performance metrics"
  }
]

// Goals for Self (10 options)
export const SELF_GOALS: OptionWithDefinition[] = [
  {
    value: "decision-making",
    label: "Improve decision-making",
    definition: "Make faster, more confident, and data-driven decisions under pressure"
  },
  {
    value: "emotional-intelligence",
    label: "Build emotional intelligence",
    definition: "Enhance self-awareness, empathy, and relationship management"
  },
  {
    value: "communication",
    label: "Strengthen communication skills",
    definition: "Communicate more clearly, persuasively, and effectively with teams and stakeholders"
  },
  {
    value: "delegation",
    label: "Enhance delegation & empowerment",
    definition: "Learn to delegate effectively to build trust and free up strategic time"
  },
  {
    value: "strategic-thinking",
    label: "Develop strategic thinking",
    definition: "Shift from tactical to long-term, big-picture vision and planning"
  },
  {
    value: "resilience",
    label: "Increase resilience & stress management",
    definition: "Build mental toughness and recover quickly from setbacks"
  },
  {
    value: "time-management",
    label: "Improve time & energy management",
    definition: "Prioritize high-impact work and maintain sustainable performance"
  },
  {
    value: "executive-presence",
    label: "Cultivate executive presence",
    definition: "Project confidence, gravitas, and influence in high-stakes situations"
  },
  {
    value: "coaching",
    label: "Strengthen coaching & feedback skills",
    definition: "Become a better mentor and give/receive constructive feedback"
  },
  {
    value: "personal-brand",
    label: "Advance personal brand & visibility",
    definition: "Build internal and external reputation as a leader of influence"
  }
]

// Goals for Team (10 options)
export const TEAM_GOALS: OptionWithDefinition[] = [
  {
    value: "collaboration",
    label: "Increase team collaboration",
    definition: "Foster better teamwork, trust, and cross-functional communication"
  },
  {
    value: "skill-development",
    label: "Boost team skill development",
    definition: "Create structured growth plans and training for team members"
  },
  {
    value: "morale",
    label: "Improve team morale & engagement",
    definition: "Raise motivation, reduce burnout, and build a positive culture"
  },
  {
    value: "performance",
    label: "Enhance team performance metrics",
    definition: "Hit higher productivity, quality, or revenue targets as a unit"
  },
  {
    value: "conflict",
    label: "Reduce team conflict & improve dynamics",
    definition: "Resolve tensions and create psychological safety"
  },
  {
    value: "culture",
    label: "Build high-performance team culture",
    definition: "Align on values, norms, and accountability standards"
  },
  {
    value: "innovation",
    label: "Increase team innovation & creativity",
    definition: "Encourage new ideas, experimentation, and problem-solving"
  },
  {
    value: "retention",
    label: "Improve team retention & satisfaction",
    definition: "Lower turnover and increase job satisfaction scores"
  },
  {
    value: "diversity",
    label: "Strengthen team diversity & inclusion",
    definition: "Create equitable opportunities and inclusive behaviors"
  },
  {
    value: "alignment",
    label: "Accelerate team goal alignment",
    definition: "Ensure everyone is clear on priorities and working toward shared objectives"
  }
]

// Goals for Business (10 options)
export const BUSINESS_GOALS: OptionWithDefinition[] = [
  {
    value: "revenue",
    label: "Grow revenue by 20%+",
    definition: "Increase overall sales, AUM, or billings through new clients, pricing, or upselling"
  },
  {
    value: "market-share",
    label: "Expand market share",
    definition: "Gain a larger portion of the industry or geographic market compared to competitors"
  },
  {
    value: "efficiency",
    label: "Optimize operational efficiency",
    definition: "Reduce costs, streamline processes, or improve margins without sacrificing quality"
  },
  {
    value: "client-relationships",
    label: "Build stronger client relationships",
    definition: "Increase retention, referrals, satisfaction scores, and lifetime value"
  },
  {
    value: "new-products",
    label: "Launch new products/services",
    definition: "Successfully introduce solutions that meet market needs and generate new revenue"
  },
  {
    value: "scale",
    label: "Scale team & capacity",
    definition: "Hire, train, or restructure to support 20-50% growth in clients/revenue"
  },
  {
    value: "brand",
    label: "Enhance brand & reputation",
    definition: "Position the firm as a thought leader or premium provider in the industry"
  },
  {
    value: "compliance",
    label: "Improve risk & compliance management",
    definition: "Strengthen controls, reduce exposure, and meet regulatory demands"
  },
  {
    value: "profitability",
    label: "Increase profitability & margins",
    definition: "Focus on higher-margin work, cost discipline, and pricing power"
  },
  {
    value: "sustainable-growth",
    label: "Achieve sustainable long-term growth",
    definition: "Build systems and culture for consistent, predictable expansion over 3-5 years"
  }
]

// Leadership Skills (20 options) - used for Strengths and Gaps
export const LEADERSHIP_SKILLS: OptionWithDefinition[] = [
  {
    value: "strategic-thinking",
    label: "Strategic thinking & vision",
    definition: "Ability to see the big picture and plan for long-term success"
  },
  {
    value: "decision-making",
    label: "Decision-making under pressure",
    definition: "Making sound choices quickly in high-stakes situations"
  },
  {
    value: "emotional-intelligence",
    label: "Emotional intelligence & empathy",
    definition: "Understanding and managing emotions in yourself and others"
  },
  {
    value: "communication",
    label: "Communication & influence",
    definition: "Conveying ideas clearly and persuading others effectively"
  },
  {
    value: "delegation",
    label: "Delegation & empowerment",
    definition: "Assigning tasks appropriately and trusting others to deliver"
  },
  {
    value: "coaching",
    label: "Coaching & mentoring others",
    definition: "Developing team members through guidance and support"
  },
  {
    value: "feedback",
    label: "Giving & receiving feedback",
    definition: "Providing constructive input and accepting it gracefully"
  },
  {
    value: "trust-building",
    label: "Building high-trust teams",
    definition: "Creating environments where people feel safe and valued"
  },
  {
    value: "conflict-resolution",
    label: "Conflict resolution",
    definition: "Addressing disagreements constructively and finding solutions"
  },
  {
    value: "time-management",
    label: "Time & energy management",
    definition: "Prioritizing effectively and maintaining sustainable performance"
  },
  {
    value: "resilience",
    label: "Resilience & stress management",
    definition: "Bouncing back from setbacks and handling pressure well"
  },
  {
    value: "executive-presence",
    label: "Executive presence & gravitas",
    definition: "Projecting confidence and authority in leadership situations"
  },
  {
    value: "innovation",
    label: "Innovation & creative problem-solving",
    definition: "Generating new ideas and finding novel solutions"
  },
  {
    value: "adaptability",
    label: "Adaptability & change leadership",
    definition: "Embracing change and guiding others through transitions"
  },
  {
    value: "accountability",
    label: "Accountability & ownership",
    definition: "Taking responsibility for outcomes and following through"
  },
  {
    value: "networking",
    label: "Relationship building & networking",
    definition: "Creating and maintaining valuable professional connections"
  },
  {
    value: "data-analysis",
    label: "Data-driven analysis",
    definition: "Using data and metrics to inform decisions"
  },
  {
    value: "business-acumen",
    label: "Financial & business acumen",
    definition: "Understanding business operations and financial principles"
  },
  {
    value: "negotiation",
    label: "Negotiation & persuasion",
    definition: "Reaching agreements and influencing outcomes effectively"
  },
  {
    value: "self-awareness",
    label: "Self-awareness & personal growth",
    definition: "Understanding your strengths, weaknesses, and development areas"
  }
]

// Partner addition timeline options
export const PARTNER_TIMELINE_OPTIONS = [
  { value: "3-months", label: "Next 3 months" },
  { value: "6-months", label: "Next 6 months" },
  { value: "1-year", label: "Next year" },
  { value: "not-sure", label: "Not sure" }
]

// Countries list (ISO 3166-1) - alphabetized with Egypt default
export const COUNTRIES = [
  "Afghanistan",
  "Albania",
  "Algeria",
  "Andorra",
  "Angola",
  "Antigua and Barbuda",
  "Argentina",
  "Armenia",
  "Australia",
  "Austria",
  "Azerbaijan",
  "Bahamas",
  "Bahrain",
  "Bangladesh",
  "Barbados",
  "Belarus",
  "Belgium",
  "Belize",
  "Benin",
  "Bhutan",
  "Bolivia",
  "Bosnia and Herzegovina",
  "Botswana",
  "Brazil",
  "Brunei",
  "Bulgaria",
  "Burkina Faso",
  "Burundi",
  "Cabo Verde",
  "Cambodia",
  "Cameroon",
  "Canada",
  "Central African Republic",
  "Chad",
  "Chile",
  "China",
  "Colombia",
  "Comoros",
  "Congo (Democratic Republic)",
  "Congo (Republic)",
  "Costa Rica",
  "Croatia",
  "Cuba",
  "Cyprus",
  "Czech Republic",
  "Denmark",
  "Djibouti",
  "Dominica",
  "Dominican Republic",
  "Ecuador",
  "Egypt",
  "El Salvador",
  "Equatorial Guinea",
  "Eritrea",
  "Estonia",
  "Eswatini",
  "Ethiopia",
  "Fiji",
  "Finland",
  "France",
  "Gabon",
  "Gambia",
  "Georgia",
  "Germany",
  "Ghana",
  "Greece",
  "Grenada",
  "Guatemala",
  "Guinea",
  "Guinea-Bissau",
  "Guyana",
  "Haiti",
  "Honduras",
  "Hungary",
  "Iceland",
  "India",
  "Indonesia",
  "Iran",
  "Iraq",
  "Ireland",
  "Israel",
  "Italy",
  "Ivory Coast",
  "Jamaica",
  "Japan",
  "Jordan",
  "Kazakhstan",
  "Kenya",
  "Kiribati",
  "Kosovo",
  "Kuwait",
  "Kyrgyzstan",
  "Laos",
  "Latvia",
  "Lebanon",
  "Lesotho",
  "Liberia",
  "Libya",
  "Liechtenstein",
  "Lithuania",
  "Luxembourg",
  "Madagascar",
  "Malawi",
  "Malaysia",
  "Maldives",
  "Mali",
  "Malta",
  "Marshall Islands",
  "Mauritania",
  "Mauritius",
  "Mexico",
  "Micronesia",
  "Moldova",
  "Monaco",
  "Mongolia",
  "Montenegro",
  "Morocco",
  "Mozambique",
  "Myanmar",
  "Namibia",
  "Nauru",
  "Nepal",
  "Netherlands",
  "New Zealand",
  "Nicaragua",
  "Niger",
  "Nigeria",
  "North Korea",
  "North Macedonia",
  "Norway",
  "Oman",
  "Pakistan",
  "Palau",
  "Palestine",
  "Panama",
  "Papua New Guinea",
  "Paraguay",
  "Peru",
  "Philippines",
  "Poland",
  "Portugal",
  "Qatar",
  "Romania",
  "Russia",
  "Rwanda",
  "Saint Kitts and Nevis",
  "Saint Lucia",
  "Saint Vincent and the Grenadines",
  "Samoa",
  "San Marino",
  "Sao Tome and Principe",
  "Saudi Arabia",
  "Senegal",
  "Serbia",
  "Seychelles",
  "Sierra Leone",
  "Singapore",
  "Slovakia",
  "Slovenia",
  "Solomon Islands",
  "Somalia",
  "South Africa",
  "South Korea",
  "South Sudan",
  "Spain",
  "Sri Lanka",
  "Sudan",
  "Suriname",
  "Sweden",
  "Switzerland",
  "Syria",
  "Taiwan",
  "Tajikistan",
  "Tanzania",
  "Thailand",
  "Timor-Leste",
  "Togo",
  "Tonga",
  "Trinidad and Tobago",
  "Tunisia",
  "Turkey",
  "Turkmenistan",
  "Tuvalu",
  "Uganda",
  "Ukraine",
  "United Arab Emirates",
  "United Kingdom",
  "United States",
  "Uruguay",
  "Uzbekistan",
  "Vanuatu",
  "Vatican City",
  "Venezuela",
  "Vietnam",
  "Yemen",
  "Zambia",
  "Zimbabwe"
]

export const DEFAULT_COUNTRY = "United States"

// ─── Leadership Assessment System ──────────────────────────────────────────────
// New data model for the scored questionnaire-based leadership assessment.
// The old LEADERSHIP_STYLES above is kept for backward compatibility.

export type LeadershipTrait =
  | "vision"
  | "strategy"
  | "culture"
  | "communication"
  | "visibility"
  | "development"
  | "emotional-intelligence"

export interface LeadershipStyleDefinition {
  value: string
  label: string
  definition: string
  strengths: string
  risks: string
  bestUsedWhen: string
  coreTraits: LeadershipTrait[]
  blindSpots: LeadershipTrait[]
}

export interface AssessmentQuestion {
  id: string
  styleKey: string
  text: string
}

export interface TraitDefinition {
  value: LeadershipTrait
  label: string
  definition: string
  actions: string[]
}

export const LEADERSHIP_STYLE_DEFINITIONS: LeadershipStyleDefinition[] = [
  {
    value: "visionary",
    label: "Visionary",
    definition: "Inspires through a strong sense of purpose and future direction.",
    strengths: "Clarity, motivation, long-term planning",
    risks: "May overlook operational details or execution",
    bestUsedWhen: "Launching a new initiative, setting strategic direction, rallying a team around purpose",
    coreTraits: ["vision", "communication", "visibility"],
    blindSpots: ["development", "emotional-intelligence", "culture"],
  },
  {
    value: "servant",
    label: "Servant",
    definition: "Prioritizes needs of the team, focuses on the growth, well-being, and success of others.",
    strengths: "Empathy, team development, support, loyalty",
    risks: "Can overextend themselves or avoid tough decisions, can be seen as passive",
    bestUsedWhen: "Building trust, coaching emerging talent, stabilizing culture",
    coreTraits: ["culture", "emotional-intelligence", "development"],
    blindSpots: ["strategy", "visibility", "vision"],
  },
  {
    value: "coaching",
    label: "Coaching",
    definition: "Encourages learning and growth, develops people through mentorship, encouragement, feedback, and accountability.",
    strengths: "Empowerment, skill-building, team morale and engagement",
    risks: "Time-intensive, can be seen as micromanaging if misapplied",
    bestUsedWhen: "Developing high-potential team members, managing performance, fostering growth mindset",
    coreTraits: ["development", "emotional-intelligence", "communication"],
    blindSpots: ["strategy", "visibility"],
  },
  {
    value: "democratic",
    label: "Democratic",
    definition: "Promotes shared decision-making and collaboration, encourages input from team.",
    strengths: "Inclusion, buy-in, team engagement and trust",
    risks: "Can slow down decision-making or lead to lack of clarity or direction",
    bestUsedWhen: "Seeking input on firm changes, encouraging creativity, making values-based decisions",
    coreTraits: ["communication", "emotional-intelligence", "culture"],
    blindSpots: ["strategy", "visibility"],
  },
  {
    value: "delegative",
    label: "Delegative",
    definition: "Grants high levels of autonomy and trusts team members to execute with minimal supervision.",
    strengths: "Empowerment, autonomy, innovation",
    risks: "Risk of underperformance if roles and expectations are unclear",
    bestUsedWhen: "Leading highly experienced team members or specialist roles",
    coreTraits: ["development", "culture", "emotional-intelligence"],
    blindSpots: ["visibility", "communication", "strategy"],
  },
  {
    value: "directive",
    label: "Directive",
    definition: "Provides clear instructions, structure, and expectations, makes decisions quickly and independently.",
    strengths: "Efficiency in high pressure environments or in times of crisis, control",
    risks: "Can suppress creativity, demotivate employees, limit team collaboration",
    bestUsedWhen: "In times of uncertainty, during onboarding, and when quick decisions or clear direction is needed",
    coreTraits: ["strategy", "communication", "visibility"],
    blindSpots: ["emotional-intelligence", "development", "culture"],
  },
  {
    value: "transactional",
    label: "Transactional",
    definition: "Provides clear roles and short-term goals, performance-oriented, based on structure, rewards and penalties.",
    strengths: "Achieving defined objectives, effective in routine and process-driven settings",
    risks: "Not ideal for long-term growth or adaptability, may discourage innovation",
    bestUsedWhen: "For defined initiatives or to execute specific, short-term objectives",
    coreTraits: ["strategy", "communication", "visibility"],
    blindSpots: ["emotional-intelligence", "development", "vision"],
  },
]

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  // Visionary
  { id: "visionary-1", styleKey: "visionary", text: "I aim to inspire and energize my team with a compelling vision." },
  { id: "visionary-2", styleKey: "visionary", text: "I focus on long-term goals and innovation." },
  { id: "visionary-3", styleKey: "visionary", text: "I help others see their potential and push them to grow." },
  // Servant
  { id: "servant-1", styleKey: "servant", text: "I prioritize the personal and professional needs of my team." },
  { id: "servant-2", styleKey: "servant", text: "I strive to be a good listener and build trust with others." },
  { id: "servant-3", styleKey: "servant", text: "Helping others succeed is more important than personal recognition." },
  // Coaching
  { id: "coaching-1", styleKey: "coaching", text: "I regularly mentor or coach team members." },
  { id: "coaching-2", styleKey: "coaching", text: "I give constructive feedback to help others improve." },
  { id: "coaching-3", styleKey: "coaching", text: "I focus on developing the long-term potential of individuals." },
  // Democratic
  { id: "democratic-1", styleKey: "democratic", text: "I regularly seek input from team members before making decisions." },
  { id: "democratic-2", styleKey: "democratic", text: "I encourage collaboration and open communication." },
  { id: "democratic-3", styleKey: "democratic", text: "I value consensus when setting team goals." },
  // Delegative
  { id: "delegative-1", styleKey: "delegative", text: "I prefer to give my team full autonomy in their work." },
  { id: "delegative-2", styleKey: "delegative", text: "I trust my team to manage their own responsibilities." },
  { id: "delegative-3", styleKey: "delegative", text: "I avoid micromanaging and provide support only when asked." },
  // Directive
  { id: "directive-1", styleKey: "directive", text: "I prefer to make decisions quickly and independently." },
  { id: "directive-2", styleKey: "directive", text: "I expect my team to follow instructions without much discussion." },
  { id: "directive-3", styleKey: "directive", text: "I am most comfortable when I have full control over projects." },
  // Transactional
  { id: "transactional-1", styleKey: "transactional", text: "I use rewards and consequences to manage team performance." },
  { id: "transactional-2", styleKey: "transactional", text: "I believe clearly defined roles and goals are essential." },
  { id: "transactional-3", styleKey: "transactional", text: "I am very results-oriented and track measurable outcomes." },
]

export const LEADERSHIP_TRAITS: TraitDefinition[] = [
  {
    value: "vision",
    label: "Vision",
    definition: "Inspire with a clear future direction",
    actions: [
      "Articulate a 12-month vision for your team and communicate it consistently (meetings, 1:1s, updates).",
      "Connect daily work to the bigger picture — regularly explain the \"why\" behind priorities.",
      "Reinforce vision through storytelling — share examples of what success looks like in action.",
    ],
  },
  {
    value: "strategy",
    label: "Strategy",
    definition: "Plan and prioritize effectively",
    actions: [
      "Define 3–5 clear priorities for your team each quarter and align all work to them.",
      "Make trade-offs explicit — clarify what the team will NOT focus on.",
      "Break goals into actionable steps with owners, timelines, and success metrics.",
    ],
  },
  {
    value: "culture",
    label: "Culture",
    definition: "Build trust, accountability, and shared standards",
    actions: [
      "Set and model clear team standards (values, behavior, responsiveness, quality).",
      "Address misalignment quickly — have direct conversations when expectations aren't met.",
      "Recognize and reinforce positive behaviors publicly and consistently.",
    ],
  },
  {
    value: "communication",
    label: "Communication",
    definition: "Deliver clear, consistent messaging",
    actions: [
      "Clarify expectations upfront — define outcomes, deadlines, and responsibilities.",
      "Create a communication rhythm (weekly updates, team meetings, 1:1s).",
      "Give timely, direct feedback — both positive and developmental.",
    ],
  },
  {
    value: "visibility",
    label: "Visibility",
    definition: "Be present, engaged, and accessible",
    actions: [
      "Increase presence in team workflows — join key meetings and check-ins intentionally.",
      "Hold regular 1:1s focused on progress, challenges, and support.",
      "Proactively check in instead of waiting for issues to surface.",
    ],
  },
  {
    value: "development",
    label: "Development",
    definition: "Coach and grow your team",
    actions: [
      "Have quarterly development conversations focused on goals and growth paths.",
      "Delegate learning opportunities that build new skills.",
      "Provide coaching, not just answers — ask questions that build thinking and ownership.",
    ],
  },
  {
    value: "emotional-intelligence",
    label: "Emotional Intelligence",
    definition: "Demonstrate self-awareness and empathy",
    actions: [
      "Pause and assess your reactions in high-pressure situations before responding.",
      "Actively listen — focus on understanding before responding or solving.",
      "Seek feedback on your leadership impact and adjust based on input.",
    ],
  },
]
