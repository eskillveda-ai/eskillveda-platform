/**
 * VidyAI Curriculum & Syllabus Database
 * Aligned with CBSE, SEBA (Secondary Education Board of Assam), ICSE and State Boards
 * Dynamically resolves Classes 6-10 across Science, Mathematics, Social Studies, AI & Computer Science
 * Includes authentic bilingual metadata (English, Assamese, Hindi)
 */

export const BOARDS = [
  { id: 'CBSE', name: 'CBSE (Central Board)', region: 'National', category: 'Central' },
  { id: 'ICSE', name: 'ICSE / ISC (Council for CISCE)', region: 'National', category: 'Central' },
  { id: 'SEBA', name: 'SEBA (Assam State Board)', region: 'Assam', category: 'State' },
  { id: 'AHSEC', name: 'AHSEC (Assam Higher Secondary)', region: 'Assam', category: 'State' },
  { id: 'UPMSP', name: 'UP Board (UPMSP Uttar Pradesh)', region: 'Uttar Pradesh', category: 'State' },
  { id: 'MSBSHSE', name: 'Maharashtra Board (MSBSHSE)', region: 'Maharashtra', category: 'State' },
  { id: 'KSEEB', name: 'Karnataka Board (KSEEB / KSEAB)', region: 'Karnataka', category: 'State' },
  { id: 'TNBSE', name: 'Tamil Nadu Board (TNBSE)', region: 'Tamil Nadu', category: 'State' },
  { id: 'WBBSE', name: 'West Bengal Board (WBBSE)', region: 'West Bengal', category: 'State' },
  { id: 'BSEB', name: 'Bihar Board (BSEB)', region: 'Bihar', category: 'State' },
  { id: 'RBSE', name: 'Rajasthan Board (RBSE)', region: 'Rajasthan', category: 'State' },
  { id: 'GSEB', name: 'Gujarat Board (GSEB)', region: 'Gujarat', category: 'State' },
  { id: 'BIEAP', name: 'Andhra Pradesh Board (BSEAP)', region: 'Andhra Pradesh', category: 'State' },
  { id: 'TSBIE', name: 'Telangana Board (TSBIE)', region: 'Telangana', category: 'State' },
  { id: 'KBPE', name: 'Kerala Board (KBPE)', region: 'Kerala', category: 'State' },
  { id: 'MPBSE', name: 'Madhya Pradesh Board (MPBSE)', region: 'Madhya Pradesh', category: 'State' },
  { id: 'PSEB', name: 'Punjab Board (PSEB)', region: 'Punjab', category: 'State' },
  { id: 'NIOS', name: 'NIOS (National Open School)', region: 'National', category: 'Open' },
  { id: 'IGCSE', name: 'Cambridge Assessment (IGCSE)', region: 'International', category: 'International' },
  { id: 'IB', name: 'IB (International Baccalaureate)', region: 'International', category: 'International' },
  { id: 'STATE', name: 'Other State Board (General)', region: 'State', category: 'State' }
];

export const CLASSES = [
  { id: '6', label: 'Class 6', age: '11-12 yrs' },
  { id: '7', label: 'Class 7', age: '12-13 yrs' },
  { id: '8', label: 'Class 8', age: '13-14 yrs' },
  { id: '9', label: 'Class 9', age: '14-15 yrs' },
  { id: '10', label: 'Class 10 (Board)', age: '15-16 yrs' },
  { id: '11', label: 'Class 11', age: '16-17 yrs' },
  { id: '12', label: 'Class 12 (Board)', age: '17-18 yrs' }
];

export const SUBJECTS = [
  { id: 'Science', label: 'Science', icon: 'Atom' },
  { id: 'Mathematics', label: 'Mathematics', icon: 'Calculator' },
  { id: 'Physics', label: 'Physics', icon: 'Zap' },
  { id: 'Chemistry', label: 'Chemistry', icon: 'FlaskConical' },
  { id: 'Biology', label: 'Biology', icon: 'Dna' },
  { id: 'AI', label: 'AI & Comp Sci', icon: 'Cpu' },
  { id: 'Social', label: 'Social Science', icon: 'Globe2' },
  { id: 'English', label: 'English', icon: 'BookOpen' }
];

export const LANGUAGES = [
  { id: 'en', label: 'English', native: 'English', flag: '🇬🇧' },
  { id: 'as', label: 'Assamese', native: 'অসমীয়া', flag: '🇮🇳' },
  { id: 'hi', label: 'Hindi', native: 'हिंदी', flag: '🇮🇳' },
  { id: 'bn', label: 'Bengali', native: 'বাংলা', flag: '🇮🇳' },
];

