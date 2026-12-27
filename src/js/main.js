import $ from 'jquery';
import { filterProjects, resolveThemePreference } from '../utils/portfolioLogic.js';
import { getProjectCategories } from '../utils/profileState.js';
import { initProfileEditor } from './profileEditor.js';
import { createProfileStore } from './profileStore.js';
import { initStarfield } from './starfieldCanvas.js';

// Expose jQuery globally for convenience/inspection
window.$ = window.jQuery = $;

const THEME_STORAGE_KEY = 'sm_theme_preference';
const NAV_SECTIONS = ['home', 'about', 'education', 'skills', 'projects', 'contact'];

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function createImageFallbackEl(altText, fallbackLabel) {
  return $(`
    <div
      role="img"
      aria-label="${escapeHtml(altText)}"
      class="w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-zinc-900 dark:to-zinc-800 text-zinc-500 dark:text-zinc-400 p-6"
    >
      <svg class="w-6 h-6 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="2" x2="22" y1="2" y2="22" />
        <path d="M10.41 10.41a2 2 0 1 1-2.83-2.83" />
        <line x1="13.5" x2="6" y1="13.5" y2="21" />
        <line x1="18" x2="21" y1="12" y2="15" />
        <path d="M3.59 3.59A1.99 1.99 0 0 0 3 5v14a2 2 0 0 0 2 2h14c.55 0 1.052-.22 1.41-.59" />
        <path d="M21 15V5a2 2 0 0 0-2-2H9" />
      </svg>
      <span class="text-xs font-medium text-center max-w-[20ch]">${escapeHtml(fallbackLabel || altText)}</span>
    </div>
  `);
}

function createResilientImageEl(src, altText, fallbackLabel, imgClass) {
  const $img = $('<img>', {
    src,
    alt: altText,
    loading: 'lazy',
    referrerpolicy: 'no-referrer',
    class: imgClass,
  });

  $img.on('error', function () {
    $(this).replaceWith(createImageFallbackEl(altText, fallbackLabel));
  });

  return $img;
}

