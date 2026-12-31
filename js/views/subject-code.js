/* ==========================================================================
   js/views/subject-code.js — Official Black & White Subject Code of Conduct
   Printable PDF-Style Execution Manual + Live Amendment & Edit Engine
   ========================================================================== */

let scAmendmentPanelOpen = false;
let scEditModuleIndex = null;
let scLayoutMode = 'flowchart'; // 'flowchart' | 'list'
let scActiveEdition = 'v3'; // 'v3' (New Study Code — 31 Dec 2026) | 'v2' (Previous Study Code — 22 Dec 2026 Archive)

function buildStudyCodeV3Data() {
    return {
        version: 'v3.0',
        effectiveDate: '31 December 2026',
        documentTitle: 'NEW STUDY CODE & EXECUTION PROTOCOL (31 DEC 2026)',
        documentSubtitle: 'Standard Operating Manual for 1 Supplementary Module (15%) + 8 Study Modules (85%), Standard Class Rule (SCR), Ideal Daily Schedule & War Mode Conduct',
        totalAllocationFooter: 'TOTAL DAILY MANDATE ALLOCATION (1 Supplementary + 8 Study Modules)',
        totalTimeFooter: '~14 hrs 10 min (1h 10m EX + ~13h Study)',
        mandatoryFooter: 'Mandatory: EX Min 10% (Incl. Boxing 5% + SC 1%) & 04 CSE P2I (20%) • Min Pass ≥ 40%',
        scrCharter: {
            title: 'STANDARD CLASS RULE (SCR) — UNIVERSAL 4-STAGE LECTURE PROTOCOL',
            steps: [
                'Stage 1 — Revision: Rapidly revise previous class notes & framework before starting the new lecture.',
                'Stage 2 — Class: Attend the scheduled lecture with 100% focus and active conceptual comprehension.',
                'Stage 3 — Notes: Prepare clean, structured, syllabus-aligned notes immediately after or during class.',
                'Stage 4 — Practice: Solve practice questions / MCQs / drills on the exact topic taught to lock retention.'
            ]
        },
        modules: [
            {
                code: 'EX',
                title: 'Exercise & Health (Supplementary Module)',
                weight: '15% (Min 10% Mandatory)',
                estTime: '~1 hr 10 min • Ideal: 6:00–8:00 AM',
                dailyReportScope: 'Running / Heavy Workout Comp (Max 5%) • Boxing 20m Mandatory (5%) • Meditation 20m (4%) • Self Control Mandatory (1%)',
                categories: [
                    {
                        name: 'Running 3 KM (or Heavy Workout / Gym Compensation — Max 5%)',
                        time: '~25 min',
                        steps: [
                            'Complete 3 KM Running for full 5% weightage (1 KM = 2%, 2 KM = 3.5%, 3+ KM = 5%). Optional walking logged separately.',
                            'Compensation Rule (Upgraded to 5% Max): If Running is not completed, Heavy Workout / Gym Full Body Exercise gives 20m = 2%, 30m = 3%, 40m = 4%, 50m+ = 5% Full Max + 1 Fire Star Badge 🔥.'
                        ]
                    },
                    {
                        name: 'Boxing (Mandatory)',
                        time: '~20 min',
                        steps: [
                            'Complete minimum 20 minutes of Boxing daily for full 5% mandatory credit.',
                            'Completing 40+ minutes awards 1 Silver Star 🥈.'
                        ]
                    },
                    {
                        name: 'Meditation',
                        time: '~20 min',
                        steps: [
                            'Complete 20 minutes of focused breath / mindfulness meditation for full 4% weightage (5m = 1%, 10m = 2%, 15m = 3%, 20m = 4%).'
                        ]
                    },
                    {
                        name: 'Self Control (Mandatory One-Time Lock)',
                        time: 'Full Day',
                        steps: [
                            'Maintain strict full-day discipline: Zero Shorts, Zero Porn, Zero Group Fights, and 7 Hours Sleep.',
                            'Confirm honestly using the One-Time Confirmation Lock (+1% Mandatory).'
                        ]
                    }
                ]
            },
            {
                code: '01',
                title: 'Science',
                weight: '6%',
                estTime: '~1 hr • Ideal: 5:00–6:00 AM (Flexible)',
                dailyReportScope: 'Standard Class Rule (SCR): Revision (1.5%) • Class (1.5%) • Notes (1.5%) • Practice (1.5%)',
                categories: [
                    {
                        name: 'Standard Class Rule (SCR) — Independent Science Module',
                        time: '~1 Hour',
                        steps: [
                            'Revision — Revise previous Science class notes before beginning today\'s lecture (1.5%)',
                            'Class — Attend Science lecture with full concentration (1.5%)',
                            'Notes — Prepare clean fair notes with diagrams and key concepts (1.5%)',
                            'Practice — Complete practice questions / Satyamev Plus quiz on the same topic (1.5%)'
                        ]
                    }
                ]
            },
            {
                code: '02',
                title: 'CSAT (Mathematics & Reasoning Rotating Track)',
                weight: '8%',
                estTime: '~1 hr 30 min • Ideal: 8:00–10:00 AM',
                dailyReportScope: 'Active Day Subject SCR (1 hr • 6%) + Alternate Subject Practice / Homework (30m • 2%)',
                categories: [
                    {
                        name: 'Mathematics Track (Sun, Mon, Wed, Fri)',
                        time: '1 hr 30 min',
                        dayBlocks: [
                            {
                                label: 'Standard Class Rule — Mathematics (1 Hour • 6%)',
                                steps: [
                                    'Revision — Revise previous Mathematics class & formula notes (1.5%)',
                                    'Class — Attend Mathematics lecture (1.5%)',
                                    'Notes — Write clean Mathematics notes & shortcut methods (1.5%)',
                                    'Practice — Solve Mathematics class practice problems (1.5%)'
                                ]
                            },
                            {
                                label: 'Alternate Subject Practice — Reasoning (30 Min • 2%)',
                                steps: [
                                    'Complete Reasoning Practice / Homework (previous class + combined topic questions) directly below SCR (2.0%)'
                                ]
                            }
                        ]
                    },
                    {
                        name: 'Reasoning Track (Tue, Thu, Sat)',
                        time: '1 hr 30 min',
                        dayBlocks: [
                            {
                                label: 'Standard Class Rule — Reasoning (1 Hour • 6%)',
                                steps: [
                                    'Revision — Revise previous Reasoning class notes & patterns (1.5%)',
                                    'Class — Attend Reasoning lecture (1.5%)',
                                    'Notes — Write structured Reasoning notes (1.5%)',
                                    'Practice — Solve Reasoning class practice questions (1.5%)'
                                ]
                            },
                            {
                                label: 'Alternate Subject Practice — Mathematics (30 Min • 2%)',
                                steps: [
                                    'Complete Mathematics Practice / Homework (previous class + combined topic questions) directly below SCR (2.0%)'
                                ]
                            }
                        ]
                    }
                ]
            },
            {
                code: '03',
                title: 'English',
                weight: '6%',
                estTime: '~1 hr • Ideal: 10:00–11:00 AM',
                dailyReportScope: 'Standard Class Rule (SCR): Revision (1.5%) • Class / English Lecture (1.5%) • Notes (1.5%) • Practice (1.5%)',
                categories: [
                    {
                        name: 'Standard Class Rule (SCR) — English Lecture Track',
                        time: '~1 Hour',
                        steps: [
                            'Revision — Revise previous English grammar/usage printed notes (1.5%)',
                            'Class (English Lecture) — Attend English lecture attentively (1.5%)',
                            'Notes — Highlight rules, exceptions & prepare clean notes (1.5%)',
                            'Practice — Solve targeted English practice questions / quiz (1.5%)'
                        ]
                    }
                ]
            },
            {
                code: '04',
                title: 'CSE P2I (Mandatory — Floor Rule)',
                weight: '20% (Mandatory)',
                estTime: '~4 hrs • Ideal: 11:00 AM–3:00 PM',
                dailyReportScope: 'CSE Foundation Class-1 (10% • 2 hrs • SCR) + CSE Foundation Class-2 (10% • 2 hrs • SCR)',
                categories: [
                    {
                        name: 'CSE Foundation Class-1 (Standard Class Rule — 10%)',
                        time: '2 Hours',
                        steps: [
                            'Revision — Rapid recall of previous Class-1 concepts & notes (2.5%)',
                            'Class — Complete full CSE Foundation Class-1 lecture (2.5%)',
                            'Notes — Organize & verify structured Class-1 English notes (2.5%)',
                            'Practice — Attempt Class-1 conceptual practice questions / recall check (2.5%)'
                        ]
                    },
                    {
                        name: 'CSE Foundation Class-2 (Standard Class Rule — 10%)',
                        time: '2 Hours',
                        steps: [
                            'Revision — Rapid recall of previous Class-2 concepts & notes (2.5%)',
                            'Class — Complete full CSE Foundation Class-2 lecture (2.5%)',
                            'Notes — Organize & verify structured Class-2 English notes (2.5%)',
                            'Practice — Attempt Class-2 conceptual practice questions / recall check (2.5%)'
                        ]
                    }
                ]
            },
            {
                code: '05',
                title: 'CAP (Current Affairs Programme)',
                weight: '5%',
                estTime: '~1 hr • Ideal: 3:00–4:00 PM',
                dailyReportScope: 'Standard Class Rule (SCR): Revision (1.25%) • Class (1.25%) • Notes (1.25%) • Practice (1.25%)',
                categories: [
                    {
                        name: 'Standard Class Rule (SCR) — Current Affairs Programme',
                        time: '~1 Hour',
                        steps: [
                            'Revision — Revise yesterday\'s CAP key facts & syllabus linkages (1.25%)',
                            'Class — Attend daily Current Affairs Programme class (1.25%)',
                            'Notes — Prepare concise English CAP notes (1.25%)',
                            'Practice — Attempt CAP MCQs / practice drill (1.25%)'
                        ]
                    }
                ]
            },
            {
                code: '06',
                title: 'Self-Study',
                weight: '15%',
                estTime: '~2 hrs • Ideal: 4:00–6:00 PM',
                dailyReportScope: '2 NCERT Books (4.5%) • Standard Book (4.5%) • PT PYQs Same Topic (3%) • Mains PYQs Same Topic (3%)',
                categories: [
                    {
                        name: '2 NCERT Books (Current Subject Only)',
                        time: '~45 min',
                        steps: [
                            'Focused reading & revision of 2 NCERT books strictly aligned to the currently running subject (4.5%)'
                        ]
                    },
                    {
                        name: 'Standard Book (Current Subject Only)',
                        time: '~45 min',
                        steps: [
                            'Focused study of the Standard Reference Book for the currently running subject with value-addition notes (4.5%)'
                        ]
                    },
                    {
                        name: 'PT PYQs (Same Topic)',
                        time: '~15 min',
                        steps: [
                            'Solve Prelims (PT) Previous Year Questions from the exact same topic covered today (3.0%)'
                        ]
                    },
                    {
                        name: 'Mains PYQs (Same Topic)',
                        time: '~15 min',
                        steps: [
                            'Analyze Mains Previous Year Questions on the exact same topic to internalize UPSC framing (3.0%)'
                        ]
                    }
                ]
            },
            {
                code: '07',
                title: 'Interactive Study Module',
                weight: '15%',
                estTime: '~1 hr 30 min • Ideal: 6:00–8:00 PM',
                dailyReportScope: 'Interview Practice (20m • 4%) • Personality Development (20m • 4%) • English Speaking (10m • 3%) • Article/Editorial Reading (40m • 4%)',
                categories: [
                    {
                        name: 'Interview Practice',
                        time: '20 Min (Fixed)',
                        steps: [
                            'Conduct 20-minute Interview Practice (DAF, balanced opinion building & mock Q&A) (4.0%)'
                        ]
                    },
                    {
                        name: 'Personality Development',
                        time: '20 Min (Fixed)',
                        steps: [
                            'Conduct 20-minute Personality Development session (composure, ethics, communication & officer demeanor) (4.0%)'
                        ]
                    },
                    {
                        name: 'English Speaking Module',
                        time: '10 Min (Fixed)',
                        steps: [
                            'Conduct 10-minute English Speaking practice drill for fluency, pronunciation & structured articulation (3.0%)'
                        ]
                    },
                    {
                        name: 'Article / Editorial Reading',
                        time: '40 Min (Fixed)',
                        steps: [
                            'Read selected Articles / Editorials thoroughly for 40 minutes and note key arguments & vocabulary (4.0%)'
                        ]
                    }
                ]
            },
            {
                code: '08',
                title: 'Answer Writing & Summary Writing',
                weight: '10%',
                estTime: '~1 hr • Ideal: 8:00–9:00 PM',
                dailyReportScope: 'Without Seeing Summary Writing (30m • 2%) • Answer Writing — 2 Questions (30m • 8%)',
                categories: [
                    {
                        name: 'Without Seeing Summary Writing',
                        time: '30 Min',
                        steps: [
                            'Read a selected topic/editorial once, close the source, and write a clean summary in your own English words without seeing (2.0%)'
                        ]
                    },
                    {
                        name: 'Answer Writing (2 Questions)',
                        time: '30 Min',
                        steps: [
                            'Write 2 time-bounded UPSC answers in your own English words within 30 minutes (8.0%)',
                            'Log UPSC Paper (Mandatory), Word Limit & Total Marks in Daily Report; enter Obtained Marks within the 15-Day Window'
                        ]
                    }
                ]
            }
        ],
        revisionProtocol: {
            daily: [
                'Standard Class Rule (SCR) embeds Stage-1 Revision into every lecture module (Science, CSAT, English, CSE P2I Class-1 & Class-2, and CAP).',
                'Log key study topics in Daily Report so the Spaced Repetition engine automatically schedules 1-day, 3-day, 7-day, and 21-day revision reminders.'
            ],
            weekly: [
                'Dedicated Weekly Revision Audit (Every Sunday): Review all topics logged Monday–Saturday across Modules 01–08.',
                'Re-attempt all incorrect or marked questions from the week\'s Satyamev Plus Practice Register.',
                'Re-read all weekly Answer Writing copies, Summary sheets, Interview notes & Personality Development takeaways.'
            ],
            monthly: [
                'Dedicated Monthly Revision Consolidation (Final 2 Days of Every Month): Full chapter-level revision of NCERT + Standard Book + CSE P2I Class-1 & Class-2 + CAP notes.',
                'Audit Monthly Satyamev Plus accuracy graphs and verify Long-Term Goal milestones & mandatory compliance rate.'
            ]
        },
        goalSyncProtocol: [
            'Long-Term Goals (3–12 Months): Define major syllabus completions, UPSC Prelims/Mains milestones, and score benchmarks inside the Goals & Revision Hub.',
            'Short-Term Goals (Weekly / Bi-Weekly / Monthly): Break every Long-Term Goal into concrete subject-wise chapter & quiz targets linked to Modules 01–08.',
            'Daily Report Synchronization: Every Daily Report topic entry feeds directly into the synchronized Weekly/Monthly Revision Checklist.'
        ],
        warModeRule: {
            title: 'GENERAL RULE: OPPOSITE REACTION & EGO ENERGY DIVERT TO WAR MODE',
            statement: 'After certain hostile, demeaning, or provocative social actions, never break your morale, never waste time in arguments, and never seek petty retaliation. Execute the OPPOSITE REACTION: immediately channel 100% of your ego energy into War-Level Focus and Discipline to complete Today\'s Daily Report to 100% (or near 100%). Answer every provocation exclusively through undeniable execution and success.',
            triggers: [
                { heading: '1. Hostile Enemy Presence / Provocative Look', detail: 'Whenever an adversary stares, intimidates, or deliberately displays presence intended to disturb your peace of mind.' },
                { heading: '2. Shrinking / Suspicious Environment', detail: 'Whenever your surrounding environment turns cold, suspicious, manipulative, or subtly hostile.' },
                { heading: '3. Gossip & Demeaning Talk', detail: 'Whenever anyone gossips about you, mocks your preparation, or attempts to pull down your confidence.' },
                { heading: '4. Neighbour / Adversary Preparing for Conflict', detail: 'Whenever a neighbour or opponent attempts to provoke an argument, confrontation, or distraction.' }
            ],
            actionSteps: [
                'Hold absolute external composure — zero verbal escalation, zero wasted emotional engagement.',
                'Convert the adrenaline and ego trigger instantaneously into deep-work War Mode on the current pending Study Module.',
                'Aim aggressively for 100% Daily Report completion plus full Standard Class Rule execution for that day.',
                'Record the triumph in Night Closure — let measurable progress be the permanent answer.'
            ]
        },
        amendments: [
            {
                id: 'AMD-01',
                date: '31 December 2026',
                section: 'All Modules & SCR Architecture',
                summary: 'Enacted New Study Code v3.0 (Effective 31 Dec 2026): 1 Supplementary (EX 15%, Running Comp raised to 5% Max) + 8 Study Modules (01 Science 6%, 02 CSAT 8%, 03 English 6%, 04 CSE P2I 20% Mandatory, 05 CAP 5%, 06 Self-Study 15%, 07 Interactive Study 15%, 08 Answer Writing & Summary 10%), Standard Class Rule (Revision → Class → Notes → Practice), and Project Golden Star retired from 31 Dec onwards. Legacy Study Code v2.0 preserved untouched.'
            }
        ]
    };
}

