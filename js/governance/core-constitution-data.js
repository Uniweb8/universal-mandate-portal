/* ==========================================================================
   js/governance/core-constitution-data.js — Foundational Core Constitution
   Scannable, Eye-Friendly A4 Visual Format (Bullets, Tables, Flowcharts,
   Timelines, KPI Cards) • Preamble + Core Articles 1 through 9
   ========================================================================== */

const CORE_CONSTITUTION_DOCTRINE = {
    title: 'The Core Constitution Doctrine (Basic Structure Principle)',
    subtitle: 'Foundational Origin Charter • Integrated & Immutable Core Direction',
    enactedDate: '2026-12-14',
    summary: 'Modeled on the constitutional Basic Structure Doctrine, these Core Articles define the permanent direction of the Sovereign Universal Mandate. Clauses may be refined through strict Parliamentary Proceedings and Supreme Court review, but no change may ever destroy the foundational spirit or core purpose of this Constitution.'
};

const CORE_CONSTITUTION_PREAMBLE = {
    id: 'core_preamble',
    code: 'PREAMBLE',
    title: 'Preamble to the Sovereign Universal Constitution',
    enactedDate: '2026-12-14',
    leadLine: 'WE, THE SOVEREIGN ADOPTING CITIZEN OF THE UNIVERSAL MANDATE, SOLEMNLY RESOLVE TO:',
    points: [
        { head: 'Digital Sovereignty', text: 'Declare digital distraction the primary adversary of success and guard attention through strict device, platform, and time-window discipline.' },
        { head: 'Constitutional Supremacy', text: 'Bind both the digital portal and physical daily conduct to an irrevocable charter of structured limits, fair edit windows, and daily accountability.' },
        { head: 'Stealth & Privacy', text: 'Protect personal data, ambitions, and mental sanctuary under Zero Digital Footprint, Zero-Trust Defense, and Bunker Mentality.' },
        { head: 'Financial & Moral Integrity', text: 'Classify every rupee as a non-transferable education asset governed by Sanchit Nidhi, paired with unwavering character, self-control, and daily discipline.' }
    ],
    closingLine: 'DO HEREBY ADOPT, ENACT, AND GIVE TO OURSELVES THIS SUPREME UNIVERSAL CONSTITUTION.',
    pillars: [
        { label: 'Digital Sovereignty', icon: 'phonelink_off', note: '06:00–22:00 window & zero distraction' },
        { label: 'Constitutional Limits', icon: 'balance', note: '120/10/5 caps & edit-window locks' },
        { label: 'Stealth & Privacy', icon: 'shield_lock', note: 'Red/Yellow/Green data security' },
        { label: 'Finance & Character', icon: 'account_balance', note: '95/5 Sanchit Nidhi & moral rigor' }
    ]
};

