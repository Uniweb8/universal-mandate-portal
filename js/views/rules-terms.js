/* ==========================================================================
   js/views/rules-terms.js — Rules & Regulation / General Terms of Website
   Visual Revision-Notes Style Reference (Donut Chart, Timelines, Tables,
   Category Filter Chips & Print Support)
   ========================================================================== */

let activeRulesCategory = 'all';

const RULES_CATEGORIES = [
    { id: 'all',        label: 'All Notes', icon: 'menu_book' },
    { id: 'structure',  label: '1. Weightage & Pie (100%)', icon: 'donut_large' },
    { id: 'exercise',   label: '2. Exercise & Compensation', icon: 'directions_run' },
    { id: 'study',      label: '3. Study Modules (01–05)', icon: 'school' },
    { id: 'rewards',    label: '4. Badges, Stars & Carry Forward', icon: 'military_tech' },
    { id: 'windows',    label: '5. Locks, Windows & Penalties', icon: 'schedule' },
    { id: 'governance', label: '6. Legislature, Finance & Registers', icon: 'account_balance' }
];

async function renderRulesTermsView(container) {
    await mountViewTemplate(container, 'rules-terms.html');
    const mount = document.getElementById('rules-terms-mount') || container;
    renderRulesTermsContent(mount);
}

function setRulesCategoryFilter(catId) {
    activeRulesCategory = catId;
    const mount = document.getElementById('rules-terms-mount') || document.getElementById('main-content');
    if (mount) renderRulesTermsContent(mount);
}