function buildDefaultSubjectCodeData() {
    return {
        version: 'v2.0',
        effectiveDate: '22 December 2026',
        documentTitle: 'SUBJECT CODE OF CONDUCT & EXECUTION PROTOCOL',
        documentSubtitle: 'Standard Operating Manual for Daily Mandate Modules, Revision Architecture, Goal Synchronization & War Mode Conduct',
        modules: [
            {
                code: 'EX',
                title: 'Exercise & Health (Supplementary Module)',
                weight: '15% (Min 10% Mandatory)',
                estTime: '~1 hr 10 min',
                dailyReportScope: 'Running / Compensation • Boxing (20m Mandatory) • Meditation (20m) • Self Control (Mandatory)',
                categories: [
                    {
                        name: 'Running (or Heavy Workout Compensation)',
                        time: '~25 min',
                        steps: [
                            'Complete 3 KM Running for full 5% weightage (1 KM = 2%, 2 KM = 3.5%, 3+ KM = 5%). Optional walking may be logged separately.',
                            'If Running is not completed, activate Compensation: Heavy Workout / Gym Full Body Exercise (20m = 2%, 30m = 3%, 40m = 4% Max; 50m+ earns 1 Fire Badge).'
                        ]
                    },
                    {
                        name: 'Boxing (Mandatory)',
                        time: '~20 min',
                        steps: [
                            'Complete minimum 20 minutes of Boxing daily for full 5% mandatory credit.',
                            'Completing 40+ minutes awards 1 Silver Medal.'
                        ]
                    },
                    {
                        name: 'Meditation',
                        time: '~20 min',
                        steps: [
                            'Complete 20 minutes of focused breath / mindfulness meditation for full 4% weightage (5m = 1%, 10m = 2%, 15m = 3%, 20m = 4%).'
                        ]
                    },
                    {
                        name: 'Self Control (Mandatory One-Time Lock)',
                        time: 'Full Day',
                        steps: [
                            'Maintain strict full-day discipline: Zero Shorts, Zero Porn, Zero Group Fights, and 7 Hours Sleep.',
                            'Confirm honestly using the One-Time Confirmation Lock (+1% Mandatory).'
                        ]
                    }
                ]
            },
            {
                code: '01',
                title: 'English & Editorial Analysis',
                weight: '15%',
                estTime: '~2 hrs 10 min',
                dailyReportScope: 'English Lecture • Article / Editorial Reading • Without Seeing Summary Writing • English Speaking Module',
                categories: [
                    {
                        name: 'English Lecture',
                        time: '~1 Hour',
                        steps: [
                            'Revision of Printed Notes (Daily Pre-Lecture Recall)',
                            'Attend English Lecture with full concentration',
                            'Highlight key rules, examples & exceptions on Printed Notes',
                            'Complete 15 Practice Quiz Questions on Satyamev Plus'
                        ]
                    },
                    {
                        name: 'Article / Editorial Reading',
                        time: '~45 Min',
                        steps: [
                            '10 Pages CAP Drishti Book Reading (or Standard Editorial Coverage)',
                            '5 Hard Words Pronunciation, Meaning & Contextual Usage Drill'
                        ]
                    },
                    {
                        name: 'Without Seeing Summary Writing',
                        time: '~15 to 30 Min',
                        steps: [
                            'Carefully read any selected Topic or Editorial once with complete focus',
                            'Close the source and write the complete summary in your own English words without seeing'
                        ]
                    },
                    {
                        name: 'English Speaking Module',
                        time: '~15 to 20 Min',
                        steps: [
                            'Conduct guided Antigravity English Speaking Practice Session (Fluency, Articulation & Structured Delivery)',
                            'Note newly corrected spoken expressions, transitions, and pronunciation cues'
                        ]
                    }
                ]
            },
            {
                code: '02',
                title: 'CSE Foundation Class (Mandatory — Floor Rule)',
                weight: '25% (Mandatory)',
                estTime: '~4 hrs 10 min',
                dailyReportScope: 'Class Lecture • Class English Notes • Revision (Immediate Post-Class) • Current Affairs Programme (CAP)',
                categories: [
                    {
                        name: 'Class Lecture',
                        time: '~2.5–3 Hours',
                        steps: [
                            '5-minute rapid revision of previous class framework before starting lecture',
                            'Complete the full CSE Foundation Class lecture with active conceptual engagement'
                        ]
                    },
                    {
                        name: 'Class English Notes',
                        time: '~15 Min',
                        steps: [
                            'Organize, verify, and clean up Class English Notes with clear headings and UPSC syllabus linkages'
                        ]
                    },
                    {
                        name: 'Revision (Immediate Post-Class)',
                        time: '~15 Min',
                        steps: [
                            'Perform immediate same-day active recall of Class Lecture & English Notes to lock memory retention'
                        ]
                    },
                    {
                        name: 'Current Affairs Programme (CAP)',
                        time: '~1 Hour',
                        steps: [
                            'Complete daily Current Affairs Programme analysis & concise English notes',
                            'Revise previous day CAP key facts and attempt linked Satyamev Plus CAP Quiz where scheduled'
                        ]
                    }
                ]
            },
            {
                code: '03',
                title: 'Deep Self-Study',
                weight: '15%',
                estTime: '~2 Hours',
                dailyReportScope: '1 NCERT + Standard Book (Current Subject Only) • PT & Mains PYQs (Same Topic)',
                categories: [
                    {
                        name: '1 NCERT + Standard Book (Current Subject Only)',
                        time: '~1 Hour 30 Min',
                        steps: [
                            'Daily Revision: Quickly revise yesterday\'s highlighted pages of the active subject before reading new pages',
                            'Focused reading of 1 NCERT + 1 Standard Reference Book strictly aligned to the current running subject'
                        ]
                    },
                    {
                        name: 'PT & Mains PYQs (Same Topic)',
                        time: '~30 Min',
                        steps: [
                            'Solve Prelims (PT) Previous Year Questions from the exact same topic studied today',
                            'Review Mains PYQs on the same topic to internalize UPSC question framing and key dimensions'
                        ]
                    }
                ]
            },
            {
                code: '04',
                title: 'Answer Writing + Interview Practice',
                weight: '15%',
                estTime: '~1 Hour 30 Min',
                dailyReportScope: 'Answer Writing • Interview Practice • Personality Development',
                categories: [
                    {
                        name: 'Answer Writing',
                        time: '~40 Min',
                        steps: [
                            '2 Answer Writing (in your own English words) strictly inside a time-bounded 40-minute window',
                            'Log UPSC Paper, Word Limit & Total Marks in Daily Report; enter Obtained Marks within the 15-Day Window'
                        ]
                    },
                    {
                        name: 'Interview Practice',
                        time: '~30 Min',
                        steps: [
                            'Attend Interview Practice session (DAF, Opinion Formulation & Current Affairs Mock Q&A)',
                            'Make Important Keyword Notes, Structured Diagrams, or Balanced Opinion Diary entries'
                        ]
                    },
                    {
                        name: 'Personality Development',
                        time: '~20 Min',
                        steps: [
                            'Complete Antigravity Personality Development Session (Composure, Ethics, Communication & Officer Demeanor)',
                            'Record actionable Takeaways, Reflections, or Self-Improvement Notes in Diary'
                        ]
                    }
                ]
            },
            {
                code: '05',
                title: 'Mathematical Aptitude & Science',
                weight: '15%',
                estTime: '~2 Hours',
                dailyReportScope: 'Mathematical Aptitude (Sun/Mon/Wed/Fri Math + Reas HW • Tue/Thu/Sat Reas + Math HW) • Science (Daily)',
                categories: [
                    {
                        name: 'Science (Daily — DAY +1 Continuous Cycle)',
                        time: '~1 Hour',
                        steps: [
                            'Revision of Class Notes',
                            'Attend Science Lecture',
                            'Prepare Clean Fair Notes',
                            'Complete 30 Practice Quiz Questions on Satyamev Plus'
                        ]
                    },
                    {
                        name: 'Mathematics (Alternating 1-Hour Track with Reasoning)',
                        time: '1 Hour (Shared Track)',
                        dayBlocks: [
                            {
                                label: 'Day-1 (Lecture Day — Sunday, Monday, Wednesday, Friday)',
                                steps: [
                                    'Revision of Class Notes + Fair Notes',
                                    'Attend Mathematics Class Lecture',
                                    'Write Mathematics Class Notes',
                                    'Prepare Fair Notes'
                                ]
                            },
                            {
                                label: 'Day-2 (Practice / Homework Day — Tuesday, Thursday, Saturday)',
                                steps: [
                                    'Revision of Class Notes + Fair Notes',
                                    'Complete 20 Practice Quiz Questions on Satyamev Plus:',
                                ],
                                subBranches: [
                                    '15 Questions — Just Previous Class',
                                    '5 Questions — Combined in This Topic'
                                ]
                            }
                        ]
                    },
                    {
                        name: 'Reasoning (Alternating 1-Hour Track with Mathematics)',
                        time: '1 Hour (Shared Track)',
                        dayBlocks: [
                            {
                                label: 'Day-1 (Lecture Day — Tuesday, Thursday, Saturday)',
                                steps: [
                                    'Revision of Class Notes + Fair Notes',
                                    'Attend Reasoning Class Lecture',
                                    'Write Reasoning Class Notes',
                                    'Prepare Fair Notes'
                                ]
                            },
                            {
                                label: 'Day-2 (Practice / Homework Day — Sunday, Monday, Wednesday, Friday)',
                                steps: [
                                    'Revision of Class Notes + Fair Notes',
                                    'Complete 20 Practice Quiz Questions on Satyamev Plus:'
                                ],
                                subBranches: [
                                    '15 Questions — Just Previous Class',
                                    '5 Questions — Combined in This Topic'
                                ]
                            }
                        ]
                    }
                ]
            },
            {
                code: 'PGS',
                title: 'Project Golden Star (Supplementary Module 2 — Bottom of Daily Report)',
                weight: '0% (White Star Emblem)',
                estTime: '~30 min',
                dailyReportScope: 'Morning Sprint (~15m: Progress Audit & Start Loops) • Evening Sprint (~15m: Full Review, Discussion & Improvement)',
                categories: [
                    {
                        name: 'Morning Sprint — Progress Report Check & Start Day Loops',
                        time: '~15 Min',
                        steps: [
                            'Inspect previous progress report, pending mandatory gates & active synchronized goals',
                            'Initialize all active execution loops for the day cleanly so work starts without friction'
                        ]
                    },
                    {
                        name: 'Evening Sprint — Complete Review, Discussion & Improvement',
                        time: '~15 Min',
                        steps: [
                            'Audit every completed & incomplete loop from the day honestly',
                            'Hold focused self-discussion / reflection and record concrete improvements for the next cycle',
                            'Completing both Morning (15m) + Evening (15m) = 30 Min awards 1 Radiant White Star Emblem (+25 Mandate Pts)'
                        ]
                    }
                ]
            }
        ],
        revisionProtocol: {
            daily: [
                'Every subject begins with mandatory same-subject revision (Printed Notes in English, Immediate Post-Class Recall in CSE Foundation, Yesterday\'s Highlighted Pages in Deep Self-Study, and Class + Fair Notes in Science, Mathematics & Reasoning).',
                'Log key study topics in Daily Report so the Spaced Repetition engine automatically surfaces 1-day, 3-day, 7-day, and 21-day revision reminders.'
            ],
            weekly: [
                'Dedicated Weekly Revision Audit (Every Sunday): Review all topics logged Monday–Saturday across Modules 01–05.',
                'Re-attempt all incorrect or marked questions from the week\'s Satyamev Plus Practice Register.',
                'Re-read all weekly Answer Writing copies, Interview keyword diagrams, and Personality Development diary takeaways.',
                'Verify completion status of active Short-Term Goals and recalibrate next week\'s targets.'
            ],
            monthly: [
                'Dedicated Monthly Revision Consolidation (Final 2 Days of Every Month): Full chapter-level revision of NCERT + Standard Book + CSE Foundation Class notes covered during the month.',
                'Audit Monthly Satyamev Plus accuracy graphs across English, Science, Mathematics, Reasoning, CAP, and PYQs.',
                'Review Long-Term Goal milestones, backlog clearance, and monthly mandatory compliance rate.'
            ]
        },
        goalSyncProtocol: [
            'Long-Term Goals (3–12 Months): Define major syllabus completions, UPSC Prelims/Mains milestones, and score benchmarks inside the Goals & Revision Hub.',
            'Short-Term Goals (Weekly / Bi-Weekly / Monthly): Break every Long-Term Goal into concrete subject-wise chapter & quiz targets linked to Modules 01–05.',
            'Daily Report Synchronization: Every Daily Report topic entry automatically feeds into the synchronized Weekly/Monthly Revision Checklist and updates active goal progress tracking.'
        ],
        warModeRule: {
            title: 'GENERAL RULE: OPPOSITE REACTION & EGO ENERGY DIVERT TO WAR MODE',
            statement: 'After certain hostile, demeaning, or provocative social actions, never break your morale, never waste time in arguments, and never seek petty retaliation. Execute the OPPOSITE REACTION: immediately channel 100% of your ego energy into War-Level Focus and Discipline to complete Today\'s Daily Report to 100% (or near 100%). Answer every provocation exclusively through undeniable execution and success.',
            triggers: [
                {
                    heading: '1. Hostile Enemy Presence / Provocative Look',
                    detail: 'Whenever an adversary stares, intimidates, or deliberately displays presence intended to disturb your peace of mind.'
                },
                {
                    heading: '2. Shrinking / Suspicious Environment',
                    detail: 'Whenever your surrounding environment turns cold, suspicious, manipulative, or subtly hostile.'
                },
                {
                    heading: '3. Gossip & Demeaning Talk',
                    detail: 'Whenever anyone gossips about you, mocks your preparation, or attempts to pull down your confidence.'
                },
                {
                    heading: '4. Neighbour / Adversary Preparing for Conflict',
                    detail: 'Whenever a neighbour or opponent attempts to provoke an argument, confrontation, or distraction.'
                }
            ],
            actionSteps: [
                'Hold absolute external composure — zero verbal escalation, zero wasted emotional engagement.',
                'Convert the adrenaline and ego trigger instantaneously into deep-work War Mode on the current pending Study Module.',
                'Aim aggressively for 100% Daily Report completion plus full Satyamev Plus quiz execution for that day.',
                'Record the triumph in Night Closure — let measurable progress be the permanent answer.'
            ]
        },
        amendments: [
            {
                id: 'AMD-01',
                date: '22 December 2026',
                section: 'All Modules & General Rule',
                summary: 'Enacted Official Subject Code of Conduct v2.0: Reordered Daily Report (EX + 01–05), added English Speaking Module & Personality Development, embedded Daily/Weekly/Monthly Revision, Goal Sync, Satyamev Plus Quiz Quotas, and War Mode Opposite Reaction Rule.'
            }
        ]
    };
}

