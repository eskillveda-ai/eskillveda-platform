// src/pages/AI-Tool/AI-Resume-Builder/data/templateCategories.js

export const RESUME_TEMPLATE_CATEGORIES = [
  {
    id: "executive_ats",
    name: "Executive & ATS Classic",
    icon: "Briefcase",
    badge: "99% ATS Pass Rate",
    description: "Traditional high-conversion single & clean column layouts engineered for Workday, Taleo & Greenhouse.",
    color: "#0c53a0",
    templates: [
      { id: "template_01_bw_classic.html.j2", name: "Harvard ATS Classic", tag: "Most Popular", layout: "1-Column" },
      { id: "template_08_gray_paper.html.j2", name: "Slate Corporate", tag: "Executive", layout: "1-Column" },
      { id: "template_13_neat_bw.html.j2", name: "Neat Minimalist B&W", tag: "Standard", layout: "1-Column" },
      { id: "template_11_bw_modern_boxed.html.j2", name: "Modern Boxed Grid", tag: "Structured", layout: "Grid" },
      { id: "template_03_bw_minimalist.html.j2", name: "Executive Precision", tag: "Clean", layout: "1-Column" },
    ]
  },
  {
    id: "tech_dev",
    name: "Modern Tech & Engineering",
    icon: "Code2",
    badge: "FAANG & Startups",
    description: "Tailored for Software Engineers, DevOps, Data Scientists, and Cloud Architects.",
    color: "#6366f1",
    templates: [
      { id: "template_splitbox_01_blue_modern.html.j2", name: "Splitbox Tech Blue", tag: "Top Rated", layout: "Split Box" },
      { id: "template_2col_10_gradient_aqua.html.j2", name: "Gradient Aqua Dev", tag: "Modern", layout: "2-Column" },
      { id: "template_07_blueband_highlight.html.j2", name: "Blueband Tech Lead", tag: "Clean", layout: "1-Column" },
      { id: "template_2col_12_dual_blue.html.j2", name: "Dual Cloud Blue", tag: "Detailed", layout: "2-Column" },
      { id: "template_02_colored_modern.html.j2", name: "Silicon Modern", tag: "Popular", layout: "1-Column" },
    ]
  },
  {
    id: "creative_design",
    name: "Creative & Product Design",
    icon: "Palette",
    badge: "High Visual Impact",
    description: "Vibrant and aesthetic layouts for UI/UX Designers, Product Managers, and Marketing.",
    color: "#ec4899",
    templates: [
      { id: "template_2col_07_orange_creative.html.j2", name: "Orange Creative Studio", tag: "Vibrant", layout: "2-Column" },
      { id: "template_2col_03_teal_slick.html.j2", name: "Teal Slick Duo", tag: "Design Lead", layout: "2-Column" },
      { id: "template_2col_04_purple_dark.html.j2", name: "Dark Purple Luxury", tag: "Bold", layout: "2-Column" },
      { id: "template_2col_18_black_gold.html.j2", name: "Black & Gold Elite", tag: "Luxury", layout: "2-Column" },
      { id: "template_2col_16_peach_warm.html.j2", name: "Warm Peach Minimal", tag: "Aesthetic", layout: "2-Column" },
    ]
  },
  {
    id: "finance_consulting",
    name: "Finance, Quant & Consulting",
    icon: "TrendingUp",
    badge: "Big 4 & Banking",
    description: "Rigorous, compact, and data-focused layouts for Investment Banking, Consulting, and Analytics.",
    color: "#059669",
    templates: [
      { id: "template_2col_15_steel_blue.html.j2", name: "Steel Blue Wall Street", tag: "Finance", layout: "2-Column" },
      { id: "template_splitbox_02_darkslate_gray.html.j2", name: "Dark Slate Advisory", tag: "Consulting", layout: "Split Box" },
      { id: "template_05_framed_boxed.html.j2", name: "Framed Strategy Box", tag: "Corporate", layout: "Boxed" },
      { id: "template_splitbox_04_orange_focus.html.j2", name: "Executive Focus", tag: "Analytical", layout: "Split Box" },
    ]
  },
  {
    id: "academic_research",
    name: "Academic & Graduate",
    icon: "GraduationCap",
    badge: "Research & Univ",
    description: "Expansive layouts for Graduate researchers, PhD scholars, and entry-level talent.",
    color: "#0284c7",
    templates: [
      { id: "template_01_basic_light.html.j2", name: "Standard Academic Light", tag: "Scholarly", layout: "1-Column" },
      { id: "template_06_bw_spacious.html.j2", name: "Spacious Research CV", tag: "Detailed", layout: "1-Column" },
      { id: "template_2col_14_forest_darkgreen.html.j2", name: "Forest Green Fellow", tag: "Modern", layout: "2-Column" },
      { id: "template_09_subtle_green.html.j2", name: "Subtle Green Graduate", tag: "Entry-Level", layout: "1-Column" },
    ]
  }
];

export const getAllTemplateIds = () => {
  const ids = [];
  RESUME_TEMPLATE_CATEGORIES.forEach(cat => {
    cat.templates.forEach(t => ids.push(t.id));
  });
  return ids;
};
