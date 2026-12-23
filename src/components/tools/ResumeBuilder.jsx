import { useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { Download, Plus, Trash2 } from 'lucide-react';
import { downloadBlob } from '../../utils/format';

function wrapText(text, font, size, maxWidth) {
  const words = (text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(test, size) <= maxWidth) {
      line = test;
    } else {
      if (line) lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function safePdfText(str) {
  // Helvetica supports WinAnsi — normalize smart quotes/dashes safely
  return (str || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[^\x20-\x7E]/g, ' ');
}

export default function ResumeBuilder({ onNotify }) {
  const [name, setName] = useState('Aarav Mehta');
  const [role, setRole] = useState('Frontend Developer');
  const [contact, setContact] = useState('aarav@example.com | +91 98765 43210 | Bengaluru');
  const [links, setLinks] = useState('linkedin.com/in/aaravmehta | github.com/aaravmehta');
  const [summary, setSummary] = useState(
    'Detail-oriented developer with 3+ years of experience building fast, accessible web apps in React, JavaScript, and modern CSS.'
  );
  const [skills, setSkills] = useState('React, JavaScript, HTML, CSS, Git, REST APIs, Figma, SEO');
  const [experience, setExperience] = useState([
    {
      id: 1,
      title: 'Frontend Developer',
      company: 'BrightPixel Studio',
      period: '2024 - Present',
      details:
        'Built responsive client dashboards and improved page load speed by 42%. Collaborated closely with designers to launch 12+ customer web apps.',
    },
    {
      id: 2,
      title: 'Web Developer Intern',
      company: 'LaunchStack',
      period: '2023 - 2024',
      details:
        'Created reusable UI components, fixed cross-browser bugs, and assisted in deploying static sites on Vercel and Netlify.',
    },
  ]);
  const [education, setEducation] = useState([
    {
      id: 1,
      degree: 'B.Tech in Computer Science',
      school: 'State Institute of Technology',
      year: '2019 - 2023',
    },
  ]);
  const [busy, setBusy] = useState(false);

  const addExp = () =>
    setExperience((p) => [
      ...p,
      { id: Date.now(), title: '', company: '', period: '', details: '' },
    ]);

  const updateExp = (id, key, val) =>
    setExperience((p) => p.map((e) => (e.id === id ? { ...e, [key]: val } : e)));

  const removeExp = (id) =>
    setExperience((p) => (p.length > 1 ? p.filter((e) => e.id !== id) : p));

  const addEdu = () =>
    setEducation((p) => [...p, { id: Date.now(), degree: '', school: '', year: '' }]);

  const updateEdu = (id, key, val) =>
    setEducation((p) => p.map((e) => (e.id === id ? { ...e, [key]: val } : e)));

  const removeEdu = (id) =>
    setEducation((p) => (p.length > 1 ? p.filter((e) => e.id !== id) : p));

  const skillChips = skills
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const downloadPdf = async () => {
    setBusy(true);
    try {
      const pdf = await PDFDocument.create();
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);

      const pageW = 595.28;
      const pageH = 841.89;
      const margin = 46;
      const contentW = pageW - margin * 2;
      const ink = rgb(0.09, 0.09, 0.11);
      const muted = rgb(0.35, 0.36, 0.4);
      const accent = rgb(0.06, 0.46, 0.43);
      const rule = rgb(0.84, 0.85, 0.84);

      let page = pdf.addPage([pageW, pageH]);
      let y = pageH - margin;

      const ensureSpace = (needed = 40) => {
        if (y - needed < margin) {
          page = pdf.addPage([pageW, pageH]);
          y = pageH - margin;
        }
      };

      const drawSectionTitle = (title) => {
        ensureSpace(34);
        y -= 10;
        page.drawText(title.toUpperCase(), {
          x: margin,
          y,
          size: 9.5,
          font: fontBold,
          color: accent,
        });
        y -= 6;
        page.drawLine({
          start: { x: margin, y },
          end: { x: pageW - margin, y },
          thickness: 0.8,
          color: rule,
        });
        y -= 14;
      };

      // Header
      page.drawText(safePdfText(name || 'Your Name'), {
        x: margin,
        y: y - 4,
        size: 22,
        font: fontBold,
        color: ink,
      });
      y -= 22;

      if (role.trim()) {
        page.drawText(safePdfText(role), {
          x: margin,
          y,
          size: 12,
          font: fontBold,
          color: accent,
        });
        y -= 16;
      }

      if (contact.trim()) {
        page.drawText(safePdfText(contact), {
          x: margin,
          y,
          size: 9.5,
          font,
          color: muted,
        });
        y -= 13;
      }
      if (links.trim()) {
        page.drawText(safePdfText(links), {
          x: margin,
          y,
          size: 9.5,
          font,
          color: muted,
        });
        y -= 14;
      }

      // Summary
      if (summary.trim()) {
        drawSectionTitle('Summary');
        for (const line of wrapText(safePdfText(summary), font, 10, contentW)) {
          ensureSpace(16);
          page.drawText(line, { x: margin, y, size: 10, font, color: ink });
          y -= 14;
        }
      }

      // Experience
      const validExp = experience.filter((e) => e.title.trim() || e.company.trim());
      if (validExp.length > 0) {
        drawSectionTitle('Experience');
        for (const exp of validExp) {
          ensureSpace(46);
          const heading = safePdfText(
            [exp.title, exp.company].filter(Boolean).join(' - ')
          );
          page.drawText(heading, { x: margin, y, size: 10.5, font: fontBold, color: ink });
          if (exp.period.trim()) {
            const pText = safePdfText(exp.period);
            page.drawText(pText, {
              x: pageW - margin - font.widthOfTextAtSize(pText, 9.5),
              y,
              size: 9.5,
              font,
              color: muted,
            });
          }
          y -= 14;
          for (const line of wrapText(safePdfText(exp.details), font, 9.5, contentW)) {
            ensureSpace(14);
            page.drawText(line, { x: margin, y, size: 9.5, font, color: muted });
            y -= 13;
          }
          y -= 8;
        }
      }

      // Education
      const validEdu = education.filter((e) => e.degree.trim() || e.school.trim());
      if (validEdu.length > 0) {
        drawSectionTitle('Education');
        for (const edu of validEdu) {
          ensureSpace(32);
          page.drawText(safePdfText(edu.degree || 'Degree'), {
            x: margin,
            y,
            size: 10.5,
            font: fontBold,
            color: ink,
          });
          if (edu.year.trim()) {
            const yrText = safePdfText(edu.year);
            page.drawText(yrText, {
              x: pageW - margin - font.widthOfTextAtSize(yrText, 9.5),
              y,
              size: 9.5,
              font,
              color: muted,
            });
          }
          y -= 13;
          if (edu.school.trim()) {
            page.drawText(safePdfText(edu.school), {
              x: margin,
              y,
              size: 9.5,
              font,
              color: muted,
            });
            y -= 16;
          }
        }
      }

      // Skills
      if (skillChips.length > 0) {
        drawSectionTitle('Skills');
        for (const line of wrapText(safePdfText(skillChips.join('  •  ').replace(/•/g, '|')), font, 9.8, contentW)) {
          ensureSpace(16);
          page.drawText(line, { x: margin, y, size: 9.8, font, color: ink });
          y -= 14;
        }
      }

      const bytes = await pdf.save();
      const safeName = (name || 'resume').trim().replace(/[^a-z0-9-_]+/gi, '_');
      downloadBlob(new Blob([bytes], { type: 'application/pdf' }), `${safeName}_Resume.pdf`);
      onNotify('Downloaded ATS-friendly PDF resume (no watermark).');
    } catch {
      onNotify('Could not export resume PDF. Please check your text.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="two-col-tool">
      <div style={{ display: 'grid', gap: 14 }}>
        <div className="controls-bar" style={{ margin: 0, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
          <div className="field">
            <label htmlFor="res-name">Full name</label>
            <input id="res-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="res-role">Job title / target role</label>
            <input id="res-role" className="input" value={role} onChange={(e) => setRole(e.target.value)} />
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label htmlFor="res-contact">Contact (Email | Phone | City)</label>
            <input id="res-contact" className="input" value={contact} onChange={(e) => setContact(e.target.value)} />
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label htmlFor="res-links">Portfolio / LinkedIn / GitHub</label>
            <input id="res-links" className="input" value={links} onChange={(e) => setLinks(e.target.value)} />
          </div>
        </div>

        <div className="field">
          <label htmlFor="res-summary">Professional summary</label>
          <textarea
            id="res-summary"
            className="textarea"
            style={{ minHeight: 82 }}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
        </div>

        <div style={{ display: 'grid', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="field-label">Experience</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addExp}>
              <Plus size={14} /> Add role
            </button>
          </div>
          {experience.map((exp) => (
            <div key={exp.id} className="resume-block-editor">
              <div className="resume-block-grid">
                <input
                  className="input"
                  placeholder="Job title"
                  value={exp.title}
                  onChange={(e) => updateExp(exp.id, 'title', e.target.value)}
                />
                <input
                  className="input"
                  placeholder="Company"
                  value={exp.company}
                  onChange={(e) => updateExp(exp.id, 'company', e.target.value)}
                />
                <input
                  className="input"
                  placeholder="2024 - Present"
                  value={exp.period}
                  onChange={(e) => updateExp(exp.id, 'period', e.target.value)}
                />
                <button
                  type="button"
                  className="icon-btn"
                  style={{ width: 36, height: 38 }}
                  onClick={() => removeExp(exp.id)}
                  disabled={experience.length === 1}
                  aria-label="Remove experience"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <textarea
                className="textarea"
                style={{ minHeight: 68 }}
                placeholder="Key achievements & impact..."
                value={exp.details}
                onChange={(e) => updateExp(exp.id, 'details', e.target.value)}
              />
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="field-label">Education</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addEdu}>
              <Plus size={14} /> Add degree
            </button>
          </div>
          {education.map((edu) => (
            <div key={edu.id} className="resume-block-grid">
              <input
                className="input"
                placeholder="Degree"
                value={edu.degree}
                onChange={(e) => updateEdu(edu.id, 'degree', e.target.value)}
              />
              <input
                className="input"
                placeholder="School / University"
                value={edu.school}
                onChange={(e) => updateEdu(edu.id, 'school', e.target.value)}
              />
              <input
                className="input"
                placeholder="2019 - 2023"
                value={edu.year}
                onChange={(e) => updateEdu(edu.id, 'year', e.target.value)}
              />
              <button
                type="button"
                className="icon-btn"
                style={{ width: 36, height: 38 }}
                onClick={() => removeEdu(edu.id)}
                disabled={education.length === 1}
                aria-label="Remove education"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        <div className="field">
          <label htmlFor="res-skills">Skills (comma separated)</label>
          <input id="res-skills" className="input" value={skills} onChange={(e) => setSkills(e.target.value)} />
        </div>
      </div>

      {/* Live Preview Sheet */}
      <div style={{ display: 'grid', gap: 12 }}>
        <div className="resume-sheet">
          <div className="resume-sheet-header">
            <h3>{name || 'Your Name'}</h3>
            {role && <div className="resume-sheet-role">{role}</div>}
            <div className="resume-sheet-meta">{contact}</div>
            {links && <div className="resume-sheet-meta">{links}</div>}
          </div>

          {summary.trim() && (
            <div className="resume-sheet-sec">
              <h4>Summary</h4>
              <p>{summary}</p>
            </div>
          )}

          {experience.some((e) => e.title.trim() || e.company.trim()) && (
            <div className="resume-sheet-sec">
              <h4>Experience</h4>
              {experience
                .filter((e) => e.title.trim() || e.company.trim())
                .map((exp) => (
                  <div key={exp.id} className="resume-sheet-item">
                    <div className="resume-sheet-row">
                      <strong>{[exp.title, exp.company].filter(Boolean).join(' — ')}</strong>
                      <span>{exp.period}</span>
                    </div>
                    {exp.details && <p>{exp.details}</p>}
                  </div>
                ))}
            </div>
          )}

          {education.some((e) => e.degree.trim() || e.school.trim()) && (
            <div className="resume-sheet-sec">
              <h4>Education</h4>
              {education
                .filter((e) => e.degree.trim() || e.school.trim())
                .map((edu) => (
                  <div key={edu.id} className="resume-sheet-item">
                    <div className="resume-sheet-row">
                      <strong>{edu.degree}</strong>
                      <span>{edu.year}</span>
                    </div>
                    <p>{edu.school}</p>
                  </div>
                ))}
            </div>
          )}

          {skillChips.length > 0 && (
            <div className="resume-sheet-sec">
              <h4>Skills</h4>
              <div className="resume-skill-list">
                {skillChips.map((sk) => (
                  <span key={sk} className="resume-skill-tag">
                    {sk}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          className="btn btn-primary btn-block"
          disabled={busy}
          onClick={downloadPdf}
        >
          <Download size={15} /> {busy ? 'Building PDF…' : 'Download ATS PDF Resume'}
        </button>
      </div>
    </div>
  );
}
