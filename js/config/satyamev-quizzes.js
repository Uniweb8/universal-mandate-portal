/* ==========================================================================
   js/config/satyamev-quizzes.js — Satyamev Plus Subject Registry & Quiz Sets
   --------------------------------------------------------------------------
   ANTIGRAVITY / GEMINI QUICK-APPEND GUIDE:
   To add a new Topic Practice Quiz Set for any date/subject, append an entry
   to SATYAMEV_QUIZ_SETS below with:
     {
       id: 'sp_<subject>_<YYYYMMDD>_<slug>',
       subjectId: 'english' | 'science' | 'mathematics' | 'reasoning' | 'cse_cap' | 'deep_pyq',
       date: 'YYYY-MM-DD',
       topic: 'Exact Topic Heading',
       subtitle: 'Short chapter/scope line',
       difficulty: 'Standard' | 'UPSC Prelims' | 'CSAT / SSC',
       recommendedMin: 15,
       questions: [
         { q: '...', options: ['A','B','C','D'], answer: 0, explanation: '...', subtag: '...' }
       ]
     }
   ========================================================================== */

const SATYAMEV_SUBJECTS = [
    {
        id: 'english',
        name: 'English',
        shortTitle: 'English Practice Hub',
        moduleCode: '01',
        moduleTag: 'Module 01 • English & Editorial Analysis',
        dailyQuota: '15 Questions / Day',
        quotaRule: 'Complete 15 Practice Quiz Questions daily after English Lecture & Highlighted Printed Notes.',
        icon: 'menu_book',
        accent: '#0B5ED7',
        softBg: '#EFF6FF',
        border: '#BFDBFE'
    },
    {
        id: 'science',
        name: 'Science',
        shortTitle: 'General Science Lab',
        moduleCode: '05',
        moduleTag: 'Module 05 • Mathematical Aptitude & Science',
        dailyQuota: '30 Questions / Day',
        quotaRule: 'DAY +1 Continuous Cycle: Revision → Science Lecture → Fair Notes → 30 Practice Quiz Questions.',
        icon: 'science',
        accent: '#059669',
        softBg: '#ECFDF5',
        border: '#A7F3D0'
    },
    {
        id: 'mathematics',
        name: 'Mathematics',
        shortTitle: 'Mathematics Aptitude Lab',
        moduleCode: '05',
        moduleTag: 'Module 05 • Mathematical Aptitude & Science',
        dailyQuota: '20 Qs / Practice Day',
        quotaRule: 'Day-2 Practice Split (Tue/Thu/Sat): 15 Questions from Just Previous Class + 5 Combined Topic Questions.',
        icon: 'calculate',
        accent: '#D97706',
        softBg: '#FFFBEB',
        border: '#FDE68A'
    },
    {
        id: 'reasoning',
        name: 'Reasoning',
        shortTitle: 'Logical Reasoning Lab',
        moduleCode: '05',
        moduleTag: 'Module 05 • Mathematical Aptitude & Science',
        dailyQuota: '20 Qs / Practice Day',
        quotaRule: 'Day-2 Practice Split (Sun/Mon/Wed/Fri): 15 Questions from Just Previous Class + 5 Combined Topic Questions.',
        icon: 'psychology',
        accent: '#7C3AED',
        softBg: '#F5F3FF',
        border: '#DDD6FE'
    },
    {
        id: 'cse_cap',
        name: 'CSE Foundation & CAP',
        shortTitle: 'CSE Foundation & CAP Quiz',
        moduleCode: '02',
        moduleTag: 'Module 02 • CSE Foundation Class (Mandatory)',
        dailyQuota: '15–20 Qs / Set',
        quotaRule: 'UPSC CSE Prelims-grade Current Affairs Programme & Foundation Governance MCQs.',
        icon: 'account_balance',
        accent: '#0284C7',
        softBg: '#F0F9FF',
        border: '#BAE6FD'
    },
    {
        id: 'deep_pyq',
        name: 'Deep Self-Study PYQs',
        shortTitle: 'NCERT & UPSC PYQ Vault',
        moduleCode: '03',
        moduleTag: 'Module 03 • Deep Self-Study',
        dailyQuota: '15–20 Qs / Topic',
        quotaRule: 'Same-Topic PT & Mains PYQ Conceptual Sets synchronized with NCERT + Standard Book chapters.',
        icon: 'history_edu',
        accent: '#0D9488',
        softBg: '#F0FDFA',
        border: '#99F6E4'
    },
    {
        id: 'speaking_personality',
        name: 'Speaking & Personality Lab',
        shortTitle: 'English Speaking & Personality',
        moduleCode: '01 & 04',
        moduleTag: 'Modules 01 & 04 • Speaking + Personality Devl.',
        dailyQuota: 'Daily Drills + Scenarios',
        quotaRule: 'Antigravity English Speaking Impromptu Drills (2m Timer + 5 Hard Word Pronunciations) & Officer Personality Development MCQs.',
        icon: 'record_voice_over',
        accent: '#E11D48',
        softBg: '#FFF1F2',
        border: '#FECDD3'
    }
];

const SATYAMEV_SPEAKING_DRILLS = [
    {
        id: 'spk_1',
        date: '2026-12-25',
        topic: 'Should India prioritise manufacturing-led growth or high-value services to absorb its demographic dividend?',
        category: 'Editorial Opinion',
        durationSec: 120,
        prepPoints: [
            'Contrast large-scale job absorption in labour-intensive manufacturing with export resilience of IT, GCCs, and high-value services.',
            'Highlight structural bottlenecks in manufacturing—logistics costs, MSME credit access, and skilling gaps—alongside PLI incentives.',
            'Conclude with a balanced dual-engine strategy linking domestic manufacturing value chains with digital/design-led service exports.'
        ],
        hardWords: [
            { word: 'demographic dividend', pronunciation: '/ˌdɛm.əˈɡræf.ɪk ˈdɪv.ɪ.dɛnd/', meaning: 'Economic growth potential from a rising working-age population share' },
            { word: 'deindustrialisation', pronunciation: '/ˌdiː.ɪnˌdʌs.tri.ə.laɪˈzeɪ.ʃən/', meaning: 'Decline in the share of manufacturing output and employment' },
            { word: 'ancillary', pronunciation: '/ænˈsɪl.ər.i/', meaning: 'Providing necessary support to primary industrial operations' },
            { word: 'remuneration', pronunciation: '/rɪˌmjuː.nəˈreɪ.ʃən/', meaning: 'Formal financial compensation paid for work or service' },
            { word: 'synergistic', pronunciation: '/ˌsɪn.əˈdʒɪs.tɪk/', meaning: 'Combined interaction producing greater impact than the sum of parts' }
        ]
    },
    {
        id: 'spk_2',
        date: '2026-12-25',
        topic: 'How can District Collectors balance rapid infrastructure delivery with meaningful Gram Sabha consultation?',
        category: 'DAF & Governance',
        durationSec: 120,
        prepPoints: [
            'Ground the approach in the 73rd Amendment & PESA mandate, viewing consultation as democratic legitimacy rather than delay.',
            'Use early vernacular blueprint disclosure, fixed consultation calendars, and transparent social-impact hearings.',
            'Show how upfront community buy-in prevents litigation, land disputes, and execution cost overruns.'
        ],
        hardWords: [
            { word: 'subsidiarity', pronunciation: '/səbˌsɪd.iˈær.ə.ti/', meaning: 'Principle that decisions belong at the most local competent level' },
            { word: 'acquiescence', pronunciation: '/ˌæk.wiˈɛs.əns/', meaning: 'Reluctant acceptance without protest rather than genuine consent' },
            { word: 'expedite', pronunciation: '/ˈɛk.spə.daɪt/', meaning: 'Make an administrative process happen faster and smoothly' }
        ]
    },
    {
        id: 'spk_3',
        date: '2026-12-25',
        topic: 'As SDM, you find a flood-relief contractor linked to a local MLA supplying substandard tarpaulins during a monsoon emergency.',
        category: 'Ethical Dilemma',
        durationSec: 120,
        prepPoints: [
            'Prioritise immediate humanitarian relief by rejecting defective stock while triggering emergency parallel procurement.',
            'Document quality failures objectively, invoke blacklisting/penalty clauses, and brief the District Magistrate in writing.',
            'Maintain calm impartiality under political pressure, anchoring every step in statutory accountability.'
        ],
        hardWords: [
            { word: 'probity', pronunciation: '/ˈprəʊ.bɪ.ti/', meaning: 'Strong moral principles, honesty, and integrity in public office' },
            { word: 'complicity', pronunciation: '/kəmˈplɪs.ɪ.ti/', meaning: 'Involvement with others in an unlawful or unethical act' },
            { word: 'indemnify', pronunciation: '/ɪnˈdɛm.nɪ.faɪ/', meaning: 'Compensate for harm/loss or secure against legal liability' }
        ]
    },
    {
        id: 'spk_4',
        date: '2026-12-24',
        topic: 'Does algorithmic governance in welfare delivery enhance transparency or deepen exclusion of the digitally marginalised?',
        category: 'Editorial Opinion',
        durationSec: 120,
        prepPoints: [
            'Acknowledge measurable DBT and digital-registry gains in curbing ghost beneficiaries and leakages.',
            'Examine exclusion errors from biometric mismatches, connectivity gaps, and opaque automated scoring.',
            'Advocate mandatory offline fallbacks, human-in-the-loop grievance redressal, and periodic social audits.'
        ],
        hardWords: [
            { word: 'opacity', pronunciation: '/əʊˈpæs.ɪ.ti/', meaning: 'Lack of transparency or clarity in decision-making' },
            { word: 'disenfranchise', pronunciation: '/ˌdɪs.ɪnˈfræn.tʃaɪz/', meaning: 'Deprive someone of a right or access to public entitlements' },
            { word: 'redressal', pronunciation: '/rɪˈdrɛs.əl/', meaning: 'Act of remedying or setting right a grievance' }
        ]
    },
    {
        id: 'spk_5',
        date: '2026-12-24',
        topic: 'How would you leverage your academic background and hobbies from your DAF to improve public service delivery in a backward district?',
        category: 'DAF & Governance',
        durationSec: 120,
        prepPoints: [
            'Connect analytical rigor from your degree to concrete district outcomes like health/education dashboards.',
            'Demonstrate how hobbies (sports, debating, writing) mobilise youth participation and awareness drives.',
            'Pair technical/personal strengths with humility and grass-roots listening.'
        ],
        hardWords: [
            { word: 'pedagogy', pronunciation: '/ˈpɛd.ə.ɡɒdʒ.i/', meaning: 'Structured method and practice of teaching or capacity building' },
            { word: 'pragmatism', pronunciation: '/ˈpræɡ.mə.tɪ.zəm/', meaning: 'Practical, results-oriented approach over pure theory' },
            { word: 'galvanise', pronunciation: '/ˈɡæl.və.naɪz/', meaning: 'Inspire and mobilise people into purposeful collective action' }
        ]
    },
    {
        id: 'spk_6',
        date: '2026-12-23',
        topic: 'When a rigid procedural rule prevents immediate aid to a destitute elderly citizen lacking documents, how should an officer respond?',
        category: 'Ethical Dilemma',
        durationSec: 120,
        prepPoints: [
            'Distinguish welfare intent of law from mechanical formalism; provide immediate survival aid via discretionary relief funds.',
            'Record a reasoned written order to preserve full audit transparency and accountability.',
            'Direct field staff to process formal identity documentation in parallel for sustained long-term entitlements.'
        ],
        hardWords: [
            { word: 'positivism', pronunciation: '/ˈpɒz.ɪ.tɪ.vɪ.zəm/', meaning: 'Strict mechanical adherence to written rules regardless of context' },
            { word: 'equity', pronunciation: '/ˈɛk.wɪ.ti/', meaning: 'Substantive fairness achieved by adapting rigid rules to human need' },
            { word: 'culpability', pronunciation: '/ˌkʌl.pəˈbɪl.ɪ.ti/', meaning: 'Responsibility for a fault, error, or breach of duty' }
        ]
    }
];

