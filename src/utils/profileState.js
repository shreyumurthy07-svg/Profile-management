import {
  BLOG_POSTS,
  CAPABILITIES,
  EDUCATION,
  EXPERIENCE,
  INITIAL_COMMENTS,
  PROFILE,
  PROJECTS,
  SKILLS,
} from '../data/profileData.js';

export const PROFILE_STORAGE_KEY = 'sm_portfolio_profile_v1';

export function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function getDefaultPortfolioState() {
  return {
    profile: deepClone(PROFILE),
    skills: deepClone(SKILLS),
    projects: deepClone(PROJECTS),
    education: deepClone(EDUCATION),
    experience: deepClone(EXPERIENCE),
    capabilities: deepClone(CAPABILITIES),
  };
}

export function normalizePortfolioState(raw) {
  const defaults = getDefaultPortfolioState();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }

  const profileInput = raw.profile && typeof raw.profile === 'object' ? raw.profile : {};
  const mergedProfile = {
    aboutHeading: 'Learning by building clean, useful software.',
    aboutBio:
      'I am currently in my 3rd year of Computer Science and Engineering at PESITM, Shivamogga. I enjoy turning ideas into clean, responsive websites and practical tools while deepening my foundations in C, C++, Python, JavaScript, and problem solving.',
    ...defaults.profile,
    ...profileInput,
    coreSkillsList: Array.isArray(profileInput.coreSkillsList)
      ? profileInput.coreSkillsList.map((s) => String(s).trim()).filter(Boolean)
      : defaults.profile.coreSkillsList,
    aboutHighlights: Array.isArray(profileInput.aboutHighlights)
      ? profileInput.aboutHighlights
          .filter((item) => item && (item.label || item.value))
          .map((item) => ({
            label: String(item.label ?? '').trim(),
            value: String(item.value ?? '').trim(),
          }))
      : defaults.profile.aboutHighlights,
    socials: Array.isArray(profileInput.socials)
      ? profileInput.socials
          .filter((item) => item && (item.label || item.href))
          .map((item) => ({
            label: String(item.label ?? '').trim(),
            handle: String(item.handle ?? '').trim(),
            href: String(item.href ?? '').trim() || '#',
          }))
      : defaults.profile.socials,
  };

  return {
    profile: mergedProfile,
    skills: Array.isArray(raw.skills) ? deepClone(raw.skills) : defaults.skills,
    projects: Array.isArray(raw.projects) ? deepClone(raw.projects) : defaults.projects,
    education: Array.isArray(raw.education) ? deepClone(raw.education) : defaults.education,
    experience: Array.isArray(raw.experience) ? deepClone(raw.experience) : defaults.experience,
    capabilities: Array.isArray(raw.capabilities)
      ? deepClone(raw.capabilities)
      : defaults.capabilities,
  };
}

export function createId(prefix, label = '') {
  const slug = String(label)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 28);
  const rand = Math.random().toString(36).slice(2, 7);
  return slug ? `${prefix}-${slug}-${rand}` : `${prefix}-${Date.now().toString(36)}-${rand}`;
}

export function parseCommaList(text) {
  return String(text ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function parseLineList(text) {
  return String(text ?? '')
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function getProjectCategories(projects) {
  const base = ['All', 'Web Dev', 'Python', 'UI / Systems'];
  const extras = [];
  for (const project of projects) {
    const cat = String(project.category ?? '').trim();
    if (cat && !base.includes(cat) && !extras.includes(cat)) {
      extras.push(cat);
    }
  }
  return [...base, ...extras];
}

export function generateProfileDataModuleCode(state) {
  const normalized = normalizePortfolioState(state);
  return [
    `export const PROFILE = ${JSON.stringify(normalized.profile, null, 2)};`,
    '',
    `export const SKILLS = ${JSON.stringify(normalized.skills, null, 2)};`,
    '',
    `export const PROJECTS = ${JSON.stringify(normalized.projects, null, 2)};`,
    '',
    `export const EDUCATION = ${JSON.stringify(normalized.education, null, 2)};`,
    '',
    `export const EXPERIENCE = ${JSON.stringify(normalized.experience, null, 2)};`,
    '',
    `export const CAPABILITIES = ${JSON.stringify(normalized.capabilities, null, 2)};`,
    '',
    `export const BLOG_POSTS = ${JSON.stringify(BLOG_POSTS, null, 2)};`,
    '',
    `export const INITIAL_COMMENTS = ${JSON.stringify(INITIAL_COMMENTS, null, 2)};`,
    '',
  ].join('\n');
}