function getSubjectCodeData() {
    if (scActiveEdition === 'v3') {
        if (!portalDB.subjectCodeV3 || !Array.isArray(portalDB.subjectCodeV3.modules)) {
            portalDB.subjectCodeV3 = buildStudyCodeV3Data();
        }
        return portalDB.subjectCodeV3;
    }
    if (!portalDB.subjectCode || !Array.isArray(portalDB.subjectCode.modules)) {
        portalDB.subjectCode = buildDefaultSubjectCodeData();
    } else if (!portalDB.subjectCode.modules.some(m => m && m.code === 'PGS')) {
        const defPgs = buildDefaultSubjectCodeData().modules.find(m => m.code === 'PGS');
        if (defPgs) portalDB.subjectCode.modules.push(defPgs);
    }
    return portalDB.subjectCode;
}

function setSubjectCodeEdition(ed) {
    scActiveEdition = (ed === 'v2') ? 'v2' : 'v3';
    scAmendmentPanelOpen = false;
    const mount = document.getElementById('subject-code-mount');
    if (mount) renderSubjectCodeDocument(mount);
}

function toRomanLower(n) {
    const map = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii'];
    return map[n - 1] || String(n);
}

async function renderSubjectCodeView(container) {
    const target = container || document.getElementById('main-content');
    await mountViewTemplate(target, 'subject-code.html');
    const mount = document.getElementById('subject-code-mount') || target;
    renderSubjectCodeDocument(mount);
}