export const CURRICULUM_DATA = {
  // CBSE Class 10 Science
  'CBSE-10-science': {
    subject: 'Science',
    board: 'CBSE',
    class: '10',
    chapters: [
      {
        id: 'c10s-ch1',
        number: 1,
        title: 'Chemical Reactions and Equations',
        title_as: 'ৰাসায়নিক বিক্ৰিয়া আৰু সমীকৰণ',
        description: 'Types of chemical reactions, balancing equations, oxidation and reduction, corrosion, and rancidity.',
        topics: ['Balancing Equations', 'Combination & Decomposition', 'Displacement & Double Displacement', 'Redox Reactions', 'Corrosion & Rancidity'],
        keyFormulas: ['Fe + CuSO₄ → FeSO₄ + Cu', '2H₂ + O₂ → 2H₂O', 'CaCO₃ → CaO + CO₂'],
        difficulty: 'Medium'
      },
      {
        id: 'c10s-ch2',
        number: 2,
        title: 'Acids, Bases and Salts',
        title_as: 'এচিড, ক্ষাৰক আৰু লৱণ',
        description: 'Properties of acids and bases, pH scale, neutralization, and preparation of important salts.',
        topics: ['Indicators & pH Scale', 'Neutralization Reaction', 'Bleaching Powder & Baking Soda', 'Plaster of Paris'],
        keyFormulas: ['pH = -log[H⁺]', 'Acid + Base → Salt + Water', 'CaSO₄·½H₂O (POP)'],
        difficulty: 'Medium'
      },
      {
        id: 'c10s-ch3',
        number: 3,
        title: 'Metals and Non-metals',
        title_as: 'ধাতু আৰু অধাতু',
        description: 'Physical & chemical properties of metals, reactivity series, ionic compounds, extraction of metals.',
        topics: ['Reactivity Series', 'Ionic Bonding & Properties', 'Metallurgy & Roasting/Calcination', 'Corrosion Prevention'],
        keyFormulas: ['2Mg + O₂ → 2MgO', 'NaCl: Na⁺ + Cl⁻'],
        difficulty: 'Medium'
      },
      {
        id: 'c10s-ch6',
        number: 6,
        title: 'Life Processes',
        title_as: 'জীৱন প্ৰক্ৰিয়া',
        description: 'Autotrophic and heterotrophic nutrition, respiration, human circulatory system, and nephron excretion.',
        topics: ['Photosynthesis Mechanism', 'Human Digestive System', 'Aerobic vs Anaerobic Respiration', 'Double Circulation in Heart', 'Nephron Excretion'],
        keyFormulas: ['6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂'],
        difficulty: 'Hard'
      },
      {
        id: 'c10s-ch10',
        number: 10,
        title: 'Light - Reflection and Refraction',
        title_as: 'পোহৰ - প্ৰতিফলন আৰু প্ৰতিসৰণ',
        description: 'Spherical mirrors, ray diagrams, mirror formula, Snell\'s law, lens formula, power of lenses.',
        topics: ['Mirror Formula (1/f = 1/v + 1/u)', 'Laws of Refraction & Snell\'s Law', 'Lens Formula & Magnification', 'Power of Lens (Dioptres)'],
        keyFormulas: ['1/f = 1/v + 1/u (Mirror)', '1/f = 1/v - 1/u (Lens)', 'P = 1/f (Power in Dioptres)', 'n = c/v'],
        difficulty: 'Hard'
      },
      {
        id: 'c10s-ch12',
        number: 12,
        title: 'Electricity',
        title_as: 'বিদ্যুৎ',
        description: 'Electric current, potential difference, Ohm\'s law, series/parallel resistors, Joule\'s heating law.',
        topics: ['Ohm\'s Law (V = IR)', 'Series vs Parallel Resistance', 'Joule\'s Heating Effect (H = I²Rt)', 'Electric Power (P = VI)'],
        keyFormulas: ['V = IR', 'R_s = R₁ + R₂', '1/R_p = 1/R₁ + 1/R₂', 'P = VI = I²R = V²/R', '1 kWh = 3.6 × 10⁶ J'],
        difficulty: 'Hard'
      }
    ]
  },

  // CBSE Class 10 Mathematics
  'CBSE-10-mathematics': {
    subject: 'Mathematics',
    board: 'CBSE',
    class: '10',
    chapters: [
      {
        id: 'c10m-ch1',
        number: 1,
        title: 'Real Numbers',
        title_as: 'প্ৰকৃত সংখ্যা',
        description: 'Fundamental Theorem of Arithmetic, irrationality proofs of √2, √3, decimal expansions.',
        topics: ['Prime Factorization', 'HCF and LCM Relation', 'Proof of Irrationality for √p'],
        keyFormulas: ['HCF(a, b) × LCM(a, b) = a × b'],
        difficulty: 'Easy'
      },
      {
        id: 'c10m-ch3',
        number: 3,
        title: 'Pair of Linear Equations in Two Variables',
        title_as: 'দুটা চলকত ৰৈখিক সমীকৰণযোৰ',
        description: 'Substitution, elimination, graphical solutions, consistency criteria.',
        topics: ['Graphical Solutions', 'Substitution Method', 'Elimination Method', 'Unique/Infinite/No Solution Conditions'],
        keyFormulas: ['a₁/a₂ ≠ b₁/b₂ (Unique)', 'a₁/a₂ = b₁/b₂ = c₁/c₂ (Infinite)', 'a₁/a₂ = b₁/b₂ ≠ c₁/c₂ (No Sol)'],
        difficulty: 'Medium'
      },
      {
        id: 'c10m-ch4',
        number: 4,
        title: 'Quadratic Equations',
        title_as: 'দ্বিঘাত সমীকৰণ',
        description: 'Standard form ax²+bx+c=0, factorization, quadratic formula, discriminant nature of roots.',
        topics: ['Factorization Method', 'Quadratic Formula', 'Discriminant D = b² - 4ac', 'Word Problems on Speed & Age'],
        keyFormulas: ['x = (-b ± √(b² - 4ac)) / (2a)', 'D > 0 (Two Real Roots)', 'D = 0 (Equal Roots)', 'D < 0 (No Real Roots)'],
        difficulty: 'Medium'
      },
      {
        id: 'c10m-ch8',
        number: 8,
        title: 'Introduction to Trigonometry',
        title_as: 'ত্ৰিকোণমিতিৰ পৰিচয়',
        description: 'Trigonometric ratios (sin, cos, tan), standard angle values, fundamental identities.',
        topics: ['Trigonometric Ratios in Right Triangle', 'Values at 0°, 30°, 45°, 60°, 90°', 'Identity: sin²θ + cos²θ = 1', '1 + tan²θ = sec²θ'],
        keyFormulas: ['sin²θ + cos²θ = 1', 'sec²θ - tan²θ = 1', 'cosec²θ - cot²θ = 1', 'tanθ = sinθ/cosθ'],
        difficulty: 'Hard'
      },
      {
        id: 'c10m-ch14',
        number: 14,
        title: 'Statistics',
        title_as: 'পৰিসংখ্যা',
        description: 'Mean of grouped data, Modal class formula, Median with cumulative frequencies.',
        topics: ['Mean (Direct & Step-deviation)', 'Mode of Grouped Data', 'Median with Ogives', '3 Median = Mode + 2 Mean'],
        keyFormulas: ['Mean = Σ(fᵢxᵢ)/Σfᵢ', 'Mode = l + [(f₁-f₀)/(2f₁-f₀-f₂)]h', '3 Median = Mode + 2 Mean'],
        difficulty: 'Medium'
      }
    ]
  },

  // SEBA Class 8 Science
  'SEBA-8-science': {
    subject: 'Science',
    board: 'SEBA',
    class: '8',
    chapters: [
      {
        id: 's8s-ch1',
        number: 1,
        title: 'Crop Production and Management',
        title_as: 'শস্য উৎপাদন আৰু ব্যৱস্থাপনা',
        description: 'Kharif and Rabi crops, soil preparation, sowing, manures/fertilizers, irrigation methods, harvesting.',
        topics: ['Kharif vs Rabi Crops', 'Ploughing & Soil Prep', 'Drip vs Sprinkler Irrigation', 'Manure vs Fertilizers'],
        keyFormulas: ['Kharif: June-Sept (Paddy)', 'Rabi: Oct-March (Wheat, Mustard)'],
        difficulty: 'Easy'
      },
      {
        id: 's8s-ch11',
        number: 11,
        title: 'Force and Pressure',
        title_as: 'বল আৰু চাপ',
        description: 'Contact and non-contact forces, atmospheric pressure, liquid pressure calculations.',
        topics: ['Contact Forces (Muscular, Friction)', 'Non-contact Forces (Gravity, Magnetism)', 'Pressure = Force / Area', 'Atmospheric Pressure'],
        keyFormulas: ['P = F / A', '1 Pascal (Pa) = 1 N/m²'],
        difficulty: 'Medium'
      },
      {
        id: 's8s-ch12',
        number: 12,
        title: 'Friction',
        title_as: 'ঘৰ্ষণ',
        description: 'Static, sliding, rolling friction, reducing friction with ball bearings and lubricants.',
        topics: ['Causes of Friction', 'Static > Sliding > Rolling', 'Friction: A Necessary Evil', 'Fluid Friction & Streamlining'],
        keyFormulas: ['Static Friction > Sliding Friction > Rolling Friction'],
        difficulty: 'Easy'
      },
      {
        id: 's8s-ch13',
        number: 13,
        title: 'Sound',
        title_as: 'শব্দ',
        description: 'Vibrating bodies, human voice box (larynx), frequency, amplitude, audible range 20Hz-20kHz.',
        topics: ['Sound Mediums (Solid > Liquid > Gas)', 'Human Ear Anatomy', 'Frequency (Hz) & Pitch', 'Amplitude & Loudness (dB)'],
        keyFormulas: ['Frequency (ν) = 1/T', 'Speed in air ≈ 343 m/s', 'Audible Range: 20 Hz - 20,000 Hz'],
        difficulty: 'Medium'
      }
    ]
  },

  // SEBA Class 8 Mathematics
  'SEBA-8-mathematics': {
    subject: 'Mathematics',
    board: 'SEBA',
    class: '8',
    chapters: [
      {
        id: 's8m-ch1',
        number: 1,
        title: 'Rational Numbers',
        title_as: 'পৰিমেয় সংখ্যা',
        description: 'Properties of rational numbers, additive/multiplicative inverse, number line representation.',
        topics: ['Closure, Commutative & Associative Properties', 'Distributive Law a(b+c) = ab+ac', 'Finding Rational Numbers Between Two Points'],
        keyFormulas: ['p/q form where q ≠ 0', 'Additive Inverse: -a', 'Multiplicative Inverse: 1/a'],
        difficulty: 'Easy'
      },
      {
        id: 's8m-ch2',
        number: 2,
        title: 'Linear Equations in One Variable',
        title_as: 'এটা চলকত ৰৈখিক সমীকৰণ',
        description: 'Solving linear equations with variables on one side and both sides, practical word problems.',
        topics: ['Solving ax + b = 0', 'Cross Multiplication in Fractions', 'Word Problems on Age & Perimeter'],
        keyFormulas: ['ax + b = 0 ⇒ x = -b/a'],
        difficulty: 'Medium'
      },
      {
        id: 's8m-ch6',
        number: 6,
        title: 'Squares and Square Roots',
        title_as: 'বৰ্গ আৰু বৰ্গমূল',
        description: 'Pythagorean triplets, prime factorization, long division method for square roots.',
        topics: ['Pythagorean Triplets (2m, m²-1, m²+1)', 'Prime Factorization Method', 'Long Division Method for Decimals'],
        keyFormulas: ['(2m)² + (m² - 1)² = (m² + 1)²', '√a² = a'],
        difficulty: 'Medium'
      },
      {
        id: 's8m-ch9',
        number: 9,
        title: 'Algebraic Expressions and Identities',
        title_as: 'বীজগণিতীয় ৰাশি আৰু অভেদসমূহ',
        description: 'Monomials, polynomials, standard identities (a+b)², (a-b)², (a²-b²).',
        topics: ['Like & Unlike Terms', 'Identity I: (a+b)² = a² + 2ab + b²', 'Identity II: (a-b)² = a² - 2ab + b²', 'Identity III: a² - b² = (a+b)(a-b)'],
        keyFormulas: ['(a + b)² = a² + 2ab + b²', '(a - b)² = a² - 2ab + b²', 'a² - b² = (a + b)(a - b)'],
        difficulty: 'Hard'
      }
    ]
  },

  // CBSE Class 9 Science
  'CBSE-9-science': {
    subject: 'Science',
    board: 'CBSE',
    class: '9',
    chapters: [
      {
        id: 'c9s-ch1',
        number: 1,
        title: 'Matter in Our Surroundings',
        title_as: 'আমাৰ চাৰিওকাষৰ পদাৰ্থ',
        description: 'States of matter, latent heat, evaporation factors, Kelvin and Celsius temperature conversion.',
        topics: ['Solid, Liquid, Gas Properties', 'Latent Heat of Fusion & Vaporization', 'Evaporation Cooling Effect', 'Kelvin = °C + 273.15'],
        keyFormulas: ['K = °C + 273.15', 'Density = Mass / Volume'],
        difficulty: 'Easy'
      },
      {
        id: 'c9s-ch8',
        number: 8,
        title: 'Motion',
        title_as: 'গতি',
        description: 'Distance, displacement, velocity, acceleration, three equations of motion, uniform circular motion.',
        topics: ['Distance vs Displacement', 'Speed vs Velocity', 'Equations of Motion: v = u+at, s = ut+½at²', 'Velocity-Time Graphs'],
        keyFormulas: ['v = u + at', 's = ut + ½at²', 'v² - u² = 2as', 'a = (v - u)/t'],
        difficulty: 'Hard'
      },
      {
        id: 'c9s-ch9',
        number: 9,
        title: 'Force and Laws of Motion',
        title_as: 'বল আৰু গতি বিষয়ক নিয়মসমূহ',
        description: 'Newton\'s three laws of motion, inertia, momentum, conservation of linear momentum.',
        topics: ['Newton\'s First Law & Inertia', 'Newton\'s Second Law (F = ma)', 'Newton\'s Third Law (Action & Reaction)', 'Law of Conservation of Momentum'],
        keyFormulas: ['F = ma', 'p = mv', 'm₁u₁ + m₂u₂ = m₁v₁ + m₂v₂'],
        difficulty: 'Hard'
      },
      {
        id: 'c9s-ch10',
        number: 10,
        title: 'Gravitation',
        title_as: 'মহাকৰ্ষণ',
        description: 'Universal law of gravitation, free fall, acceleration due to gravity (g), mass vs weight, Archimedes principle.',
        topics: ['Universal Law of Gravitation (F = G·M·m/d²)', 'Value of g = 9.8 m/s²', 'Mass vs Weight (W = mg)', 'Archimedes Principle & Buoyancy'],
        keyFormulas: ['F = G·(M·m)/r²', 'g = G·M/R²', 'W = mg', 'Relative Density = Density of Substance / Density of Water'],
        difficulty: 'Hard'
      }
    ]
  },

  // CBSE Class 9 Mathematics
  'CBSE-9-mathematics': {
    subject: 'Mathematics',
    board: 'CBSE',
    class: '9',
    chapters: [
      {
        id: 'c9m-ch1',
        number: 1,
        title: 'Number Systems',
        title_as: 'সংখ্যা প্ৰণালী',
        description: 'Rational numbers, irrational numbers on number line, real numbers and laws of exponents.',
        topics: ['Rational vs Irrational Numbers', 'Representing √x on Number Line', 'Rationalizing Denominators', 'Laws of Exponents (aᵖ · a = aᵖ⁺)'],
        keyFormulas: ['aᵐ · aⁿ = aᵐ⁺ⁿ', '(aᵐ)ⁿ = aᵐⁿ', '1/(√a + √b) = (√a - √b)/(a - b)'],
        difficulty: 'Medium'
      },
      {
        id: 'c9m-ch2',
        number: 2,
        title: 'Polynomials',
        title_as: 'বহুপদ ৰাশি',
        description: 'Degree of polynomials, zeroes of polynomial, Remainder theorem, Factor theorem, algebraic identities.',
        topics: ['Zeroes of Polynomial', 'Remainder Theorem & Factor Theorem', 'Splitting Middle Term Factorization', 'Identity (x+y+z)² & x³+y³+z³'],
        keyFormulas: ['(x+y+z)² = x²+y²+z²+2xy+2yz+2zx', 'x³+y³+z³-3xyz = (x+y+z)(x²+y²+z²-xy-yz-zx)'],
        difficulty: 'Medium'
      },
      {
        id: 'c9m-ch6',
        number: 6,
        title: 'Lines and Angles',
        title_as: 'ৰেখা আৰু কোণ',
        description: 'Intersecting and non-intersecting lines, pairs of angles, parallel lines and transversals, angle sum property.',
        topics: ['Linear Pair Axiom', 'Vertically Opposite Angles Theorem', 'Alternate Interior & Corresponding Angles', 'Angle Sum of Triangle = 180°'],
        keyFormulas: ['Linear Pair: ∠A + ∠B = 180°', 'Sum of Angles in Δ = 180°'],
        difficulty: 'Medium'
      }
    ]
  },

  // AI & Computer Science Track
  'CBSE-10-ai': {
    subject: 'AI & Computer Science',
    board: 'CBSE',
    class: '10',
    chapters: [
      {
        id: 'c10ai-ch1',
        number: 1,
        title: 'Introduction to Artificial Intelligence',
        title_as: 'কৃত্ৰিম বুদ্ধিমত্তা পৰিচয়',
        description: 'Foundations of AI, Machine Learning, Deep Learning, AI domains (CV, NLP, Data), and ethics.',
        topics: ['Domains: Data Science, Computer Vision, NLP', 'AI Project Cycle (Scoping, Acquisition, Exploration, Modelling, Evaluation)', 'Neural Networks Concept', 'AI Ethics & Bias'],
        keyFormulas: ['Precision = TP / (TP + FP)', 'Recall = TP / (TP + FN)', 'F1 = 2·P·R/(P+R)'],
        difficulty: 'Medium'
      },
      {
        id: 'c10ai-ch2',
        number: 2,
        title: 'Computer Vision & Neural Networks',
        title_as: 'কম্পিউটাৰ ভিজন আৰু নিউৰেল নেটৱৰ্ক',
        description: 'Image processing, pixel representation, convolutional layers, object detection, and feature maps.',
        topics: ['Pixel Matrices & RGB Channels', 'Convolutional Filters & Edge Detection', 'Image Classification Pipeline', 'Applications in Autonomous Systems'],
        keyFormulas: ['Image Resolution = Width × Height × Channels'],
        difficulty: 'Hard'
      },
      {
        id: 'c10ai-ch3',
        number: 3,
        title: 'Natural Language Processing (NLP)',
        title_as: 'প্ৰাকৃতিক ভাষা প্ৰক্ৰিয়াকৰণ',
        description: 'Text pre-processing, tokenization, stop-word removal, stemming, bag-of-words, and sentiment analysis.',
        topics: ['Text Tokenization & Lemmatization', 'TF-IDF Vectorization', 'N-grams and Bag of Words', 'Transformer & LLM Architectures'],
        keyFormulas: ['TF-IDF = TF(t, d) × log(N / DF(t))'],
        difficulty: 'Hard'
      }
    ]
  }
};

