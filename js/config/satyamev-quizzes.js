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
    }
];