function scrollToSubjectCodeSection(elId) {
    const el = document.getElementById(elId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function toggleSubjectCodeAmendmentPanel() {
    scAmendmentPanelOpen = !scAmendmentPanelOpen;
    const mount = document.getElementById('subject-code-mount');
    if (mount) renderSubjectCodeDocument(mount);
}

function setSubjectCodeLayout(mode) {
    scLayoutMode = mode;
    const mount = document.getElementById('subject-code-mount');
    if (mount) renderSubjectCodeDocument(mount);
}

function deleteSubjectCodeStep(modIdx, catIdx, stepIdx) {
    const data = getSubjectCodeData();
    const mod = data.modules && data.modules[modIdx];
    const cat = mod && mod.categories && mod.categories[catIdx];
    if (!cat || !Array.isArray(cat.steps)) return;
    const removed = cat.steps[stepIdx];
    if (!window.confirm(`Remove step "${removed}" from ${mod.code}. ${mod.title} → ${cat.name}?`)) return;
    cat.steps.splice(stepIdx, 1);
    const nextNum = (data.amendments ? data.amendments.length : 0) + 1;
    data.amendments.push({
        id: `AMD-${String(nextNum).padStart(2, '0')}`,
        date: formatDisplayDate(getRealTodayStr()),
        section: `${mod.code}. ${mod.title} → ${cat.name}`,
        summary: `Removed step: "${removed}"`
    });
    data.version = `v2.${nextNum}`;
    saveDB(false);
    const mount = document.getElementById('subject-code-mount');
    if (mount) renderSubjectCodeDocument(mount);
    showToast(`Step removed & logged in Amendment Register (${data.version}) ✓`);
}

function renderSubjectCodeDocument(mount) {
    const data = getSubjectCodeData();

    mount.innerHTML = `
        <div class="sc-doc-shell">
            <!-- CLEAN TOP TOOLBAR (HIDDEN IN PRINT) -->
            <div class="sc-toolbar no-print">
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <button type="button" class="btn btn-outline btn-sm" onclick="renderTab('home')">
                        <span class="material-symbols-outlined">arrow_back</span> Home
                    </button>
                    <button type="button" class="btn btn-outline btn-sm" onclick="openTodayDailyReport()">
                        <span class="material-symbols-outlined">fact_check</span> Daily Report
                    </button>
                    <button type="button" class="btn btn-outline btn-sm" onclick="renderTab('satyamev_plus')">
                        <span class="material-symbols-outlined">quiz</span> Satyamev Plus
                    </button>
                </div>
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <div class="chip-row" style="margin:0;">
                        <button type="button" class="select-chip ${scActiveEdition === 'v3' ? 'active' : ''}" onclick="setSubjectCodeEdition('v3')">New Study Code (31 Dec)</button>
                        <button type="button" class="select-chip ${scActiveEdition === 'v2' ? 'active' : ''}" onclick="setSubjectCodeEdition('v2')">Previous Code (v2.0 Archive)</button>
                    </div>
                    <div class="chip-row" style="margin:0;">
                        <button type="button" class="select-chip ${scLayoutMode === 'flowchart' ? 'active' : ''}" onclick="setSubjectCodeLayout('flowchart')">Branch Flowchart</button>
                        <button type="button" class="select-chip ${scLayoutMode === 'list' ? 'active' : ''}" onclick="setSubjectCodeLayout('list')">Compact List</button>
                    </div>
                    <button type="button" class="btn ${scAmendmentPanelOpen ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="toggleSubjectCodeAmendmentPanel()">
                        <span class="material-symbols-outlined">edit_document</span> ${scAmendmentPanelOpen ? 'Close Amendment Editor' : 'Amend / Edit Code'}
                    </button>
                    <button type="button" class="btn btn-primary btn-sm" onclick="triggerHDPrint()">
                        <span class="material-symbols-outlined">print</span> Print / Save B&amp;W PDF
                    </button>
                </div>
            </div>

            <!-- QUICK SECTION INDEX BAR (HIDDEN IN PRINT) -->
            <div class="sc-index-bar no-print">
                <button type="button" class="sc-index-btn" onclick="scrollToSubjectCodeSection('sc-part-1')">I. Daily Sequence</button>
                <button type="button" class="sc-index-btn" onclick="scrollToSubjectCodeSection('sc-part-2')">II. Modules (${scActiveEdition === 'v3' ? 'EX &amp; 01–08' : 'EX &amp; 01–05'})</button>
                <button type="button" class="sc-index-btn" onclick="scrollToSubjectCodeSection('sc-part-3')">III. Revision Modules</button>
                <button type="button" class="sc-index-btn" onclick="scrollToSubjectCodeSection('sc-part-4')">IV. Goals Sync</button>
                <button type="button" class="sc-index-btn" onclick="scrollToSubjectCodeSection('sc-part-5')">V. War Mode Rule</button>
                <button type="button" class="sc-index-btn" onclick="scrollToSubjectCodeSection('sc-part-6')">VI. Amendments</button>
            </div>

            <!-- INLINE AMENDMENT & EDIT DRAWER (HIDDEN IN PRINT) -->
            ${scAmendmentPanelOpen ? buildSubjectCodeAmendmentDrawer(data) : ''}

            <!-- PURE BLACK & WHITE PRINTABLE PDF SHEET -->
            <article class="sc-bw-paper" id="subject-code-printable-sheet">
                <header class="sc-bw-header">
                    <div class="sc-bw-eyebrow">Universal Mandate Portal — Official Standard Operating Manual</div>
                    <h1 class="sc-bw-title">${escHtml(data.documentTitle)}</h1>
                    <p class="sc-bw-subtitle">${escHtml(data.documentSubtitle)}</p>
                    <div class="sc-bw-meta-row">
                        <span>Version: ${escHtml(data.version)}</span>
                        <span>|</span>
                        <span>Effective From: ${escHtml(data.effectiveDate)}</span>
                        <span>|</span>
                        <span>Amendments Recorded: ${(data.amendments || []).length}</span>
                    </div>
                </header>

                <!-- PART I: DAILY SEQUENCE & TIME ALLOCATION TABLE -->
                <section class="sc-bw-section" id="sc-part-1">
                    <h2 class="sc-bw-part-heading">Part I — Daily Report Sequence &amp; Estimated Time Schedule</h2>
                    <p style="font-size:0.82rem; color:#222222; margin:0 0 10px 0;">
                        <strong>Scope Distinction:</strong> The <em>Daily Report</em> displays only the concise top-level module &amp; category names (above the execution arrow) to keep daily logging fast and uncluttered. This <em>Subject Code</em> defines the exact step-by-step execution protocol (below each arrow) required to genuinely complete every category.
                    </p>
                    <div class="sc-bw-table-wrap">
                        <table class="sc-bw-table">
                            <thead>
                                <tr>
                                    <th style="width:58px;">Code</th>
                                    <th>Module Title</th>
                                    <th style="width:125px;">Weightage</th>
                                    <th style="width:125px;">Est. Time</th>
                                    <th>Daily Report Categories (Concise View)</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${data.modules.map(m => `
                                    <tr>
                                        <td><strong>${escHtml(m.code)}</strong></td>
                                        <td><strong>${escHtml(m.title)}</strong></td>
                                        <td>${escHtml(m.weight)}</td>
                                        <td>${escHtml(m.estTime)}</td>
                                        <td>${escHtml(m.dailyReportScope)}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                            <tfoot>
                                <tr>
                                    <td colspan="2">${escHtml(data.totalAllocationFooter || 'TOTAL DAILY MANDATE ALLOCATION (1 Supplementary + 5 Study Modules)')}</td>
                                    <td>100.00% (Pass ≥ 40%)</td>
                                    <td>${escHtml(data.totalTimeFooter || '~13 hrs (1h 10m EX + 11h 50m Study)')}</td>
                                    <td>${escHtml(data.mandatoryFooter || 'Mandatory: EX Min 10% (Incl. Boxing 5% + SC 1%) & 02 CSE Foundation 25%')}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                    ${data.scrCharter ? `
                    <div class="sc-bw-rule-box" style="margin-top:12px;">
                        <h4>${escHtml(data.scrCharter.title)}</h4>
                        <ul>
                            ${(data.scrCharter.steps || []).map(st => `<li>${escHtml(st)}</li>`).join('')}
                        </ul>
                    </div>` : ''}
                </section>

                <!-- PART II: DETAILED MODULE-BY-MODULE EXECUTION CODE -->
                <section class="sc-bw-section" id="sc-part-2">
                    <h2 class="sc-bw-part-heading">Part II — Module-by-Module Execution Code (Detailed SOP)</h2>
                    ${data.modules.map((m, mIdx) => `
                        <div class="sc-bw-module">
                            ${scLayoutMode === 'flowchart' ? `
                                <div class="sc-bw-tree-root">
                                    <div class="sc-bw-tree-box">
                                        ${escHtml(m.code)}. ${escHtml(m.title)} &nbsp;|&nbsp; ${escHtml(m.weight)} &nbsp;|&nbsp; ${escHtml(m.estTime)}
                                    </div>
                                    <div class="sc-bw-tree-stem"></div>
                                </div>
                                <div class="sc-bw-branch-grid">
                                    ${(m.categories || []).map((cat, cIdx) => `
                                        <div class="sc-bw-branch-col">
                                            <div class="sc-bw-branch-head">
                                                <div class="sc-bw-cat-name">${escHtml(cat.name)}</div>
                                                <div class="sc-bw-cat-time">[ ${escHtml(cat.time)} ]</div>
                                            </div>
                                            <div class="sc-bw-branch-arrow">↓</div>
                                            ${Array.isArray(cat.steps) && cat.steps.length > 0 ? `
                                                <ul class="sc-bw-steps-list" style="padding-left:2px;">
                                                    ${cat.steps.map((st, idx) => `
                                                        <li>
                                                            <span class="sc-bw-roman">(${toRomanLower(idx + 1)})</span>${escHtml(st)}
                                                            ${scAmendmentPanelOpen ? `<button type="button" class="sc-bw-step-del-btn no-print" onclick="deleteSubjectCodeStep(${mIdx}, ${cIdx}, ${idx})" title="Remove step">×</button>` : ''}
                                                        </li>
                                                    `).join('')}
                                                </ul>
                                            ` : ''}
                                            ${Array.isArray(cat.dayBlocks) && cat.dayBlocks.length > 0 ? cat.dayBlocks.map(db => `
                                                <div class="sc-bw-day-group">
                                                    <div class="sc-bw-day-label">${escHtml(db.label)}</div>
                                                    <ul class="sc-bw-steps-list" style="padding-left:2px;">
                                                        ${(db.steps || []).map((st, idx) => `
                                                            <li><span class="sc-bw-roman">(${toRomanLower(idx + 1)})</span>${escHtml(st)}</li>
                                                        `).join('')}
                                                    </ul>
                                                    ${Array.isArray(db.subBranches) && db.subBranches.length > 0 ? `
                                                        <div class="sc-bw-subbranch" style="margin-left:10px;">
                                                            ${db.subBranches.map(sb => `<div>↳ ${escHtml(sb)}</div>`).join('')}
                                                        </div>
                                                    ` : ''}
                                                </div>
                                            `).join('') : ''}
                                        </div>
                                    `).join('')}
                                </div>
                            ` : `
                                <div class="sc-bw-module-head">
                                    <h3 class="sc-bw-module-title">${escHtml(m.code)}. ${escHtml(m.title)}</h3>
                                    <span class="sc-bw-module-meta">${escHtml(m.weight)} &nbsp;|&nbsp; Est. Time: ${escHtml(m.estTime)}</span>
                                </div>
                                <div class="sc-bw-categories">
                                    ${(m.categories || []).map((cat, cIdx) => `
                                        <div class="sc-bw-cat-block">
                                            <div class="sc-bw-cat-top">
                                                <span class="sc-bw-cat-name">${escHtml(cat.name)}</span>
                                                <span class="sc-bw-cat-time">[ ${escHtml(cat.time)} ]</span>
                                            </div>
                                            <div class="sc-bw-arrow-divider">
                                                <span class="sc-bw-arrow-glyph">↓</span>
                                                <span>EXECUTION PROTOCOL</span>
                                            </div>
                                            ${Array.isArray(cat.steps) && cat.steps.length > 0 ? `
                                                <ul class="sc-bw-steps-list">
                                                    ${cat.steps.map((st, idx) => `
                                                        <li>
                                                            <span class="sc-bw-roman">(${toRomanLower(idx + 1)})</span>${escHtml(st)}
                                                            ${scAmendmentPanelOpen ? `<button type="button" class="sc-bw-step-del-btn no-print" onclick="deleteSubjectCodeStep(${mIdx}, ${cIdx}, ${idx})" title="Remove step">×</button>` : ''}
                                                        </li>
                                                    `).join('')}
                                                </ul>
                                            ` : ''}
                                            ${Array.isArray(cat.dayBlocks) && cat.dayBlocks.length > 0 ? cat.dayBlocks.map(db => `
                                                <div class="sc-bw-day-group">
                                                    <div class="sc-bw-day-label">${escHtml(db.label)}</div>
                                                    <ul class="sc-bw-steps-list">
                                                        ${(db.steps || []).map((st, idx) => `
                                                            <li><span class="sc-bw-roman">(${toRomanLower(idx + 1)})</span>${escHtml(st)}</li>
                                                        `).join('')}
                                                    </ul>
                                                    ${Array.isArray(db.subBranches) && db.subBranches.length > 0 ? `
                                                        <div class="sc-bw-subbranch">
                                                            ${db.subBranches.map(sb => `<div>↳ ${escHtml(sb)}</div>`).join('')}
                                                        </div>
                                                    ` : ''}
                                                </div>
                                            `).join('') : ''}
                                        </div>
                                    `).join('')}
                                </div>
                            `}
                        </div>
                    `).join('')}
                </section>

                <!-- PART III: DAILY, WEEKLY & MONTHLY REVISION MODULES -->
                <section class="sc-bw-section" id="sc-part-3">
                    <h2 class="sc-bw-part-heading">Part III — Revision Architecture (Daily, Weekly &amp; Monthly Modules)</h2>
                    <div class="sc-bw-rule-box">
                        <h4>1. Daily Revision Module (Embedded in Every Subject)</h4>
                        <ul>
                            ${(data.revisionProtocol.daily || []).map(item => `<li>${escHtml(item)}</li>`).join('')}
                        </ul>
                    </div>
                    <div class="sc-bw-rule-box">
                        <h4>2. Weekly Revision Module (End-of-Week Consolidation)</h4>
                        <ul>
                            ${(data.revisionProtocol.weekly || []).map(item => `<li>${escHtml(item)}</li>`).join('')}
                        </ul>
                    </div>
                    <div class="sc-bw-rule-box">
                        <h4>3. Monthly Revision Module (Month-End Synthesis)</h4>
                        <ul>
                            ${(data.revisionProtocol.monthly || []).map(item => `<li>${escHtml(item)}</li>`).join('')}
                        </ul>
                    </div>
                </section>

                <!-- PART IV: TOPICS, SHORT-TERM & LONG-TERM GOALS SYNCHRONIZATION -->
                <section class="sc-bw-section" id="sc-part-4">
                    <h2 class="sc-bw-part-heading">Part IV — Topics, Short-Term &amp; Long-Term Goals Synchronization</h2>
                    <div class="sc-bw-rule-box">
                        <h4>Synchronization Charter (Goals ↔ Daily Report ↔ Revision)</h4>
                        <ul>
                            ${(data.goalSyncProtocol || []).map(item => `<li>${escHtml(item)}</li>`).join('')}
                        </ul>
                    </div>
                </section>

                <!-- PART V: GENERAL RULE — OPPOSITE REACTION & EGO ENERGY DIVERT TO WAR MODE -->
                <section class="sc-bw-section" id="sc-part-5">
                    <h2 class="sc-bw-part-heading">Part V — General Rule of Conduct (Mental Sovereignty &amp; War Mode)</h2>
                    <div class="sc-bw-war-banner">
                        <h3 class="sc-bw-war-title">${escHtml(data.warModeRule.title)}</h3>
                        <p style="font-size:0.86rem; font-weight:600; color:#000000; margin:0 0 10px 0;">
                            ${escHtml(data.warModeRule.statement)}
                        </p>
                        <div class="sc-bw-arrow-divider" style="margin-bottom:8px;">
                            <span class="sc-bw-arrow-glyph">↓</span>
                            <span>ACTIVATED TRIGGER CONDITIONS (CERTAIN ACTIONS)</span>
                        </div>
                        <div class="sc-bw-trigger-grid">
                            ${(data.warModeRule.triggers || []).map(t => `
                                <div class="sc-bw-trigger-item">
                                    <strong>${escHtml(t.heading)}</strong><br>
                                    <span>${escHtml(t.detail)}</span>
                                </div>
                            `).join('')}
                        </div>
                        <div class="sc-bw-arrow-divider" style="margin-top:10px;">
                            <span class="sc-bw-arrow-glyph">↓</span>
                            <span>IMMEDIATE WAR MODE EXECUTION PROTOCOL</span>
                        </div>
                        <ul class="sc-bw-steps-list">
                            ${(data.warModeRule.actionSteps || []).map((st, idx) => `
                                <li><span class="sc-bw-roman">(${toRomanLower(idx + 1)})</span>${escHtml(st)}</li>
                            `).join('')}
                        </ul>
                    </div>
                </section>

                <!-- PART VI: OFFICIAL AMENDMENT REGISTER -->
                <section class="sc-bw-section" id="sc-part-6">
                    <h2 class="sc-bw-part-heading">Part VI — Official Amendment Register</h2>
                    <div class="sc-bw-table-wrap">
                        <table class="sc-bw-table">
                            <thead>
                                <tr>
                                    <th style="width:90px;">Ref. ID</th>
                                    <th style="width:140px;">Date</th>
                                    <th style="width:190px;">Section Amended</th>
                                    <th>Summary of Amendment</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${(data.amendments || []).map(am => `
                                    <tr>
                                        <td><strong>${escHtml(am.id)}</strong></td>
                                        <td>${escHtml(am.date)}</td>
                                        <td>${escHtml(am.section)}</td>
                                        <td>${escHtml(am.summary)}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </section>

                <footer class="sc-bw-doc-footer">
                    <span>Universal Mandate Portal — Official Subject Code of Conduct (${escHtml(data.version)})</span>
                    <span>Printed / Generated: ${formatDisplayDate(getRealTodayStr())}</span>
                </footer>
            </article>
        </div>
    `;
}

function buildSubjectCodeAmendmentDrawer(data) {
    return `
        <div class="sc-amend-drawer no-print">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                <div>
                    <h3>Amend Subject Code of Conduct</h3>
                    <p class="muted-sub" style="margin:0;">Append a new SOP step to any module/category, update a module's estimated time, or record an official amendment. All edits sync to Cloud automatically.</p>
                </div>
                <button type="button" class="btn btn-danger-outline btn-sm" onclick="resetSubjectCodeToDefault()">
                    <span class="material-symbols-outlined">restart_alt</span> Restore Baseline Code
                </button>
            </div>

            <div class="sc-amend-form-grid">
                <div>
                    <label class="field-label" for="sc-amd-target">Target Module *</label>
                    <select id="sc-amd-target" class="form-select" onchange="populateSubjectCodeCategorySelect()">
                        ${data.modules.map((m, idx) => `<option value="mod_${idx}">${escHtml(m.code)}. ${escHtml(m.title)}</option>`).join('')}
                        <option value="rev_daily">Part III — Daily Revision Module</option>
                        <option value="rev_weekly">Part III — Weekly Revision Module</option>
                        <option value="rev_monthly">Part III — Monthly Revision Module</option>
                        <option value="goals_sync">Part IV — Goal Synchronization Charter</option>
                        <option value="war_mode">Part V — War Mode Execution Step</option>
                    </select>
                </div>
                <div id="sc-amd-cat-wrap">
                    <label class="field-label" for="sc-amd-cat">Sub-Category (For Modules)</label>
                    <select id="sc-amd-cat" class="form-select">
                        ${(data.modules[0].categories || []).map((c, idx) => `<option value="${idx}">${escHtml(c.name)}</option>`).join('')}
                    </select>
                </div>
                <div>
                    <label class="field-label" for="sc-amd-time">Update Estimated Time (Optional)</label>
                    <input type="text" id="sc-amd-time" class="form-input" placeholder="e.g., ~2 hrs 15 min">
                </div>
            </div>

            <div style="margin-top:10px;">
                <label class="field-label" for="sc-amd-step">New Execution Step / Clause Text (Optional)</label>
                <input type="text" id="sc-amd-step" class="form-input" placeholder="e.g., Solve 10 additional Vocabulary PYQs from previous 5 years...">
            </div>

            <div style="margin-top:10px;">
                <label class="field-label" for="sc-amd-summary">Amendment Register Note *</label>
                <input type="text" id="sc-amd-summary" class="form-input" placeholder="Brief official note describing this amendment...">
            </div>

            <div style="margin-top:12px; display:flex; justify-content:flex-end; gap:8px; flex-wrap:wrap;">
                <button type="button" class="btn btn-outline btn-sm" onclick="toggleSubjectCodeAmendmentPanel()">Cancel</button>
                <button type="button" class="btn btn-primary btn-sm" onclick="applySubjectCodeAmendment()">
                    <span class="material-symbols-outlined">verified</span> Enact &amp; Save Amendment
                </button>
            </div>
        </div>
    `;
}

function populateSubjectCodeCategorySelect() {
    const data = getSubjectCodeData();
    const targetVal = (document.getElementById('sc-amd-target') || {}).value || '';
    const catWrap = document.getElementById('sc-amd-cat-wrap');
    const catSel = document.getElementById('sc-amd-cat');
    if (!catWrap || !catSel) return;

    if (targetVal.startsWith('mod_')) {
        const idx = parseInt(targetVal.replace('mod_', ''), 10);
        const mod = data.modules[idx];
        catWrap.style.display = '';
        catSel.innerHTML = (mod && mod.categories ? mod.categories : [])
            .map((c, i) => `<option value="${i}">${escHtml(c.name)}</option>`)
            .join('');
    } else {
        catWrap.style.display = 'none';
    }
}

function applySubjectCodeAmendment() {
    const data = getSubjectCodeData();
    const targetVal = (document.getElementById('sc-amd-target') || {}).value || '';
    const catIdx = parseInt((document.getElementById('sc-amd-cat') || {}).value, 10) || 0;
    const newTime = ((document.getElementById('sc-amd-time') || {}).value || '').trim();
    const newStep = ((document.getElementById('sc-amd-step') || {}).value || '').trim();
    const summary = ((document.getElementById('sc-amd-summary') || {}).value || '').trim();

    if (!summary) {
        showToast('Please enter a brief Amendment Register Note.');
        return;
    }
    if (!newTime && !newStep) {
        showToast('Enter either a New Execution Step / Clause or an Updated Estimated Time.');
        return;
    }

    let sectionLabel = 'General Code';
    if (targetVal.startsWith('mod_')) {
        const mIdx = parseInt(targetVal.replace('mod_', ''), 10);
        const mod = data.modules[mIdx];
        if (mod) {
            sectionLabel = `${mod.code}. ${mod.title}`;
            if (newTime) mod.estTime = newTime;
            if (newStep && mod.categories && mod.categories[catIdx]) {
                const cat = mod.categories[catIdx];
                if (!Array.isArray(cat.steps)) cat.steps = [];
                cat.steps.push(newStep);
                sectionLabel += ` → ${cat.name}`;
            }
        }
    } else if (targetVal === 'rev_daily' && newStep) {
        data.revisionProtocol.daily.push(newStep);
        sectionLabel = 'Part III — Daily Revision';
    } else if (targetVal === 'rev_weekly' && newStep) {
        data.revisionProtocol.weekly.push(newStep);
        sectionLabel = 'Part III — Weekly Revision';
    } else if (targetVal === 'rev_monthly' && newStep) {
        data.revisionProtocol.monthly.push(newStep);
        sectionLabel = 'Part III — Monthly Revision';
    } else if (targetVal === 'goals_sync' && newStep) {
        data.goalSyncProtocol.push(newStep);
        sectionLabel = 'Part IV — Goal Synchronization';
    } else if (targetVal === 'war_mode' && newStep) {
        data.warModeRule.actionSteps.push(newStep);
        sectionLabel = 'Part V — War Mode Rule';
    }

    const nextNum = (data.amendments ? data.amendments.length : 0) + 1;
    if (!Array.isArray(data.amendments)) data.amendments = [];
    data.amendments.push({
        id: `AMD-${String(nextNum).padStart(2, '0')}`,
        date: formatDisplayDate(getRealTodayStr()),
        section: sectionLabel,
        summary
    });
    const minorVer = nextNum;
    data.version = `v2.${minorVer}`;

    saveDB(false);
    scAmendmentPanelOpen = false;
    const mount = document.getElementById('subject-code-mount');
    if (mount) renderSubjectCodeDocument(mount);
    showToast(`Subject Code Amended (${data.version}) & Synced ✓`);
}

function resetSubjectCodeToDefault() {
    const label = scActiveEdition === 'v3' ? 'New Study Code v3.0 (31 Dec 2026)' : 'Previous Subject Code v2.0 (22 Dec 2026)';
    const ok = window.confirm(`Restore ${label} to its official baseline? Custom amendments will be cleared.`);
    if (!ok) return;
    if (scActiveEdition === 'v3') {
        portalDB.subjectCodeV3 = buildStudyCodeV3Data();
    } else {
        portalDB.subjectCode = buildDefaultSubjectCodeData();
    }
    saveDB(false);
    scAmendmentPanelOpen = false;
    const mount = document.getElementById('subject-code-mount');
    if (mount) renderSubjectCodeDocument(mount);
    showToast(`${label} Restored to Official Baseline ✓`);
}
