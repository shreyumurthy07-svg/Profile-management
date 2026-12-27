import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateReadingTimeMinutes,
  computeScrollProgress,
  filterPosts,
  filterProjects,
  formatResumeMarkdown,
  resolveThemePreference,
  validateCommentForm,
  validateContactForm,
} from './portfolioLogic.js';
import { BLOG_POSTS, CAPABILITIES, EDUCATION, EXPERIENCE, PROFILE, PROJECTS } from '../data/profileData.js';

test('resolveThemePreference honors explicit saved values and defaults to dark', () => {
  assert.equal(resolveThemePreference('dark'), 'dark');
  assert.equal(resolveThemePreference('light'), 'light');
  assert.equal(resolveThemePreference(null), 'dark');
  assert.equal(resolveThemePreference(undefined), 'dark');
  assert.equal(resolveThemePreference('invalid', 'light'), 'light');
});

test('filterProjects returns all items for All and scopes cleanly by category', () => {
  assert.equal(filterProjects(PROJECTS, 'All').length, 4);
  assert.deepEqual(
    PROJECTS.map((p) => p.title),
    ['Krushi', 'Hospital Management', 'AI vs AI Agent', 'Student Management']
  );
  const web = filterProjects(PROJECTS, 'Web Dev');
  assert.ok(web.length > 0);
  assert.ok(web.every((p) => p.category === 'Web Dev'));
  const py = filterProjects(PROJECTS, 'Python');
  assert.equal(py.length, 1);
  assert.equal(py[0].title, 'AI vs AI Agent');
});

test('filterPosts filters by category, query text, and bookmarked subset', () => {
  const pythonPosts = filterPosts(BLOG_POSTS, {
    category: 'Python',
    query: '',
    bookmarkedOnly: false,
    bookmarkedIds: [],
  });
  assert.ok(pythonPosts.length > 0);
  assert.ok(pythonPosts.every((post) => post.category === 'Python'));

  const searched = filterPosts(BLOG_POSTS, {
    category: 'All',
    query: 'localstorage',
    bookmarkedOnly: false,
    bookmarkedIds: [],
  });
  assert.equal(searched.length, 1);
  assert.equal(searched[0].id, 'js-dom-localstorage');

  const bookmarked = filterPosts(BLOG_POSTS, {
    category: 'All',
    query: '',
    bookmarkedOnly: true,
    bookmarkedIds: ['learning-web-dev-3rd-year'],
  });
  assert.equal(bookmarked.length, 1);
  assert.equal(bookmarked[0].id, 'learning-web-dev-3rd-year');
});

test('calculateReadingTimeMinutes produces positive integer estimate', () => {
  const mins = calculateReadingTimeMinutes(BLOG_POSTS[0].sections);
  assert.ok(Number.isInteger(mins) && mins >= 1);
  const shortMins = calculateReadingTimeMinutes([{ paragraphs: ['Hello world.'] }]);
  assert.equal(shortMins, 1);
});

test('validateContactForm rejects invalid inputs and accepts valid submission', () => {
  const bad = validateContactForm({
    name: 'A',
    email: 'invalid',
    subject: '',
    message: 'Hey',
  });
  assert.equal(bad.isValid, false);
  assert.ok(bad.errors.name);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.message);

  const good = validateContactForm({
    name: 'Kiran Rao',
    email: 'kiran@example.com',
    subject: 'Internship',
    message: 'Would love to connect about a summer web development project.',
  });
  assert.equal(good.isValid, true);
  assert.deepEqual(good.errors, {});
});

test('validateCommentForm enforces author and comment length', () => {
  const bad = validateCommentForm({ author: ' ', body: 'ok' });
  assert.equal(bad.isValid, false);
  assert.ok(bad.errors.author);
  assert.ok(bad.errors.body);

  const good = validateCommentForm({ author: 'Neha', body: 'Super helpful tips for third year students.' });
  assert.equal(good.isValid, true);
});

test('computeScrollProgress clamps between 0 and 100', () => {
  assert.equal(computeScrollProgress(0, 1000, 1000), 100);
  assert.equal(computeScrollProgress(0, 2000, 1000), 0);
  assert.equal(computeScrollProgress(500, 2000, 1000), 50);
  assert.equal(computeScrollProgress(1500, 2000, 1000), 100);
});

test('formatResumeMarkdown outputs SHREYASH student CV sections', () => {
  const md = formatResumeMarkdown({
    name: PROFILE.name,
    role: PROFILE.tagline,
    location: PROFILE.location,
    email: PROFILE.email,
    bio: PROFILE.bio,
    experience: EXPERIENCE,
    education: EDUCATION,
    capabilities: CAPABILITIES,
  });
  assert.ok(md.includes('# SHREYASH'));
  assert.ok(md.includes('PESITM'));
  assert.ok(md.includes('Biology'));
  assert.ok(md.includes('PCMB'));
  assert.ok(md.includes('C++'));
  assert.ok(md.includes('MySQL'));
  assert.ok(md.includes('## Education'));
  assert.ok(md.includes('## Skills & Capabilities'));
});

test('PROFILE socials use requested GitHub URL and omit X / Twitter', () => {
  const github = PROFILE.socials.find((s) => s.label === 'GitHub');
  assert.equal(github?.href, 'https://github.com/shreyumurthy07-svg');
  assert.equal(github?.handle, 'github.com/shreyumurthy07-svg');
  assert.equal(
    PROFILE.socials.some((s) => /twitter|^x$/i.test(s.label)),
    false
  );
});