const CORE_CONSTITUTION_ARTICLES = [
    /* ======================================================================
       ARTICLE 1 — THE DIGITAL PROHIBITION ACT
       ====================================================================== */
    {
        id: 'core_art_1',
        number: 1,
        code: 'ARTICLE 1',
        part: 'Part I — Digital Sovereignty',
        categoryKey: 'digital_sovereignty',
        categoryLabel: 'Part I • Digital Sovereignty',
        isCore: true,
        title: 'The Digital Prohibition Act',
        subtitle: 'Attention Defense • Platform Bans • Device Roles • 06:00 AM–10:00 PM Window',
        enactedDate: '2026-12-14',
        majorityType: 'Foundational Core Charter',
        status: 'SUPREME LAW • ENACTED & ENFORCED',
        plainTextSummary: 'Article 1 — The Digital Prohibition Act: Total gaming ban; Instagram/Facebook/Snapchat banned; Telegram/WhatsApp study-only; YouTube academic-only capped at 10% (max 20%) of study time; strict Mobile/Tablet/Laptop roles; No-Phone Zone; 06:00 AM–10:00 PM window; genuine Emergency Bypass Oath.',
        renderRichHtml: () => `
            <div class="a4-def-box">
                <div class="a4-def-label"><span class="material-symbols-outlined">menu_book</span> CORE DEFINITION</div>
                <p><strong>Digital Distraction</strong> is the <span class="u-mandatory">primary adversary of future success</span>. Every digital device exists solely as a tool for study, skill-building, and essential utility.</p>
            </div>

            <div class="a4-diagram-card">
                <div class="a4-diagram-title"><span class="material-symbols-outlined">account_tree</span> Figure 1.1 — Quick Digital Access Flowchart</div>
                <div class="a4-flowchart">
                    <div class="fc-node fc-start"><span class="fc-step-tag">1</span><strong>Time Check</strong><small>06:00 AM – 10:00 PM</small></div>
                    <div class="fc-arrow">→</div>
                    <div class="fc-node fc-check"><span class="fc-step-tag">2</span><strong>Zone Check</strong><small>Outside No-Phone Zone</small></div>
                    <div class="fc-arrow">→</div>
                    <div class="fc-node fc-check"><span class="fc-step-tag">3</span><strong>Device Role</strong><small>Authorized Utility Only</small></div>
                    <div class="fc-arrow">→</div>
                    <div class="fc-node fc-branch">
                        <span class="fc-step-tag">VERDICT</span>
                        <div class="fc-verdict-row">
                            <span class="fc-pass">✓ Study / Skill / Utility</span>
                            <span class="fc-ban">✕ Gaming / Reels / Social</span>
                        </div>
                    </div>
                </div>
            </div>

            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 1 &amp; 2 — Gaming &amp; Social Media Classification</div>
                <div class="a4-table-wrap">
                    <table class="a4-law-table">
                        <thead><tr><th>Category / Platform</th><th>Status</th><th>Rule</th></tr></thead>
                        <tbody>
                            <tr><td><strong>All Gaming</strong> (Mobile / PC / Console)</td><td><span class="a4-badge badge-ban">100% BAN</span></td><td>Total prohibition with zero recreational exceptions.</td></tr>
                            <tr><td><strong>Instagram, Facebook, Snapchat</strong></td><td><span class="a4-badge badge-ban">TOTAL BAN</span></td><td>Completely banned—no reels, feeds, stories, or scrolling.</td></tr>
                            <tr><td><strong>Telegram &amp; WhatsApp</strong></td><td><span class="a4-badge badge-cond">STUDY ONLY</span></td><td><span class="u-ban">Banned</span> for social media/casual chat. <span class="u-allow">Allowed</span> strictly for study notes &amp; official work within limits.</td></tr>
                            <tr><td><strong>Explicit / Porn / Mindless Scrolling</strong></td><td><span class="a4-badge badge-ban">PERMANENT BAN</span></td><td>Zero tolerance across all hardware and networks.</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 3 — YouTube Academic Guidelines &amp; Time Cap</div>
                <div class="a4-split-grid">
                    <div class="a4-split-box box-prohibited">
                        <div class="sb-head"><span class="material-symbols-outlined">block</span> PROHIBITED</div>
                        <ul>
                            <li>Shorts, Reels &amp; Vlogs</li>
                            <li>Entertainment &amp; Gaming</li>
                            <li>Comment Scrolling, Stalking &amp; Useless Chats</li>
                        </ul>
                    </div>
                    <div class="a4-split-box box-permitted">
                        <div class="sb-head"><span class="material-symbols-outlined">verified</span> PERMITTED (WITH LIMITS)</div>
                        <ul>
                            <li>Current Affairs &amp; Subject Lectures</li>
                            <li>Documentaries &amp; Knowledge Videos</li>
                            <li>Skill Acquisition (Parliament-regulated)</li>
                        </ul>
                    </div>
                </div>
                <div class="a4-cap-meter">
                    <div class="acm-header">
                        <strong>YouTube Study-Time Ceiling</strong>
                        <span class="a4-badge badge-gold">Standard: 10% • Absolute Max: 20%</span>
                    </div>
                    <div class="acm-bar-track">
                        <div class="acm-bar-std" style="width:10%;">10%</div>
                        <div class="acm-bar-ext" style="width:10%;">+10%</div>
                        <div class="acm-bar-rest" style="width:80%;">80%+ Core Study</div>
                    </div>
                </div>
            </div>

            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 4 &amp; 5 — Device Roles &amp; No-Phone Zone</div>
                <div class="a4-table-wrap">
                    <table class="a4-law-table">
                        <thead><tr><th>Device</th><th>Authorized Purpose</th><th>Study-Time Discipline</th></tr></thead>
                        <tbody>
                            <tr><td><strong>Mobile Phone</strong></td><td>Calls, OTPs, Official Work, bounded <strong>Gemini AI Q&amp;A</strong> (within limits).</td><td>Silent, Switched Off, or kept in another room during study.</td></tr>
                            <tr><td><strong>Tablet &amp; Laptop</strong></td><td>Primary digital study, notes, lectures &amp; skill learning.</td><td>Zero entertainment or social feeds.</td></tr>
                            <tr><td><strong>Monitor / PC</strong></td><td>Deep research, coding, writing &amp; portal command.</td><td>Strictly academic &amp; skill output.</td></tr>
                        </tbody>
                    </table>
                </div>
                <ul class="a4-bullet-list">
                    <li><strong>No-Phone Zone Territory:</strong> Designated study room where mobile phones and non-academic/comedy media are strictly banned. Any space can be declared a No-Phone Zone via Parliamentary Law.</li>
                </ul>
            </div>

            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 6 — Digital Time-Logic Window (06:00 AM – 10:00 PM)</div>
                <div class="a4-timeline-bar">
                    <div class="tl-seg tl-blackout" style="width:25%;"><strong>00:00 – 06:00 AM</strong><span>No Digital Devices</span></div>
                    <div class="tl-seg tl-active" style="width:66.6%;"><strong>06:00 AM – 10:00 PM</strong><span>Digital Study &amp; Utility Allowed</span></div>
                    <div class="tl-seg tl-blackout" style="width:8.4%;"><strong>10 PM+</strong><span>Off</span></div>
                </div>
                <ul class="a4-bullet-list">
                    <li><strong>Zero Night Screens:</strong> No phone, tablet, or laptop after 10:00 PM or before 06:00 AM—even for digital study. <strong>Offline physical books</strong> remain 100% allowed anytime.</li>
                </ul>
            </div>

            <div class="a4-oath-box oath-amber">
                <div class="a4-oath-head"><span class="material-symbols-outlined">emergency</span> CLAUSE 7 — EXCEPTIONAL EMERGENCY BYPASS OATH</div>
                <p>Provisions of Article 1 may be bypassed <strong>only</strong> during a genuine <strong>Medical Crisis</strong>, <strong>Legal Crisis</strong>, or verified <strong>Emergency</strong>—never for routine convenience.</p>
            </div>
        `
    },

    /* ======================================================================
       ARTICLE 2 — LIMITATIONS ON DIFFERENT PERSPECTIVES
       ====================================================================== */
    {
        id: 'core_art_2',
        number: 2,
        code: 'ARTICLE 2',
        part: 'Part II — Constitutional Safeguards',
        categoryKey: 'limitations',
        categoryLabel: 'Part II • Limitations',
        isCore: true,
        title: 'Limitations on Different Perspectives',
        subtitle: 'Non-Abandonment • Supremacy • 120/10/5 Caps • Daily Report Limits • Edit Windows',
        enactedDate: '2026-12-14',
        majorityType: 'Foundational Core Charter (Super-Protected)',
        status: 'SUPREME LAW • ENACTED & ENFORCED',
        plainTextSummary: 'Article 2 — Limitations on Different Perspectives: Website cannot be skipped (2-3 day gap triggers parliamentary action); irrevocable physical-world adoption; Constitutional Supremacy; max 120 Articles, 10 Clauses/Article, 5 Sections/Clause; anti-nullification; Daily Report caps (5 Study active / Max 12, 1 Supp active / Max 5, 40% Min Pass / Never >49%, max 60% combined mandatory, max 10% total / 2% single negative weightage); Edit Windows (Strict 24h Today-Only Daily Report, Meditation Before 12:00 PM Noon Only, Self-Control 6:00 PM–12:00 AM One-Time Lock, 5-Day Screen Time, 15-Day Answer Writing Obtained Marks).',
        renderRichHtml: () => `
            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 1 &amp; 2 — Irrevocable Adoption &amp; Constitutional Supremacy</div>
                <ul class="a4-bullet-list">
                    <li><strong>No Skipping Website:</strong> Daily portal entry and assigned Daily Report completion are <span class="u-mandatory">mandatory</span>.</li>
                    <li><strong>2–3 Day Gap Rule:</strong> An unexcused gap of 2–3 days triggers corrective action under Parliamentary Law.</li>
                    <li><strong>Physical-World Force:</strong> Once adopted, this Constitution binds real-world life—it can never be dismissed as "just a website" or abandoned 100%. Modifications require Parliament &amp; Supreme Court action.</li>
                    <li><strong>Constitutional Supremacy:</strong> Every article is crafted strictly for the student's welfare; compliance overrides temporary moods.</li>
                </ul>
            </div>

            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 3 — Hard Structural Caps on the Constitution</div>
                <div class="a4-kpi-strip">
                    <div class="a4-kpi-box"><span class="kpi-num">120</span><strong>Max Articles</strong><small>Total Constitution Ceiling</small></div>
                    <div class="a4-kpi-box"><span class="kpi-num">10</span><strong>Max Clauses</strong><small>Per Individual Article</small></div>
                    <div class="a4-kpi-box"><span class="kpi-num">5</span><strong>Max Sections</strong><small>Per Individual Clause</small></div>
                </div>
                <ul class="a4-bullet-list">
                    <li><strong>Anti-Nullification Rule:</strong> No Article or Law may ever invalidate or completely bypass the Constitution (measured procedural flexibility is allowed, never full bypass).</li>
                </ul>
            </div>

            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 4 — Daily Report Quantitative Caps</div>
                <div class="a4-table-wrap">
                    <table class="a4-law-table">
                        <thead><tr><th>Parameter</th><th>Current Baseline</th><th>Constitutional Hard Cap</th></tr></thead>
                        <tbody>
                            <tr><td><strong>Study Modules</strong></td><td>5 Locked Modules (85%)</td><td><span class="a4-badge badge-navy">Max 12</span></td></tr>
                            <tr><td><strong>Supplementary Modules</strong> (Exercise &amp; Health incl. Self-Control)</td><td>1 Module (15%)</td><td><span class="a4-badge badge-navy">Max 5</span></td></tr>
                            <tr><td><strong>Mandatory Study / Supplementary</strong></td><td>1 Study (P2I 25%) / 1 Supp (EX Min 10% incl. Boxing &amp; SC)</td><td><span class="a4-badge badge-gold">Max 5 Study / Max 3 Supp</span></td></tr>
                            <tr><td><strong>Minimum Completion Threshold</strong></td><td>40% Minimum</td><td><span class="a4-badge badge-ban">Never &gt; 49%</span></td></tr>
                            <tr><td><strong>Combined Mandatory Weightage</strong></td><td>Study (25%) + Supplementary (10%) = 35%</td><td><span class="a4-badge badge-ban">Never &gt; 60%</span></td></tr>
                            <tr><td><strong>Negative Weightage (Penalty)</strong></td><td>-5% if Net Mobile Waste &gt; 60m (after Genuine Use Enclosure; from 18 Dec 2026)</td><td><span class="a4-badge badge-ban">Max 10% Total / 5% Mobile</span></td></tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 5 — Daily Report Edit Window Matrix (Live Enforced Rules)</div>
                <div class="a4-table-wrap">
                    <table class="a4-law-table">
                        <thead><tr><th>Module / Field Type</th><th>Window</th><th>Rule</th><th>Example (If Today is 18 Dec)</th></tr></thead>
                        <tbody>
                            <tr><td><strong>Daily Report Activities &amp; Bio (1–6)</strong></td><td><span class="a4-badge badge-ban">24 Hours</span></td><td>Strictly Today-Only (Zero Past / Zero Future)</td><td>Only <strong>18 Dec</strong> editable (17 &amp; 19 Dec locked)</td></tr>
                            <tr><td><strong>Meditation (4% • EX. Exercise)</strong></td><td><span class="a4-badge badge-gold">Before 12:00 PM</span></td><td>Editable Only Before Noon (Locked at 12:00 PM+)</td><td>Tick on <strong>18 Dec</strong> before 12:00 PM only</td></tr>
                            <tr><td><strong>Self-Control (1% Mandatory)</strong></td><td><span class="a4-badge badge-gold">6 PM–12 AM • One-Time</span></td><td>Opens 6:00 PM – 12:00 AM • Yes/No Modal • Locked Permanently</td><td>Confirmed once on <strong>18 Dec</strong> (6 PM+) → Locked</td></tr>
                            <tr><td><strong>Multi-Device Screen Time (Sec 7)</strong></td><td><span class="a4-badge badge-navy">5 Days</span></td><td>Today + Past 4 Days (Zero Future)</td><td>Editable <strong>14 Dec → 18 Dec</strong></td></tr>
                            <tr><td><strong>Answer Writing Obtained Marks</strong></td><td><span class="a4-badge badge-allow">15 Days</span></td><td>Obtained Marks Only • 15 Days Past (Zero Future)</td><td>Marks editable <strong>4 Dec → 18 Dec</strong></td></tr>
                        </tbody>
                    </table>
                </div>
                <ul class="a4-bullet-list">
                    <li><strong>Entrenchment:</strong> New limitations may be added via Parliament, but editing Core Limitations requires an extraordinarily strict <strong>Special Majority</strong>.</li>
                </ul>
            </div>
        `
    },

    /* ======================================================================
       ARTICLE 3 — THE DIGITAL STEALTH & PRIVACY PROTOCOL
       ====================================================================== */
    {
        id: 'core_art_3',
        number: 3,
        code: 'ARTICLE 3',
        part: 'Part III — Stealth & Privacy',
        categoryKey: 'privacy_stealth',
        categoryLabel: 'Part III • Stealth & Privacy',
        isCore: true,
        title: 'The Digital Stealth & Privacy Protocol',
        subtitle: 'Zero Footprint • Zero-Trust Defense • Bunker Mentality • 3-Tier Data Matrix',
        enactedDate: '2026-12-14',
        majorityType: 'Foundational Core Charter',
        status: 'SUPREME LAW • ENACTED & ENFORCED',
        plainTextSummary: 'Article 3 — The Digital Stealth & Privacy Protocol: Zero Digital Footprint, Zero-Trust Protocol (Stranger Danger, No-Lending, Link Safety, Poker Face), Bunker Mentality, 3-Tier Data Security Matrix (Red Corridor / Restricted Yellow / Public Green), and Oath of Secrecy.',
        renderRichHtml: () => `
            <div class="a4-three-pillars">
                <div class="tp-card">
                    <span class="material-symbols-outlined tp-ico">visibility_off</span>
                    <strong>1. Digital Footprint Zero</strong>
                    <p>Never broadcast identity, future goals, or strategies online; zero show-off.</p>
                </div>
                <div class="tp-card">
                    <span class="material-symbols-outlined tp-ico">verified_user</span>
                    <strong>2. Zero-Trust Protocol</strong>
                    <p>Verify deeply before trusting; treat every stranger as a potential security risk.</p>
                </div>
                <div class="tp-card">
                    <span class="material-symbols-outlined tp-ico">fort</span>
                    <strong>3. Bunker Mentality</strong>
                    <p>Study space &amp; mind are a sealed bunker—zero noise, zero gossip, zero repeated time waste.</p>
                </div>
            </div>

            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 1–3 — Operational Defense Rules</div>
                <ul class="a4-bullet-list">
                    <li><strong>Stranger Danger &amp; No-Lending:</strong> Never reveal financial status or study progress to strangers or distant relatives. Never lend money or devices outside the verified inner circle.</li>
                    <li><strong>Link &amp; Cyber Safety:</strong> Never click unknown links on Telegram or SMS—cybersecurity is personal security.</li>
                    <li><strong>The Poker Face:</strong> When asked what is going on, reply simply <em>"Continuing my studies"</em>—never disclose specifics.</li>
                </ul>
            </div>

            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 4 — Three-Tier Data Security Matrix</div>
                <div class="a4-matrix-grid">
                    <div class="matrix-tier tier-red">
                        <div class="mt-head"><span class="mt-dot"></span><strong>LEVEL 1 • RED CORRIDOR</strong><span class="mt-tag">NEVER SHARE</span></div>
                        <p class="mt-rule">Zero disclosure under any circumstance.</p>
                        <ul>
                            <li>Future Goals &amp; Strategic Plans</li>
                            <li>Financial Data &amp; Passwords</li>
                            <li>Personal IDs (Aadhaar, PAN)</li>
                            <li>Family Weaknesses</li>
                        </ul>
                    </div>
                    <div class="matrix-tier tier-yellow">
                        <div class="mt-head"><span class="mt-dot"></span><strong>LEVEL 2 • YELLOW</strong><span class="mt-tag">INNER CIRCLE</span></div>
                        <p class="mt-rule">Verified inner circle only.</p>
                        <ul>
                            <li>Current Location</li>
                            <li>Exams &amp; Roll Numbers</li>
                            <li>Personal Photos &amp; Logistics</li>
                        </ul>
                    </div>
                    <div class="matrix-tier tier-green">
                        <div class="mt-head"><span class="mt-dot"></span><strong>LEVEL 3 • GREEN</strong><span class="mt-tag">PUBLIC</span></div>
                        <p class="mt-rule">Permitted constructive sharing.</p>
                        <ul>
                            <li>Professional &amp; Skill Growth</li>
                            <li>Academic Doubts &amp; GK</li>
                            <li>Official Queries</li>
                        </ul>
                    </div>
                </div>
            </div>

            <div class="a4-oath-box oath-navy">
                <div class="a4-oath-head"><span class="material-symbols-outlined">workspace_premium</span> CLAUSE 5 — THE OATH OF SECRECY</div>
                <blockquote class="a4-oath-quote">"I solemnly swear to protect my privacy. I understand that my goals are sacred seeds that need protection from the eyes of the world. I will build in silence. I will trust with caution. My data is my sovereign property."</blockquote>
            </div>
        `
    },

    /* ======================================================================
       ARTICLE 4 — THE FINANCIAL DISCIPLINE ACT (USAGE OF MONEY)
       ====================================================================== */
    {
        id: 'core_art_4',
        number: 4,
        code: 'ARTICLE 4',
        part: 'Part IV — Financial & Moral Discipline',
        categoryKey: 'finance_morality',
        categoryLabel: 'Part IV • Finance & Character',
        isCore: true,
        title: 'The Financial Discipline Act',
        subtitle: 'Usage of Money Overview • Green List vs. Red List • Asymmetric Amendment Safeguards',
        enactedDate: '2026-12-14',
        majorityType: 'Foundational Core Charter',
        status: 'SUPREME LAW • ENACTED & ENFORCED',
        plainTextSummary: 'Article 4 — The Financial Discipline Act: All funds are Non-Transferable Education Assets; money is fuel for the mind, not for pleasure. Defines Green List (study, printing, photocopy, notes, notebooks, registers, books, magazines, courses, Academic Advancement Tools) and Red List (pleasure spending, gaming, skins/currencies, unnecessary subscriptions, lending money, other upcoming circumstances). Green List expansion requires Special Majority + mandatory Supreme Court check; Red List expansion requires Simple Majority.',
        renderRichHtml: () => `
            <div class="a4-def-box">
                <div class="a4-def-label"><span class="material-symbols-outlined">account_balance_wallet</span> CORE MANDATE (USAGE OF MONEY)</div>
                <p><span class="u-mandatory">All funds are classified as Non-Transferable Education Assets.</span> <strong>Money is fuel for the mind, not for pleasure.</strong> Like Article 17's strict boundary, this Article defines an absolute boundary between permitted educational spending and prohibited pleasure spending.</p>
            </div>

            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 1 &amp; 2 — Permitted Green List vs. Prohibited Red List</div>
                <div class="a4-split-grid">
                    <div class="a4-split-box box-permitted">
                        <div class="sb-head"><span class="material-symbols-outlined">check_circle</span> GREEN LIST — PERMITTED USAGE</div>
                        <ul>
                            <li>Core Study Purpose &amp; Exam Essentials</li>
                            <li>Note Printing, Photocopy &amp; Stationery</li>
                            <li>Notebooks, Registers &amp; Structured Notes</li>
                            <li>Important Books, Magazines &amp; Courses</li>
                            <li><strong>Academic Advancement Tools</strong> <em>(Expandable Clause)</em></li>
                        </ul>
                    </div>
                    <div class="a4-split-box box-prohibited">
                        <div class="sb-head"><span class="material-symbols-outlined">cancel</span> RED LIST — STRICTLY PROHIBITED</div>
                        <ul>
                            <li>Pleasure-Based Expenditure</li>
                            <li>Gaming, In-Game Currencies &amp; Skins</li>
                            <li>Unnecessary Paid Subscriptions</li>
                            <li>Lending Money to Others</li>
                            <li><strong>Other Upcoming Circumstances</strong> <em>(Expandable Clause)</em></li>
                        </ul>
                    </div>
                </div>
            </div>

            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 3 — Expansion &amp; Amendment Safeguard Protocol</div>
                <div class="a4-table-wrap">
                    <table class="a4-law-table">
                        <thead><tr><th>List Modified</th><th>Parliamentary Requirement</th><th>Supreme Court Verification</th></tr></thead>
                        <tbody>
                            <tr>
                                <td><strong>Green List Addition</strong> (e.g., Academic Advancement Tools)</td>
                                <td><span class="a4-badge badge-gold">Special Majority</span></td>
                                <td><span class="a4-badge badge-ban">Mandatory SC Verification</span></td>
                            </tr>
                            <tr>
                                <td><strong>Red List Addition</strong> (e.g., New Prohibited Circumstances)</td>
                                <td><span class="a4-badge badge-navy">Simple Majority</span></td>
                                <td><span class="a4-badge badge-allow">Optional (Not Mandatory)</span></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `
    },

    /* ======================================================================
       ARTICLE 5 — CHARACTER & CONDUCT PROTOCOL (MORAL CODE OF CONDUCT)
       ====================================================================== */
    {
        id: 'core_art_5',
        number: 5,
        code: 'ARTICLE 5',
        part: 'Part IV — Financial & Moral Discipline',
        categoryKey: 'finance_morality',
        categoryLabel: 'Part IV • Finance & Character',
        isCore: true,
        title: 'Character & Conduct Protocol',
        subtitle: 'Moral Code of Conduct • Self-Control Cap • Zero Negative Emotions • Mandated Daily Duties',
        enactedDate: '2026-12-14',
        majorityType: 'Foundational Core Charter (Immutable Cap)',
        status: 'SUPREME LAW • ENACTED & ENFORCED',
        plainTextSummary: 'Article 5 — Character & Conduct Protocol: No self-pleasure (mental health hazard; fixed max 2/month situational, max 1/day, preferred dates 15th & 30th/31st; Supreme Court special exception only; permanently unchangeable by Parliament). Zero negative emotions (no jealousy, no revenge, no lying). Mandated duties (Equality, daily Physical Sanity, Prayer before 10 AM max 2 PM). Identity Transformation & Combined Oath.',
        renderRichHtml: () => `
            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 1 — Self-Control Prohibition &amp; Immutable Monthly Cap</div>
                <div class="a4-table-wrap">
                    <table class="a4-law-table">
                        <thead><tr><th>Rule Element</th><th>Constitutional Standard</th></tr></thead>
                        <tbody>
                            <tr><td><strong>Core Prohibition</strong></td><td><strong>No Self-Pleasure (Masturbation)</strong> — classified as a <em>Mental Health Hazard</em> that drains energy and focus.</td></tr>
                            <tr><td><strong>Absolute Fixed Cap</strong></td><td><span class="a4-badge badge-ban">Max 2 Times / Month</span> • <span class="a4-badge badge-gold">Max 1 / Day</span> • Situational only (never intentional).</td></tr>
                            <tr><td><strong>Preferred Dates</strong></td><td><strong>15th day</strong> and <strong>30th / 31st day</strong> of the month.</td></tr>
                            <tr><td><strong>Daily Report Enforcement</strong></td><td>Self-Control is a <strong>Mandatory Module</strong>; missing even 1 day triggers a mandatory fail. The 2-day monthly allowance applies <strong>only via Supreme Court Special Exception</strong>.</td></tr>
                            <tr><td><strong>Permanent Lock</strong></td><td><span class="u-mandatory">Permanently immutable</span> — this 2/month limit cannot be altered even by Parliamentary Proceedings.</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 2 — Prohibition of Negative Emotions</div>
                <div class="a4-three-pillars">
                    <div class="tp-card">
                        <span class="material-symbols-outlined tp-ico">psychology_alt</span>
                        <strong>No Jealousy</strong>
                        <p>Destroys character. <em>Focus strictly on your own plate.</em></p>
                    </div>
                    <div class="tp-card">
                        <span class="material-symbols-outlined tp-ico">trending_up</span>
                        <strong>No Revenge</strong>
                        <p>Slows down success. <em>Best revenge is massive success &amp; silent work.</em></p>
                    </div>
                    <div class="tp-card">
                        <span class="material-symbols-outlined tp-ico">fact_check</span>
                        <strong>No Lying</strong>
                        <p>Stay with truth &amp; logic. <em>Lies complicate memory and life.</em></p>
                    </div>
                </div>
            </div>

            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 3 — Mandated Daily Moral Duties</div>
                <div class="a4-three-pillars">
                    <div class="tp-card">
                        <span class="material-symbols-outlined tp-ico">diversity_3</span>
                        <strong>Equality</strong>
                        <p>Respect all religions &amp; castes equally with zero bias.</p>
                    </div>
                    <div class="tp-card">
                        <span class="material-symbols-outlined tp-ico">cleaning_services</span>
                        <strong>Physical Sanity</strong>
                        <p>Room &amp; body cleaning mandatory every single day.</p>
                    </div>
                    <div class="tp-card">
                        <span class="material-symbols-outlined tp-ico">wb_sunny</span>
                        <strong>Prayer Protocol</strong>
                        <p>Mandatory <strong>before 10:00 AM</strong> (hard max 2:00 PM) — <em>Connect with the Source</em>.</p>
                    </div>
                </div>
            </div>

            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 4 — Identity Transformation</div>
                <ul class="a4-bullet-list">
                    <li><strong>The New Identity:</strong> <em>Shed the old self, build the new</em> — uniting Financial Discipline, Moral Rigor, and Routine Consistency into one Sovereign identity.</li>
                </ul>
            </div>

            <div class="a4-oath-box oath-navy">
                <div class="a4-oath-head"><span class="material-symbols-outlined">workspace_premium</span> CLAUSE 5 — THE COMBINED FINANCIAL &amp; MORAL OATH</div>
                <blockquote class="a4-oath-quote">"I solemnly accept these Financial and Moral Laws as the foundation of my existence. I will not waste money on cheap pleasures. I will not waste energy on negative emotions. I am a Sovereign Entity ruled by Discipline."</blockquote>
            </div>
        `
    },

    /* ======================================================================
       ARTICLE 6 — THE ENACTMENT OF THE CONSTITUTION ACT (ORIGIN STORY)
       ====================================================================== */
    {
        id: 'core_art_6',
        number: 6,
        code: 'ARTICLE 6',
        part: 'Part V — Constitutional Genesis & Governance',
        categoryKey: 'origin_governance',
        categoryLabel: 'Part V • Origin & Governance',
        isCore: true,
        title: 'The Enactment of the Constitution Act (The Origin Story)',
        subtitle: 'From Chaos to Order • ARATS Governance OS + Sovereign Mandate → Universal Mandate OS',
        enactedDate: '2026-01-27',
        majorityType: 'Foundational Enacting Charter',
        status: 'SUPREME LAW • ENACTED & ENFORCED',
        plainTextSummary: 'Article 6 — The Enactment of the Constitution Act (The Origin Story). Without Article 6 all other laws are void. Chronicles July 2025 conception, Aug-Nov paper execution, 4 Dec 2025 coding start, 31 Dec launch & draft proposal, 22 Jan GA pass, 23 Jan Saraswati Puja partial enactment, 27 Jan 2026 100% enactment, 7 May 2026 ARATS OS death, 23 May-Nov 2026 parallel Sovereign Mandate rise, 4-5 Dec 2026 new laptop & merger into Universal Mandate OS, and 5-12 Dec 2026 modernization.',
        renderRichHtml: () => `
            <div class="a4-def-box">
                <div class="a4-def-label"><span class="material-symbols-outlined">auto_stories</span> ENACTING MAXIM</div>
                <p><em>"Before the law, there was chaos. The Constitution was born to bring order."</em> <span class="u-mandatory">Without Article 6, all other laws are void</span>—this Article breathes legal life into the entire Sovereign System.</p>
            </div>

            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 1 — Historical Evolution Timeline (2025 – 2026)</div>
                <div class="a4-origin-timeline">
                    <div class="ot-card">
                        <span class="ot-date">JULY 2025</span>
                        <strong>Phase 1: The Idea (Conception)</strong>
                        <p>Concept of a self-regulating OS conceived in mind (before pen &amp; paper) to automate discipline &amp; track success.</p>
                    </div>
                    <div class="ot-card">
                        <span class="ot-date">AUG – NOV 2025</span>
                        <strong>Offline Pen &amp; Paper Era</strong>
                        <p>Idea translated onto physical notebooks; offline manual habit &amp; discipline execution began.</p>
                    </div>
                    <div class="ot-card">
                        <span class="ot-date">4 DEC – 30 DEC 2025</span>
                        <strong>Digital Coding &amp; Prototyping</strong>
                        <p>Coding started on mobile/tablet (4 Dec); rigorous testing of logic gates, database stability &amp; tracking algorithms.</p>
                    </div>
                    <div class="ot-card ot-gold">
                        <span class="ot-date">31 DEC 2025 (11:59 PM)</span>
                        <strong>System Launch &amp; Draft Proposal</strong>
                        <p>Officially launched via GitHub mobile/tablet app. Constitution Draft &amp; Article 6 formally proposed to Assembly.</p>
                    </div>
                    <div class="ot-card ot-gold">
                        <span class="ot-date">22 – 23 JAN 2026</span>
                        <strong>GA Approval &amp; Partial Enactment</strong>
                        <p>Passed General Assembly (22 Jan); Special Assembly passed on <strong>Saraswati Puja (23 Jan)</strong>—system became operational.</p>
                    </div>
                    <div class="ot-card ot-green">
                        <span class="ot-date">27 JAN 2026</span>
                        <strong>100% Enactment Date</strong>
                        <p>The Constitution became Absolute Law. Active operational era ran smoothly for ~3 months until 10 April 2026.</p>
                    </div>
                    <div class="ot-card ot-red">
                        <span class="ot-date">10 APR – 7 MAY 2026</span>
                        <strong>Degradation &amp; Official System Death</strong>
                        <p>Frequent uncoordinated changes &amp; unresolved errors degraded <strong>ARATS Governance OS</strong>; officially died on <strong>7 May 2026</strong> (dormant ~6 months until 5 Dec; old code lost).</p>
                    </div>
                    <div class="ot-card">
                        <span class="ot-date">23 MAY – NOV 2026</span>
                        <strong>Parallel Rise of Sovereign Mandate</strong>
                        <p>A parallel pen-paper system began for Supplementary Modules, shifted online (~2 months later), expanded to Study Modules, and reached full parity by November 2026.</p>
                    </div>
                    <div class="ot-card ot-green">
                        <span class="ot-date">4 – 5 DEC 2026</span>
                        <strong>New Laptop &amp; Grand Merger</strong>
                        <p>Second-hand laptop acquired (4 Dec). <strong>ARATS Governance OS</strong> &amp; <strong>Sovereign Mandate</strong> officially merged on <strong>5 Dec 2026</strong> as <strong>Universal Mandate OS</strong>.</p>
                    </div>
                    <div class="ot-card ot-green">
                        <span class="ot-date">5 – 12 DEC 2026 → PRESENT</span>
                        <strong>Modernization &amp; Continuous Evolution</strong>
                        <p>Refinements (5–8 Dec), updates (9–10 Dec), and major architectural overhaul (11–12 Dec) creating the complete working portal—evolving continuously.</p>
                    </div>
                </div>
            </div>

            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 2 — System Dimensions &amp; Updated Legal Framework</div>
                <div class="a4-pill-row">
                    <span class="a4-pill-chip"><span class="material-symbols-outlined">menu_book</span> Syllabus Tracking</span>
                    <span class="a4-pill-chip"><span class="material-symbols-outlined">account_balance</span> Finance Ministry</span>
                    <span class="a4-pill-chip"><span class="material-symbols-outlined">gavel</span> Legislative Engine</span>
                    <span class="a4-pill-chip"><span class="material-symbols-outlined">monitoring</span> Success Analytics</span>
                </div>
                <div class="a4-split-grid">
                    <div class="a4-split-box" style="background:#F8FAFC;">
                        <div class="sb-head" style="color:#475569;"><span class="material-symbols-outlined">history</span> PRIOR LEGAL FREEZE</div>
                        <ul>
                            <li>Constitution edits restricted to once every <strong>2 months</strong>.</li>
                            <li>Website system edits restricted to once every <strong>3 months</strong>.</li>
                        </ul>
                    </div>
                    <div class="a4-split-box box-permitted">
                        <div class="sb-head"><span class="material-symbols-outlined">sync</span> CURRENT EVOLVED FRAMEWORK</div>
                        <ul>
                            <li>UI, authentication, design, animations &amp; features may evolve continuously.</li>
                            <li><strong>Core Limitations</strong> remain strictly protected via Parliamentary Proceedings.</li>
                        </ul>
                    </div>
                </div>
            </div>
        `
    },

    /* ======================================================================
       ARTICLE 7 — THE LEAVE PROTOCOL
       ====================================================================== */
    {
        id: 'core_art_7',
        number: 7,
        code: 'ARTICLE 7',
        part: 'Part V — Constitutional Genesis & Governance',
        categoryKey: 'origin_governance',
        categoryLabel: 'Part V • Origin & Governance',
        isCore: true,
        title: 'The Leave Protocol',
        subtitle: 'Monthly Leave Quotas (3 / 4 / 5 Days) • Monthly Grid Application • Makeup Rules',
        enactedDate: '2026-12-14',
        majorityType: 'Foundational Core Charter',
        status: 'SUPREME LAW • ENACTED & ENFORCED',
        plainTextSummary: 'Article 7 — The Leave Protocol: Standard monthly leaves: 3 leaves in 28-day month, 4 leaves in 30-day month, 5 leaves in 31-day month. Applied via Monthly Grid to prevent red failure / grant regulated mandatory relief (defined by Parliament). Missed work must be completed within the same month (if leave is between 20th–30th, attempt makeup in next month subject to Parliamentary Law).',
        renderRichHtml: () => `
            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 1 — Monthly Standard Leave Quota</div>
                <div class="a4-kpi-strip">
                    <div class="a4-kpi-box"><span class="kpi-num">3 Leaves</span><strong>28-Day Month</strong><small>February Standard</small></div>
                    <div class="a4-kpi-box"><span class="kpi-num">4 Leaves</span><strong>30-Day Month</strong><small>Apr, Jun, Sep, Nov</small></div>
                    <div class="a4-kpi-box"><span class="kpi-num">5 Leaves</span><strong>31-Day Month</strong><small>Jan, Mar, May, Jul, Aug, Oct, Dec</small></div>
                </div>
            </div>

            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 2 &amp; 3 — Application, Relief &amp; Makeup Mandate</div>
                <ul class="a4-bullet-list">
                    <li><strong>Monthly Grid Application:</strong> Leaves are applied directly via the Monthly Grid interface (alongside the separate 2-day Self-Control exception).</li>
                    <li><strong>Protection &amp; Relief:</strong> Approved leave prevents red-flag failure on incomplete mandatory items and grants regulated relaxation as determined by <strong>Parliamentary Proceedings</strong>.</li>
                    <li><strong>Same-Month Makeup:</strong> Any skipped academic work must be completed within the <strong>same calendar month</strong>.</li>
                    <li><strong>Late-Month Provision (20th – 30th):</strong> If a leave occurs between the 20th and 30th of the month, makeup should be attempted in the <strong>following month</strong> (subject to edit-lock windows &amp; Parliamentary regulation).</li>
                </ul>
            </div>
        `
    },

    /* ======================================================================
       ARTICLE 8 — THE CONSOLIDATED FUND OF SYSTEM (SANCHIT NIDHI)
       ====================================================================== */
    {
        id: 'core_art_8',
        number: 8,
        code: 'ARTICLE 8',
        part: 'Part VI — Sovereign Treasury & Study Architecture',
        categoryKey: 'treasury_academics',
        categoryLabel: 'Part VI • Treasury & Studies',
        isCore: true,
        title: 'The Consolidated Fund of System (Sanchit Nidhi)',
        subtitle: 'Golden 95/5 Rule • SBI Central Reserve • Forward-Month Budget Cycle • Abhilekh Audit',
        enactedDate: '2026-12-14',
        majorityType: 'Foundational Core Charter',
        status: 'SUPREME LAW • ENACTED & ENFORCED',
        plainTextSummary: 'Article 8 — Consolidated Fund (Sanchit Nidhi): 95% Education / 5% Misc Golden Rule. SBI is Central Reserve (like RBI). No direct spending; must allocate to Budget Fund. Academic Reserve Floor ₹2,500; Min Budget ₹2,000; Max Ceiling ₹8,000/month (changeable via Special Majority). Forward-month cycle: Day 1-2 Assessment, Day 3 Split (97% Budget / 3% Emergency), Day 1-4 Proposal, Day 4-28 Locking Period, Day 28-29 Unlock/Execution for next month (failed bills re-tabled Day 28 with 24h vote). No charity, no lending, no borrowing/pre-loans. Abhilekh Protocol: every rupee logged & audited on month-end.',
        renderRichHtml: () => `
            <div class="a4-cap-meter">
                <div class="acm-header">
                    <strong>Clause 1 — The Golden 95 / 5 Allocation Rule</strong>
                    <span class="a4-badge badge-gold">Every Rupee Serves Education</span>
                </div>
                <div class="acm-bar-track">
                    <div class="acm-bar-edu" style="width:95%;">95% — Study, Books &amp; Educational Materials</div>
                    <div class="acm-bar-ext" style="width:5%;">5%</div>
                </div>
                <p class="acm-note"><strong>95%</strong> strictly for education &amp; study materials; maximum <strong>5%</strong> for miscellaneous essentials.</p>
            </div>

            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 2 — Sanchit Nidhi Reserve &amp; Budget Caps</div>
                <div class="a4-kpi-strip">
                    <div class="a4-kpi-box"><span class="kpi-num">₹2,500</span><strong>Reserve Floor</strong><small>Min balance in Academic Fund before budget</small></div>
                    <div class="a4-kpi-box"><span class="kpi-num">₹2,000</span><strong>Minimum Budget</strong><small>Minimum monthly proposal</small></div>
                    <div class="a4-kpi-box"><span class="kpi-num">₹8,000</span><strong>Maximum Ceiling</strong><small>Max withdrawal / month</small></div>
                </div>
                <ul class="a4-bullet-list">
                    <li><strong>Central Reserve (SBI = RBI):</strong> All income lands first in the <strong>SBI Account (Sanchit Nidhi)</strong> under Parliamentary Law.</li>
                    <li><strong>No Direct Spending:</strong> Sanchit Nidhi funds cannot be spent directly—they must be formally allotted to the <strong>Budget Fund</strong> first.</li>
                    <li><strong>Cap Adjustment:</strong> Floor &amp; Ceiling amounts may only be modified via Parliamentary <strong>Special Majority</strong>.</li>
                </ul>
            </div>

            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 3 — Forward-Month Budget Execution Cycle (e.g., April Budgets for May)</div>
                <div class="a4-diagram-card" style="margin-bottom:10px;">
                    <div class="a4-flowchart">
                        <div class="fc-node fc-start"><span class="fc-step-tag">DAY 1–2</span><strong>Assessment</strong><small>Check balance &amp; calculate needs</small></div>
                        <div class="fc-arrow">→</div>
                        <div class="fc-node fc-check"><span class="fc-step-tag">DAY 3</span><strong>97 / 3 Split</strong><small>97% Budget • 3% Emergency</small></div>
                        <div class="fc-arrow">→</div>
                        <div class="fc-node fc-check"><span class="fc-step-tag">DAY 1–4</span><strong>Bill Proposal</strong><small>Propose next month's budget</small></div>
                        <div class="fc-arrow">→</div>
                        <div class="fc-node fc-branch"><span class="fc-step-tag">DAY 4–28</span><strong>Lock Period</strong><small>Zero withdrawals • Hold phase</small></div>
                        <div class="fc-arrow">→</div>
                        <div class="fc-node fc-start"><span class="fc-step-tag">DAY 28–29</span><strong>Unlock &amp; Allot</strong><small>Budget active for next month</small></div>
                    </div>
                </div>
                <ul class="a4-bullet-list">
                    <li><strong>Failed Bill Protocol:</strong> If a budget bill fails during Day 1–4, it must be re-introduced on <strong>Day 28</strong> and voted/passed within <strong>24 hours</strong> under Parliamentary Law.</li>
                </ul>
            </div>

            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 4 &amp; 5 — Financial Discipline Matrix &amp; Abhilekh Audit Protocol</div>
                <div class="a4-split-grid">
                    <div class="a4-split-box box-prohibited">
                        <div class="sb-head"><span class="material-symbols-outlined">gpp_bad</span> STRICT FINANCIAL DISCIPLINE</div>
                        <ul>
                            <li>Education money is <strong>NOT for charity</strong>.</li>
                            <li><strong>Zero Lending:</strong> Never lend money (no udhaari).</li>
                            <li><strong>Zero Borrowing:</strong> No loans, pre-loans, or future-debt spending.</li>
                        </ul>
                    </div>
                    <div class="a4-split-box box-permitted">
                        <div class="sb-head"><span class="material-symbols-outlined">receipt_long</span> ABHILEKH AUDIT PROTOCOL</div>
                        <ul>
                            <li>Every single rupee recorded in the official Financial Register.</li>
                            <li>Mandatory <strong>Month-End Audit (Last Day / 31st)</strong> by Supreme Court, Parliament &amp; appointed officers.</li>
                            <li>Misuse or corruption triggers next-month budget cuts &amp; disciplinary action.</li>
                        </ul>
                    </div>
                </div>
            </div>
        `
    },

    /* ======================================================================
       ARTICLE 9 — STUDY MODULE DEFINITIONS
       ====================================================================== */
    {
        id: 'core_art_9',
        number: 9,
        code: 'ARTICLE 9',
        part: 'Part VI — Sovereign Treasury & Study Architecture',
        categoryKey: 'treasury_academics',
        categoryLabel: 'Part VI • Treasury & Studies',
        isCore: true,
        title: 'Study Module Definitions',
        subtitle: 'Standardized Daily Completion Hierarchy for Every Academic Module',
        enactedDate: '2026-12-14',
        majorityType: 'Foundational Core Charter',
        status: 'SUPREME LAW • ENACTED & ENFORCED',
        plainTextSummary: 'Article 9 — Study Module Definitions. Module 1 (Science): 1. Attend Class Lecture -> 2. Make Notes -> 3. Revision -> 4. Solve PYQs/MCQs -> 5. Complete Homework. Module 2 (Mathematics) and subsequent modules queued for structured definition.',
        renderRichHtml: () => `
            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 1 — Study Module 01: Science (Daily Completion Hierarchy)</div>
                <div class="a4-diagram-card">
                    <div class="a4-diagram-title"><span class="material-symbols-outlined">science</span> Mandatory 5-Step Daily Execution Flow</div>
                    <div class="a4-flowchart">
                        <div class="fc-node fc-start"><span class="fc-step-tag">STEP 1</span><strong>Class Lecture</strong><small>Attend focused class</small></div>
                        <div class="fc-arrow">→</div>
                        <div class="fc-node fc-check"><span class="fc-step-tag">STEP 2</span><strong>Make Notes</strong><small>Write structured notes</small></div>
                        <div class="fc-arrow">→</div>
                        <div class="fc-node fc-check"><span class="fc-step-tag">STEP 3</span><strong>Revision</strong><small>Active recall review</small></div>
                        <div class="fc-arrow">→</div>
                        <div class="fc-node fc-check"><span class="fc-step-tag">STEP 4</span><strong>PYQ / MCQ</strong><small>Solve practice sets</small></div>
                        <div class="fc-arrow">→</div>
                        <div class="fc-node fc-branch"><span class="fc-step-tag">STEP 5</span><strong>Homework</strong><small>Complete assigned tasks</small></div>
                    </div>
                </div>
            </div>

            <div class="a4-clause-block">
                <div class="a4-clause-heading">Clause 2 — Study Module 02: Mathematics &amp; Upcoming Modules</div>
                <ul class="a4-bullet-list">
                    <li><strong>Module 02 — Mathematics:</strong> Officially registered as the second core Study Module; detailed daily hierarchy and remaining study modules will be appended in the next Constitutional update.</li>
                </ul>
            </div>
        `
    }
];

