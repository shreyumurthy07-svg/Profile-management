import { jsPDF } from 'jspdf';
import {
  CAPABILITIES as DEFAULT_CAPABILITIES,
  EDUCATION as DEFAULT_EDUCATION,
  EXPERIENCE as DEFAULT_EXPERIENCE,
  PROFILE as DEFAULT_PROFILE,
  PROJECTS as DEFAULT_PROJECTS,
  SKILLS as DEFAULT_SKILLS,
} from '../data/profileData.js';

const MARGIN_X = 16;
const TOP_MARGIN = 16;
const BOTTOM_MARGIN = 16;

function sanitizePdfText(text) {
  return String(text ?? '')
    .replace(/\u2014/g, '-')
    .replace(/\u2013/g, '-')
    .replace(/\u00b7/g, '|')
    .replace(/\u2019/g, "'")
    .replace(/\u201c|\u201d/g, '"');
}

export function downloadResumePdf(state = {}) {
  const PROFILE = state.profile || DEFAULT_PROFILE;
  const SKILLS = state.skills || DEFAULT_SKILLS;
  const PROJECTS = state.projects || DEFAULT_PROJECTS;
  const EDUCATION = state.education || DEFAULT_EDUCATION;
  const EXPERIENCE = state.experience || DEFAULT_EXPERIENCE;
  const CAPABILITIES = state.capabilities || DEFAULT_CAPABILITIES;

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - MARGIN_X * 2;
  let y = TOP_MARGIN;

  const ensureSpace = (neededMm) => {
    if (y + neededMm > pageHeight - BOTTOM_MARGIN) {
      doc.addPage();
      y = TOP_MARGIN;
    }
  };

  const drawSectionHeading = (title) => {
    ensureSpace(12);
    y += 3;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(37, 99, 235);
    doc.text(title.toUpperCase(), MARGIN_X, y);
    y += 1.8;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.35);
    doc.line(MARGIN_X, y, pageWidth - MARGIN_X, y);
    y += 4.5;
  };

  const drawWrappedText = (text, options = {}) => {
    const size = options.size ?? 9;
    const style = options.style ?? 'normal';
    const color = options.color ?? [51, 65, 85];
    const indent = options.indent ?? 0;
    const lineHeight = options.lineHeight ?? 4.2;
    const spaceAfter = options.spaceAfter ?? 1.5;

    doc.setFont('helvetica', style);
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);

    const lines = doc.splitTextToSize(
      sanitizePdfText(text),
      contentWidth - indent
    );
    ensureSpace(lines.length * lineHeight + spaceAfter);
    for (const line of lines) {
      doc.text(line, MARGIN_X + indent, y);
      y += lineHeight;
    }
    y += spaceAfter;
  };

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(15, 23, 42);
  doc.text(sanitizePdfText(PROFILE.name), MARGIN_X, y + 2);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(51, 65, 85);
  doc.text(
    sanitizePdfText(
      `${PROFILE.kicker || 'Computer Science & Engineering Student'} | ${PROFILE.college || ''}`
    ),
    MARGIN_X,
    y
  );
  y += 5;

  const socialHandles = (PROFILE.socials || [])
    .filter((s) => s.label !== 'Email')
    .map((s) => s.handle || s.href);
  const contactParts = [
    PROFILE.location,
    PROFILE.email,
    ...socialHandles,
  ].filter(Boolean);

  drawWrappedText(contactParts.join('  |  '), {
    size: 8.5,
    color: [71, 85, 105],
    lineHeight: 3.8,
    spaceAfter: 2.5,
  });

  doc.setDrawColor(37, 99, 235);
  doc.setLineWidth(0.7);
  doc.line(MARGIN_X, y, pageWidth - MARGIN_X, y);
  y += 3;

  // Profile Summary
  drawSectionHeading('Profile Summary');
  drawWrappedText(
    `${PROFILE.bio || ''} ${PROFILE.availabilityNote || ''}`.trim(),
    { size: 9, lineHeight: 4.1, spaceAfter: 1.5 }
  );

  // Education
  if (EDUCATION.length > 0) {
    drawSectionHeading('Education');
    for (const edu of EDUCATION) {
      ensureSpace(16);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text(sanitizePdfText(edu.degree), MARGIN_X, y);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(71, 85, 105);
      const periodLabel = sanitizePdfText(
        edu.badge ? `${edu.period} | ${edu.badge}` : edu.period
      );
      doc.text(periodLabel, pageWidth - MARGIN_X, y, { align: 'right' });
      y += 4;

      drawWrappedText(`${edu.institution} | ${edu.location}`, {
        size: 8.5,
        style: 'italic',
        color: [71, 85, 105],
        lineHeight: 3.6,
        spaceAfter: 0.8,
      });
      if (edu.details) {
        drawWrappedText(edu.details, {
          size: 8.6,
          lineHeight: 3.8,
          spaceAfter: 0.6,
        });
      }
      if (edu.coursework && edu.coursework.length > 0) {
        drawWrappedText(`Coursework: ${edu.coursework.join(', ')}`, {
          size: 8.2,
          color: [71, 85, 105],
          lineHeight: 3.6,
          spaceAfter: 2.5,
        });
      }
    }
  }

  // Technical Skills
  drawSectionHeading('Technical Skills');
  const coreNames = SKILLS.filter((s) => s.group === 'Core').map((s) => s.name);
  const expandingNames = SKILLS.filter((s) => s.group === 'Learning Next').map(
    (s) => s.name
  );
  if (coreNames.length > 0) {
    drawWrappedText(`Core Languages & Web: ${coreNames.join(', ')}`, {
      size: 8.8,
      color: [15, 23, 42],
      lineHeight: 3.9,
      spaceAfter: 1,
    });
  }
  if (expandingNames.length > 0) {
    drawWrappedText(`Currently Building With & Expanding: ${expandingNames.join(', ')}`, {
      size: 8.8,
      color: [15, 23, 42],
      lineHeight: 3.9,
      spaceAfter: 1.5,
    });
  }
  for (const cap of CAPABILITIES) {
    drawWrappedText(`${cap.title}: ${(cap.items || []).join(', ')}`, {
      size: 8.4,
      color: [71, 85, 105],
      lineHeight: 3.7,
      spaceAfter: 0.8,
    });
  }

  // Projects
  if (PROJECTS.length > 0) {
    drawSectionHeading('Projects');
    for (const project of PROJECTS) {
      ensureSpace(15);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text(sanitizePdfText(project.title), MARGIN_X, y);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(71, 85, 105);
      doc.text(
        sanitizePdfText(`${project.category} | ${project.year}`),
        pageWidth - MARGIN_X,
        y,
        { align: 'right' }
      );
      y += 4;

      drawWrappedText(project.summary || project.subtitle || '', {
        size: 8.6,
        lineHeight: 3.8,
        spaceAfter: 0.5,
      });
      if (project.stack && project.stack.length > 0) {
        drawWrappedText(`Tech Stack: ${project.stack.join(', ')}`, {
          size: 8.1,
          style: 'italic',
          color: [71, 85, 105],
          lineHeight: 3.5,
          spaceAfter: 2.3,
        });
      }
    }
  }

  // Experience & Academic Work
  if (EXPERIENCE.length > 0) {
    drawSectionHeading('Experience & Campus Work');
    for (const exp of EXPERIENCE) {
      ensureSpace(18);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text(sanitizePdfText(exp.role), MARGIN_X, y);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(71, 85, 105);
      doc.text(sanitizePdfText(exp.period), pageWidth - MARGIN_X, y, {
        align: 'right',
      });
      y += 4;

      drawWrappedText(`${exp.company} | ${exp.location}`, {
        size: 8.5,
        style: 'italic',
        color: [71, 85, 105],
        lineHeight: 3.6,
        spaceAfter: 1,
      });

      for (const bullet of exp.highlights || []) {
        drawWrappedText(`- ${bullet}`, {
          size: 8.5,
          indent: 3,
          lineHeight: 3.8,
          spaceAfter: 0.6,
        });
      }
      y += 1.5;
    }
  }

  const fileSlug = sanitizePdfText(PROFILE.brand || PROFILE.name || 'Portfolio')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  doc.save(`${fileSlug || 'Resume'}-Resume.pdf`);
}
