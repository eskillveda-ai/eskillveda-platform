import axios from 'axios';
import { RESUME_API_BASE } from '../services/api';

const cache = new Map(); // key: template name (.html.j2), value: { name, html, css }

function normalizeName(name) {
  return name?.endsWith('.html.j2') ? name : `${name}.html.j2`;
}

export async function fetchTemplateSource(name) {
  const n = normalizeName(name);
  if (cache.has(n)) return cache.get(n);
  
  try {
    const res = await axios.get(`${RESUME_API_BASE}/templates/${encodeURIComponent(n)}`, { timeout: 3000 });
    if (res.data && res.data.html) {
      cache.set(n, res.data);
      return res.data;
    }
  } catch (err) {
    console.warn(`[templateAPI] Backend template /templates/${n} not reachable, using built-in engine:`, err.message);
  }

  // Built-in resilient Nunjucks template fallback
  const fallback = {
    name: n,
    html: `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  body { font-family: 'Times New Roman', Georgia, serif; font-size: 10pt; line-height: 1.45; color: #1e293b; padding: 24px; max-width: 820px; margin: 0 auto; background: #fff; }
  .name { font-size: 22pt; font-weight: 700; text-align: center; color: #0c53a0; text-transform: uppercase; margin-bottom: 4px; letter-spacing: 0.5px; }
  .contact { text-align: center; font-size: 9.5pt; color: #475569; margin-bottom: 16px; border-bottom: 2px solid #0c53a0; padding-bottom: 8px; }
  .contact span:not(:last-child)::after { content: "  |  "; color: #94a3b8; }
  .contact a { color: #0c53a0; text-decoration: none; font-weight: 600; }
  h2 { font-size: 11pt; text-transform: uppercase; font-weight: 700; color: #0c53a0; border-bottom: 1.5px solid #cbd5e1; margin-top: 14px; margin-bottom: 6px; padding-bottom: 2px; letter-spacing: 0.5px; }
  .item { margin-bottom: 8px; }
  .item-header { display: flex; justify-content: space-between; font-weight: 700; font-size: 10pt; color: #0f172a; }
  .item-sub { display: flex; justify-content: space-between; font-style: italic; color: #475569; font-size: 9.5pt; margin-bottom: 4px; }
  ul { margin: 4px 0 6px 18px; padding: 0; }
  li { margin-bottom: 3px; line-height: 1.4; color: #334155; }
  .skills-p { margin: 4px 0; font-size: 9.5pt; line-height: 1.5; color: #334155; }
</style>
</head>
<body>
  <div class="name">{{ Contact.Name }}</div>
  <div class="contact">
    {% if Contact.Email %}<span>{{ Contact.Email }}</span>{% endif %}
    {% if Contact.Phone %}<span>{{ Contact.Phone }}</span>{% endif %}
    {% if Contact.LinkedIn %}<span><a href="{{ Contact.LinkedIn }}">LinkedIn</a></span>{% endif %}
    {% if Contact.GitHub %}<span><a href="{{ Contact.GitHub }}">GitHub</a></span>{% endif %}
    {% if Contact.Portfolio %}<span><a href="{{ Contact.Portfolio }}">Portfolio</a></span>{% endif %}
    {% if Contact.Location %}<span>{{ Contact.Location }}</span>{% endif %}
  </div>

  {% if Summary and Summary.length %}
  <h2>Professional Summary</h2>
  <p style="margin: 4px 0 8px 0; line-height: 1.5; color: #334155;">{{ Summary[0] }}</p>
  {% endif %}

  {% if Experience and Experience.length %}
  <h2>Work Experience</h2>
  {% for exp in Experience %}
  <div class="item">
    <div class="item-header"><span>{{ exp.Role }}</span><span>{{ exp.Duration }}</span></div>
    <div class="item-sub"><span>{{ exp.Company }}</span></div>
    {% if exp.Description %}
    <ul>
      {% for bullet in exp.Description %}
      <li>{{ bullet }}</li>
      {% endfor %}
    </ul>
    {% endif %}
  </div>
  {% endfor %}
  {% endif %}

  {% if Education and Education.length %}
  <h2>Education</h2>
  {% for edu in Education %}
  <div class="item">
    <div class="item-header"><span>{{ edu.Degree }}</span><span>{{ edu.Year }}</span></div>
    <div class="item-sub"><span>{{ edu.Institute }}</span></div>
  </div>
  {% endfor %}
  {% endif %}

  {% if Skills and Skills.length %}
  <h2>Technical Skills & Competencies</h2>
  <p class="skills-p">{{ Skills.join(" • ") }}</p>
  {% endif %}
</body>
</html>`,
    css: ""
  };

  cache.set(n, fallback);
  return fallback;
}

export function clearTemplateCache() {
  cache.clear();
}