/* ==========================================================================
   STATUTORY RULES & LAWS DIRECTORY
   ========================================================================== */
const DEFAULT_STATUTORY_CODES = [
    {
        id: 'stat_digital_code',
        code: 'STATUTE 01 • DIGITAL CODE',
        title: 'Digital Conduct & Device Enforcement Regulations',
        authority: 'Derived from Article 1 (Digital Prohibition Act)',
        category: 'Digital Conduct Law',
        status: 'ACTIVE CODE',
        icon: 'phonelink_lock',
        summary: 'Operational rules for total gaming ban, social media filters, 10%–20% YouTube study cap, and 06:00–22:00 device compliance.'
    },
    {
        id: 'stat_daily_mandate',
        code: 'STATUTE 02 • PORTAL MANDATE',
        title: 'Daily Report Attendance, Leave & Gap Code',
        authority: 'Derived from Articles 2 & 7 (Limitations & Leave)',
        category: 'Portal & Attendance Law',
        status: 'ACTIVE CODE',
        icon: 'fact_check',
        summary: 'Governs mandatory daily entry, 2–3 day gap review, 3/4/5 monthly leave quotas, and 5/3/2/15-day edit-window locks.'
    },
    {
        id: 'stat_stealth_act',
        code: 'STATUTE 03 • PRIVACY ACT',
        title: 'Data Classification & Zero-Trust Security Directions',
        authority: 'Derived from Article 3 (Digital Stealth Protocol)',
        category: 'Information Security Law',
        status: 'ACTIVE CODE',
        icon: 'shield',
        summary: 'Enforces Red/Yellow/Green data clearance tiers, No-Lending doctrine, link verification, and Bunker Mentality.'
    },
    {
        id: 'stat_fin_discipline',
        code: 'STATUTE 04 • FINANCIAL CODE',
        title: 'Sanchit Nidhi, Budget Cycle & Abhilekh Audit Code',
        authority: 'Derived from Articles 4 & 8 (Finance & Sanchit Nidhi)',
        category: 'Financial & Treasury Law',
        status: 'ACTIVE CODE',
        icon: 'account_balance',
        summary: 'Governs Green/Red spending lists, 95/5 Golden Rule, ₹2,500/₹2,000/₹8,000 budget limits, Day 4–28 lock, and Month-End Audit.'
    }
];