const SATYAMEV_QUIZ_SETS = [
    {
        id: 'sp_english_20261225_sva_idioms',
        subjectId: 'english',
        date: '2026-12-25',
        topic: 'Subject-Verb Agreement, Idioms & Editorial Vocabulary',
        subtitle: 'Module 01 Daily 15-Question Practice Set (Grammar • Idioms • Editorial Vocab)',
        difficulty: 'Standard',
        recommendedMin: 12,
        questions: [
            {
                q: "Identify the grammatically correct sentence regarding subject-verb agreement.",
                options: [
                    "Neither the chief editor nor the senior columnists was willing to retract the editorial.",
                    "Neither the chief editor nor the senior columnists has been willing to retract the editorial.",
                    "Neither the chief editor nor the senior columnists were willing to retract the editorial.",
                    "Neither the chief editor nor the senior columnists is willing to retract the editorial."
                ],
                answer: 2,
                explanation: "With correlative conjunctions like 'neither...nor', the verb agrees with the nearer subject ('the senior columnists', plural), requiring the plural verb 'were'.",
                subtag: "Subject-Verb Agreement"
            },
            {
                q: "Choose the correct pair of verbs to complete the sentence: 'A large number of policy analysts ______ expressed concern over the fiscal deficit, whereas the number of dissenting economists ______ relatively small.'",
                options: ["have; is", "has; are", "has; is", "have; are"],
                answer: 0,
                explanation: "'A large number of + plural noun' denotes several individuals and takes a plural verb ('have'), whereas 'the number of + plural noun' refers to a single numerical figure and takes a singular verb ('is').",
                subtag: "Subject-Verb Agreement"
            },
            {
                q: "Which of the following sentences follows standard rules of subject-verb agreement?",
                options: [
                    "The committee, along with its legal advisers, are submitting the report today.",
                    "Ten thousand rupees are a modest sum for rural infrastructure.",
                    "Bread and butter are his only sustenance during the expedition.",
                    "Each of the newly appointed magistrates has taken the oath of office."
                ],
                answer: 3,
                explanation: "The distributive pronoun 'each' is always singular and takes a singular verb ('has'). Phrases introduced by 'along with' do not change the number of a singular subject ('committee'), and single sums or paired food items functioning as one unit take singular verbs.",
                subtag: "Subject-Verb Agreement"
            },
            {
                q: "Fill in the blank with the most appropriate verb: 'More than one diplomat ______ raised objections to the unilateral tariff proposal.'",
                options: ["have", "has", "were", "are"],
                answer: 1,
                explanation: "Although plural in sense, the fixed expression 'more than one + singular noun' grammatically takes a singular verb ('has').",
                subtag: "Subject-Verb Agreement"
            },
            {
                q: "Identify the sentence that uses subject-verb agreement correctly.",
                options: [
                    "One of the delegates who was speaking at the summit comes from Geneva.",
                    "He is one of those bureaucrats who never compromises on procedural integrity.",
                    "She is one of those journalists who consistently verify their sources before publishing.",
                    "None of the evidence presented by the prosecution were admissible in court."
                ],
                answer: 2,
                explanation: "In the construction 'one of those + plural noun + who', the relative pronoun 'who' refers to the plural antecedent ('journalists'), so it takes the plural verb 'verify'. 'Evidence' is uncountable and takes 'was'.",
                subtag: "Subject-Verb Agreement"
            },
            {
                q: "In editorial discourse, what does the idiom 'to throw down the gauntlet' mean?",
                options: [
                    "To admit defeat gracefully in a debate",
                    "To abandon a long-standing political alliance",
                    "To reveal confidential diplomatic correspondence",
                    "To issue a direct challenge to someone"
                ],
                answer: 3,
                explanation: "Originating from medieval chivalry, throwing down one's gauntlet (armoured glove) signifies issuing a formal challenge or provocation.",
                subtag: "Idioms & Phrases"
            },
            {
                q: "What is the closest meaning of the idiom 'to bell the cat'?",
                options: [
                    "To perform an extremely dangerous or risky task for the benefit of others",
                    "To exaggerate a minor administrative lapse",
                    "To silence a vocal critic through persuasion",
                    "To uncover a hidden financial discrepancy"
                ],
                answer: 0,
                explanation: "Derived from Aesop's fable in which mice plan to put a bell on a cat, 'to bell the cat' means to undertake a hazardous task on behalf of a group.",
                subtag: "Idioms & Phrases"
            },
            {
                q: "Choose the most accurate meaning of the idiom 'to sail close to the wind'.",
                options: [
                    "To travel rapidly without proper planning",
                    "To take risks by acting on the verge of what is legal or acceptable",
                    "To change one's opinion according to popular sentiment",
                    "To miss an opportunity due to excessive caution"
                ],
                answer: 1,
                explanation: "Sailing close to the wind means steering as nearly into the wind as possible without losing control; figuratively, it means bordering on illegality, impropriety, or danger.",
                subtag: "Idioms & Phrases"
            },
            {
                q: "In the sentence 'The minister's much-hyped reform package turned out to be a damp squib,' what does 'a damp squib' signify?",
                options: [
                    "A carefully concealed conspiracy",
                    "A temporary truce between rival factions",
                    "An event or effort that fails to meet expectations and ends in disappointment",
                    "A hasty decision taken under public pressure"
                ],
                answer: 2,
                explanation: "Originally a firework that fails to ignite due to moisture, 'a damp squib' refers to anything that turns out to be anticlimactic or disappointing.",
                subtag: "Idioms & Phrases"
            },
            {
                q: "What does the idiom 'a Hobson's choice' refer to?",
                options: [
                    "An apparently free choice where only one option is actually offered",
                    "A difficult dilemma between two equally undesirable outcomes",
                    "A strategic compromise that satisfies all stakeholders",
                    "A hasty decision made without consulting experts"
                ],
                answer: 0,
                explanation: "Named after livery stable owner Thomas Hobson, who offered customers the horse nearest the door or none at all, 'Hobson's choice' means having no real alternative ('take it or leave it').",
                subtag: "Idioms & Phrases"
            },
            {
                q: "In an editorial stating that 'the central bank's hawkish stance is aimed at curbing recalcitrant inflation,' what does 'recalcitrant' mean?",
                options: [
                    "Rapidly declining",
                    "Artificially induced by speculation",
                    "Strictly confined to rural markets",
                    "Stubbornly resistant to control or authority"
                ],
                answer: 3,
                explanation: "'Recalcitrant' describes something or someone obstinately uncooperative or resistant to discipline, control, or policy measures.",
                subtag: "Editorial Vocabulary"
            },
            {
                q: "Choose the most accurate synonym for the word 'ephemeral' as used in the phrase 'ephemeral electoral gains'.",
                options: ["Unprecedented", "Short-lived", "Controversial", "Substantial"],
                answer: 1,
                explanation: "'Ephemeral' means lasting for a very brief period; fleeting or transitory.",
                subtag: "Editorial Vocabulary"
            },
            {
                q: "In the sentence 'The tribunal offered only a palliative rather than a structural reform,' the word 'palliative' refers to a measure that:",
                options: [
                    "Eliminates the root cause of a crisis permanently",
                    "Escalates an existing constitutional dispute",
                    "Relieves symptoms temporarily without addressing the underlying cause",
                    "Mandates strict punitive action against offenders"
                ],
                answer: 2,
                explanation: "A 'palliative' alleviates pain, distress, or surface symptoms temporarily without curing or resolving the root problem.",
                subtag: "Editorial Vocabulary"
            },
            {
                q: "Identify the most appropriate antonym of the word 'obfuscate' in the context of public policy reporting.",
                options: ["Elucidate", "Muddle", "Equivocate", "Prevaricate"],
                answer: 0,
                explanation: "'Obfuscate' means to render obscure, unclear, or unintelligible. Its antonym 'elucidate' means to make clear or explain, whereas 'muddle', 'equivocate', and 'prevaricate' imply confusion or evasion.",
                subtag: "Editorial Vocabulary"
            },
            {
                q: "What does the adjective 'perspicacious' mean when describing an editorial commentator?",
                options: [
                    "Overly verbose and prone to digression",
                    "Stubbornly biased toward partisan interests",
                    "Indifferent to empirical evidence",
                    "Having keen mental penetration and clear discernment"
                ],
                answer: 3,
                explanation: "'Perspicacious' denotes acute insight, shrewd judgement, and keen mental discernment.",
                subtag: "Editorial Vocabulary"
            }
        ]
    },
    {
        id: 'sp_science_20261225_bio_optics_chem',
        subjectId: 'science',
        date: '2026-12-25',
        topic: 'Cell Biology, Human Physiology, Optics & Everyday Chemistry',
        subtitle: 'Module 05 Daily 30-Question General Science Set (DAY +1 Protocol)',
        difficulty: 'Standard',
        recommendedMin: 22,
        questions: [
            {
                q: "Which pair of cell organelles possesses its own circular DNA and 70S ribosomes, supporting the endosymbiotic theory?",
                options: ["Mitochondria and Chloroplasts", "Golgi apparatus and Endoplasmic Reticulum", "Lysosomes and Peroxisomes", "Centrosome and Vacuoles"],
                answer: 0,
                explanation: "Both mitochondria and chloroplasts are semi-autonomous organelles containing their own circular DNA and 70S ribosomes, enabling limited independent protein synthesis.",
                subtag: "Cell Biology"
            },
            {
                q: "During which phase of the eukaryotic cell cycle does nuclear DNA replication occur?",
                options: ["G1 phase", "S phase", "G2 phase", "M phase"],
                answer: 1,
                explanation: "DNA replication takes place during the S (Synthesis) phase of interphase, doubling the DNA content prior to mitosis or meiosis.",
                subtag: "Cell Biology"
            },
            {
                q: "Why are lysosomes commonly referred to as 'suicide bags' of the cell?",
                options: [
                    "They halt ATP synthesis in the nucleus during mitosis.",
                    "They convert excess glucose into toxic lactic acid during hypoxia.",
                    "They contain hydrolytic enzymes capable of digesting the cell's own components if the membrane ruptures.",
                    "They prevent spindle fibre formation during anaphase."
                ],
                answer: 2,
                explanation: "Lysosomes house potent acid hydrolases (digestive enzymes); if the lysosomal membrane breaks down, these enzymes autolyse (digest) the cell itself.",
                subtag: "Cell Biology"
            },
            {
                q: "Which structural feature reliably distinguishes a prokaryotic cell from a eukaryotic cell?",
                options: [
                    "Presence of a plasma membrane",
                    "Presence of ribosomes for protein synthesis",
                    "Use of DNA as the genetic material",
                    "Absence of a membrane-bound nucleus and membrane-bound organelles"
                ],
                answer: 3,
                explanation: "Both prokaryotic and eukaryotic cells possess DNA, ribosomes, and a plasma membrane, but prokaryotes lack a true membrane-bound nucleus and membrane-bound organelles.",
                subtag: "Cell Biology"
            },
            {
                q: "Which cell organelle is primarily responsible for the modification (such as glycosylation), sorting, and packaging of proteins for secretion?",
                options: ["Golgi apparatus", "Smooth endoplasmic reticulum", "Peroxisome", "Nucleolus"],
                answer: 0,
                explanation: "The Golgi apparatus receives proteins from the endoplasmic reticulum, modifies them (e.g., adding carbohydrate chains), and packages them into vesicles for targeted transport or secretion.",
                subtag: "Cell Biology"
            },
            {
                q: "In plant cells, what is the primary structural polysaccharide that forms the cell wall?",
                options: ["Chitin", "Peptidoglycan", "Cellulose", "Glycogen"],
                answer: 2,
                explanation: "Plant cell walls are composed chiefly of cellulose microfibrils, whereas fungal cell walls contain chitin and bacterial cell walls contain peptidoglycan.",
                subtag: "Cell Biology"
            },
            {
                q: "According to the fluid mosaic model proposed by Singer and Nicolson (1972), the plasma membrane consists primarily of:",
                options: [
                    "A rigid double layer of cellulose reinforced with calcium pectate",
                    "A phospholipid bilayer with embedded and peripheral proteins",
                    "A single layer of triglycerides coated with nucleic acids",
                    "Parallel sheets of collagen fibres impermeable to water"
                ],
                answer: 1,
                explanation: "The fluid mosaic model describes the plasma membrane as a quasi-fluid phospholipid bilayer in which integral and peripheral proteins are embedded or attached.",
                subtag: "Cell Biology"
            },
            {
                q: "Which chamber of the human heart pumps oxygenated blood directly into the aorta for systemic circulation?",
                options: ["Right atrium", "Right ventricle", "Left atrium", "Left ventricle"],
                answer: 3,
                explanation: "The thick-walled left ventricle contracts to pump oxygenated blood through the aortic valve into the aorta, supplying the entire body.",
                subtag: "Human Physiology"
            },
            {
                q: "Which enzyme present in human saliva initiates the chemical digestion of starch into maltose?",
                options: ["Salivary amylase (ptyalin)", "Pepsin", "Trypsin", "Lipase"],
                answer: 0,
                explanation: "Salivary amylase (ptyalin) hydrolyses starch into maltose and dextrins in the buccal cavity at a slightly acidic-to-neutral pH.",
                subtag: "Human Physiology"
            },
            {
                q: "Which part of the human brain is the primary centre for maintaining posture, balance, and precision of voluntary muscular movements?",
                options: ["Medulla oblongata", "Cerebellum", "Hypothalamus", "Corpus callosum"],
                answer: 1,
                explanation: "The cerebellum coordinates motor control, posture, and equilibrium, whereas the medulla regulates involuntary functions like respiration and heart rate.",
                subtag: "Human Physiology"
            },
            {
                q: "What is the basic structural and functional unit of the human kidney responsible for ultrafiltration and urine formation?",
                options: ["Alveolus", "Neuron", "Nephron", "Sarcomere"],
                answer: 2,
                explanation: "Each human kidney contains roughly one million nephrons, which carry out glomerular filtration, tubular reabsorption, and tubular secretion.",
                subtag: "Human Physiology"
            },
            {
                q: "Which hormone, secreted by the beta cells of the islets of Langerhans in the pancreas, lowers blood glucose levels?",
                options: ["Glucagon", "Adrenaline", "Cortisol", "Insulin"],
                answer: 3,
                explanation: "Insulin, secreted by pancreatic beta cells, promotes cellular glucose uptake and glycogenesis in the liver and muscles, thereby lowering blood glucose.",
                subtag: "Human Physiology"
            },
            {
                q: "How is the vast majority of oxygen transported in human blood from the lungs to peripheral tissues?",
                options: [
                    "Bound reversibly to haemoglobin in red blood cells as oxyhaemoglobin",
                    "Dissolved directly as free O2 gas in blood plasma",
                    "Converted into bicarbonate ions inside platelets",
                    "Bound to fibrinogen proteins in lymph"
                ],
                answer: 0,
                explanation: "About 97% of oxygen is transported bound to haemoglobin inside RBCs as oxyhaemoglobin, while only about 3% is carried in dissolved form in plasma.",
                subtag: "Human Physiology"
            },
            {
                q: "Which vitamin is essential for the hepatic synthesis of blood-clotting factors such as prothrombin, and whose deficiency causes delayed coagulation?",
                options: ["Vitamin A", "Vitamin C", "Vitamin D", "Vitamin K"],
                answer: 3,
                explanation: "Vitamin K acts as a vital cofactor in synthesizing clotting factors II (prothrombin), VII, IX, and X in the liver.",
                subtag: "Human Physiology"
            },
            {
                q: "Which blood group is termed the 'universal donor' for red blood cell (packed RBC) transfusions due to the absence of A, B, and Rh(D) antigens?",
                options: ["AB positive", "AB negative", "O negative", "O positive"],
                answer: 2,
                explanation: "O-negative red blood cells lack A, B, and Rh(D) surface antigens, minimizing the risk of agglutination by the recipient's antibodies.",
                subtag: "Human Physiology"
            },
            {
                q: "Why do stars appear to twinkle in the night sky, whereas planets generally do not?",
                options: [
                    "Stars undergo rapid nuclear fusion fluctuations every second, while planets reflect steady sunlight.",
                    "Stars act as point sources of light undergoing continuous atmospheric refraction through varying air densities, whereas planets act as extended sources whose variations average out.",
                    "Planets emit polarized light that passes through Earth's troposphere without bending.",
                    "Starlight undergoes total internal reflection in the ozone layer."
                ],
                answer: 1,
                explanation: "Because stars are extremely distant point sources, small fluctuations in atmospheric refractive index shift their apparent position and brightness. Planets are closer extended discs whose flickering averages out.",
                subtag: "Optics"
            },
            {
                q: "The optical phenomenon primarily responsible for the brilliance of a cut diamond and the transmission of light through optical fibres is:",
                options: ["Total internal reflection", "Diffraction", "Polarization", "Rayleigh scattering"],
                answer: 0,
                explanation: "Total internal reflection occurs when light travelling in a denser medium hits a rarer medium boundary at an angle greater than the critical angle.",
                subtag: "Optics"
            },
            {
                q: "A person diagnosed with myopia (nearsightedness) cannot focus on distant objects because the image forms in front of the retina. Which lens corrects this defect?",
                options: ["Convex (converging) lens", "Cylindrical lens", "Concave (diverging) lens", "Bifocal plano-convex lens"],
                answer: 2,
                explanation: "A concave (diverging) lens diverges incoming parallel rays slightly before they enter the eye, shifting the focal point back onto the retina.",
                subtag: "Optics"
            },
            {
                q: "Which type of spherical mirror is standardly used as a rear-view mirror in motor vehicles, and why?",
                options: [
                    "Concave mirror, because it produces a magnified real image of distant traffic.",
                    "Plane mirror, because it eliminates lateral inversion.",
                    "Parabolic concave mirror, because it focuses parallel rays at a single point.",
                    "Convex mirror, because it always forms an erect, diminished image and provides a wider field of view."
                ],
                answer: 3,
                explanation: "Convex mirrors always form virtual, upright, and diminished images and provide a significantly wider field of view.",
                subtag: "Optics"
            },
            {
                q: "During sunrise and sunset, the Sun appears reddish primarily because:",
                options: [
                    "Shorter wavelengths (blue and violet) are scattered away by atmospheric particles over the longer path length, leaving longer red wavelengths to reach the eye.",
                    "Red light has a higher refractive index in air and bends less toward the horizon.",
                    "The Sun's photospheric temperature drops significantly near the horizon.",
                    "Atmospheric water vapour absorbs red light and re-emits it as visible radiation."
                ],
                answer: 0,
                explanation: "By Rayleigh scattering, sunlight travelling a longer atmospheric path near the horizon loses most blue/violet light to scattering, leaving longer red wavelengths dominant.",
                subtag: "Optics"
            },
            {
                q: "What is the optical power (in dioptres) of a convex lens having a focal length of +50 cm?",
                options: ["+0.5 D", "+2.0 D", "-2.0 D", "+5.0 D"],
                answer: 1,
                explanation: "Optical power P = 1 / f (with f in metres). Since f = +50 cm = +0.50 m, P = 1 / 0.50 = +2.0 D.",
                subtag: "Optics"
            },
            {
                q: "When a monochromatic ray of light passes obliquely from air into glass, which property of the light wave remains unchanged?",
                options: ["Speed", "Wavelength", "Frequency", "Direction of propagation"],
                answer: 2,
                explanation: "During refraction across media, speed and wavelength change proportionally, while frequency—determined by the source—remains constant.",
                subtag: "Optics"
            },
            {
                q: "The formation of a primary rainbow in the sky after rainfall involves which combination of optical processes inside suspended water droplets?",
                options: [
                    "Diffraction and polarization only",
                    "Interference and double internal reflection only",
                    "Rayleigh scattering followed by diffraction",
                    "Refraction, dispersion, and one internal reflection"
                ],
                answer: 3,
                explanation: "A primary rainbow forms when sunlight refracts and disperses upon entering a raindrop, undergoes one internal reflection, and refracts again on exit.",
                subtag: "Optics"
            },
            {
                q: "Which chemical compound is commonly known as baking soda and is used in soda-acid fire extinguishers as well as mild antacids?",
                options: [
                    "Sodium hydrogencarbonate / sodium bicarbonate (NaHCO3)",
                    "Sodium carbonate (Na2CO3)",
                    "Calcium oxychloride (CaOCl2)",
                    "Sodium hydroxide (NaOH)"
                ],
                answer: 0,
                explanation: "Baking soda is sodium hydrogencarbonate (NaHCO3), a mild non-corrosive base that neutralizes stomach acid and releases CO2.",
                subtag: "Everyday Chemistry"
            },
            {
                q: "What is the primary active chemical constituent of household vinegar?",
                options: [
                    "Formic acid (about 5–8%)",
                    "Acetic acid / ethanoic acid (about 5–8% aqueous solution)",
                    "Citric acid (about 20%)",
                    "Tartaric acid (about 10%)"
                ],
                answer: 1,
                explanation: "Vinegar is a dilute aqueous solution containing roughly 5–8% acetic acid (ethanoic acid, CH3COOH).",
                subtag: "Everyday Chemistry"
            },
            {
                q: "Why is ethyl mercaptan (ethanethiol) deliberately added to Liquefied Petroleum Gas (LPG) cylinders?",
                options: [
                    "To increase the calorific value of butane and propane",
                    "To prevent internal corrosion of the steel cylinder",
                    "To impart a strong characteristic odour for easy leak detection",
                    "To lower the boiling point of LPG in cold climates"
                ],
                answer: 2,
                explanation: "LPG is naturally odourless; ethyl mercaptan is added as an odorant so gas leaks are immediately detectable.",
                subtag: "Everyday Chemistry"
            },
            {
                q: "Permanent hardness of water, which cannot be removed by simple boiling, is caused by the presence of dissolved:",
                options: [
                    "Bicarbonates of calcium and magnesium",
                    "Carbonates of sodium and potassium",
                    "Nitrates of sodium only",
                    "Chlorides and sulphates of calcium and magnesium"
                ],
                answer: 3,
                explanation: "Temporary hardness is caused by Ca/Mg bicarbonates, whereas permanent hardness is caused by dissolved Ca/Mg chlorides and sulphates.",
                subtag: "Everyday Chemistry"
            },
            {
                q: "Which industrial process protects iron and steel from rusting by coating them with a thin protective layer of zinc?",
                options: ["Vulcanization", "Galvanization", "Saponification", "Annealing"],
                answer: 1,
                explanation: "Galvanization coats iron or steel with zinc, providing both a barrier and sacrificial cathodic protection.",
                subtag: "Everyday Chemistry"
            },
            {
                q: "Plaster of Paris, widely used for immobilizing fractured bones and making moulds, is chemically:",
                options: [
                    "Calcium sulphate dihydrate (CaSO4·2H2O)",
                    "Calcium carbonate (CaCO3)",
                    "Calcium sulphate hemihydrate (CaSO4·½H2O)",
                    "Magnesium hydroxide (Mg(OH)2)"
                ],
                answer: 2,
                explanation: "Plaster of Paris is calcium sulphate hemihydrate (CaSO4·½H2O), obtained by heating gypsum (CaSO4·2H2O) to about 373 K.",
                subtag: "Everyday Chemistry"
            },
            {
                q: "Why do traditional soaps fail to lather effectively in hard water, whereas synthetic detergents work well?",
                options: [
                    "Soaps react with Ca2+ and Mg2+ ions in hard water to form insoluble precipitates (scum), whereas detergents form calcium and magnesium salts that remain soluble.",
                    "Soaps are strongly acidic and neutralize hard water minerals.",
                    "Detergents boil the water locally to precipitate out bicarbonates.",
                    "Soaps lack a hydrophobic hydrocarbon tail."
                ],
                answer: 0,
                explanation: "Soap molecules react with Ca2+ and Mg2+ ions in hard water to form insoluble scum, while synthetic detergents form soluble Ca and Mg salts.",
                subtag: "Everyday Chemistry"
            }
        ]
    },
    {
        id: 'sp_math_20261224_percentage_ratio',
        subjectId: 'mathematics',
        date: '2026-12-24',
        topic: 'Percentages, Profit-Loss & Ratio Applications',
        subtitle: 'Day-2 Practice Set: 15 Just Previous Class + 5 Combined Topic Questions',
        difficulty: 'CSAT / SSC',
        recommendedMin: 25,
        questions: [
            {
                q: "If A's salary is 25% more than B's salary, by what percentage is B's salary less than A's salary?",
                options: ["16.67%", "20%", "22.5%", "25%"],
                answer: 1,
                explanation: "Let B's salary = 100. Then A's salary = 125. Percentage less = (25 / 125) × 100 = 20%.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "The price of an article is first increased by 20% and then decreased by 25%. What is the net percentage change in its price?",
                options: ["5% decrease", "10% decrease", "5% increase", "10% increase"],
                answer: 1,
                explanation: "Net change = (+20) + (-25) + (20 × -25)/100 = -5 - 5 = -10% (10% decrease).",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "The price of sugar rises by 25%. By what percentage should a household reduce its consumption so that the total expenditure on sugar increases by only 10%?",
                options: ["10%", "12%", "15%", "16%"],
                answer: 1,
                explanation: "Original: 100 × 100 = 10,000. New price = 125, desired expenditure = 11,000. New consumption = 11,000 / 125 = 88. Reduction = 12%.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "The population of a town increases by 10% in the first year, increases by 20% in the second year, and decreases by 25% in the third year. If the initial population was 40,000, what is the population after 3 years?",
                options: ["38,400", "39,600", "40,400", "41,200"],
                answer: 1,
                explanation: "40,000 × 1.1 × 1.2 × 0.75 = 52,800 × 0.75 = 39,600.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "If the length of a rectangle is increased by 30% and its breadth is decreased by 20%, what is the percentage change in its area?",
                options: ["4% increase", "4% decrease", "10% increase", "6% increase"],
                answer: 0,
                explanation: "Successive change: +30 - 20 + (30 × -20)/100 = 10 - 6 = +4% (4% increase).",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "What is the single equivalent discount for three successive discounts of 20%, 10%, and 10%?",
                options: ["34.8%", "35.2%", "36.0%", "40.0%"],
                answer: 1,
                explanation: "100 × 0.8 × 0.9 × 0.9 = 64.8. Equivalent discount = 100 - 64.8 = 35.2%.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "The value of a machine depreciates by 15% every year. If its present value is Rs. 1,44,500, what was its value two years ago?",
                options: ["Rs. 1,80,000", "Rs. 1,95,000", "Rs. 2,00,000", "Rs. 2,10,000"],
                answer: 2,
                explanation: "V × (17/20)² = 1,44,500 ⇒ V × 289/400 = 1,44,500 ⇒ V = 500 × 400 = Rs. 2,00,000.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "In an examination, a student who gets 32% of the maximum marks fails by 18 marks, while another student who gets 44% scores 30 marks more than the minimum passing marks. What are the minimum passing marks?",
                options: ["138", "146", "154", "160"],
                answer: 1,
                explanation: "12% of Max = 48 ⇒ Max = 400. Passing marks = 32% of 400 + 18 = 128 + 18 = 146.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "Ananya spends 20% of her monthly income on rent, 25% of the remaining on groceries, and 30% of the remaining on education. If she saves Rs. 12,600 per month, what is her monthly income?",
                options: ["Rs. 25,000", "Rs. 28,000", "Rs. 30,000", "Rs. 32,000"],
                answer: 2,
                explanation: "Remaining fraction = 0.8 × 0.75 × 0.7 = 0.42. Income = 12,600 / 0.42 = Rs. 30,000.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "In an election between two candidates, 10% of registered voters did not vote, and 10% of votes cast were invalid. The winner received 54% of valid votes and won by 1,620 votes. How many voters were registered?",
                options: ["20,000", "22,500", "25,000", "27,500"],
                answer: 2,
                explanation: "Valid votes = 0.81V. Margin = 8% of 0.81V = 1,620 ⇒ 0.81V = 20,250 ⇒ V = 25,000.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "In a competitive test, 65% passed in Quantitative Aptitude, 55% passed in Reasoning, and 20% failed in both. If 360 passed in both subjects, what was the total number of candidates?",
                options: ["800", "900", "1,000", "1,200"],
                answer: 1,
                explanation: "80% passed at least one. Both = 65% + 55% - 80% = 40%. Total = 360 / 0.40 = 900.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "A student mistakenly multiplied a positive number by 3/5 instead of 5/3. What is the percentage error in the calculation?",
                options: ["36%", "48%", "64%", "75%"],
                answer: 2,
                explanation: "Let number = 15. Correct = 25, Incorrect = 9. Error % = (16/25) × 100 = 64%.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "Fresh grapes contain 80% water by weight, whereas dry grapes contain 25% water by weight. How many kilograms of dry grapes can be obtained from 150 kg of fresh grapes?",
                options: ["30 kg", "35 kg", "40 kg", "45 kg"],
                answer: 2,
                explanation: "Pulp = 20% of 150 = 30 kg. In dry grapes, pulp is 75%. Dry weight = 30 / 0.75 = 40 kg.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "If the income tax rate is increased by 19%, a person's net income decreases by 1%. What is the original rate of income tax?",
                options: ["4%", "5%", "6%", "8%"],
                answer: 1,
                explanation: "19% of Tax = 1% of Net Income ⇒ Tax : Net Income = 1 : 19 ⇒ Total = 20 units. Rate = 1/20 = 5%.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "A shop offers two discount schemes on an item marked at Rs. 8,000: Scheme I gives successive discounts of 25% and 15%, while Scheme II gives a flat 38% discount. What is the difference between their selling prices?",
                options: ["Rs. 120", "Rs. 140", "Rs. 160", "Rs. 180"],
                answer: 1,
                explanation: "Scheme I SP = 8,000 × 0.75 × 0.85 = 5,100. Scheme II SP = 8,000 × 0.62 = 4,960. Difference = Rs. 140.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "A trader marks goods 40% above cost price, gives 15% discount, and uses a faulty balance weighing 850 g instead of 1,000 g while selling. What is his overall profit percentage?",
                options: ["35%", "38%", "40%", "42.5%"],
                answer: 2,
                explanation: "CP(1000g) = 1000, MP = 1400, SP charged = 1400 × 0.85 = 1190 for actual CP of 850g = 850. Profit % = (340/850) × 100 = 40%.",
                subtag: "Combined Topic (5 Qs)"
            },
            {
                q: "Monthly incomes of Ravi and Suresh are in ratio 5:4, and expenditures in ratio 7:5. Each saves Rs. 6,000. If Ravi's income rises 20% and Suresh's expenditure drops 20%, what is the sum of their new monthly savings?",
                options: ["Rs. 16,000", "Rs. 17,500", "Rs. 18,000", "Rs. 19,200"],
                answer: 2,
                explanation: "Initial: Ravi (20k, 14k), Suresh (16k, 10k). New: Ravi saving = 24k - 14k = 10k; Suresh saving = 16k - 8k = 8k. Sum = Rs. 18,000.",
                subtag: "Combined Topic (5 Qs)"
            },
            {
                q: "A vendor buys apples and oranges in quantity ratio 3:2 at Rs. 20/apple and Rs. 10/orange. He sells apples at 20% profit and oranges at 10% loss. What is his overall profit percentage?",
                options: ["10%", "12.5%", "14%", "15%"],
                answer: 1,
                explanation: "For 3 apples & 2 oranges: Total CP = 60 + 20 = 80. Net profit = +12 - 2 = +10. Profit % = (10/80) × 100 = 12.5%.",
                subtag: "Combined Topic (5 Qs)"
            },
            {
                q: "An article is sold at 20% profit. If both CP and SP are decreased by Rs. 100, profit becomes 25%. What is the original cost price?",
                options: ["Rs. 400", "Rs. 450", "Rs. 500", "Rs. 600"],
                answer: 2,
                explanation: "(1.2x - 100)/(x - 100) = 5/4 ⇒ 4.8x - 400 = 5x - 500 ⇒ 0.2x = 100 ⇒ x = Rs. 500.",
                subtag: "Combined Topic (5 Qs)"
            },
            {
                q: "Two tea varieties costing Rs. 240/kg and Rs. 360/kg are mixed in ratio 2:1. If sold at Rs. 336/kg, what is the profit percentage?",
                options: ["15%", "18%", "20%", "25%"],
                answer: 2,
                explanation: "CP of 3 kg = 480 + 360 = 840 ⇒ CP/kg = 280. Profit = 336 - 280 = 56 ⇒ Profit % = (56/280) × 100 = 20%.",
                subtag: "Combined Topic (5 Qs)"
            }
        ]
    },
    {
        id: 'sp_reasoning_20261225_coding_syllogism',
        subjectId: 'reasoning',
        date: '2026-12-25',
        topic: 'Coding-Decoding, Number Series & Syllogism',
        subtitle: 'Day-2 Practice Set (Friday): 15 Just Previous Class + 5 Combined Topic Questions',
        difficulty: 'CSAT / SSC',
        recommendedMin: 20,
        questions: [
            {
                q: "In a certain code language, 'MARKET' is written as 'NCSMFV'. How will 'BUDGET' be written in that code language?",
                options: ["CWEIFV", "CVEJFU", "CWEJFV", "DWEIFV"],
                answer: 0,
                explanation: "Letters shift alternately by +1 and +2: B(+1)C, U(+2)W, D(+1)E, G(+2)I, E(+1)F, T(+2)V → CWEIFV.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "In a certain code language, 'SYSTEM' is written as 'NFUTZT'. How will 'POLICY' be written in that language?",
                options: ["QPMJDZ", "ZDJMPQ", "ZDKMPQ", "YDJMPQ"],
                answer: 1,
                explanation: "Reverse word then shift +1: POLICY → YCILOP → +1 gives ZDJMPQ.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "In a certain code language, 'CAT' is coded as 24 and 'DOG' is coded as 26. How will 'LION' be coded in the same language?",
                options: ["48", "50", "52", "54"],
                answer: 1,
                explanation: "Sum of alphabetical positions: L(12) + I(9) + O(15) + N(14) = 50.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "In a certain code language, 'GO' is coded as 32 and 'SHE' is coded as 49. How will 'SOME' be coded in that language?",
                options: ["52", "54", "56", "58"],
                answer: 2,
                explanation: "Sum of reverse alphabetical positions (27 - pos): S(8) + O(12) + M(14) + E(22) = 56.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "In a certain code language, 'sky is blue' is 'ja ki mo', 'blue and clear' is 'mo ta re', and 'clear morning sky' is 're pa ja'. What is the code for 'morning'?",
                options: ["re", "ja", "pa", "ta"],
                answer: 2,
                explanation: "blue = mo, sky = ja, clear = re ⇒ remaining word 'morning' = pa.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "In a certain code language, 'PLANT' is coded as 'QMZOU' and 'STONE' is coded as 'TUNOD'. How will 'BRAVE' be coded?",
                options: ["CSZWD", "CSBWF", "CRZWD", "CSZVD"],
                answer: 0,
                explanation: "Consonants +1, Vowels -1: B→C, R→S, A→Z, V→W, E→D ⇒ CSZWD.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "Find the missing number in the series: 7, 13, 25, 45, 75, ?",
                options: ["112", "115", "117", "121"],
                answer: 2,
                explanation: "Differences are 6, 12, 20, 30 (n(n+1)). Next difference = 6×7 = 42. 75 + 42 = 117.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "Find the next number in the series: 4, 9, 20, 43, 90, ?",
                options: ["180", "183", "185", "189"],
                answer: 2,
                explanation: "Pattern (×2 + n) for n=1..5: 90×2 + 5 = 185.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "Find the missing term in the series: 0, 6, 24, 60, 120, ?",
                options: ["196", "210", "216", "222"],
                answer: 1,
                explanation: "n³ - n for n=1..6: 6³ - 6 = 216 - 6 = 210.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "Find the missing number in the series: 12, 12, 18, 36, 90, ?",
                options: ["210", "240", "270", "315"],
                answer: 2,
                explanation: "Multipliers ×1, ×1.5, ×2, ×2.5, ×3: 90 × 3 = 270.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "Find the wrong number in the given series: 3, 7, 16, 35, 72, 153",
                options: ["16", "35", "72", "153"],
                answer: 2,
                explanation: "Rule (×2 + n): 35×2 + 4 = 74 (not 72); 74×2 + 5 = 153. So 72 is wrong.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "Find the next term in the letter series: BDF, EGI, HJL, KMO, ?",
                options: ["MPR", "NPR", "NQS", "OPR"],
                answer: 1,
                explanation: "Each letter advances by +3 across clusters: K+3=N, M+3=P, O+3=R → NPR.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "Find the missing term in the alphanumeric series: C4X, F9U, I16R, L25O, ?",
                options: ["N36L", "O36L", "O36M", "P36K"],
                answer: 1,
                explanation: "First +3 (O), Middle square (6²=36), Last -3 (L) ⇒ O36L.",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "Which sequence of letters completes the cyclic letter series: a _ c b _ a c a _ a b _ b c _ ?",
                options: ["bcbca", "bcaba", "cbbca", "bcbac"],
                answer: 0,
                explanation: "Cyclic groups of 3: abc / bca / cab / abc / bca ⇒ missing letters: b, c, b, c, a (bcbca).",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "In a certain code language, 'MOTHER' is coded as 'UPNSFI'. How will 'FATHER' be coded?",
                options: ["UBGSFI", "GBUSFI", "UBGSIF", "VCGTFJ"],
                answer: 0,
                explanation: "Reverse each 3-letter half & shift +1: FAT|HER → TAF|REH → +1 = UBG|SFI (UBGSFI).",
                subtag: "Previous Class (15 Qs)"
            },
            {
                q: "Statements: 1. All poets are dreamers. 2. Some dreamers are realists.\nConclusions: I. Some poets are realists. II. All realists are dreamers.",
                options: ["Only conclusion I follows", "Only conclusion II follows", "Both I and II follow", "Neither I nor II follows"],
                answer: 3,
                explanation: "Poets and Realists need not overlap, and 'Some dreamers are realists' does not imply 'All realists are dreamers'. Neither follows.",
                subtag: "Combined Topic (5 Qs)"
            },
            {
                q: "Statements: 1. All laptops are gadgets. 2. Some gadgets are expensive. 3. No gadget is a toy.\nConclusions: I. No laptop is a toy. II. Some expensive things are not toys.",
                options: ["Only conclusion I follows", "Only conclusion II follows", "Both I and II follow", "Neither I nor II follows"],
                answer: 2,
                explanation: "Laptops ⊂ Gadgets and Gadgets ∩ Toys = ∅ ⇒ No laptop is a toy (I). Expensive ∩ Gadgets ≠ ∅ ⇒ those expensive gadgets aren't toys (II). Both follow.",
                subtag: "Combined Topic (5 Qs)"
            },
            {
                q: "Statements: 1. Some rivers are mountains. 2. All mountains are valleys. 3. No valley is a desert.\nConclusions: I. Some rivers are deserts. II. No river is a desert.",
                options: ["Only conclusion I follows", "Only conclusion II follows", "Either I or II follows", "Neither I nor II follows"],
                answer: 2,
                explanation: "Rivers outside valleys may or may not overlap deserts; I and II form a complementary pair → Either I or II follows.",
                subtag: "Combined Topic (5 Qs)"
            },
            {
                q: "Statements: 1. All books are papers. 2. No paper is a stone. 3. Some stones are metals.\nConclusions: I. Some metals are not papers. II. No stone is a book.",
                options: ["Only conclusion I follows", "Only conclusion II follows", "Both I and II follow", "Neither I nor II follows"],
                answer: 2,
                explanation: "Metals that are stones cannot be papers (I). Books ⊂ Papers and Papers ∩ Stones = ∅ ⇒ No stone is a book (II). Both follow.",
                subtag: "Combined Topic (5 Qs)"
            },
            {
                q: "Statements: 1. All honest officers are respected. 2. Some respected people are not wealthy. 3. Every person who is not wealthy lives a simple life.\nWhich conclusion can be deduced with certainty?",
                options: [
                    "Some honest officers live a simple life.",
                    "All people who live a simple life are respected.",
                    "Some respected people live a simple life.",
                    "No honest officer is wealthy."
                ],
                answer: 2,
                explanation: "Some respected people are not wealthy, and all non-wealthy people live a simple life ⇒ Some respected people live a simple life.",
                subtag: "Combined Topic (5 Qs)"
            }
        ]
    },
    {
        id: 'sp_cse_cap_20261225_polity_cap',
        subjectId: 'cse_cap',
        date: '2026-12-25',
        topic: 'Indian Polity, Constitutional Bodies & Current Affairs Governance',
        subtitle: 'Module 02 CSE Foundation & CAP Prelims-Grade 15-Question Drill',
        difficulty: 'UPSC Prelims',
        recommendedMin: 18,
        questions: [
            {
                q: "Consider the following statements regarding the Finance Commission of India under Article 280:\n1. The Constitution specifies the qualifications of the Chairman and members.\n2. The recommendations of the Finance Commission are advisory in nature.\n3. The Sixteenth Finance Commission was constituted under Dr. Arvind Panagariya.\nWhich of the statements given above is/are correct?",
                options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
                answer: 1,
                explanation: "Article 280(2) leaves qualifications to Parliament by law; recommendations are advisory; 16th FC is chaired by Dr. Arvind Panagariya.",
                subtag: "Constitutional Bodies"
            },
            {
                q: "With reference to the Chief Election Commissioner and Other Election Commissioners Act, 2023:\n1. The Selection Committee comprises the PM, LoP in Lok Sabha, and a Union Cabinet Minister nominated by the PM.\n2. Salary of CEC and ECs is equivalent to that of a Cabinet Secretary.\n3. A person who held a post equivalent to Secretary to GoI is eligible.\nWhich of the statements given above is/are correct?",
                options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
                answer: 2,
                explanation: "Section 10 equates CEC & EC salary to a Supreme Court Judge (not Cabinet Secretary). Statements 1 and 3 are correct.",
                subtag: "Current Affairs Governance"
            },
            {
                q: "Which of the following statements is/are correct regarding the CAG of India?\n1. Administrative expenses of the CAG's office are charged upon the Consolidated Fund of India.\n2. Under Article 151, CAG submits State audit reports directly to the State Legislature.\n3. CAG is eligible for further office under GoI if Parliament approves by special majority.",
                options: ["1 only", "1 and 2 only", "2 and 3 only", "1, 2 and 3"],
                answer: 0,
                explanation: "Article 148(6) charges CAG expenses on CFI. State reports go to the Governor (Art. 151(2)), and Art. 148(4) bars further government office.",
                subtag: "Constitutional Bodies"
            },
            {
                q: "Consider the following statements regarding the Tenth Schedule:\n1. The Constitution prescribes a 6-month timeline for the Presiding Officer to decide disqualification.\n2. A nominated member is disqualified if joining a political party after 6 months of taking seat.\n3. The Presiding Officer's decision is immune from judicial review.\nHow many of the statements above are correct?",
                options: ["Only one", "Only two", "All three", "None"],
                answer: 0,
                explanation: "Only Statement 2 is correct. No fixed constitutional timeline exists, and Kihoto Hollohan (1992) established judicial review.",
                subtag: "Indian Polity"
            },
            {
                q: "Consider the following regarding the GST Council (Article 279A):\n1. Every decision requires a three-fourths majority of weighted votes cast.\n2. Centre holds 1/3rd weightage and all States together hold 2/3rd.\n3. In Mohit Minerals (2022), SC held GST Council recommendations are not binding on legislatures.\nWhich statements are correct?",
                options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
                answer: 3,
                explanation: "All three statements are constitutionally accurate under Art. 279A(9) and Union of India v. Mohit Minerals (2022).",
                subtag: "Constitutional Bodies"
            },
            {
                q: "Which provisions fall within 'Money Bill' under Article 110(1)?\n1. Imposition of fines or pecuniary penalties\n2. Custody of the Consolidated or Contingency Fund of India\n3. Regulation of borrowing of money by GoI\n4. Demand or payment of fees for licences or services rendered",
                options: ["1 and 4 only", "2 and 3 only", "1, 2 and 3 only", "2, 3 and 4 only"],
                answer: 1,
                explanation: "Article 110(1) includes borrowing & CFI/Contingency Fund custody; Art. 110(2) excludes fines and licence/service fees.",
                subtag: "Indian Polity"
            },
            {
                q: "Regarding NCSC (Art. 338), NCST (Art. 338A) & NCBC (Art. 338B):\n1. All three were originally created in 1950.\n2. Each has a Chairperson, Vice-Chairperson, and three Members appointed by Presidential warrant.\n3. Each enjoys civil court powers while investigating matters.\nWhich statements are correct?",
                options: ["1 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
                answer: 1,
                explanation: "NCSC/NCST were bifurcated by the 89th Amendment (2003) and NCBC constitutionalized by the 102nd Amendment (2018). Statements 2 & 3 are correct.",
                subtag: "Constitutional Bodies"
            },
            {
                q: "Regarding the Attorney General and Solicitor General of India:\n1. Both are created under Article 76.\n2. The AG has the right to speak and vote in joint sittings of Parliament.\n3. The AG holds office during the pleasure of the President.\nWhich statements are correct?",
                options: ["1 and 2 only", "2 and 3 only", "3 only", "1, 2 and 3"],
                answer: 2,
                explanation: "Only AG is under Art. 76; under Art. 88 AG can speak but cannot vote; under Art. 76(4) AG holds office during President's pleasure.",
                subtag: "Constitutional Bodies"
            },
            {
                q: "With reference to the Governor's powers:\n1. Under Art. 161, a Governor cannot grant a full pardon for a death sentence.\n2. Under Art. 200, a non-Money Bill re-passed after return cannot be denied assent.\n3. In State of Punjab (2023), SC held Governors cannot sit indefinitely on withheld Bills without returning them.\nWhich statements are correct?",
                options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
                answer: 3,
                explanation: "All three statements accurately state Articles 161, 200, and the 2023 Supreme Court ruling.",
                subtag: "Indian Polity"
            },
            {
                q: "Consider these federal coordination pairs:\n1. Inter-State Council : Constitutional body (Art. 263)\n2. Zonal Councils : Statutory bodies (States Reorganisation Act, 1956)\n3. North Eastern Council : Constitutional body (Art. 371A)\nHow many pairs are correctly matched?",
                options: ["Only one", "Only two", "All three", "None"],
                answer: 1,
                explanation: "Pairs 1 and 2 are correct. The North Eastern Council is a statutory body under the NEC Act, 1971 (not Art. 371A).",
                subtag: "Indian Polity"
            },
            {
                q: "With reference to the Digital Personal Data Protection (DPDP) Act, 2023:\n1. It applies within India and extraterritorially for offering goods/services to Data Principals in India.\n2. It creates the Data Protection Board as an independent constitutional authority.\n3. It amends Section 8(1)(j) of the RTI Act, 2005.\nWhich statements are correct?",
                options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
                answer: 2,
                explanation: "Statements 1 and 3 are correct; the Data Protection Board of India is a statutory body (Section 18), not constitutional.",
                subtag: "Current Affairs Governance"
            },
            {
                q: "Regarding the 106th Constitutional Amendment Act, 2023 (Nari Shakti Vandan Adhiniyam):\n1. Inserts Articles 330A and 332A for one-third women's reservation in Lok Sabha & State Assemblies.\n2. Includes one-third sub-reservation within SC/ST reserved seats.\n3. Takes effect immediately and remains permanent.\nWhich statements are correct?",
                options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
                answer: 0,
                explanation: "Under Art. 334A, it takes effect post-census delimitation and runs for 15 years unless extended. Statements 1 & 2 are correct.",
                subtag: "Current Affairs Governance"
            },
            {
                q: "Under Part IX (73rd Amendment Act), which provisions are COMPULSORY?\n1. At least one-third seats reserved for women\n2. Reservation for Backward Classes at all 3 levels\n3. State Finance Commission every 5 years\n4. Direct election of Chairpersons at intermediate and district levels",
                options: ["1 and 2 only", "2 and 4 only", "1 and 3 only", "1, 3 and 4 only"],
                answer: 2,
                explanation: "Women's reservation (Art. 243D(3)) and SFC every 5 years (Art. 243-I) are mandatory; OBC reservation is discretionary and intermediate/district chairpersons are indirectly elected.",
                subtag: "Indian Polity"
            },
            {
                q: "Regarding Public Service Commissions (Part XIV):\n1. A JSPSC can be created by an Act of Parliament on request of concerned State Legislatures.\n2. State PSC members are removed by the Governor after a Supreme Court inquiry.\n3. Regulations excluding matters from UPSC consultation must be laid before Parliament.\nWhich statements are correct?",
                options: ["1 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
                answer: 2,
                explanation: "Only the President (not Governor) can remove State PSC members under Art. 317(1). Statements 1 & 3 are correct.",
                subtag: "Constitutional Bodies"
            },
            {
                q: "Regarding the CVC and the Lokpal:\n1. Both are statutory bodies.\n2. The Central Vigilance Commissioner's tenure is 4 years or age 65.\n3. The Prime Minister falls within Lokpal's jurisdiction subject to specific exclusions like atomic energy and space.\nWhich statements are correct?",
                options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
                answer: 3,
                explanation: "All three statements accurately reflect the CVC Act, 2003 and the Lokpal and Lokayuktas Act, 2013.",
                subtag: "Current Affairs Governance"
            }
        ]
    },
    {
        id: 'sp_deep_pyq_20261225_hist_pol_geo',
        subjectId: 'deep_pyq',
        date: '2026-12-25',
        topic: 'Modern History, Fundamental Rights & Indian Geography PYQs',
        subtitle: 'Module 03 Deep Self-Study 15-Question UPSC PT Concept Set',
        difficulty: 'UPSC Prelims',
        recommendedMin: 18,
        questions: [
            {
                q: "With reference to the Charter Act of 1833:\n1. It ended commercial activities of the East India Company completely.\n2. It designated the Governor-General of Bengal as Governor-General of India.\n3. It separated legislative and executive functions of the Governor-General's Council for the first time.\nWhich statements are correct?",
                options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
                answer: 0,
                explanation: "Legislative and executive separation happened under the Charter Act of 1853, not 1833. Statements 1 & 2 are correct.",
                subtag: "Modern Indian History"
            },
            {
                q: "Arrange in chronological order:\n1. Karachi Session of INC\n2. Gandhi-Irwin Pact\n3. Second Round Table Conference\n4. Execution of Bhagat Singh, Sukhdev, and Rajguru",
                options: ["2 - 1 - 4 - 3", "2 - 4 - 1 - 3", "1 - 2 - 4 - 3", "4 - 2 - 1 - 3"],
                answer: 1,
                explanation: "Gandhi-Irwin Pact (5 Mar 1931) → Execution (23 Mar 1931) → Karachi Session (26–31 Mar 1931) → 2nd RTC (Sep–Dec 1931).",
                subtag: "Modern Indian History"
            },
            {
                q: "With reference to the Swadeshi Movement (1905–1908):\n1. Formal proclamation was made on Aug 7, 1905 at Calcutta Town Hall.\n2. Bengal National College had Aurobindo Ghosh as first Principal.\n3. 1906 Calcutta INC under Dadabhai Naoroji passed resolutions on Swaraj, Swadeshi, Boycott & National Education.\nWhich statements are correct?",
                options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
                answer: 3,
                explanation: "All three historical facts of the Swadeshi & Boycott Movement are accurate.",
                subtag: "Modern Indian History"
            },
            {
                q: "Consider the reform pairs:\n1. Satyashodhak Samaj : Jyotirao Phule\n2. Atmiya Sabha : Debendranath Tagore\n3. Servants of India Society : G.K. Gokhale\n4. Prarthana Samaj : Atmaram Pandurang\nHow many pairs are correctly matched?",
                options: ["Only one", "Only two", "Only three", "All four"],
                answer: 2,
                explanation: "Atmiya Sabha (1815) was founded by Raja Ram Mohan Roy (Debendranath Tagore founded Tattvabodhini Sabha). The other 3 are correct.",
                subtag: "Modern Indian History"
            },
            {
                q: "Which proposals were part of the Cabinet Mission Plan (1946)?\n1. Rejection of sovereign Pakistan\n2. Grouping of provinces into Sections A, B, and C\n3. Immediate right of any province to opt out of Indian Union\n4. Princely States retaining subjects other than those ceded to Union",
                options: ["1 and 2 only", "1, 2 and 4 only", "2, 3 and 4 only", "1, 2, 3 and 4"],
                answer: 1,
                explanation: "Immediate opt-out from the Indian Union was part of the Cripps Mission (1942); Cabinet Mission allowed opting out of a Group only after first elections.",
                subtag: "Modern Indian History"
            },
            {
                q: "Under Article 19(2), which are valid grounds for reasonable restrictions on speech and expression?\n1. Sovereignty and integrity of India\n2. Friendly relations with foreign States\n3. Contempt of court\n4. Protection of interests of any Scheduled Tribe",
                options: ["1, 2 and 3 only", "1, 3 and 4 only", "2 and 4 only", "1, 2, 3 and 4"],
                answer: 0,
                explanation: "Protection of ST interests is a ground under Art. 19(5) for movement/residence, not under Art. 19(2) for speech.",
                subtag: "Fundamental Rights"
            },
            {
                q: "Consider Article 21 of the Constitution:\n1. Maneka Gandhi (1978) linked Art. 21 with Articles 14 and 19.\n2. Puttaswamy (2017) affirmed Right to Privacy under Art. 21.\n3. Article 21 rights are available only to Indian citizens.\nWhich statements are correct?",
                options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
                answer: 0,
                explanation: "Article 21 applies to every 'person' (citizens and foreigners alike). Statements 1 & 2 are correct.",
                subtag: "Fundamental Rights"
            },
            {
                q: "Regarding writ jurisdiction (Art. 32 & Art. 226):\n1. Quo Warranto can be sought by any interested person.\n2. Prohibition can be issued against legislative bodies and private individuals.\n3. High Court jurisdiction under Art. 226 is discretionary.\nWhich statements are correct?",
                options: ["1 and 2 only", "1 and 3 only", "2 and 3 only", "1, 2 and 3"],
                answer: 1,
                explanation: "Prohibition applies only to judicial/quasi-judicial authorities, not legislatures or private individuals. Statements 1 & 3 are correct.",
                subtag: "Fundamental Rights"
            },
            {
                q: "Consider Part III Religious & Cultural Rights:\n1. 'Propagate' under Art. 25 includes right to forcibly convert.\n2. Art. 29 applies to both minorities and majority.\n3. Art. 30 explicitly defines 'minority' based on state-wise Census population.\nWhich statements are correct?",
                options: ["1 and 2 only", "1 and 3 only", "2 only", "1, 2 and 3"],
                answer: 2,
                explanation: "Stainislaus (1977) excluded forcible conversion; 'minority' is undefined in the Constitution; Art. 29 covers 'any section of citizens'.",
                subtag: "Fundamental Rights"
            },
            {
                q: "Regarding Basic Structure & Fundamental Rights:\n1. Kesavananda Bharati (1973) held Parliament cannot amend any Fundamental Right.\n2. I.R. Coelho (2007) subjected post-24 April 1973 Ninth Schedule laws to Basic Structure review.\n3. Under Art. 359, Articles 20 and 21 cannot be suspended during National Emergency.\nWhich statements are correct?",
                options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
                answer: 1,
                explanation: "Kesavananda Bharati allowed amending Fundamental Rights without altering Basic Structure. Statements 2 & 3 are correct.",
                subtag: "Fundamental Rights"
            },
            {
                q: "Consider these Himalayan passes:\n1. Zoji La : Connects Srinagar and Leh\n2. Shipki La : Himachal Pradesh\n3. Nathu La : Arunachal Pradesh\n4. Bomdi La : Sikkim\nHow many pairs are correctly matched?",
                options: ["Only one", "Only two", "Only three", "All four"],
                answer: 1,
                explanation: "Zoji La & Shipki La are correct. Nathu La is in Sikkim and Bomdi La is in Arunachal Pradesh.",
                subtag: "Indian Geography"
            },
            {
                q: "With reference to Indian river systems:\n1. Chenab is the largest Indus tributary, formed by Chandra and Bhaga at Tandi.\n2. Teesta originates in Sikkim and joins the Ganga directly in Bangladesh.\n3. Pranhita, Indravati, and Sabari are left-bank tributaries of Godavari.\nWhich statements are correct?",
                options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
                answer: 2,
                explanation: "Teesta joins the Brahmaputra (Jamuna) in Bangladesh, not the Ganga. Statements 1 & 3 are correct.",
                subtag: "Indian Geography"
            },
            {
                q: "Regarding the Indian Monsoon:\n1. In July, ITCZ shifts north to 20°N–25°N over the Gangetic plain.\n2. Withdrawal of Subtropical Westerly Jet north of Himalayas triggers monsoon burst with Tropical Easterly Jet onset.\n3. Negative Indian Ocean Dipole (IOD) brings above-normal Indian monsoon rain.\nWhich statements are correct?",
                options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
                answer: 0,
                explanation: "Positive IOD strengthens the Indian monsoon; negative IOD generally weakens it. Statements 1 & 2 are correct.",
                subtag: "Indian Geography"
            },
            {
                q: "Regarding Indian soils & vegetation:\n1. Black (Regur) soil is rich in lime/iron/magnesia/alumina but poor in phosphorus/nitrogen/organic matter.\n2. Laterite soil develops via intense leaching and suits cashew nut.\n3. Tropical Evergreen Forests occur on western slopes of Western Ghats, NE hills & Andaman-Nicobar.\nWhich statements are correct?",
                options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"],
                answer: 3,
                explanation: "All three statements match standard NCERT Indian Geography.",
                subtag: "Indian Geography"
            },
            {
                q: "Consider Protected Areas / Wetlands:\n1. Keoladeo NP : Fed by Gambhir and Banganga rivers\n2. Loktak Lake : Floating biomass called phumdis\n3. Nilgiri Biosphere Reserve : First BR of India (TN, KL, KA)\n4. Nokrek Biosphere Reserve : Garo Hills, Meghalaya\nHow many pairs are correctly matched?",
                options: ["Only one", "Only two", "Only three", "All four"],
                answer: 3,
                explanation: "All four wetland/biosphere reserve pairs are accurately matched.",
                subtag: "Indian Geography"
            }
        ]
    },
    {
        id: 'sp_english_20261223_tenses_voice',
        subjectId: 'english',
        date: '2026-12-23',
        topic: 'Tenses, Conditionals, Active-Passive Voice & Editorial Usage',
        subtitle: 'Module 01 Daily 15-Question Grammar & Editorial Practice Set',
        difficulty: 'Standard',
        recommendedMin: 12,
        questions: [
            { q: "Choose the option that correctly completes the conditional sentence: 'Had the regulatory authority intervened earlier, the financial crisis ______ averted.'", options: ["will have been", "would be", "would have been", "had been"], answer: 2, explanation: "Inverted third conditional ('Had + subject + V3') takes 'would have been' in the main clause.", subtag: "Tenses & Conditionals" },
            { q: "Identify the segment with a grammatical error: 'It is high time that the municipal corporation (A) / takes decisive action against (B) / illegal encroachments along (C) / the stormwater drains. (D)'", options: ["It is high time that the municipal corporation", "takes decisive action against", "illegal encroachments along", "the stormwater drains."], answer: 1, explanation: "'It is high time + subject' requires the simple past subjunctive ('took'), not 'takes'.", subtag: "Tenses & Conditionals" },
            { q: "Improve the bracketed part: 'If she [would have studied] the policy draft carefully, she would not have missed the crucial proviso.'", options: ["had studied", "would study", "studied", "No improvement"], answer: 0, explanation: "In a third conditional, the 'if'-clause takes past perfect ('had studied'), never 'would have'.", subtag: "Tenses & Conditionals" },
            { q: "Fill in the blank: 'By the time the relief convoy reaches the landslide-hit valley tomorrow, the stranded villagers ______ without power for seventy-two hours.'", options: ["will be", "have been", "would have been", "will have been"], answer: 3, explanation: "Duration measured up to a specified future point ('By the time... tomorrow') requires future perfect ('will have been').", subtag: "Tenses & Conditionals" },
            { q: "Select the grammatically accurate sentence:", options: ["If the committee recommends a fiscal stimulus, inflation might have resurfaced.", "Were the committee to recommend a fiscal stimulus, inflation might resurface.", "Should the committee recommended a fiscal stimulus, inflation would resurface.", "Had the committee recommended a fiscal stimulus, inflation will resurface."], answer: 1, explanation: "'Were + subject + to-infinitive' is a formal inverted second conditional properly paired with 'might resurface'.", subtag: "Tenses & Conditionals" },
            { q: "Convert into Passive Voice: 'Someone has tampered with the sealed electronic voting machines.'", options: ["The sealed electronic voting machines has been tampered with.", "The sealed electronic voting machines were tampered.", "The sealed electronic voting machines have been tampered with.", "The sealed electronic voting machines have been tampered."], answer: 2, explanation: "Prepositional verbs ('tamper with') keep their preposition in passive voice, and plural 'machines' takes 'have been'.", subtag: "Active-Passive Voice" },
            { q: "Convert into Passive Voice: 'Who drafted the preliminary framework of the constitutional amendment?'", options: ["By whom was the preliminary framework of the constitutional amendment drafted?", "By who was the preliminary framework of the constitutional amendment drafted?", "Who was the preliminary framework of the constitutional amendment drafted?", "By whom the preliminary framework of the constitutional amendment was drafted?"], answer: 0, explanation: "'Who' in active simple past converts to 'By whom + was + subject + V3?' with auxiliary inversion.", subtag: "Active-Passive Voice" },
            { q: "Select the correct Active Voice of: 'The whistle-blower's identity must not be divulged under any circumstances.'", options: ["One should not have divulged the whistle-blower's identity under any circumstances.", "The whistle-blower must not divulge his identity under any circumstances.", "Nobody should be divulging the whistle-blower's identity under any circumstances.", "One must not divulge the whistle-blower's identity under any circumstances."], answer: 3, explanation: "'must not be + V3' with general agent converts to 'One must not divulge'.", subtag: "Active-Passive Voice" },
            { q: "Convert into Passive Voice: 'The panel's unexpected findings surprised the veteran economists.'", options: ["The veteran economists were surprised by the panel's unexpected findings.", "The veteran economists were surprised at the panel's unexpected findings.", "The veteran economists are surprised with the panel's unexpected findings.", "The veteran economists had been surprised by the panel's unexpected findings."], answer: 1, explanation: "In standard grammar, 'surprised' takes the preposition 'at' when referring to a fact or finding.", subtag: "Active-Passive Voice" },
            { q: "Convert the imperative into Passive Voice: 'Ensure strict compliance with the environmental clearance norms.'", options: ["Strict compliance with the environmental clearance norms should be ensuring.", "Let strict compliance with the environmental clearance norms ensured.", "Let strict compliance with the environmental clearance norms be ensured.", "You are requested to be ensured strict compliance with the environmental clearance norms."], answer: 2, explanation: "Imperative commands convert via 'Let + object + be + past participle'.", subtag: "Active-Passive Voice" },
            { q: "Editorial excerpt: 'While fiscal consolidation remains imperative to anchor sovereign bond yields, an abrupt withdrawal of capital expenditure risks choking off the nascent private investment cycle.' What is the author's primary argument?", options: ["Debt reduction should be balanced carefully so as not to stall emerging private-sector investment.", "Sovereign bond yields are unrelated to government capital expenditure.", "Private investment has already reached full capacity.", "Governments must immediately halt all capital spending."], answer: 0, explanation: "The author advocates calibrated fiscal consolidation that protects nascent private investment.", subtag: "Editorial Usage" },
            { q: "Fill in the blank: 'Rather than adopting a ______ approach that penalises minor procedural lapses, the regulator should foster a culture of voluntary compliance.'", options: ["conciliatory", "draconian", "ephemeral", "magnanimous"], answer: 1, explanation: "'Draconian' (excessively harsh) contrasts directly with fostering voluntary compliance.", subtag: "Editorial Usage" },
            { q: "What does 'a tightrope walk' mean in: 'Holding rates steady was a tightrope walk between taming sticky inflation and preserving growth momentum'?", options: ["A reckless gamble without data", "A complete reversal of policy", "An easy bureaucratic formality", "A delicate situation requiring careful balance between two competing risks"], answer: 3, explanation: "'Tightrope walk' signifies delicately balancing two opposing risks.", subtag: "Editorial Usage" },
            { q: "Choose the grammatically and idiomatically correct editorial sentence:", options: ["The proposed legislation aims at bridge the digital divide, thereby empowering rural entrepreneurs.", "The proposed legislation aims to bridging the digital divide, thereby empowering rural entrepreneurs.", "The proposed legislation aims to bridge the digital divide, thereby empowering rural entrepreneurs.", "The proposed legislation is aimed to bridging the digital divide, thereby empowering rural entrepreneurs."], answer: 2, explanation: "'Aim' takes either 'to + base verb' ('aims to bridge') or 'at + gerund' ('aims at bridging').", subtag: "Editorial Usage" },
            { q: "Editorial excerpt: 'Judicial pendency cannot be remedied merely by increasing sanctioned judge strength; without process re-engineering and robust case-management protocols, additional benches will simply inherit the same systemic bottlenecks.' Which assumption underlies this claim?", options: ["Increasing judges worsens legal verdict quality.", "Procedural inefficiencies, rather than judicial shortages alone, drive case backlogs.", "Case-management software has failed everywhere.", "Sanctioned judge strength should be reduced."], answer: 1, explanation: "Claiming new benches inherit the same bottlenecks assumes procedural inefficiency is a core driver of pendency.", subtag: "Editorial Usage" }
        ]
    },
    {
        id: 'sp_science_20261223_elec_acids_nutr',
        subjectId: 'science',
        date: '2026-12-23',
        topic: 'Electricity, Magnetism, Acids-Bases & Human Nutrition',
        subtitle: 'Module 05 Science 15-Question Revision Sprint (Physics • Chemistry • Biology)',
        difficulty: 'Standard',
        recommendedMin: 14,
        questions: [
            { q: "Which set of properties is essential for an electric fuse wire?", options: ["Low resistance and high melting point", "High resistance and low melting point", "Low resistance and low melting point", "High resistance and high melting point"], answer: 1, explanation: "High resistance generates heat quickly (H=I²Rt) and low melting point breaks the circuit safely.", subtag: "Physics: Electricity & Magnetism" },
            { q: "Inside a long current-carrying straight solenoid, the magnetic field lines are:", options: ["Concentric circles centered on the axis", "Diverging radially outward", "Parallel straight lines, indicating a uniform magnetic field", "Zero along the central axis"], answer: 2, explanation: "Parallel, equidistant lines indicate a uniform magnetic field inside a long solenoid.", subtag: "Physics: Electricity & Magnetism" },
            { q: "A metallic wire of resistance R is stretched uniformly to double its original length at constant volume. What is its new resistance?", options: ["4R", "2R", "R/2", "R/4"], answer: 0, explanation: "Doubling length halves area (volume constant), so R' = ρ(2L)/(A/2) = 4R.", subtag: "Physics: Electricity & Magnetism" },
            { q: "One kilowatt-hour (1 kWh) of electrical energy is equivalent to:", options: ["3.6 × 10⁵ Joules", "3.6 × 10⁶ Joules", "3.6 × 10⁴ Joules", "1.0 × 10⁶ Joules"], answer: 1, explanation: "1 kWh = 1000 W × 3600 s = 3.6 × 10⁶ Joules.", subtag: "Physics: Electricity & Magnetism" },
            { q: "Which material is most suitable for making the core of an electromagnet?", options: ["Hard steel", "Copper", "Alnico", "Soft iron"], answer: 3, explanation: "Soft iron has high permeability and low retentivity, magnetizing and demagnetizing rapidly.", subtag: "Physics: Electricity & Magnetism" },
            { q: "Which organic acid is predominantly present in tamarind and unripe grapes?", options: ["Tartaric acid", "Oxalic acid", "Citric acid", "Malic acid"], answer: 0, explanation: "Tamarind and unripe grapes naturally contain tartaric acid.", subtag: "Chemistry: Acids & Bases" },
            { q: "Which compound is commonly known as 'Milk of Magnesia' and used as an antacid?", options: ["Magnesium carbonate", "Calcium hydroxide", "Magnesium hydroxide", "Sodium carbonate"], answer: 2, explanation: "Milk of Magnesia is Mg(OH)₂, a mild base neutralizing excess stomach HCl.", subtag: "Chemistry: Acids & Bases" },
            { q: "Electrolysis of aqueous sodium chloride (brine) in the chlor-alkali process forms:", options: ["Sodium oxide, chlorine, and oxygen", "Sodium hydroxide, chlorine, and hydrogen", "Sodium carbonate, hydrogen, and oxygen", "Sodium bicarbonate and HCl"], answer: 1, explanation: "2NaCl + 2H₂O → 2NaOH + Cl₂ + H₂.", subtag: "Chemistry: Acids & Bases" },
            { q: "Tooth enamel (calcium hydroxyapatite) starts corroding when mouth pH falls below:", options: ["7.0", "6.5", "6.0", "5.5"], answer: 3, explanation: "Below pH 5.5, bacterial acids begin dissolving calcium hydroxyapatite.", subtag: "Chemistry: Acids & Bases" },
            { q: "Aqua regia consists of concentrated HCl and concentrated HNO₃ in the volume ratio:", options: ["3 : 1", "1 : 3", "2 : 1", "1 : 2"], answer: 0, explanation: "Aqua regia is freshly prepared in a 3:1 ratio of conc. HCl to conc. HNO₃.", subtag: "Chemistry: Acids & Bases" },
            { q: "Which vitamin–deficiency pair is INCORRECTLY matched?", options: ["Vitamin A — Xerophthalmia", "Vitamin B1 — Beriberi", "Vitamin D — Osteomalacia", "Vitamin K — Pernicious anaemia"], answer: 3, explanation: "Pernicious anaemia is caused by Vitamin B12 deficiency; Vitamin K deficiency causes impaired clotting.", subtag: "Biology: Nutrition" },
            { q: "Which metal atom lies at the center of the Vitamin B12 (cobalamin) molecule?", options: ["Iron", "Magnesium", "Cobalt", "Zinc"], answer: 2, explanation: "Vitamin B12 contains a central cobalt (Co) atom.", subtag: "Biology: Nutrition" },
            { q: "Which enzyme in human saliva starts starch digestion into maltose?", options: ["Ptyalin (Salivary amylase)", "Pepsin", "Trypsin", "Lipase"], answer: 0, explanation: "Salivary amylase (ptyalin) initiates starch breakdown in the mouth.", subtag: "Biology: Nutrition" },
            { q: "What is the primary role of bile juice in human digestion?", options: ["Digesting proteins into amino acids", "Emulsifying large fat globules and making chyme alkaline for pancreatic enzymes", "Converting glucose to glycogen in the stomach", "Secreting HCl in the small intestine"], answer: 1, explanation: "Bile salts emulsify fats and bicarbonate creates an alkaline medium for pancreatic enzymes.", subtag: "Biology: Nutrition" },
            { q: "Kwashiorkor in young children is primarily caused by severe deficiency of:", options: ["Dietary fibre", "Iodine", "Proteins", "Vitamin C"], answer: 2, explanation: "Kwashiorkor results from severe protein malnutrition.", subtag: "Biology: Nutrition" }
        ]
    },
    {
        id: 'sp_math_20261222_time_work_pipes',
        subjectId: 'mathematics',
        date: '2026-12-22',
        topic: 'Time & Work, Efficiency & Pipes-Cisterns',
        subtitle: 'Day-2 Practice Set: 15 Just Previous Class + 5 Combined Topic Questions',
        difficulty: 'CSAT / SSC',
        recommendedMin: 25,
        questions: [
            { q: "A can complete a work in 12 days and B in 18 days. If they work together for 4 days, what fraction of work is left?", options: ["5/9", "1/3", "4/9", "2/9"], answer: 2, explanation: "Total=36; A=3, B=2; 4 days = 20 units; Left = 16/36 = 4/9.", subtag: "Previous Class (15 Qs)" },
            { q: "A+B finish a work in 10 days, B+C in 15 days, C+A in 20 days. In how many days can C alone finish it?", options: ["60 days", "120 days", "90 days", "80 days"], answer: 1, explanation: "Total=60; A+B=6, B+C=4, C+A=3 ⇒ A+B+C=6.5 ⇒ C=0.5/day ⇒ 60/0.5 = 120 days.", subtag: "Previous Class (15 Qs)" },
            { q: "A, B, C finish a task in 15, 20, 30 days. All start together; A leaves after 1 day and B leaves 3 days before completion. Total days taken?", options: ["13 days", "12 days", "14 days", "15 days"], answer: 0, explanation: "Total=60 (A=4,B=3,C=2). 4(1)+3(T-3)+2T=60 ⇒ 5T=65 ⇒ T=13 days.", subtag: "Previous Class (15 Qs)" },
            { q: "A finishes a job in 16 days and B in 24 days. Working on alternate days starting with A, in how many days is it finished?", options: ["18 days", "19.5 days", "20 days", "19 days"], answer: 3, explanation: "Total=48 (A=3,B=2). 2-day cycle=5. 9 cycles (18d)=45 units. Day 19: A does remaining 3 units ⇒ 19 days.", subtag: "Previous Class (15 Qs)" },
            { q: "A is 50% more efficient than B, and C is 20% less efficient than A. If A and B together finish in 12 days, how many days will C alone take?", options: ["20 days", "25 days", "24 days", "30 days"], answer: 1, explanation: "B=10, A=15, C=12. Total = 25×12 = 300. C alone = 300/12 = 25 days.", subtag: "Previous Class (15 Qs)" },
            { q: "A is thrice as good a workman as B and finishes a job in 40 days less than B. Working together, how many days will they take?", options: ["12 days", "18 days", "15 days", "20 days"], answer: 2, explanation: "Time ratio 1:3 ⇒ diff 2 parts=40 ⇒ A=20d, B=60d. Together = (20×60)/80 = 15 days.", subtag: "Previous Class (15 Qs)" },
            { q: "If 18 men working 8 hrs/day build a 120m wall in 10 days, how many men are needed to build a 180m wall in 12 days working 6 hrs/day?", options: ["30 men", "24 men", "27 men", "36 men"], answer: 0, explanation: "(18×10×8)/120 = (M×12×6)/180 ⇒ 12 = 0.4M ⇒ M = 30 men.", subtag: "Previous Class (15 Qs)" },
            { q: "4 men or 6 women complete a work in 24 days. In how many days will 2 men and 9 women complete it?", options: ["10 days", "15 days", "16 days", "12 days"], answer: 3, explanation: "2M = 3W ⇒ 2M+9W = 12W (double of 6W) ⇒ 24/2 = 12 days.", subtag: "Previous Class (15 Qs)" },
            { q: "4 men and 3 women finish a work in 20 days; 2 men and 3 women in 30 days. Days for 6 men and 3 women?", options: ["12 days", "15 days", "16 days", "18 days"], answer: 1, explanation: "20(4M+3W)=30(2M+3W) ⇒ M:W=3:2. Total=360. Rate(6M+3W)=24 ⇒ 360/24 = 15 days.", subtag: "Previous Class (15 Qs)" },
            { q: "A contractor hires 50 men for a 60-day road project. After 40 days only half is done. How many extra men are needed to finish on time?", options: ["40 men", "60 men", "50 men", "100 men"], answer: 2, explanation: "Half work = 2000 man-days. Remaining 2000 man-days / 20 days = 100 men ⇒ 50 extra men.", subtag: "Previous Class (15 Qs)" },
            { q: "Pipe A fills in 15h, B in 20h, waste pipe C empties in 30h. All opened together fill the tank in:", options: ["12 hours", "10 hours", "15 hours", "14 hours"], answer: 0, explanation: "Cap=60; Net = 4+3-2 = 5/hr ⇒ 60/5 = 12 hours.", subtag: "Previous Class (15 Qs)" },
            { q: "A tap fills a cistern in 8h, but with a leak it takes 12h. In how many hours will the leak alone empty a full cistern?", options: ["16 hours", "20 hours", "18 hours", "24 hours"], answer: 3, explanation: "Cap=24; Tap=+3, Net=+2 ⇒ Leak=-1/hr ⇒ 24 hours.", subtag: "Previous Class (15 Qs)" },
            { q: "Pipes A and B fill a tank in 24 min and 32 min. Both opened together; after how many minutes should B close so the tank fills in 18 min?", options: ["6 minutes", "8 minutes", "10 minutes", "12 minutes"], answer: 1, explanation: "Cap=96 (A=4,B=3). A runs 18 min = 72 units; B fills 24 units in 24/3 = 8 min.", subtag: "Previous Class (15 Qs)" },
            { q: "Pipe A fills in 5h, B empties in 15h. Opened alternately for 1h each starting with A, when is the tank first full?", options: ["13 hours", "14 hours", "15 hours", "12 hours"], answer: 0, explanation: "Cap=15 (A=+3, B=-1). 6 cycles (12h)=12 units; 13th hr A adds 3 ⇒ 15 units in 13 hours.", subtag: "Previous Class (15 Qs)" },
            { q: "Pipes A & B fill in 20 & 30 min; waste pipe C empties 10 L/min. Together all three fill in 24 min. Tank capacity?", options: ["180 litres", "200 litres", "240 litres", "300 litres"], answer: 2, explanation: "Cap=120 units (A=6, B=4, Net=5 ⇒ C=-5 units/min = 10 L/min ⇒ 1u=2L ⇒ 240 L).", subtag: "Previous Class (15 Qs)" },
            { q: "A finishes in 15d, B in 20d. With C they finish in 6d for Rs. 4,800 total wage. What is C's share?", options: ["Rs. 1,200", "Rs. 1,600", "Rs. 1,920", "Rs. 1,440"], answer: 3, explanation: "Total=60 (A=4, B=3, A+B+C=10 ⇒ C=3). Share ratio 4:3:3 ⇒ C = (3/10)×4800 = Rs. 1,440.", subtag: "Combined Topic (5 Qs)" },
            { q: "A (10d) and B (15d) take a Rs. 6,000 job. A works 4d, B works 3d, C finishes remainder in 4d. Difference between B's and C's share?", options: ["Rs. 900", "Rs. 1,200", "Rs. 1,500", "Rs. 1,800"], answer: 1, explanation: "Total=30 (A=3,B=2). Work: A=12, B=6, C=12 (2:1:2). B=1200, C=2400 ⇒ Diff = Rs. 1,200.", subtag: "Combined Topic (5 Qs)" },
            { q: "Daily efficiency ratio Man:Woman:Child = 5:4:2. 4M, 5W, 10C earn Rs. 18,000 in 12 days. Daily wage of 1 woman?", options: ["Rs. 100", "Rs. 125", "Rs. 75", "Rs. 150"], answer: 0, explanation: "Group eff = 20+20+20 = 60/day. Daily wage = 18000/12 = 1500 ⇒ 1 eff unit = Rs. 25 ⇒ Woman (4) = Rs. 100.", subtag: "Combined Topic (5 Qs)" },
            { q: "Flow rate ∝ diameter². Two pipes have diameters 2:3. If pipe A alone fills in 52 min, both together take:", options: ["18 minutes", "20 minutes", "16 minutes", "14 minutes"], answer: 2, explanation: "Rate ratio 4:9. Cap = 4×52 = 208. Combined rate = 13 ⇒ 208/13 = 16 min.", subtag: "Combined Topic (5 Qs)" },
            { q: "6 skilled workers fill a reservoir in 16h; 8 apprentices in 24h. An electric pump equals 4 skilled + 4 apprentices. Hours for pump to fill 75%?", options: ["9 hours", "10 hours", "14 hours", "12 hours"], answer: 3, explanation: "96S=192A ⇒ S=2A. Cap=192. Pump=4(2)+4(1)=12/hr. 75% of 192 = 144 ⇒ 144/12 = 12 hours.", subtag: "Combined Topic (5 Qs)" }
        ]
    },
    {
        id: 'sp_personality_20261225_officer_eq',
        subjectId: 'speaking_personality',
        date: '2026-12-25',
        topic: 'Officer Personality, Emotional Composure & Ethical Leadership',
        subtitle: 'Module 04 Antigravity Personality Development 10-Question Scenario Assessment',
        difficulty: 'UPSC Interview',
        recommendedMin: 12,
        questions: [
            { q: "During a UPSC Personality Test, a board member abruptly interrupts your answer and calls it 'completely detached from rural reality.' What shows highest composure?", options: ["Raise your voice and cite five statistics to prove them wrong.", "Pause briefly, acknowledge their emphasis on ground realities calmly, and illustrate your point with one concise practical field example.", "Abandon your position immediately and agree completely to avoid confrontation.", "Stay silent and ask the chairperson to change the topic."], answer: 1, explanation: "Poise under stress combines calm acknowledgment with grounded reasoning—neither defensive nor sycophantic.", subtag: "Emotional Composure" },
            { q: "As a probationary BDO, your senior routinely delays signing beneficiary cheques unless middlemen 'follow up.' Best ethical action?", options: ["Leak files anonymously to journalists.", "Ignore it to protect your annual appraisal.", "Maintain transparent digital file tracking, clear files strictly on merit within your authority, and formally escalate documented delays via vigilance channels.", "Confront the senior angrily in a public meeting."], answer: 2, explanation: "Ethical leadership pairs moral courage with institutional discipline and documented formal escalation.", subtag: "Ethical Leadership" },
            { q: "Briefing angry commuters after a sudden metro shutdown during peak hours, what reflects officer-like demeanor?", options: ["Maintain open posture, state the exact reason clearly, outline shuttle alternatives immediately, and give a realistic restoration timeline.", "Use heavy technical jargon so commuters stop asking questions.", "Promise restoration in 10 minutes despite a 1-hour estimate just to disperse the crowd.", "Avoid eye contact and delegate announcements to a junior guard."], answer: 0, explanation: "Credible crisis communication relies on honesty, empathy, actionable alternatives, and realistic timelines.", subtag: "Communication & Demeanor" },
            { q: "Leading an election control room when two false EVM malfunction rumours go viral and party agents call anxiously, how should you respond?", options: ["Switch off your phone for an hour.", "Threaten callers with arrest before verifying facts.", "Halt voting across all booths immediately.", "Delegate rapid booth verification to sector magistrates, stay calm on calls, and issue factual verified updates."], answer: 3, explanation: "High EQ combines self-regulation with rapid factual verification and steady authority.", subtag: "Emotional Composure" },
            { q: "A close college friend asks for non-public land-acquisition alignment details so his family can buy adjacent plots. How should you respond?", options: ["Share general verbal hints with no paper trail.", "Refuse firmly, explain official confidentiality and insider-abuse rules, and recuse yourself if any conflict of interest arises.", "Tell him after drafting if he promises secrecy.", "Ask him to route the request through another colleague."], answer: 1, explanation: "Public office is a fiduciary trust; refusing confidential leaks and recusing from conflicts uphold integrity.", subtag: "Ethical Leadership" },
            { q: "In a review meeting, a soft-spoken junior colleague is repeatedly talked over by louder peers while trying to share a critical safety observation. Mature leadership action?", options: ["Wait until after the meeting to ask her to email privately.", "Harshly reprimand the louder peers in front of everyone.", "Politely pause crosstalk, invite the junior colleague by name to finish her observation, and integrate it into the decision.", "Interrupt everyone and guess what she meant."], answer: 2, explanation: "Inclusive leadership creates psychological safety respectfully without humiliating others.", subtag: "Communication & Demeanor" },
            { q: "A welfare scheme misses its quarterly target by 12% because field staff refused to skip genuine verification checks. Senior leadership is displeased. Right stance?", options: ["Own the 12% shortfall transparently, present genuine verification bottlenecks, and propose corrective outreach camps rather than fudging numbers.", "Tell operators to mark pending applications complete.", "Blame junior clerks in your review note.", "Waive all eligibility checks for a week."], answer: 0, explanation: "Accountability means owning outcomes honestly, protecting ethical staff, and fixing bottlenecks.", subtag: "Ethical Leadership" },
            { q: "After a harsh performance review despite months of overtime, you feel angry and humiliated. Most emotionally intelligent first step?", options: ["Send an immediate angry rebuttal email.", "Vent openly to subordinates for sympathy.", "Thank the superior for feedback, request a brief follow-up after 24 hours to cool down, and ask for specific observable examples to act upon.", "Silently withdraw effort next month."], answer: 2, explanation: "Pausing before reacting prevents defensive escalation and converts tough feedback into growth.", subtag: "Emotional Composure" },
            { q: "Asked in an interview about an obscure bilateral treaty's exact year which you do not recall, what shows optimal candour?", options: ["Guess a plausible year confidently and talk fast around it.", "Claim the treaty is outdated and irrelevant.", "Apologise profusely three times while looking down.", "State politely and directly that you don't recall the exact year, share broader context if certain, and offer to read up on it."], answer: 3, explanation: "Calm intellectual honesty without bluffing or fluster is prized in officer selection.", subtag: "Communication & Demeanor" },
            { q: "Inspecting a government hospital, you see an elderly labourer turned away from emergency triage for lacking address proof despite a free emergency-stabilisation rule. First action?", options: ["Order a 30-day inquiry committee before acting.", "Ensure the patient receives immediate emergency medical attention first, then counsel duty staff on the statutory mandate and audit triage compliance.", "Advise him to visit a private clinic.", "Fine the clerk on the spot without checking SOP clarity."], answer: 1, explanation: "Compassionate public leadership secures immediate life-saving care first, then enforces compliance.", subtag: "Ethical Leadership" }
        ]
    },
    {
        id: 'sp_reasoning_20261223_blood_dir_seat',
        subjectId: 'reasoning',
        date: '2026-12-23',
        topic: 'Blood Relations, Direction Sense & Seating Arrangement',
        subtitle: 'Day-2 Practice Set: 15 Just Previous Class + 5 Combined Topic Questions',
        difficulty: 'CSAT / SSC',
        recommendedMin: 22,
        questions: [
            { q: "Pointing to a photograph of a man, Ananya said, 'His mother's only daughter is my mother.' How is the man related to Ananya?", options: ["Father", "Brother", "Maternal Uncle", "Cousin"], answer: 2, explanation: "His mother's only daughter is his sister = Ananya's mother ⇒ The man is Ananya's Maternal Uncle.", subtag: "Previous Class (15 Qs)" },
            { q: "If A+B = A is father of B, A-B = sister, A×B = husband, A÷B = mother, which expression shows 'P is the maternal grandmother of S'?", options: ["P ÷ Q + R - S", "P ÷ Q ÷ R - S", "P + Q ÷ R - S", "P ÷ Q × R ÷ S"], answer: 1, explanation: "P ÷ Q (P mother of Q), Q ÷ R (Q mother of R), R - S (R sister of S) ⇒ Q is S's mother, so P is maternal grandmother of S.", subtag: "Previous Class (15 Qs)" },
            { q: "In a family of 6 (A–F) with 2 married couples: D is grandmother of A & mother of B; C is wife of B & mother of F; A is brother of F; F is granddaughter of E. How is E related to B?", options: ["Father", "Brother", "Father-in-law", "Uncle"], answer: 0, explanation: "B & C are couple 1 with children A, F. Remaining D (female, B's mother) & E form couple 2 ⇒ E is B's Father.", subtag: "Previous Class (15 Qs)" },
            { q: "Introducing a boy, Rajesh said, 'He is the son of the only daughter of my father's mother.' How is the boy related to Rajesh?", options: ["Brother", "Nephew", "Cousin", "Son"], answer: 2, explanation: "Only daughter of Rajesh's paternal grandmother = Rajesh's paternal aunt. Her son is Rajesh's Cousin.", subtag: "Previous Class (15 Qs)" },
            { q: "Family of 6 (A–F): C is sister of F, E is mother of C, B is brother of E's husband, D is father of A and grandfather of F. There are 2 fathers, 3 brothers, 1 mother. How is F related to B?", options: ["Son", "Nephew", "Brother", "Cousin"], answer: 1, explanation: "D is father of A; A is E's husband & father of C, F. B is A's brother. To have 3 brothers (A, B, F), F is male ⇒ F is B's Nephew.", subtag: "Previous Class (15 Qs)" },
            { q: "If P×Q = brother, P+Q = mother, P-Q = sister, P÷Q = father, how is M related to Q in 'M ÷ N × O - P + Q'?", options: ["Paternal Grandfather", "Maternal Grandfather", "Father", "Maternal Uncle"], answer: 1, explanation: "M is father of N, O, P; P is mother of Q ⇒ M is Maternal Grandfather of Q.", subtag: "Previous Class (15 Qs)" },
            { q: "Seven members (P–V): P is son of Q (not mother); R & Q married; S is brother of Q; T is daughter of R; U is brother of P; V is daughter of S. How many females?", options: ["2", "3", "4", "Cannot be determined"], answer: 1, explanation: "Females are R, T, V (3); males are Q, P, S, U (4).", subtag: "Previous Class (15 Qs)" },
            { q: "Pointing to a portrait, Vikram said, 'She is the daughter-in-law of the paternal grandmother of my father's only son.' If Vikram's father has no brothers, who is she to Vikram?", options: ["Sister", "Aunt", "Mother", "Wife"], answer: 2, explanation: "Father's only son = Vikram; his paternal grandmother's daughter-in-law (with no uncles) = Vikram's Mother.", subtag: "Previous Class (15 Qs)" },
            { q: "A man walks 12 km North, then 8 km South, then 3 km East. Distance & direction from start?", options: ["5 km, North-East", "7 km, North-East", "5 km, South-East", "11 km, North-West"], answer: 0, explanation: "Net 4 km North & 3 km East ⇒ √(3²+4²) = 5 km North-East.", subtag: "Previous Class (15 Qs)" },
            { q: "Priya walks 15 m West from A, turns right 10 m, turns left 5 m, turns left 10 m to B. Distance AB & direction of A from B?", options: ["20 m, West", "20 m, East", "10 m, East", "25 m, West"], answer: 1, explanation: "B is at (-20, 0) from A(0, 0). Distance = 20 m, and A is East of B.", subtag: "Previous Class (15 Qs)" },
            { q: "One morning after sunrise, Amit and Bharat face each other. Bharat's shadow falls exactly to his left. Which direction is Amit facing?", options: ["North", "South", "East", "West"], answer: 1, explanation: "Morning shadow falls West. West is to Bharat's left ⇒ Bharat faces North ⇒ Amit faces South.", subtag: "Previous Class (15 Qs)" },
            { q: "Rohan faces North-West, turns 90° clockwise, then 180° anticlockwise, then 45° clockwise. Now facing?", options: ["South-West", "West", "South", "North-East"], answer: 1, explanation: "Net = +90 - 180 + 45 = -45° (45° anticlockwise from NW) = West.", subtag: "Previous Class (15 Qs)" },
            { q: "At 12 noon, a clock's minute hand points North-East. Where does its hour hand point at 1:30 PM?", options: ["North", "East", "South-East", "South"], answer: 1, explanation: "Clock rotated +45° CW. At 1:30 PM, hour hand is 45° CW from 12 ⇒ 45° + 45° = 90° = East.", subtag: "Previous Class (15 Qs)" },
            { q: "P is 8m East of Q; R is 6m North of P; S is 4m West of R; T is 9m South of S. Shortest distance QT?", options: ["5 m", "6 m", "7 m", "8 m"], answer: 0, explanation: "Q(0,0) → P(8,0) → R(8,6) → S(4,6) → T(4,-3). QT = √(4²+(-3)²) = 5 m.", subtag: "Previous Class (15 Qs)" },
            { q: "If South-East becomes North and North-East becomes West, what will West become?", options: ["North-East", "South-East", "North-West", "South-West"], answer: 1, explanation: "Each direction shifts 135° anticlockwise: West (270°) - 135° = 135° = South-East.", subtag: "Previous Class (15 Qs)" },
            { q: "Six friends A–F sit in a row facing North: C is between A and E; D is not at any end; B is immediate right of E; D is 3rd left of E; F is at an end. Who sits immediately right of D?", options: ["A", "C", "F", "E"], answer: 0, explanation: "Order left-to-right: F, D, A, C, E, B ⇒ A sits immediately right of D.", subtag: "Combined Topic (5 Qs)" },
            { q: "Six persons P–U sit around a circle facing centre: P opposite T; Q immediate right of P; S 2nd right of T; R not adjacent to Q. Who sits immediate left of R?", options: ["T", "S", "U", "P"], answer: 0, explanation: "Clock positions: T(12), U(2), Q(4), P(6), S(8), R(10). Immediate left (CW) of R(10) is T(12).", subtag: "Combined Topic (5 Qs)" },
            { q: "In a row facing North, Rahul is 14th from left and Mohit is 19th from right. After interchanging, Rahul becomes 23rd from left. Total students & Mohit's new rank from right?", options: ["41 students; 28th from right", "42 students; 28th from right", "41 students; 27th from right", "40 students; 29th from right"], answer: 0, explanation: "Total = 23+19-1 = 41. Mohit takes 14th from left = 41-14+1 = 28th from right.", subtag: "Combined Topic (5 Qs)" },
            { q: "Five friends A–E scored different marks. B scored more than only E. D scored more than A, but less than C. Who scored second highest?", options: ["A", "C", "D", "B"], answer: 2, explanation: "Order: C > D > A > B > E ⇒ Second highest is D.", subtag: "Combined Topic (5 Qs)" },
            { q: "Two parallel rows of 4 facing each other: Row 1 (A,B,C,D facing South), Row 2 (P,Q,R,S facing North). C is at extreme right of Row 1; A is 2nd left of D; person facing A sits immediate right of P; Q is at an end with S immediate right of Q. Who faces B?", options: ["P", "Q", "R", "S"], answer: 0, explanation: "West-to-East: Row 1 = C, D, B, A; Row 2 = Q, S, P, R ⇒ P faces B.", subtag: "Combined Topic (5 Qs)" }
        ]
    },
    {
        id: 'sp_cse_cap_20261224_economy_rbi',
        subjectId: 'cse_cap',
        date: '2026-12-24',
        topic: 'Indian Economy, RBI Monetary Policy, Budget & Global Bodies',
        subtitle: 'Module 02 CSE Foundation & CAP 15-Question UPSC Prelims Economy Set',
        difficulty: 'UPSC Prelims',
        recommendedMin: 18,
        questions: [
            { q: "Regarding the Monetary Policy Committee (MPC) in India:\n1. Statutory body under the RBI Act, 1934.\n2. Six-member committee where RBI Governor holds a casting vote.\n3. Decisions are binding on RBI and it must meet at least 4 times a year.\nWhich statements are correct?", options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"], answer: 3, explanation: "All three statements accurately reflect Sections 45ZB & 45ZI of the RBI Act, 1934.", subtag: "Monetary Policy" },
            { q: "Regarding the Standing Deposit Facility (SDF):\n1. Requires no government securities collateral from RBI.\n2. Eligible for CRR maintenance by scheduled commercial banks.\n3. Serves as the floor of the LAF corridor.\nWhich statements are correct?", options: ["1 and 2 only", "1 and 3 only", "2 and 3 only", "1, 2 and 3"], answer: 1, explanation: "SDF balances qualify for SLR maintenance, NOT CRR. Statements 1 & 3 are correct.", subtag: "Monetary Policy" },
            { q: "Under Flexible Inflation Targeting (FIT), RBI fails its inflation target if:", options: ["WPI exceeds 6% for 2 quarters.", "Average CPI-Combined stays above 6% or below 2% for any 3 consecutive quarters.", "Core inflation exceeds 4% for 4 quarters.", "CPI deviates from 4% in any single year."], answer: 1, explanation: "Under Section 45ZN, breach of 4% ± 2% CPI-Combined for 3 consecutive quarters constitutes failure.", subtag: "Monetary Policy" },
            { q: "Which factor leads to an INCREASE in the money multiplier?\n1. Increase in CRR\n2. Increase in banking habits & digital payments\n3. Increase in SLR\n4. Increase in currency-to-deposit ratio", options: ["1 and 3 only", "2 only", "2 and 4 only", "1, 2 and 4 only"], answer: 1, explanation: "Wider banking & digital payments lower the currency-to-deposit ratio (c), raising the money multiplier m=(1+c)/(c+r).", subtag: "Monetary Policy" },
            { q: "Regarding External Benchmark Lending Rate (EBLR):\n1. New floating retail & MSE loans must link to an external benchmark.\n2. Banks can use RBI Repo Rate or 3M/6M GoI T-Bill yields.\n3. Interest rate under EBLR must be reset only once a year.\nWhich statements are correct?", options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"], answer: 0, explanation: "Under EBLR, interest rates must be reset at least once every 3 months (not once a year). Statements 1 & 2 are correct.", subtag: "Monetary Policy" },
            { q: "Regarding Union Budget fiscal indicators:\n1. Primary Deficit = Fiscal Deficit minus Interest Payments.\n2. Effective Revenue Deficit = Revenue Deficit minus grants to States for creating capital assets.\n3. Zero Primary Deficit means borrowing solely covers past interest payments.\nWhich statements are correct?", options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"], answer: 3, explanation: "All three fiscal definitions are accurate.", subtag: "Fiscal Policy & Budget" },
            { q: "Regarding the FRBM Act, 2003 (as amended):\n1. Escape clause allows deviation for national security, war, calamity, or severe agricultural collapse.\n2. N.K. Singh Committee capped escape-clause deviation at 0.5% of GDP per year.\n3. Government must lay Macro-economic Framework, Medium-Term Fiscal Policy & Fiscal Policy Strategy Statements before Parliament.\nWhich statements are correct?", options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"], answer: 3, explanation: "All three statements accurately state FRBM Act Sections 3 & 4.", subtag: "Fiscal Policy & Budget" },
            { q: "Which are classified as 'Capital Receipts' in the Union Budget?\n1. Recoveries of loans & advances\n2. Disinvestment proceeds from CPSEs\n3. Grants from foreign governments\n4. Market borrowings via G-Secs & T-Bills", options: ["1 and 2 only", "1, 2 and 4 only", "2, 3 and 4 only", "1, 2, 3 and 4"], answer: 1, explanation: "Foreign grants are Non-Tax Revenue Receipts; items 1, 2, and 4 are Capital Receipts.", subtag: "Fiscal Policy & Budget" },
            { q: "Regarding the GST Council:\n1. Constitutional body under Article 279A.\n2. Centre has 1/3rd voting weightage and States combined have 2/3rd.\n3. Decisions require a two-thirds majority of weighted votes cast.\nWhich statements are correct?", options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"], answer: 0, explanation: "GST Council decisions require a three-fourths (75%) majority, not two-thirds. Statements 1 & 2 are correct.", subtag: "Fiscal Policy & Budget" },
            { q: "Regarding Ways and Means Advances (WMA):\n1. Temporary RBI liquidity facility bridging government cash-flow mismatches.\n2. Subject to pre-agreed limits at interest linked to Repo Rate.\n3. State Special Drawing Facility (SDF) is backed by GoI securities/T-Bills collateral.\nWhich statements are correct?", options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"], answer: 3, explanation: "All three statements accurately describe WMA and State SDF.", subtag: "Fiscal Policy & Budget" },
            { q: "Regarding IMF Special Drawing Rights (SDRs):\n1. International reserve asset, not a currency or claim on IMF.\n2. Basket of 5 currencies: USD, EUR, CNY, JPY, GBP.\n3. General allocations follow member IMF quotas.\nWhich statements are correct?", options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"], answer: 3, explanation: "All three statements about IMF SDRs are correct.", subtag: "International Institutions" },
            { q: "Of the 5 World Bank Group institutions (1. IBRD, 2. IDA, 3. IFC, 4. MIGA, 5. ICSID), India is a member of:", options: ["1, 2 and 3 only", "1, 2, 3 and 4 only", "1, 3, 4 and 5 only", "1, 2, 3, 4 and 5"], answer: 1, explanation: "India is a member of IBRD, IDA, IFC, and MIGA, but NOT ICSID.", subtag: "International Institutions" },
            { q: "WTO Agreement on Agriculture subsidy boxes:\n1. Amber Box : Trade-distorting support subject to reduction\n2. Blue Box : Production-limiting programmes exempt from caps\n3. Green Box : Non/minimally trade-distorting (R&D, pest control)\nHow many pairs are correctly matched?", options: ["Only one", "Only two", "All three", "None"], answer: 2, explanation: "All three WTO agricultural subsidy boxes are accurately matched.", subtag: "International Institutions" },
            { q: "Regarding AIIB and NDB:\n1. India is a founding member of both and 2nd largest shareholder in AIIB.\n2. NDB founding members hold equal voting shares, unlike AIIB's capital-weighted voting.\n3. Both restrict membership solely to Asian nations.\nWhich statements are correct?", options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"], answer: 0, explanation: "Both AIIB and NDB include non-Asian members. Statements 1 & 2 are correct.", subtag: "International Institutions" },
            { q: "Regarding BIS and Basel III in India:\n1. RBI is a member of BIS.\n2. RBI mandates 9% minimum CRAR (excluding CCB) vs. 8% global Basel III floor.\n3. BCBS has supranational legal power to fine commercial banks directly.\nWhich statements are correct?", options: ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"], answer: 0, explanation: "BCBS issues standards implemented by national regulators and has no supranational fining authority. Statements 1 & 2 are correct.", subtag: "International Institutions" }
        ]
    }
];
