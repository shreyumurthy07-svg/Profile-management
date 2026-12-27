import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createId,
  generateProfileDataModuleCode,
  getDefaultPortfolioState,
  getProjectCategories,
  normalizePortfolioState,
  parseCommaList,
  parseLineList,
} from './profileState.js';

test('getDefaultPortfolioState returns independent cloned state matching defaults', () => {
  const a = getDefaultPortfolioState();
  const b = getDefaultPortfolioState();
  a.profile.name = 'CHANGED';
  a.projects.push({ id: 'extra', title: 'Extra' });

  assert.equal(b.profile.name, 'SHREYASH');
  assert.equal(b.projects.length, 4);
});

test('normalizePortfolioState merges partial overrides safely and preserves empty arrays', () => {
  const merged = normalizePortfolioState({
    profile: {
      name: 'SHREYASH M',
      email: 'new@example.com',
    },
    projects: [],
  });

  assert.equal(merged.profile.name, 'SHREYASH M');
  assert.equal(merged.profile.email, 'new@example.com');
  assert.equal(merged.profile.college, 'PESITM, Shivamogga');
  assert.equal(merged.projects.length, 0);
  assert.equal(merged.education.length, 2);
});

test('parseCommaList and parseLineList trim and ignore empty entries', () => {
  assert.deepEqual(parseCommaList(' HTML , CSS, , JavaScript '), ['HTML', 'CSS', 'JavaScript']);
  assert.deepEqual(parseLineList('First bullet\n\n  Second bullet  \r\n'), [
    'First bullet',
    'Second bullet',
  ]);
});

test('getProjectCategories preserves core tabs and appends custom project categories', () => {
  const cats = getProjectCategories([
    { category: 'Web Dev' },
    { category: 'Mobile App' },
    { category: 'Mobile App' },
  ]);
  assert.deepEqual(cats, ['All', 'Web Dev', 'Python', 'UI / Systems', 'Mobile App']);
});

test('createId builds readable non-empty identifiers', () => {
  const id = createId('proj', 'Smart Campus App');
  assert.ok(id.startsWith('proj-smart-campus-app-'));
});

test('generateProfileDataModuleCode emits valid ES module exports with edited profile', () => {
  const state = getDefaultPortfolioState();
  state.profile.email = 'updated@example.com';
  const code = generateProfileDataModuleCode(state);
  assert.ok(code.includes('export const PROFILE ='));
  assert.ok(code.includes('updated@example.com'));
  assert.ok(code.includes('export const PROJECTS ='));
  assert.ok(code.includes('export const SKILLS ='));
});