function renderRulesTermsContent(container) {
    const show = (cat) => activeRulesCategory === 'all' || activeRulesCategory === cat;

    const weightPieHtml = (typeof buildSvgDonutChart === 'function')
        ? buildSvgDonutChart([
            { label: 'EX. Exercise & Health', value: 15, color: '#059669' },
            { label: '01. English & Editorial Analysis', value: 15, color: '#2563EB' },
            { label: '02. CSE Foundation Class (Mandatory)', value: 25, color: '#7C3AED' },
            { label: '03. Deep Self-Study', value: 15, color: '#0891B2' },
            { label: '04. Answer Writing + Interview Practice', value: 15, color: '#D97706' },
            { label: '05. Math Aptitude & Science', value: 15, color: '#DC2626' }
        ], '100%', 'Daily Mandate', 200)
        : '';

    container.innerHTML = `
        <div class="rt-wrap">
            <div class="view-toolbar no-print">
                <button type="button" class="btn btn-outline btn-sm" onclick="renderTab('monthly')">
                    <span class="material-symbols-outlined">arrow_back</span> Back to Monthly Grid
                </button>
                <div class="toolbar-actions">
                    <button type="button" class="btn btn-outline btn-sm" onclick="renderTab('home')">
                        <span class="material-symbols-outlined">home</span> Home
                    </button>
                    <button type="button" class="btn btn-primary btn-sm" onclick="triggerHDPrint()">
                        <span class="material-symbols-outlined">picture_as_pdf</span> Print Notes PDF
                    </button>
                </div>
            </div>

            <!-- HERO HEADER -->
            <div class="rt-hero-card">
                <div class="rt-hero-top">
                    <div>
                        <span class="mono-pill pill-gold">REVISION-NOTES MANUAL • LIVING SYSTEM HANDBOOK</span>
                        <h1 class="rt-hero-title">Rules &amp; Regulation of This Website</h1>
                        <p class="rt-hero-sub">
                            Complete visual handbook of Daily Scoring, Exercise &amp; Compensation, Badges &amp; Stars Economy, Edit Windows, Penalties, Parliament &amp; Financial Discipline. Updated alongside every new feature.
                        </p>
                    </div>
                    <div class="rt-hero-kpis">
                        <div class="rt-kpi"><strong>100%</strong><span>Daily Total</span></div>
                        <div class="rt-kpi"><strong>40%+</strong><span>Min Pass</span></div>
                        <div class="rt-kpi"><strong>24h</strong><span>Report Lock</span></div>
                        <div class="rt-kpi"><strong>-5%</strong><span>Mob &gt;60m</span></div>
                    </div>
                </div>

                <!-- CATEGORY CHIPS -->
                <div class="rt-cat-bar no-print">
                    ${RULES_CATEGORIES.map(c => `
                        <button type="button" class="dra-tab-btn ${activeRulesCategory === c.id ? 'active' : ''}" onclick="setRulesCategoryFilter('${c.id}')">
                            <span class="material-symbols-outlined">${c.icon}</span> ${escHtml(c.label)}
                        </button>
                    `).join('')}
                </div>
            </div>

            <!-- SECTION 1: DAILY STRUCTURE & 100% WEIGHTAGE PIE -->
            ${show('structure') ? `
            <div class="rt-section-card">
                <div class="rt-sec-head">
                    <span class="rt-sec-num">01</span>
                    <div>
                        <h3>Daily Weightage Architecture &amp; Mandatory Passing Gates</h3>
                        <p>1 Supplementary Module (15%) + 5 Locked Study Modules (85%) = 100.00%</p>
                    </div>
                </div>

                <div class="rt-two-col">
                    <div class="rt-chart-box">
                        ${weightPieHtml}
                        <div class="dra-legend-list">
                            <div class="dra-legend-row"><span class="dra-legend-dot" style="background:#059669;"></span><span class="dra-legend-name">EX. Exercise &amp; Health (Min 10% Mandatory)</span><span class="dra-legend-val">15%</span></div>
                            <div class="dra-legend-row"><span class="dra-legend-dot" style="background:#2563EB;"></span><span class="dra-legend-name">01. English &amp; Editorial Analysis</span><span class="dra-legend-val">15%</span></div>
                            <div class="dra-legend-row"><span class="dra-legend-dot" style="background:#7C3AED;"></span><span class="dra-legend-name">02. CSE Foundation Class (Mandatory)</span><span class="dra-legend-val">25%</span></div>
                            <div class="dra-legend-row"><span class="dra-legend-dot" style="background:#0891B2;"></span><span class="dra-legend-name">03. Deep Self-Study</span><span class="dra-legend-val">15%</span></div>
                            <div class="dra-legend-row"><span class="dra-legend-dot" style="background:#D97706;"></span><span class="dra-legend-name">04. Answer Writing + Interview Practice</span><span class="dra-legend-val">15%</span></div>
                            <div class="dra-legend-row"><span class="dra-legend-dot" style="background:#DC2626;"></span><span class="dra-legend-name">05. Math Aptitude &amp; Science</span><span class="dra-legend-val">15%</span></div>
                        </div>
                    </div>

                    <div>
                        <div class="rt-note-box rt-box-emerald">
                            <strong>3 Mandatory Passing Gates (All Required for PASSED ✓)</strong>
                            <ul>
                                <li><strong>Gate 1 — EX. Exercise &amp; Health:</strong> Minimum <strong>10.0%</strong> out of 15% AND must include <strong>Boxing 5% (20m)</strong> + <strong>Self Control 1%</strong>.</li>
                                <li><strong>Gate 2 — 02. CSE Foundation Class:</strong> Full <strong>25.0%</strong> Floor Rule completion required daily.</li>
                                <li><strong>Gate 3 — Aggregate Score:</strong> Minimum <strong>40.00%</strong> net score (39.99% = FAIL, 40%+ = PASS).</li>
                            </ul>
                        </div>
                        <div class="rt-note-box rt-box-gold" style="margin-top:10px;">
                            <strong>Monthly Grid Color Tiers &amp; Golden Stars</strong>
                            <ul>
                                <li><strong>Red:</strong> &lt;40% score or any Mandatory Gate missing.</li>
                                <li><strong>Yellow (40–59%):</strong> Passed day (Mandatory complete).</li>
                                <li><strong>Light Green (60–89%):</strong> Strong consistent day.</li>
                                <li><strong>Dark Green (90–100%):</strong> Star Tier — <strong>90%+ = ★</strong>, <strong>94%+ = ★★</strong>, <strong>99%+ = ★★★</strong>.</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>` : ''}

            <!-- SECTION 2: EXERCISE, COMPENSATION & FIRE BADGES -->
            ${show('exercise') ? `
            <div class="rt-section-card">
                <div class="rt-sec-head">
                    <span class="rt-sec-num">02</span>
                    <div>
                        <h3>Exercise &amp; Health (15%) — Running vs. Compensation &amp; Fire Badges</h3>
                        <p>Running (5%) • Heavy Workout Compensation (Max 4% + 🔥) • Boxing (5% + 🥈) • Meditation (4%) • Self Control (1%)</p>
                    </div>
                </div>

                <div class="stats-table-wrapper" style="margin-bottom:12px;">
                    <table class="stats-box-table">
                        <thead>
                            <tr><th>Subcategory</th><th>Criteria &amp; Tiers</th><th>Max Weight</th><th>Special Reward / Lock</th></tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><strong>Running</strong></td>
                                <td>1 KM = 2% • 2 KM = 3.5% • <strong>3+ KM = 5% Full</strong> (+ Optional Walking log)</td>
                                <td><strong>5.0%</strong></td>
                                <td>Full 5% only via Running (1% reserved over Compensation)</td>
                            </tr>
                            <tr>
                                <td><strong>Compensation: Heavy Workout / Gym Full Body</strong></td>
                                <td>Used when Running is incomplete: <strong>20m = 2%</strong> • <strong>30m = 3%</strong> • <strong>40m = 4% Max</strong></td>
                                <td><strong>4.0% Cap</strong></td>
                                <td><strong>50+ Min = 4% + 1 Fire Badge 🔥</strong> (+25 Mandate Pts)</td>
                            </tr>
                            <tr>
                                <td><strong>Boxing (Mandatory)</strong></td>
                                <td>5m=1.25% • 10m=2.5% • 15m=3.75% • <strong>20m=5% Full</strong></td>
                                <td><strong>5.0%</strong></td>
                                <td><strong>40+ Min = 5% + 1 Silver Medal 🥈</strong> (+25 Mandate Pts)</td>
                            </tr>
                            <tr>
                                <td><strong>Meditation</strong></td>
                                <td>5m=1% • 10m=2% • 15m=3% • <strong>20m=4% Full</strong></td>
                                <td><strong>4.0%</strong></td>
                                <td>Anytime loggable on Today's Report</td>
                            </tr>
                            <tr>
                                <td><strong>Self Control (Mandatory)</strong></td>
                                <td>Zero Shorts + Zero Porn + Zero Group Fights + 7 hrs Sleep</td>
                                <td><strong>1.0%</strong></td>
                                <td><strong>One-Time Confirmation Lock</strong> (Cannot change once locked)</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>` : ''}

            <!-- SECTION 3: STUDY MODULES -->
            ${show('study') ? `
            <div class="rt-section-card">
                <div class="rt-sec-head">
                    <span class="rt-sec-num">03</span>
                    <div>
                        <h3>5 Locked Study Modules (85% Pure Study)</h3>
                        <p>Structured daily academic breakdown with Day-Specific Math/Reasoning rotation</p>
                    </div>
                </div>

                <div class="stats-table-wrapper">
                    <table class="stats-box-table">
                        <thead>
                            <tr><th>Code &amp; Module</th><th>Sub-Sections &amp; Weightage</th><th>Total</th><th>Special Rules</th></tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><strong>01. English &amp; Editorial Analysis</strong></td>
                                <td>English Lecture (6%) • Article / Editorial Reading (3%) • Without Seeing Summary Writing (4%) • English Speaking Module (2%)</td>
                                <td><strong>15%</strong></td>
                                <td>~2 hrs 10 min • Linked to Satyamev Plus (15 Qs)</td>
                            </tr>
                            <tr>
                                <td><strong>02. CSE Foundation Class</strong></td>
                                <td>Class Lecture (10%) • Class English Notes (5%) • Immediate Revision (5%) • CAP (5%)</td>
                                <td><strong>25%</strong></td>
                                <td><strong>Mandatory Floor Rule</strong> (~4 hrs 10 min)</td>
                            </tr>
                            <tr>
                                <td><strong>03. Deep Self-Study</strong></td>
                                <td>1 NCERT + Standard Book of Current Subject (10%) • PT &amp; Mains PYQs (5%)</td>
                                <td><strong>15%</strong></td>
                                <td>~2 hrs • Same-topic PYQ alignment</td>
                            </tr>
                            <tr>
                                <td><strong>04. Answer Writing + Interview Practice</strong></td>
                                <td>Answer Writing (8%) • Interview Practice (4%) • Personality Development (3%)</td>
                                <td><strong>15%</strong></td>
                                <td>~1 hr 30 min • <strong>9 UPSC Papers + Custom</strong>; <strong>15-Day Marks Window</strong></td>
                            </tr>
                            <tr>
                                <td><strong>05. Mathematical Aptitude &amp; Science</strong></td>
                                <td>Math Aptitude (<strong>8% = 7% Main + 1% Alt. HW</strong>) • Science (<strong>7%</strong>)</td>
                                <td><strong>15%</strong></td>
                                <td>~2 hrs • <strong>Sun/Mon/Wed/Fri:</strong> Math 7% + Reas HW 1%<br><strong>Tue/Thu/Sat:</strong> Reas 7% + Math HW 1%</td>
                            </tr>
                            <tr>
                                <td><strong>PGS. Project Golden Star</strong> <em>(Supplementary 2)</em></td>
                                <td>Morning Sprint (<strong>~15m:</strong> Progress Report Check &amp; Start Day Loops) • Evening Sprint (<strong>~15m:</strong> Full Review, Discussion &amp; Improvement)</td>
                                <td><strong>0%</strong></td>
                                <td>Bottom of Daily Report (~30m total) • Completing both slots awards <strong>1 Radiant White Star Emblem</strong> (+25 Mandate Pts)</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>` : ''}

            <!-- SECTION 4: BADGES, STARS & CARRY FORWARD -->
            ${show('rewards') ? `
            <div class="rt-section-card">
                <div class="rt-sec-head">
                    <span class="rt-sec-num">04</span>
                    <div>
                        <h3>Badges &amp; Stars Currency, Bypass Rules &amp; Carry Forward Vault</h3>
                        <p>Controlled Emergency Reward System accessible cleanly from Monthly Grid</p>
                    </div>
                </div>

                ${typeof buildRewardRulesAndRegulationsHtml === 'function' ? buildRewardRulesAndRegulationsHtml() : ''}

                <div class="rt-flow-strip" style="margin-top:12px;">
                    <div class="rt-flow-node"><strong>Step 1</strong><span>Unspent Past Month → Carry Forward Vault</span></div>
                    <div class="rt-flow-arrow">→</div>
                    <div class="rt-flow-node"><strong>Step 2</strong><span>3-Step Transfer to This Month's Ledger</span></div>
                    <div class="rt-flow-arrow">→</div>
                    <div class="rt-flow-node"><strong>Step 3</strong><span>2-Hour Cooling Period Lock</span></div>
                    <div class="rt-flow-arrow">→</div>
                    <div class="rt-flow-node"><strong>Step 4</strong><span>72-Hour Active Usage Window</span></div>
                    <div class="rt-flow-arrow">→</div>
                    <div class="rt-flow-node"><strong>Step 5</strong><span>Auto-Dismiss or +48h Time Extended Request</span></div>
                </div>
            </div>` : ''}

            <!-- SECTION 5: LOCKS, WINDOWS & PENALTIES -->
            ${show('windows') ? `
            <div class="rt-section-card">
                <div class="rt-sec-head">
                    <span class="rt-sec-num">05</span>
                    <div>
                        <h3>Time Locks, Exception Edit Windows &amp; Mobile Penalty</h3>
                        <p>Strict integrity windows + anti-distraction safeguards</p>
                    </div>
                </div>

                <div class="rt-two-col">
                    <div class="rt-note-box rt-box-blue">
                        <strong>Edit Windows &amp; Time-Logic</strong>
                        <ul>
                            <li><strong>Daily Report Activities &amp; Bio:</strong> Strict <strong>24-Hour Today-Only Rule</strong> (past &amp; future dates sealed).</li>
                            <li><strong>Multi-Device Screen Time (Sec 7):</strong> Editable for <strong>5 Days</strong> (Today + past 4 days).</li>
                            <li><strong>Answer Writing Obtained Marks:</strong> Editable for <strong>15 Days</strong> (Today + past 14 days).</li>
                            <li><strong>Digital Window (Core Art. 1):</strong> <strong>06:00 AM – 10:00 PM</strong> (physical offline books allowed anytime).</li>
                            <li><strong>Fire Badge Bypass Window:</strong> <strong>08:00 PM – 12:00 AM</strong> only.</li>
                            <li><strong>Sick / Travel Streak Shield:</strong> Protects streak without awarding stars (Max <strong>2/Month</strong>; Today or Yesterday only).</li>
                        </ul>
                    </div>

                    <div class="rt-note-box rt-box-crimson">
                        <strong>Mobile Screen Penalty &amp; Genuine Use Enclosure</strong>
                        <ul>
                            <li><strong>Effective Date:</strong> 18 December 2026 onwards.</li>
                            <li><strong>Net Waste Formula:</strong> <code>Net Waste = Total Mobile Time − Genuine/Positive Use Enclosure</code>.</li>
                            <li><strong>Penalty Trigger:</strong> If Net Mobile Waste exceeds <strong>60 minutes</strong>, a <strong>-5% Daily Score Penalty</strong> applies automatically.</li>
                            <li><strong>Zero-Penalty Devices:</strong> Tablet, Laptop &amp; Earbuds remain 0% penalty telemetry.</li>
                            <li><strong>Night Closure:</strong> Logs Daily <em>Winning Habit</em> (auto-carries to next morning) &amp; <em>Harmful Mistake</em>.</li>
                        </ul>
                    </div>
                </div>
            </div>` : ''}

            <!-- SECTION 6: LEGISLATURE, FINANCE & REGISTERS -->
            ${show('governance') ? `
            <div class="rt-section-card">
                <div class="rt-sec-head">
                    <span class="rt-sec-num">06</span>
                    <div>
                        <h3>Constitutional Legislature, Financial Discipline &amp; Academic Bank</h3>
                        <p>Governance workflow, Sovereign Funds, and Attendance Reward Ledger</p>
                    </div>
                </div>

                <div class="rt-two-col">
                    <div class="rt-note-box rt-box-navy">
                        <strong>3-Tier Legislature &amp; 17-Judge Supreme Court</strong>
                        <ul>
                            <li><strong>Passage Flow:</strong> General Assembly (250 Members • 3-Min Reading) → Special Assembly (90 Members) → Executive Office → 17-Judge Supreme Court Review.</li>
                            <li><strong>Constitutional Caps:</strong> Max <strong>120 Articles</strong>, <strong>10 Clauses/Article</strong>, <strong>5 Sections/Clause</strong>.</li>
                            <li><strong>Security Gate:</strong> Mono-Account Firebase Auth + 12-Digit Salted SHA-256 Security Key (30-Day Device Link).</li>
                        </ul>
                    </div>

                    <div class="rt-note-box rt-box-emerald">
                        <strong>Financial Discipline, Register &amp; Academic Bank</strong>
                        <ul>
                            <li><strong>Min Reserves:</strong> SBI/UBGB/BOB/UMBI ≥ <strong>₹1,000</strong> • Physical Cash ≥ <strong>₹1,500</strong> • Future ≥ <strong>₹2,000</strong> • Emergency ≥ <strong>₹5,000</strong> • Saving ≥ <strong>₹10,000</strong>.</li>
                            <li><strong>Sanchit Nidhi Rule:</strong> 95% Core Education / 5% Bounded Discretionary.</li>
                            <li><strong>Financial Register Study:</strong> 25/30 Days monthly attendance in CSE Foundation Class or Math &amp; Science earns reward credits into the <strong>Academic Bank</strong>.</li>
                        </ul>
                    </div>
                </div>
            </div>` : ''}
        </div>
    `;
}