/**
 * Dynamic Curriculum Resolver
 * Always returns a rich, structured syllabus for any Board, Class, and Subject
 */
export function getCurriculum(board = 'CBSE', classLevel = '10', subject = 'Science') {
  const normalizedSub = subject.toLowerCase().includes('math')
    ? 'mathematics'
    : subject.toLowerCase().includes('ai') || subject.toLowerCase().includes('comp')
    ? 'ai'
    : subject.toLowerCase().includes('soc')
    ? 'social'
    : 'science';

  const exactKey = `${board}-${classLevel}-${normalizedSub}`;
  if (CURRICULUM_DATA[exactKey]) {
    return CURRICULUM_DATA[exactKey];
  }

  // Check fallback by subject and class across other boards
  for (const b of ['CBSE', 'SEBA', 'ICSE', 'STATE']) {
    const fallbackKey = `${b}-${classLevel}-${normalizedSub}`;
    if (CURRICULUM_DATA[fallbackKey]) {
      return {
        ...CURRICULUM_DATA[fallbackKey],
        board: board,
        class: classLevel
      };
    }
  }

  // Synthesize rich authentic syllabus dynamically for unseeded combinations
  const classNum = parseInt(classLevel, 10) || 10;
  let dynamicChapters = [];

  if (normalizedSub === 'mathematics') {
    dynamicChapters = [
      {
        id: `${board.toLowerCase()}-c${classNum}m-ch1`,
        number: 1,
        title: classNum <= 7 ? 'Integers & Fractions' : classNum === 8 ? 'Rational Numbers' : 'Real Numbers',
        title_as: classNum <= 7 ? 'অখণ্ড সংখ্যা আৰু ভগ্নাংশ' : 'পৰিমেয় আৰু বাস্তৱ সংখ্যা',
        description: `Fundamental properties, operations, and number line proofs for Class ${classNum}.`,
        topics: ['Properties of Numbers', 'Order of Operations', 'Prime Factorization', 'HCF and LCM'],
        keyFormulas: ['a + (-a) = 0', 'a/b ÷ c/d = (a·d)/(b·c)'],
        difficulty: 'Easy'
      },
      {
        id: `${board.toLowerCase()}-c${classNum}m-ch2`,
        number: 2,
        title: classNum <= 8 ? 'Algebraic Expressions & Linear Equations' : 'Polynomials & Quadratic Equations',
        title_as: 'বীজগণিতীয় ৰাশি আৰু সমীকৰণ',
        description: `Forming algebraic equations, solving variables, and graphing solutions.`,
        topics: ['Like & Unlike Terms', 'Linear Equations in 1 & 2 Variables', 'Factorization Methods', 'Word Problems'],
        keyFormulas: ['ax + b = c ⇒ x = (c-b)/a', '(a+b)² = a² + 2ab + b²'],
        difficulty: 'Medium'
      },
      {
        id: `${board.toLowerCase()}-c${classNum}m-ch3`,
        number: 3,
        title: classNum <= 8 ? 'Geometry & Mensuration' : 'Coordinate Geometry & Triangles',
        title_as: 'জ্যামিতি আৰু পৰিমিতি',
        description: `Angles, area, perimeter, surface area, volume, and geometric theorems.`,
        topics: ['Properties of Triangles & Quadrilaterals', 'Area of Circle & Plane Figures', 'Surface Area & Volume', 'Pythagoras Theorem'],
        keyFormulas: ['Area of Δ = ½ × base × height', 'Area of Circle = πr²', 'Pythagoras: a² + b² = c²'],
        difficulty: 'Medium'
      },
      {
        id: `${board.toLowerCase()}-c${classNum}m-ch4`,
        number: 4,
        title: classNum <= 8 ? 'Data Handling & Graphs' : 'Statistics & Probability',
        title_as: 'পৰিসংখ্যা আৰু সম্ভাৱিতা',
        description: `Bar graphs, pie charts, mean, median, mode, and probability of events.`,
        topics: ['Mean, Median, Mode', 'Frequency Tables', 'Probability Formula P(E)', 'Interpreting Graphs'],
        keyFormulas: ['Mean = Sum of Observations / Total', 'P(Event) = Favorable / Total'],
        difficulty: 'Easy'
      }
    ];
  } else if (normalizedSub === 'ai') {
    dynamicChapters = [
      {
        id: `${board.toLowerCase()}-c${classNum}ai-ch1`,
        number: 1,
        title: 'Introduction to AI & Smart Technology',
        title_as: 'কৃত্ৰিম বুদ্ধিমত্তা আৰু আধুনিক প্ৰযুক্তি',
        description: `Foundations of AI, how algorithms think, machine learning vs human intelligence.`,
        topics: ['Definition of AI', 'Rule-based vs Learning Systems', 'Daily Life AI Examples', 'Ethics in AI'],
        keyFormulas: ['Data + Algorithm = Trained Model'],
        difficulty: 'Easy'
      },
      {
        id: `${board.toLowerCase()}-c${classNum}ai-ch2`,
        number: 2,
        title: 'Computer Vision & Robotics',
        title_as: 'কম্পিউটাৰ ভিজন আৰু ৰবটিক্স',
        description: `How computers see and recognize images, pixels, object classification, and robotics.`,
        topics: ['Pixels & Color Channels', 'Edge Detection Filters', 'Object Recognition in Phones', 'Sensors in Robotics'],
        keyFormulas: ['RGB: (R, G, B) values from 0-255'],
        difficulty: 'Medium'
      },
      {
        id: `${board.toLowerCase()}-c${classNum}ai-ch3`,
        number: 3,
        title: 'NLP & Generative AI',
        title_as: 'প্ৰাকৃতিক ভাষা আৰু জেনেৰেটিভ এআই',
        description: `How AI understands speech and text, chatbots, large language models, prompt design.`,
        topics: ['Text Tokenization', 'Speech-to-Text Conversion', 'Chatbots & Assistants', 'Effective Prompt Writing'],
        keyFormulas: ['Tokens ≈ Words/Syllables'],
        difficulty: 'Medium'
      }
    ];
  } else if (normalizedSub === 'social') {
    dynamicChapters = [
      {
        id: `${board.toLowerCase()}-c${classNum}soc-ch1`,
        number: 1,
        title: 'History: Heritage & Freedom Struggle',
        title_as: 'ইতিহাস: ঐতিহ্য আৰু স্বাধীনতা সংগ্ৰাম',
        description: `Civilizations, national movement, regional history of Assam & India.`,
        topics: ['Ancient Civilizations', 'Freedom Movement Milestones', 'Key Leaders & Reformers', 'Constitutional Heritage'],
        keyFormulas: ['1857: First War of Independence', '1947: Indian Independence'],
        difficulty: 'Medium'
      },
      {
        id: `${board.toLowerCase()}-c${classNum}soc-ch2`,
        number: 2,
        title: 'Geography: Resources & Environment',
        title_as: 'ভূগোল: সম্পদ আৰু পৰিৱেশ',
        description: `Landforms, climate, river systems (Brahmaputra/Ganga), forests, and sustainable development.`,
        topics: ['Natural Resources (Renewable vs Non-renewable)', 'River Systems & Monsoons', 'Soil Types in India', 'Conservation Methods'],
        keyFormulas: ['Resource Conservation = Sustainable Development'],
        difficulty: 'Easy'
      },
      {
        id: `${board.toLowerCase()}-c${classNum}soc-ch3`,
        number: 3,
        title: 'Civics & Democratic Governance',
        title_as: 'ৰাজনীতি বিজ্ঞান আৰু গণতন্ত্ৰ',
        description: `Fundamental rights, parliament structure, judiciary, and local governance.`,
        topics: ['Fundamental Rights & Duties', 'Role of Parliament & Prime Minister', 'Judiciary System', 'Panchayati Raj'],
        keyFormulas: ['Preamble: Sovereign, Socialist, Secular, Democratic Republic'],
        difficulty: 'Medium'
      }
    ];
  } else {
    // General Science
    dynamicChapters = [
      {
        id: `${board.toLowerCase()}-c${classNum}s-ch1`,
        number: 1,
        title: classNum <= 7 ? 'Food, Nutrition & Living Organisms' : classNum === 8 ? 'Crop Management & Microorganisms' : 'Matter, Cells & Living Systems',
        title_as: 'পদাৰ্থ, কোষ আৰু জীৱজগত',
        description: `Biological organization, cellular respiration, plant nutrition, and ecosystems.`,
        topics: ['Cell Structure & Organelles', 'Photosynthesis & Nutrition', 'Microorganisms: Friend & Foe', 'Ecosystem Balance'],
        keyFormulas: ['Photosynthesis: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂'],
        difficulty: 'Medium'
      },
      {
        id: `${board.toLowerCase()}-c${classNum}s-ch2`,
        number: 2,
        title: classNum <= 7 ? 'Physical & Chemical Changes' : classNum === 8 ? 'Materials, Metals & Combustion' : 'Chemical Reactions, Acids & Bases',
        title_as: 'ৰাসায়নিক বিক্ৰিয়া, এচিড আৰু ক্ষাৰক',
        description: `Chemical equations, elements, atomic structure, acids, bases, and salts.`,
        topics: ['Types of Chemical Reactions', 'pH Scale & Indicators', 'Metals vs Non-metals', 'Atomic Structure (Protons, Neutrons, Electrons)'],
        keyFormulas: ['Acid + Base → Salt + Water', 'pH < 7: Acidic, pH > 7: Basic'],
        difficulty: 'Medium'
      },
      {
        id: `${board.toLowerCase()}-c${classNum}s-ch3`,
        number: 3,
        title: classNum <= 7 ? 'Motion, Time & Measurements' : classNum === 8 ? 'Force, Friction & Sound' : 'Motion, Gravitation & Energy',
        title_as: 'বল, গতি, মহাকৰ্ষণ আৰু শক্তি',
        description: `Physical mechanics, laws of motion, speed, velocity, gravitational force, and energy conservation.`,
        topics: ['Newton\'s Laws of Motion', 'Speed, Velocity & Acceleration', 'Universal Law of Gravitation', 'Work, Power & Kinetic Energy'],
        keyFormulas: ['F = ma', 'Speed = Distance / Time', 'Work = Force × Displacement', 'KE = ½mv²'],
        difficulty: 'Hard'
      },
      {
        id: `${board.toLowerCase()}-c${classNum}s-ch4`,
        number: 4,
        title: classNum <= 7 ? 'Light, Shadows & Reflections' : classNum === 8 ? 'Light, Stars & Solar System' : 'Light (Optics) & Electricity',
        title_as: 'পোহৰ, বিদ্যুৎ আৰু মহাবিশ্ব',
        description: `Optics, reflection, refraction, lenses, electric circuits, and magnetism.`,
        topics: ['Laws of Reflection & Mirrors', 'Refraction & Lenses', 'Electric Current & Ohm\'s Law', 'Electromagnetism'],
        keyFormulas: ['V = IR', '1/f = 1/v + 1/u', 'P = VI'],
        difficulty: 'Hard'
      }
    ];
  }

  return {
    subject: subject,
    board: board,
    class: classLevel,
    chapters: dynamicChapters
  };
}