$(function () {
  const store = createProfileStore();
  const editor = initProfileEditor(store);

  let storedTheme = null;
  try {
    storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    storedTheme = null;
  }

  let currentTheme = resolveThemePreference(storedTheme, 'dark');
  let highlightedSkill = null;
  let activeCategory = 'All';
  let selectedProjectId = null;
  let expandedExpId = store.getState().experience[0]?.id || '';
  let copyTimerId = null;

  const starfield = initStarfield(
    document.getElementById('space-starfield'),
    currentTheme
  );

  function applyTheme(nextTheme) {
    currentTheme = nextTheme === 'light' ? 'light' : 'dark';
    const isDark = currentTheme === 'dark';

    $('html').toggleClass('dark', isDark);

    try {
      localStorage.setItem(THEME_STORAGE_KEY, currentTheme);
    } catch {
      // Ignore storage write errors
    }

    const toggleLabel = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    const $toggles = $('#mobile-theme-toggle, #desktop-theme-toggle');
    $toggles.attr('aria-label', toggleLabel).attr('aria-pressed', String(isDark));

    $toggles.find('.icon-sun').toggleClass('hidden', !isDark);
    $toggles.find('.icon-moon').toggleClass('hidden', isDark);
    $('#desktop-theme-toggle .theme-label').text(isDark ? 'Light mode' : 'Dark mode');

    starfield.setTheme(currentTheme);
  }

  function setActiveNav(sectionId) {
    $('.desktop-nav-link, .mobile-nav-link')
      .removeClass('is-active')
      .removeAttr('aria-current');

    $(`.desktop-nav-link[data-section="${sectionId}"]`)
      .addClass('is-active')
      .attr('aria-current', 'location');

    $(`.mobile-nav-link[data-section="${sectionId}"]`).addClass('is-active');
  }

  function setMobileMenuOpen(open) {
    const $menuToggle = $('#mobile-menu-toggle');
    const $mobileNav = $('#mobile-nav');

    $mobileNav.toggleClass('hidden', !open);
    $menuToggle
      .attr('aria-expanded', String(open))
      .attr('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');

    $menuToggle.find('.icon-menu').toggleClass('hidden', open);
    $menuToggle.find('.icon-x').toggleClass('hidden', !open);
  }

  function syncSkillHighlightClasses() {
    $('.skill-card').each(function () {
      const $card = $(this);
      const cardSkill = String($card.data('skill-name') || '');
      const isMatch =
        highlightedSkill !== null &&
        cardSkill.toLowerCase() === highlightedSkill.toLowerCase();

      $card.toggleClass('is-highlighted', isMatch).attr('aria-pressed', String(isMatch));
    });
  }

  function highlightSkill(skillName, { toggle = true } = {}) {
    if (toggle && highlightedSkill && highlightedSkill.toLowerCase() === skillName.toLowerCase()) {
      highlightedSkill = null;
    } else {
      highlightedSkill = skillName;
    }
    syncSkillHighlightClasses();
  }

  function renderHeroAndAbout(state) {
    const { profile } = state;

    $('.brand-wordmark').text(profile.brand || profile.name || 'SHREYASH');
    $('#footer-copyright-name').text(profile.name || 'SHREYASH');
    $('#footer-college-name').text(profile.college || '');
    if (profile.name) {
      document.title = `${profile.name} — Portfolio & Developer Profile`;
    }

    $('#hero-kicker').text(profile.kicker || '');
    if (profile.lastName) {
      $('#hero-title-name').html(
        `${escapeHtml(profile.firstName)}<br />${escapeHtml(profile.lastName)}`
      );
    } else {
      $('#hero-title-name').text(`${profile.firstName || profile.name || 'SHREYASH'}.`);
    }

    if (profile.tagline) {
      $('#hero-tagline').text(profile.tagline).removeClass('hidden');
    } else {
      $('#hero-tagline').text('').addClass('hidden');
    }

    $('#hero-bio').text(profile.bio || '');
    $('#hero-initials').text(profile.initials || 'SH');
    $('#hero-learning-label').text(profile.learningLabel || '');
    $('#hero-learning-title').text(profile.learningTitle || '');

    const $pills = $('#hero-skills-pills').empty();
    (profile.coreSkillsList || []).forEach((skill) => {
      $pills.append(
        `<button type="button" data-skill="${escapeHtml(skill)}" class="hero-skill-btn px-3.5 py-1.5 rounded-full text-xs font-medium border border-slate-300/90 dark:border-[#303B56] bg-white/80 dark:bg-white/[0.03] text-slate-700 dark:text-slate-300 hover:border-blue-500 dark:hover:border-[#7BB8FF] hover:text-blue-700 dark:hover:text-white transition-colors duration-150 cursor-pointer whitespace-nowrap">${escapeHtml(skill)}</button>`
      );
    });

    $('#about-heading').text(
      profile.aboutHeading || 'Learning by building clean, useful software.'
    );
    $('#about-college-paragraph').text(
      profile.aboutBio ||
        `I am currently in my 3rd year of Computer Science and Engineering at ${profile.college || 'college'}. I enjoy turning ideas into clean, responsive websites and practical tools while deepening my foundations in C, C++, Python, JavaScript, and problem solving.`
    );
    $('#about-availability-text').text(profile.availabilityNote || '');

    const $highlights = $('#about-highlights-list').empty();
    (profile.aboutHighlights || []).forEach((item) => {
      $highlights.append(`
        <div class="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
          <span class="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            ${escapeHtml(item.label)}
          </span>
          <span class="text-sm font-medium text-slate-900 dark:text-slate-100 sm:text-right">
            ${escapeHtml(item.value)}
          </span>
        </div>
      `);
    });
  }

  function renderResumeAndPrintable(state) {
    const { profile, education, experience, capabilities, skills, projects } = state;

    // Education panel
    const $eduPanel = $('#resume-panel-education').empty();
    if (education.length === 0) {
      $eduPanel.append('<p class="text-sm text-slate-500 dark:text-slate-400">No education entries added yet.</p>');
    } else {
      education.forEach((edu) => {
        $eduPanel.append(`
          <div class="p-6 sm:p-7 rounded-2xl border border-slate-200 dark:border-[#1E273D] bg-white dark:bg-[#0E1321] space-y-4">
            <div class="flex flex-col md:flex-row md:items-start justify-between gap-3">
              <div class="space-y-1">
                <h3 class="font-display text-xl font-bold text-slate-950 dark:text-white">${escapeHtml(edu.degree)}</h3>
                <p class="text-sm text-slate-600 dark:text-[#98A4BC]">
                  <span class="font-medium text-slate-900 dark:text-slate-100">${escapeHtml(edu.institution)}</span>
                  ${edu.location ? `<span class="mx-2 text-slate-300 dark:text-slate-600" aria-hidden="true">·</span><span>${escapeHtml(edu.location)}</span>` : ''}
                </p>
              </div>
              <span class="text-xs font-mono tabular-nums text-blue-600 dark:text-[#7BB8FF] shrink-0">
                ${escapeHtml(edu.period)}${edu.badge ? ` · ${escapeHtml(edu.badge)}` : ''}
              </span>
            </div>
            ${edu.details ? `<p class="text-sm leading-relaxed text-slate-600 dark:text-[#98A4BC] max-w-[70ch]">${escapeHtml(edu.details)}</p>` : ''}
            ${
              edu.coursework && edu.coursework.length > 0
                ? `<p class="pt-4 border-t border-slate-100 dark:border-white/8 text-xs font-mono text-slate-500 dark:text-slate-400">${escapeHtml(edu.coursework.join(' · '))}</p>`
                : ''
            }
          </div>
        `);
      });
    }

    // Experience panel
    const $expPanel = $('#resume-panel-experience').empty();
    if (experience.length === 0) {
      $expPanel.append('<p class="py-6 text-sm text-slate-500 dark:text-slate-400">No experience entries added yet.</p>');
    } else {
      experience.forEach((item) => {
        const isOpen = expandedExpId === item.id;
        const highlightsHtml = (item.highlights || [])
          .map(
            (h) => `
            <li class="leading-relaxed flex gap-3">
              <span class="text-blue-600 dark:text-[#7BB8FF] select-none shrink-0" aria-hidden="true">—</span>
              <span>${escapeHtml(h)}</span>
            </li>
          `
          )
          .join('');

        $expPanel.append(`
          <div class="accordion-item ${isOpen ? 'is-open' : ''} py-7" data-exp-id="${escapeHtml(item.id)}">
            <button
              type="button"
              aria-expanded="${isOpen ? 'true' : 'false'}"
              class="accordion-trigger w-full text-left flex flex-col md:flex-row md:items-start justify-between gap-4 cursor-pointer group"
            >
              <div class="space-y-1.5 flex-1">
                <h3 class="font-display text-xl font-bold text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-[#7BB8FF] transition-colors">
                  ${escapeHtml(item.role)}
                </h3>
                <p class="text-sm text-slate-600 dark:text-[#98A4BC]">
                  <span class="font-medium text-slate-900 dark:text-slate-100">${escapeHtml(item.company)}</span>
                  ${item.location ? `<span class="mx-2 text-slate-300 dark:text-slate-600" aria-hidden="true">·</span><span>${escapeHtml(item.location)}</span>` : ''}
                </p>
                <p class="text-sm text-slate-600 dark:text-[#98A4BC] max-w-[68ch] pt-1 leading-relaxed">${escapeHtml(item.summary)}</p>
              </div>
              <div class="flex items-center gap-3 shrink-0 md:pt-1">
                <span class="text-xs font-mono tabular-nums text-blue-600 dark:text-[#7BB8FF]">${escapeHtml(item.period)}</span>
                <svg class="accordion-chevron w-4 h-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
              </div>
            </button>
            <div class="accordion-body ${isOpen ? '' : 'hidden'} mt-5 pt-5 border-t border-slate-100 dark:border-white/8 space-y-4">
              <ul class="space-y-2.5 text-sm text-slate-700 dark:text-slate-300 max-w-[70ch]">
                ${highlightsHtml}
              </ul>
              <p class="text-xs font-mono text-slate-500 dark:text-slate-400">${escapeHtml((item.stack || []).join(' · '))}</p>
            </div>
          </div>
        `);
      });
    }

    // Summary / Capabilities panel
    const $capGrid = $('#resume-panel-capabilities > .grid').empty();
    capabilities.forEach((group, idx) => {
      const num = idx + 1 < 10 ? `0${idx + 1}` : String(idx + 1);
      $capGrid.append(`
        <div class="p-6 rounded-2xl border border-slate-200 dark:border-[#1E273D] bg-white dark:bg-[#0E1321] space-y-4">
          <div class="space-y-1.5">
            <h3 class="font-display text-lg font-semibold text-slate-950 dark:text-white">
              ${num}. ${escapeHtml(group.title)}
            </h3>
            <p class="text-sm text-slate-600 dark:text-[#98A4BC] leading-relaxed">${escapeHtml(group.description)}</p>
          </div>
          <p class="pt-4 border-t border-slate-100 dark:border-white/8 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            ${escapeHtml((group.items || []).join(' · '))}
          </p>
        </div>
      `);
    });

    // Live-sync Print-only Resume sheet
    const coreNames = skills.filter((s) => s.group === 'Core').map((s) => s.name);
    const nextNames = skills.filter((s) => s.group === 'Learning Next').map((s) => s.name);
    const socialHandles = (profile.socials || [])
      .filter((s) => s.label !== 'Email')
      .map((s) => s.handle || s.href);
    const headerContact = [profile.location, profile.email, ...socialHandles].filter(Boolean).join('  |  ');

    $('#printable-resume').html(`
      <header class="border-b-2 border-blue-600 pb-3 space-y-1">
        <h1 class="text-2xl font-bold tracking-tight text-slate-950">${escapeHtml(profile.name)}</h1>
        <p class="text-xs font-medium text-slate-700">
          ${escapeHtml(profile.kicker || 'Computer Science & Engineering Student')} · ${escapeHtml(profile.college || '')}
        </p>
        <p class="text-[10px] text-slate-600">${escapeHtml(headerContact)}</p>
      </header>

      <section class="space-y-1">
        <h2 class="text-[10px] font-bold uppercase tracking-widest text-blue-700 border-b border-slate-300 pb-0.5">Profile Summary</h2>
        <p class="text-slate-700">${escapeHtml(`${profile.bio || ''} ${profile.availabilityNote || ''}`.trim())}</p>
      </section>

      <section class="space-y-2.5">
        <h2 class="text-[10px] font-bold uppercase tracking-widest text-blue-700 border-b border-slate-300 pb-0.5">Education</h2>
        ${education
          .map(
            (edu) => `
          <div class="space-y-0.5">
            <div class="flex items-baseline justify-between gap-4">
              <p class="font-bold text-slate-950">${escapeHtml(edu.degree)}</p>
              <p class="text-[10px] text-slate-600 shrink-0">${escapeHtml(edu.period)}${edu.badge ? ` · ${escapeHtml(edu.badge)}` : ''}</p>
            </div>
            <p class="italic text-slate-600">${escapeHtml(edu.institution)} · ${escapeHtml(edu.location)}</p>
            <p class="text-slate-700">${escapeHtml(edu.details)}</p>
            <p class="text-[10px] text-slate-600">Coursework: ${escapeHtml((edu.coursework || []).join(', '))}</p>
          </div>
        `
          )
          .join('')}
      </section>

      <section class="space-y-1">
        <h2 class="text-[10px] font-bold uppercase tracking-widest text-blue-700 border-b border-slate-300 pb-0.5">Technical Skills</h2>
        <p><span class="font-semibold text-slate-950">Core Languages &amp; Web: </span>${escapeHtml(coreNames.join(', '))}</p>
        <p><span class="font-semibold text-slate-950">Currently Building With &amp; Expanding: </span>${escapeHtml(nextNames.join(', '))}</p>
        ${capabilities
          .map(
            (cap) =>
              `<p class="text-slate-700"><span class="font-semibold text-slate-900">${escapeHtml(cap.title)}: </span>${escapeHtml((cap.items || []).join(', '))}</p>`
          )
          .join('')}
      </section>

      <section class="space-y-2.5">
        <h2 class="text-[10px] font-bold uppercase tracking-widest text-blue-700 border-b border-slate-300 pb-0.5">Projects</h2>
        ${projects
          .map(
            (p) => `
          <div class="space-y-0.5">
            <div class="flex items-baseline justify-between gap-4">
              <p class="font-bold text-slate-950">${escapeHtml(p.title)}</p>
              <p class="text-[10px] text-slate-600 shrink-0">${escapeHtml(p.category)} · ${escapeHtml(p.year)}</p>
            </div>
            <p class="text-slate-700">${escapeHtml(p.summary || p.subtitle)}</p>
            <p class="text-[10px] italic text-slate-600">Tech Stack: ${escapeHtml((p.stack || []).join(', '))}</p>
          </div>
        `
          )
          .join('')}
      </section>

      <section class="space-y-2.5">
        <h2 class="text-[10px] font-bold uppercase tracking-widest text-blue-700 border-b border-slate-300 pb-0.5">Experience &amp; Campus Work</h2>
        ${experience
          .map(
            (item) => `
          <div class="space-y-0.5">
            <div class="flex items-baseline justify-between gap-4">
              <p class="font-bold text-slate-950">${escapeHtml(item.role)}</p>
              <p class="text-[10px] text-slate-600 shrink-0">${escapeHtml(item.period)}</p>
            </div>
            <p class="italic text-slate-600">${escapeHtml(item.company)} · ${escapeHtml(item.location)}</p>
            <ul class="list-disc pl-4 space-y-0.5 text-slate-700">
              ${(item.highlights || []).map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
            </ul>
          </div>
        `
          )
          .join('')}
      </section>
    `);
  }

  function renderSkills(state) {
    const coreSkills = state.skills.filter((s) => s.group === 'Core');
    const nextSkills = state.skills.filter((s) => s.group === 'Learning Next');

    const $coreGrid = $('#core-skills-grid').empty();
    if (coreSkills.length === 0) {
      $coreGrid.append('<p class="col-span-full text-sm text-slate-500 dark:text-slate-400">No core skills listed. Click "Edit Skills" to add one.</p>');
    } else {
      coreSkills.forEach((skill, idx) => {
        const num = idx + 1 < 10 ? `0${idx + 1}` : String(idx + 1);
        $coreGrid.append(`
          <button
            type="button"
            data-skill-name="${escapeHtml(skill.name)}"
            aria-pressed="false"
            class="skill-card text-left p-6 rounded-2xl border transition-colors duration-150 flex flex-col justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#78B9FF]"
          >
            <div class="space-y-2.5">
              <div class="flex items-center justify-between text-xs font-mono">
                <span class="text-blue-600 dark:text-[#7BB8FF] tabular-nums">${num}</span>
                <span class="text-slate-500 dark:text-slate-400">${escapeHtml(skill.level)}</span>
              </div>
              <h3 class="font-display text-xl font-bold text-slate-950 dark:text-white">${escapeHtml(skill.name)}</h3>
              <p class="text-sm text-slate-600 dark:text-[#98A4BC] leading-relaxed">${escapeHtml(skill.description)}</p>
            </div>
            <p class="pt-3 border-t border-slate-100 dark:border-white/8 text-xs text-slate-500 dark:text-slate-400">${escapeHtml(skill.usedIn)}</p>
          </button>
        `);
      });
    }

    const $nextGrid = $('#next-skills-grid').empty();
    if (nextSkills.length === 0) {
      $nextGrid.append('<p class="col-span-full text-xs text-slate-500 dark:text-slate-400">No expanding topics listed.</p>');
    } else {
      nextSkills.forEach((skill) => {
        $nextGrid.append(`
          <div class="p-5 rounded-xl border border-slate-200/90 dark:border-[#1E273D] bg-white/70 dark:bg-[#0D1220] space-y-1.5">
            <p class="font-display text-base font-semibold text-slate-900 dark:text-white">${escapeHtml(skill.name)}</p>
            <p class="text-xs leading-relaxed text-slate-600 dark:text-[#98A4BC]">${escapeHtml(skill.description)}</p>
          </div>
        `);
      });
    }

    syncSkillHighlightClasses();
  }

  function renderProjectTabsAndGrid(state) {
    const categories = getProjectCategories(state.projects);
    if (!categories.includes(activeCategory)) {
      activeCategory = 'All';
    }

    const $tabs = $('#project-filter-tabs').empty();
    categories.forEach((category) => {
      const isActive = category === activeCategory;
      $tabs.append(`
        <button
          role="tab"
          type="button"
          aria-selected="${isActive ? 'true' : 'false'}"
          data-category="${escapeHtml(category)}"
          class="project-tab-btn tab-btn ${isActive ? 'is-active' : ''} px-3.5 py-2 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
        >${escapeHtml(category)}</button>
      `);
    });

    const visibleProjects = filterProjects(state.projects, activeCategory);
    const $grid = $('#projects-grid').empty();

    if (visibleProjects.length === 0) {
      const $empty = $(`
        <div class="md:col-span-2 lg:col-span-12 p-10 rounded-2xl border border-dashed border-slate-300 dark:border-[#26314A] bg-white/60 dark:bg-[#0E1321]/60 text-center space-y-3">
          <p class="font-display text-lg font-semibold text-slate-900 dark:text-white">No projects in "${escapeHtml(activeCategory)}" yet</p>
          <p class="text-sm text-slate-500 dark:text-slate-400">Add a new project or switch categories above.</p>
          <button type="button" class="empty-add-project accent-gradient-bg px-4 py-2 text-xs font-semibold rounded-xl text-[#090C15] cursor-pointer">+ Add Project</button>
        </div>
      `);
      $empty.find('.empty-add-project').on('click', () => editor.open('projects'));
      $grid.append($empty);
      return;
    }

    visibleProjects.forEach((project) => {
      const isFeatured = activeCategory === 'All' && Boolean(project.featured);
      const colSpanClass = isFeatured ? 'md:col-span-2 lg:col-span-12' : 'lg:col-span-4';
      const layoutClass = isFeatured
        ? 'grid grid-cols-1 lg:grid-cols-12 items-stretch'
        : 'flex flex-col';
      const mediaWrapClass = isFeatured
        ? 'lg:col-span-7 aspect-[16/9] lg:aspect-auto'
        : 'aspect-[4/3] w-full';
      const bodyPaddingClass = isFeatured ? 'lg:col-span-5 lg:p-8' : '';
      const titleSizeClass = isFeatured ? 'text-2xl sm:text-[26px]' : 'text-lg';
      const descriptionText = isFeatured ? project.summary : project.subtitle;
      const featuredBadge = project.featured
        ? '<span class="mx-1.5 text-slate-400 dark:text-slate-600" aria-hidden="true">·</span><span>Featured</span>'
        : '';
      const firstOutcome = (project.outcomes && project.outcomes[0]?.value) || '';

      const $article = $(
        `<article class="${colSpanClass} group rounded-2xl overflow-hidden bg-white dark:bg-[#0E1321] border border-slate-200 dark:border-[#1E273D] hover:border-blue-400/70 dark:hover:border-[#3A4A70] transition-colors duration-200"></article>`
      );

      const $button = $(`
        <button
          type="button"
          aria-label="Inspect project: ${escapeHtml(project.title)}"
          class="text-left w-full h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#78B9FF] ${layoutClass}"
        ></button>
      `);

      const $mediaWrap = $(
        `<div class="overflow-hidden bg-slate-100 dark:bg-[#12192B] ${mediaWrapClass}"></div>`
      );
      if (project.image) {
        $mediaWrap.append(
          createResilientImageEl(
            project.image,
            project.imageAlt || project.title,
            project.title,
            'w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]'
          )
        );
      } else {
        $mediaWrap.append(createImageFallbackEl(project.title, project.title));
      }

      const $body = $(`
        <div class="p-6 ${bodyPaddingClass} flex flex-col justify-between gap-4 flex-1">
          <div class="space-y-2.5">
            <div class="flex items-center justify-between gap-4">
              <p class="text-xs font-mono text-blue-600 dark:text-[#7BB8FF] tabular-nums">
                <span>${escapeHtml(project.category)}</span>
                <span class="mx-1.5 text-slate-400 dark:text-slate-600" aria-hidden="true">·</span>
                <span class="text-slate-500 dark:text-slate-400">${escapeHtml(project.year)}</span>
                ${featuredBadge}
              </p>
              <svg class="w-4 h-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-[#7BB8FF] transition-colors shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M7 7h10v10"/><path d="M7 17 17 7"/>
              </svg>
            </div>
            <h3 class="font-display font-bold tracking-tight text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-[#7BB8FF] transition-colors ${titleSizeClass}">
              ${escapeHtml(project.title)}
            </h3>
            <p class="text-sm text-slate-600 dark:text-[#98A4BC] leading-relaxed">
              ${escapeHtml(descriptionText)}
            </p>
          </div>
          <div class="pt-4 border-t border-slate-100 dark:border-white/8 flex items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span class="truncate font-mono">${escapeHtml((project.stack || []).slice(0, 3).join(' · '))}</span>
            <span class="font-mono tabular-nums text-slate-900 dark:text-slate-200 whitespace-nowrap shrink-0">${escapeHtml(firstOutcome)}</span>
          </div>
        </div>
      `);

      $button.append($mediaWrap, $body);
      $button.on('click', () => openProjectModal(project.id));
      $article.append($button);
      $grid.append($article);
    });
  }

  function renderContact(state) {
    const { profile } = state;
    const email = profile.email || '';

    $('#contact-email-link')
      .attr('href', `mailto:${email}`)
      .text(email);
    $('#contact-location-text').text(profile.location || '');
    $('#contact-timezone-text').text(profile.timezone || '');

    const $socials = $('#contact-socials-list').empty();
    (profile.socials || []).forEach((social) => {
      const href = social.href || '#';
      const isMail = href.startsWith('mailto:');
      const targetAttr = isMail ? '' : 'target="_blank" rel="noreferrer"';
      $socials.append(`
        <li>
          <a
            href="${escapeHtml(href)}"
            ${targetAttr}
            class="py-4 flex items-center justify-between gap-4 text-sm text-slate-800 dark:text-slate-200 hover:text-blue-600 dark:hover:text-[#7BB8FF] transition-colors group"
          >
            <span class="font-medium shrink-0">${escapeHtml(social.label)}</span>
            <span class="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-[#7BB8FF] min-w-0">
              <span class="truncate">${escapeHtml(social.handle || href)}</span>
              <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>
            </span>
          </a>
        </li>
      `);
    });
  }

  function populateModal(project) {
    $('#project-modal-meta').html(`
      <span>${escapeHtml(project.category)}</span>
      <span class="mx-1.5" aria-hidden="true">·</span>
      <span>${escapeHtml(project.year)}</span>
      <span class="mx-1.5" aria-hidden="true">·</span>
      <span>${escapeHtml(project.duration)}</span>
    `);

    const $media = $('#project-modal-media').empty();
    if (project.image) {
      $media.append(
        createResilientImageEl(
          project.image,
          project.imageAlt || project.title,
          project.title,
          'w-full h-full object-cover'
        )
      );
    } else {
      $media.append(createImageFallbackEl(project.title, project.title));
    }

    $('#project-modal-title').text(project.title);
    $('#project-modal-summary').text(project.summary);
    $('#project-modal-role').text(project.role);

    const $outcomes = $('#project-modal-outcomes').empty();
    (project.outcomes || []).forEach((item) => {
      $outcomes.append(`
        <div class="space-y-1">
          <p class="font-display text-2xl font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">${escapeHtml(item.value)}</p>
          <p class="text-xs text-zinc-500 dark:text-zinc-400">${escapeHtml(item.label)}</p>
        </div>
      `);
    });

    $('#project-modal-challenge').text(project.challenge);
    $('#project-modal-architecture').text(project.architecture);
    $('#project-modal-stack').text((project.stack || []).join(' · '));
    $('#project-modal-live').attr('href', project.liveUrl || '#projects');
    $('#project-modal-repo').attr('href', project.repoUrl || 'https://github.com');
  }

  function openProjectModal(projectId) {
    const projects = store.getState().projects;
    const project = projects.find((item) => item.id === projectId);
    if (!project) return;

    selectedProjectId = project.id;
    populateModal(project);
    $('body').css('overflow', 'hidden');
    $('#project-modal').addClass('is-open');
    $('#project-modal-card').scrollTop(0);
    $('#project-modal-close').trigger('focus');
  }

  function closeProjectModal() {
    if (!selectedProjectId) return;
    selectedProjectId = null;
    $('#project-modal').removeClass('is-open');
    if (!editor.isOpen()) {
      $('body').css('overflow', '');
    }
  }

  function cycleProject(direction) {
    if (!selectedProjectId) return;
    const projects = store.getState().projects;
    if (projects.length === 0) return;
    const currentIndex = projects.findIndex((item) => item.id === selectedProjectId);
    if (currentIndex === -1) return;
    const nextIndex = (currentIndex + direction + projects.length) % projects.length;
    const nextProject = projects[nextIndex];
    selectedProjectId = nextProject.id;
    populateModal(nextProject);
    $('#project-modal-card').scrollTop(0);
  }

  function renderSite(state) {
    renderHeroAndAbout(state);
    renderResumeAndPrintable(state);
    renderSkills(state);
    renderProjectTabsAndGrid(state);
    renderContact(state);

    if (selectedProjectId) {
      const updated = state.projects.find((p) => p.id === selectedProjectId);
      if (updated) {
        populateModal(updated);
      } else {
        closeProjectModal();
      }
    }
  }

  // Subscribe to live profile updates & initial render
  store.subscribe(renderSite);
  applyTheme(currentTheme);
  renderSite(store.getState());

  // Theme toggles
  $('#mobile-theme-toggle, #desktop-theme-toggle').on('click', function () {
    applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
  });

  // Mobile navigation toggle
  $('#mobile-menu-toggle').on('click', function () {
    const isOpen = !$('#mobile-nav').hasClass('hidden');
    setMobileMenuOpen(!isOpen);
  });

  $('.mobile-nav-link').on('click', function () {
    const section = String($(this).data('section') || 'home');
    setActiveNav(section);
    setMobileMenuOpen(false);
  });

  // Desktop navigation links
  $('.desktop-nav-link, .nav-brand-link, .desktop-nav-resume').on('click', function () {
    const section = String($(this).data('section') || 'home');
    setActiveNav(section);
  });

  $('#back-to-top-desktop').on('click', function () {
    setActiveNav('home');
  });

  // Scroll-spy with IntersectionObserver
  const observedSections = NAV_SECTIONS.map((id) => document.getElementById(id)).filter(Boolean);
  if (observedSections.length > 0 && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveNav(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.4, 0.7] }
    );
    observedSections.forEach((section) => observer.observe(section));
  }

  // Hero skill pills -> highlight in Skills section and smooth scroll (event delegation)
  $('#hero-skills-pills').on('click', '.hero-skill-btn', function () {
    const skillName = String($(this).data('skill') || '');
    highlightSkill(skillName, { toggle: false });
    const el = document.getElementById('skills');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  // Interactive Skills cards (event delegation)
  $('#core-skills-grid').on('click', '.skill-card', function () {
    const skillName = String($(this).data('skill-name') || '');
    highlightSkill(skillName, { toggle: true });
  });

  // Resume tabs
  $('.resume-tab-btn').on('click', function () {
    const tabId = String($(this).data('resume-tab') || 'education');

    $('.resume-tab-btn')
      .removeClass('is-active')
      .attr('aria-selected', 'false');

    $(this).addClass('is-active').attr('aria-selected', 'true');

    $('.resume-tab-panel').addClass('hidden');
    $(`#resume-panel-${tabId}`).removeClass('hidden');
  });

  // Experience accordion (event delegation)
  $('#resume-panel-experience').on('click', '.accordion-trigger', function () {
    const $item = $(this).closest('.accordion-item');
    const $body = $item.find('.accordion-body');
    const isCurrentlyOpen = $item.hasClass('is-open');

    if (isCurrentlyOpen) {
      expandedExpId = '';
      $item.removeClass('is-open');
      $(this).attr('aria-expanded', 'false');
      $body.stop(true, true).slideUp(180, function () {
        $body.addClass('hidden').css('display', '');
      });
    } else {
      expandedExpId = String($item.data('exp-id') || '');
      $item.addClass('is-open');
      $(this).attr('aria-expanded', 'true');
      $body.removeClass('hidden').hide().stop(true, true).slideDown(180);
    }
  });

  // Resume PDF download & print (uses live edited state)
  $('#download-pdf-btn').on('click', async function () {
    const { downloadResumePdf } = await import('../utils/resumePdf.js');
    downloadResumePdf(store.getState());
  });

  $('#print-pdf-btn').on('click', function () {
    window.print();
  });

  // Project category filter tabs (event delegation)
  $('#project-filter-tabs').on('click', '.project-tab-btn', function () {
    activeCategory = String($(this).data('category') || 'All');
    renderProjectTabsAndGrid(store.getState());
  });

  // Project modal controls
  $('#project-modal-close').on('click', closeProjectModal);
  $('#project-modal').on('click', function (event) {
    if (event.target === this) {
      closeProjectModal();
    }
  });
  $('#project-modal-card').on('click', function (event) {
    event.stopPropagation();
  });
  $('#project-modal-prev').on('click', function () {
    cycleProject(-1);
  });
  $('#project-modal-next').on('click', function () {
    cycleProject(1);
  });
  $('#project-modal-edit-btn').on('click', function () {
    const idToEdit = selectedProjectId;
    closeProjectModal();
    editor.open('projects', { projectId: idToEdit });
  });

  // Profile Editor Triggers
  $('#desktop-edit-profile-btn, #mobile-edit-profile-btn, #about-edit-btn').on('click', function () {
    setMobileMenuOpen(false);
    editor.open('profile');
  });
  $('#projects-edit-btn').on('click', function () {
    editor.open('projects');
  });
  $('#skills-edit-btn').on('click', function () {
    editor.open('skills');
  });
  $('#resume-edit-btn').on('click', function () {
    editor.open('education');
  });
  $('#contact-edit-btn').on('click', function () {
    editor.open('contact');
  });

  // Global keyboard shortcuts
  $(window).on('keydown', function (event) {
    if (event.key === 'Escape') {
      setMobileMenuOpen(false);
      if (editor.isOpen()) {
        editor.close();
      } else {
        closeProjectModal();
      }
    } else if (selectedProjectId && !editor.isOpen()) {
      if (event.key === 'ArrowLeft') cycleProject(-1);
      if (event.key === 'ArrowRight') cycleProject(1);
    }
  });

  // Copy email button (reads live edited email!)
  $('#copy-email-btn').on('click', async function () {
    const $btn = $(this);
    const liveEmail = store.getState().profile.email || '';
    try {
      await navigator.clipboard.writeText(liveEmail);
    } catch {
      // Fallback confirmation still displays cleanly
    }

    $btn.find('.copy-default').addClass('hidden');
    $btn.find('.copy-done').removeClass('hidden');

    if (copyTimerId !== null) {
      window.clearTimeout(copyTimerId);
    }
    copyTimerId = window.setTimeout(() => {
      $btn.find('.copy-done').addClass('hidden');
      $btn.find('.copy-default').removeClass('hidden');
      copyTimerId = null;
    }, 2000);
  });
});