/* ==========================================================================
   CHRONICLE OF THE CONSTITUTION — FOUNDING INSCRIPTION SEED
   ========================================================================== */
const CONSTITUTION_CHRONICLE_SEED = [
    {
        id: 'chr_origin_00',
        date: '2026-01-27',
        type: 'HISTORIC ENACTMENT',
        badgeClass: 'badge-allow',
        code: 'ARTICLE 6',
        title: '100% Enactment of the Sovereign Universal Constitution (Origin Story)',
        category: 'Part V • Origin & Governance',
        beforeText: 'July 2025 concept → Aug–Nov paper execution → 31 Dec launch → 23 Jan Saraswati Puja partial enactment.',
        afterText: '100% Enacted on 27 Jan 2026; survived 7 May ARATS OS death; merged with Sovereign Mandate on 5 Dec 2026 as Universal Mandate OS.',
        clausesAffected: 'Enacting Life-Giving Charter'
    },
    {
        id: 'chr_origin_01',
        date: '2026-12-14',
        type: 'CORE CHARTER CODIFIED',
        badgeClass: 'badge-navy',
        code: 'PREAMBLE & ARTICLES 1–3',
        title: 'Digital Prohibition, Limitations Charter & Stealth Privacy Codified',
        category: 'Parts I–III',
        beforeText: 'Informal personal rules without structured tables or temporal edit locks.',
        afterText: 'Codified Preamble + Article 1 (Digital Prohibition), Article 2 (120/10/5 & Daily Report Caps + Edit Windows), Article 3 (3-Tier Data Matrix).',
        clausesAffected: 'Preamble + 17 Clauses'
    },
    {
        id: 'chr_origin_02',
        date: '2026-12-14',
        type: 'CORE ARTICLES ADDED',
        badgeClass: 'badge-gold',
        code: 'ARTICLES 4, 5 & 7',
        title: 'Financial Discipline, Character Protocol & Leave Protocol Added',
        category: 'Parts IV–V',
        beforeText: 'No formal constitutional Green/Red money list, fixed moral cap, or monthly leave quota.',
        afterText: 'Added Article 4 (Green/Red Lists + SC check), Article 5 (Immutable 2/month Self-Control Cap + Moral Duties + Oath), Article 7 (3/4/5 Monthly Leaves).',
        clausesAffected: '3 Core Articles'
    },
    {
        id: 'chr_origin_03',
        date: '2026-12-14',
        type: 'CORE ARTICLES ADDED',
        badgeClass: 'badge-allow',
        code: 'ARTICLES 8 & 9',
        title: 'Sanchit Nidhi Treasury & Study Module Definitions Codified',
        category: 'Part VI • Treasury & Studies',
        beforeText: 'No constitutional 95/5 treasury rule, forward-month budget cycle, or standardized module completion hierarchy.',
        afterText: 'Added Article 8 (Sanchit Nidhi 95/5, ₹2.5k/₹2k/₹8k caps, Day 1–29 cycle, Abhilekh Audit) & Article 9 (Science 5-step flow & Mathematics).',
        clausesAffected: '2 Core Articles'
    }
];

/* ==========================================================================
   MISCELLANEOUS PROVISIONS
   ========================================================================== */
const MISCELLANEOUS_PROVISIONS_DATA = [
    {
        id: 'misc_transitional',
        tag: 'RESIDUAL CATEGORY 01',
        title: 'Upcoming Study Modules & Future Article Reserve',
        icon: 'pending_actions',
        body: 'Reserved chamber for remaining Study Module definitions under Article 9 (Mathematics onward) and upcoming Core Articles.'
    },
    {
        id: 'misc_definitions',
        tag: 'RESIDUAL CATEGORY 02',
        title: 'General Interpretation & Terminology Clause',
        icon: 'dictionary',
        body: 'Where any statutory rule or directive contains ambiguity, interpretation shall always favor greater focus, constitutional supremacy, privacy, and sustainable discipline.'
    },
    {
        id: 'misc_schedules',
        tag: 'RESIDUAL CATEGORY 03',
        title: 'Official Seals & A4 Editorial Standards',
        icon: 'verified',
        body: 'All official constitutional sheets bear the State Emblem crest, calm light-paper A4 legibility, scannable bullet/table structure, and chronological indexing.'
    }
];