export const SAMPLE_PROMPTS = {
  tutor: [
    { title: '📊 Visual Diagram & Flow', prompt: 'Create a visual ASCII/Box diagram and concept flow chart for this topic in a ```diagram block, with key formulas ($$...$$), variables, and units clearly explained.' },
    { title: 'Explain with Real-world Analogy', prompt: 'Explain the concept of Inertia (Newton\'s 1st Law) using a moving bus analogy and simple everyday examples.' },
    { title: 'Step-by-Step Derivation', prompt: 'Show the step-by-step mathematical derivation of the 2nd Equation of Motion ($$s = ut + \\frac{1}{2}at^2$$) with formulas and variable definitions.' },
    { title: 'Bilingual Assamese Explanation', prompt: 'পোহৰৰ প্ৰতিসৰণৰ নিয়মকেইটা (Laws of Refraction) আৰু স্নেলৰ নিয়ম ($$\\frac{\\sin i}{\\sin r} = \\text{constant}$$) সহজ ভাষাত উদাহৰণসহ বুজাই দিয়ক।' },
    { title: 'Chemical Balancing Practice', prompt: 'Teach me the step-by-step method to balance this chemical equation: $$\\text{Fe} + \\text{H}_2\\text{O} \\rightarrow \\text{Fe}_3\\text{O}_4 + \\text{H}_2$$.' }
  ],
  quiz: [
    { title: 'Concept Check (5 Questions)', count: 5, difficulty: 'Medium' },
    { title: 'Board Exam Pattern (10 Questions)', count: 10, difficulty: 'Hard' },
    { title: 'Quick Diagnostic (3 Questions)', count: 3, difficulty: 'Easy' }
  ],
  gap: [
    { title: 'Diagnostic for Board Preps', prompt: 'I struggle with Trigonometric Identities and Word Problems in Quadratic Equations. Analyze my gap and build a 4-week recovery plan.' },
    { title: 'Science Numericals Booster', prompt: 'I find Electricity circuit problems and Lens formula numericals confusing. Give me a diagnostic assessment and study roadmap.' }
  ],
  homework: [
    { title: 'Math Word Problem Hint', prompt: 'A train travels 360 km at a uniform speed. If the speed had been 5 km/h more, it would have taken 1 hour less. Guide me step-by-step to form the quadratic equation.' },
    { title: 'Physics Numerical Scaffolding', prompt: 'An object 5 cm in length is held 25 cm away from a converging lens of focal length 10 cm. Help me find the position, size, and nature of the image step-by-step.' }
  ]
};
