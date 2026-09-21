/**
 * VidyAI Curriculum & Syllabus Database
 * Aligned with CBSE and SEBA (Secondary Education Board of Assam) Standards
 * Supports Classes 6-10 (Science, Mathematics, Social Science, Computer Science & AI)
 * Includes bilingual metadata (English, Assamese, Hindi)
 */

export const BOARDS = [
  { id: 'CBSE', name: 'CBSE (Central Board)', region: 'National' },
  { id: 'SEBA', name: 'SEBA (Assam State Board)', region: 'Assam' },
  { id: 'ICSE', name: 'ICSE (National)', region: 'National' },
  { id: 'STATE', name: 'State Board Curriculum', region: 'General' },
];

export const CLASSES = [
  { id: '6', label: 'Class 6', age: '11-12 yrs' },
  { id: '7', label: 'Class 7', age: '12-13 yrs' },
  { id: '8', label: 'Class 8', age: '13-14 yrs' },
  { id: '9', label: 'Class 9', age: '14-15 yrs' },
  { id: '10', label: 'Class 10 (Board)', age: '15-16 yrs' },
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
        topics: [
          'Chemical Equation Balancing',
          'Combination & Decomposition Reactions',
          'Displacement & Double Displacement',
          'Oxidation and Reduction (Redox)',
          'Corrosion and Rancidity in Daily Life'
        ],
        keyFormulas: ['Fe + CuSO₄ → FeSO₄ + Cu', '2H₂ + O₂ → 2H₂O', 'CaCO₃ → CaO + CO₂'],
        difficulty: 'Medium'
      },
      {
        id: 'c10s-ch2',
        number: 2,
        title: 'Acids, Bases and Salts',
        title_as: 'এচিড, ক্ষাৰক আৰু লৱণ',
        description: 'Properties of acids and bases, pH scale, neutralization, and preparation of important salts (Baking soda, Bleaching powder).',
        topics: [
          'Indicators and Chemical Properties',
          'pH Scale and Universal Indicator',
          'Importance of pH in Everyday Life',
          'Common Salt & Sodium Hydroxide',
          'Plaster of Paris & Washing Soda'
        ],
        keyFormulas: ['pH = -log[H⁺]', 'Acid + Base → Salt + Water', 'CaSO₄·½H₂O (POP)'],
        difficulty: 'Medium'
      },
      {
        id: 'c10s-ch6',
        number: 6,
        title: 'Life Processes',
        title_as: 'জীৱন প্ৰক্ৰিয়া',
        description: 'Nutrition (Autotrophic and Heterotrophic), Respiration, Transportation in plants/humans, and Excretion.',
        topics: [
          'Autotrophic & Photosynthesis Mechanism',
          'Human Digestive System & Enzymes',
          'Aerobic vs Anaerobic Respiration',
          'Human Heart & Double Circulation',
          'Structure & Function of Nephron'
        ],
        keyFormulas: ['6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂ (Photosynthesis)'],
        difficulty: 'Hard'
      },
      {
        id: 'c10s-ch10',
        number: 10,
        title: 'Light - Reflection and Refraction',
        title_as: 'পোহৰ - প্ৰতিফলন আৰু প্ৰতিসৰণ',
        description: 'Spherical mirrors, ray diagrams, mirror formula, Snell\'s law of refraction, lenses, and power of lenses.',
        topics: [
          'Laws of Reflection & Spherical Mirrors',
          'Mirror Formula & Magnification',
          'Laws of Refraction & Refractive Index',
          'Convex and Concave Lens Ray Diagrams',
          'Lens Formula and Power (Dioptre)'
        ],
        keyFormulas: ['1/f = 1/v + 1/u (Mirror)', '1/f = 1/v - 1/u (Lens)', 'P = 1/f (Power in Dioptres)', 'n = c/v'],
        difficulty: 'Hard'
      },
      {
        id: 'c10s-ch12',
        number: 12,
        title: 'Electricity',
        title_as: 'বিদ্যুৎ',
        description: 'Electric current, potential difference, Ohm\'s law, resistance, series and parallel circuits, Joule\'s law of heating, electric power.',
        topics: [
          'Electric Charge & Current (I = Q/t)',
          'Ohm\'s Law & Factors Affecting Resistance',
          'Resistors in Series vs Parallel Combinations',
          'Joule\'s Heating Effect (H = I²Rt)',
          'Electric Power & Commercial Energy Units'
        ],
        keyFormulas: ['V = IR', 'R_s = R₁ + R₂ + ...', '1/R_p = 1/R₁ + 1/R₂', 'P = VI = I²R = V²/R', '1 kWh = 3.6 × 10⁶ J'],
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
        description: 'Fundamental Theorem of Arithmetic, proving irrationality of √2, √3, and revisiting rational numbers.',
        topics: [
          'Fundamental Theorem of Arithmetic (Prime Factorization)',
          'HCF and LCM relation (HCF × LCM = a × b)',
          'Proofs of Irrationality for √p',
          'Decimal Expansions of Rational Numbers'
        ],
        keyFormulas: ['HCF(a, b) × LCM(a, b) = a × b'],
        difficulty: 'Easy'
      },
      {
        id: 'c10m-ch3',
        number: 3,
        title: 'Pair of Linear Equations in Two Variables',
        title_as: 'দুটা চলকত ৰৈখিক সমীকৰণযোৰ',
        description: 'Graphical method, algebraic methods (Substitution, Elimination), consistency conditions.',
        topics: [
          'Graphical Solution & Intersecting/Parallel Lines',
          'Substitution Method',
          'Elimination Method',
          'Conditions for Unique, Infinite, and No Solution'
        ],
        keyFormulas: ['a₁/a₂ ≠ b₁/b₂ (Unique)', 'a₁/a₂ = b₁/b₂ = c₁/c₂ (Coincident/Infinite)', 'a₁/a₂ = b₁/b₂ ≠ c₁/c₂ (Parallel/No Sol)'],
        difficulty: 'Medium'
      },
      {
        id: 'c10m-ch4',
        number: 4,
        title: 'Quadratic Equations',
        title_as: 'দ্বিঘাত সমীকৰণ',
        description: 'Standard form, factorization method, quadratic formula, nature of roots and discriminant.',
        topics: [
          'Standard Form: ax² + bx + c = 0',
          'Factorization / Splitting the Middle Term',
          'Quadratic Formula (Shreedhar Acharya)',
          'Discriminant D = b² - 4ac and Nature of Roots'
        ],
        keyFormulas: ['x = (-b ± √(b² - 4ac)) / (2a)', 'D > 0: Two distinct real roots', 'D = 0: Two equal real roots', 'D < 0: No real roots'],
        difficulty: 'Medium'
      },
      {
        id: 'c10m-ch8',
        number: 8,
        title: 'Introduction to Trigonometry',
        title_as: 'ত্ৰিকোণমিতিৰ পৰিচয়',
        description: 'Trigonometric ratios of acute angles, standard angles (0°, 30°, 45°, 60°, 90°), and trigonometric identities.',
        topics: [
          'Trigonometric Ratios (sin, cos, tan, cosec, sec, cot)',
          'Trigonometric Ratios Table of Specific Angles',
          'Fundamental Identities (sin²θ + cos²θ = 1)',
          '1 + tan²θ = sec²θ & 1 + cot²θ = cosec²θ'
        ],
        keyFormulas: ['sin²θ + cos²θ = 1', 'sec²θ - tan²θ = 1', 'cosec²θ - cot²θ = 1', 'tanθ = sinθ/cosθ'],
        difficulty: 'Hard'
      },
      {
        id: 'c10m-ch14',
        number: 14,
        title: 'Statistics',
        title_as: 'পৰিসংখ্যা',
        description: 'Mean of grouped data (Direct, Assumed Mean, Step-deviation), Median, Mode, and empirical relationship.',
        topics: [
          'Mean of Grouped Data (Direct & Step Deviation)',
          'Mode of Grouped Data (Modal Class)',
          'Median of Grouped Data (Cumulative Frequency)',
          'Empirical Relation: 3 Median = Mode + 2 Mean'
        ],
        keyFormulas: ['Mean = Σ(fᵢxᵢ) / Σfᵢ', 'Mode = l + [(f₁ - f₀)/(2f₁ - f₀ - f₂)] × h', '3 Median = Mode + 2 Mean'],
        difficulty: 'Medium'
      }
    ]
  },

  // SEBA Class 8 Science (Specific highlight from blueprint)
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
        description: 'Agricultural practices, soil preparation, sowing, manures/fertilizers, irrigation methods, harvesting and storage.',
        topics: [
          'Kharif and Rabi Crops',
          'Preparation of Soil and Ploughing',
          'Sowing & Traditional vs Modern Tools',
          'Manure vs Chemical Fertilizers',
          'Drip and Sprinkler Irrigation Systems'
        ],
        keyFormulas: ['Kharif: June-Sept (Paddy, Maize)', 'Rabi: Oct-March (Wheat, Mustard)'],
        difficulty: 'Easy'
      },
      {
        id: 's8s-ch11',
        number: 11,
        title: 'Force and Pressure',
        title_as: 'বল আৰু চাপ',
        description: 'Definition of force, contact and non-contact forces, atmospheric pressure, liquid pressure.',
        topics: [
          'Force: Push or Pull (Magnitude & Direction)',
          'Contact Forces (Muscular, Friction)',
          'Non-contact Forces (Magnetic, Electrostatic, Gravitational)',
          'Pressure = Force / Area (P = F/A)',
          'Liquid Pressure and Atmospheric Pressure'
        ],
        keyFormulas: ['Pressure (P) = Force (F) / Area (A)', 'Unit: Pascal (Pa) = N/m²'],
        difficulty: 'Medium'
      },
      {
        id: 's8s-ch12',
        number: 12,
        title: 'Friction',
        title_as: 'ঘৰ্ষণ',
        description: 'Causes of friction, types of friction (Static, Sliding, Rolling), advantages, disadvantages, and reducing friction.',
        topics: [
          'Factors Affecting Friction (Surface Irregularities)',
          'Static vs Sliding vs Rolling Friction',
          'Friction: A Necessary Evil',
          'Methods of Increasing and Reducing Friction (Lubricants, Ball Bearings)',
          'Fluid Friction and Streamlined Shapes (Drag)'
        ],
        keyFormulas: ['Static Friction > Sliding Friction > Rolling Friction'],
        difficulty: 'Easy'
      },
      {
        id: 's8s-ch13',
        number: 13,
        title: 'Sound',
        title_as: 'শব্দ',
        description: 'Sound produced by vibrating bodies, propagation in media, human ear, amplitude, time period, frequency, loudness, pitch, noise pollution.',
        topics: [
          'Sound Propagation through Solids, Liquids, Gases (Vacuum cannot)',
          'Human Voice Box (Larynx) and Human Ear Structure',
          'Frequency (Hertz) and Pitch (Shrillness)',
          'Amplitude and Loudness (Decibel scale)',
          'Audible Range (20 Hz - 20,000 Hz) & Noise Pollution'
        ],
        keyFormulas: ['Frequency (ν) = 1 / Time Period (T)', 'Speed of Sound in Air ≈ 343 m/s'],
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
        description: 'Properties of rational numbers (Closure, Commutativity, Associativity, Distributivity), additive and multiplicative inverses.',
        topics: [
          'Representation on the Number Line',
          'Closure, Commutative & Associative Properties',
          'Distributive Property: a(b + c) = ab + ac',
          'Finding Rational Numbers between two numbers'
        ],
        keyFormulas: ['p/q form where q ≠ 0', 'Additive Inverse of a is -a', 'Multiplicative Inverse of a/b is b/a'],
        difficulty: 'Easy'
      },
      {
        id: 's8m-ch2',
        number: 2,
        title: 'Linear Equations in One Variable',
        title_as: 'এটা চলকত ৰৈখিক সমীকৰণ',
        description: 'Solving equations having linear expressions on one side and both sides, practical applications.',
        topics: [
          'Solving Equations with variables on one side',
          'Solving Equations with variables on both sides',
          'Word problems on Age, Perimeter, and Currency Notes',
          'Cross-multiplication method for fractional equations'
        ],
        keyFormulas: ['ax + b = 0 ⇒ x = -b/a'],
        difficulty: 'Medium'
      },
      {
        id: 's8m-ch6',
        number: 6,
        title: 'Squares and Square Roots',
        title_as: 'বৰ্গ আৰু বৰ্গমূল',
        description: 'Properties of square numbers, Pythagorean triplets, finding square roots by prime factorization and division method.',
        topics: [
          'Properties of Perfect Square Numbers',
          'Pythagorean Triplets: (2m, m²-1, m²+1)',
          'Square root by Prime Factorization Method',
          'Square root by Long Division Method',
          'Square roots of Decimals'
        ],
        keyFormulas: ['(2m)² + (m² - 1)² = (m² + 1)²', '√a² = a'],
        difficulty: 'Medium'
      },
      {
        id: 's8m-ch9',
        number: 9,
        title: 'Algebraic Expressions and Identities',
        title_as: 'বীজগণিতীয় ৰাশি আৰু অভেদসমূহ',
        description: 'Monomials, binomials, polynomials, addition, subtraction, multiplication, and standard algebraic identities.',
        topics: [
          'Like and Unlike Terms',
          'Multiplication of Polynomials',
          'Identity I: (a + b)² = a² + 2ab + b²',
          'Identity II: (a - b)² = a² - 2ab + b²',
          'Identity III: (a + b)(a - b) = a² - b²',
          'Identity IV: (x + a)(x + b) = x² + (a + b)x + ab'
        ],
        keyFormulas: ['(a + b)² = a² + 2ab + b²', '(a - b)² = a² - 2ab + b²', '(a + b)(a - b) = a² - b²'],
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
        id: 'c9s-ch8',
        number: 8,
        title: 'Motion',
        title_as: 'গতি',
        description: 'Distance, displacement, velocity, acceleration, uniform and non-uniform motion, equations of motion, circular motion.',
        topics: [
          'Distance vs Displacement',
          'Speed, Velocity and Acceleration (a = (v-u)/t)',
          'Velocity-Time & Distance-Time Graphs',
          'Three Equations of Motion (v = u+at, s = ut+½at², v² = u²+2as)',
          'Uniform Circular Motion (v = 2πr/t)'
        ],
        keyFormulas: ['v = u + at', 's = ut + ½at²', 'v² - u² = 2as', 'a = (v - u) / t'],
        difficulty: 'Hard'
      },
      {
        id: 'c9s-ch9',
        number: 9,
        title: 'Force and Laws of Motion',
        title_as: 'বল আৰু গতি বিষয়ক নিয়মসমূহ',
        description: 'Balanced/unbalanced forces, Newton\'s 1st, 2nd, and 3rd laws of motion, inertia, momentum, conservation of momentum.',
        topics: [
          'Newton\'s First Law and Inertia',
          'Linear Momentum (p = mv)',
          'Newton\'s Second Law (F = ma)',
          'Newton\'s Third Law (Action and Reaction)',
          'Law of Conservation of Momentum (m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂)'
        ],
        keyFormulas: ['F = ma', 'p = mv', 'm₁u₁ + m₂u₂ = m₁v₁ + m₂v₂'],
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
        id: 'c9m-ch2',
        number: 2,
        title: 'Polynomials',
        title_as: 'বহুপদ ৰাশি',
        description: 'Definition of polynomials, degrees, zeroes of a polynomial, Remainder Theorem, Factor Theorem, algebraic identities.',
        topics: [
          'Degree and Classification of Polynomials',
          'Zeroes of a Polynomial',
          'Remainder Theorem & Factor Theorem',
          'Factorization of Quadratic and Cubic Polynomials',
          'Identities: (x+y+z)², (x±y)³, x³+y³+z³-3xyz'
        ],
        keyFormulas: ['(x+y+z)² = x²+y²+z²+2xy+2yz+2zx', 'x³+y³ = (x+y)(x²-xy+y²)', 'x³-y³ = (x-y)(x²+xy+y²)'],
        difficulty: 'Medium'
      }
    ]
  },

  // AI & Computer Science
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
        description: 'Foundations of AI, Machine Learning, Deep Learning, AI Project Cycle, Ethics and Responsible AI.',
        topics: [
          'Domains of AI: Data Science, Computer Vision (CV), Natural Language Processing (NLP)',
          'AI Project Cycle: Problem Scoping, Data Acquisition, Data Exploration, Modelling, Evaluation',
          'Neural Networks Basics: Input, Hidden, and Output layers',
          'AI Ethics, Bias, Privacy, and Responsible AI'
        ],
        keyFormulas: ['Precision = TP / (TP + FP)', 'Recall = TP / (TP + FN)', 'F1 Score = 2 × (P × R) / (P + R)'],
        difficulty: 'Medium'
      }
    ]
  }
};

export const SAMPLE_PROMPTS = {
  tutor: [
    { title: 'Explain with Real-world Analogy', prompt: 'Explain the concept of Inertia (Newton\'s 1st Law) using a moving bus analogy and simple everyday examples.' },
    { title: 'Step-by-Step Derivation', prompt: 'Show the step-by-step graphical derivation of the 2nd Equation of Motion (s = ut + ½at²).' },
    { title: 'Bilingual Assamese Explanation', prompt: 'পোহৰৰ প্ৰতিসৰণৰ নিয়মকেইটা (Laws of Refraction) আৰু স্নেলৰ নিয়ম সহজ ভাষাত উদাহৰণসহ বুজাই দিয়ক।' },
    { title: 'Chemical Balancing Practice', prompt: 'Teach me the step-by-step method to balance this chemical equation: Fe + H₂O → Fe₃O₄ + H₂.' }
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
