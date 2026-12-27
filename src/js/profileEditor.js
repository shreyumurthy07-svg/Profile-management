import $ from 'jquery';
import {
  createId,
  generateProfileDataModuleCode,
  parseCommaList,
  parseLineList,
} from '../utils/profileState.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function downloadTextFile(filename, content, mimeType = 'application/json') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function compressImageFileToDataUrl(file, maxWidth = 1200, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function initProfileEditor(store) {
  let isOpen = false;
  let activeTab = 'profile';
  let editingProjectId = null; // null = list view, '__new__' = adding, '<id>' = editing
  let editingSkillId = null;
  let editingEduId = null;
  let editingExpId = null;
  let editingCapId = null;
  let statusTimeout = null;
  let confirmResetArmed = false;

  function showStatus(message, isError = false) {
    const $badge = $('#editor-save-status');
    $badge.text(message);
    $badge.removeClass(
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60 bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/60'
    );
    if (isError) {
      $badge.addClass(
        'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/60'
      );
    } else {
      $badge.addClass(
        'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60'
      );
    }
    $badge.removeClass('hidden');
    if (statusTimeout) window.clearTimeout(statusTimeout);
    statusTimeout = window.setTimeout(() => {
      if (!isError) {
        $badge.text('All changes saved');
      }
    }, 2500);
  }

  function applyMutation(updater, successMsg = 'Saved') {
    const result = store.update(updater);
    if (result.ok) {
      showStatus(successMsg, false);
    } else {
      showStatus(result.error || 'Could not save changes', true);
    }
    return result.ok;
  }

  function setTab(tabName) {
    activeTab = tabName;
    $('.editor-tab-btn')
      .removeClass('is-active')
      .attr('aria-selected', 'false');
    $(`.editor-tab-btn[data-editor-tab="${tabName}"]`)
      .addClass('is-active')
      .attr('aria-selected', 'true');

    $('.editor-panel').addClass('hidden');
    $(`#editor-panel-${tabName}`).removeClass('hidden');
    renderActiveTab();
  }

  function open(tabName = 'profile', options = {}) {
    isOpen = true;
    editingProjectId = options.projectId || null;
    confirmResetArmed = false;
    $('body').css('overflow', 'hidden');
    $('#profile-editor-modal').addClass('is-open');
    setTab(tabName);
    $('#profile-editor-body').scrollTop(0);
    $('#profile-editor-close').trigger('focus');
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    editingProjectId = null;
    editingSkillId = null;
    editingEduId = null;
    editingExpId = null;
    editingCapId = null;
    confirmResetArmed = false;
    $('#profile-editor-modal').removeClass('is-open');
    $('body').css('overflow', '');
  }

  function renderProfileTab() {
    const { profile } = store.getState();
    const $panel = $('#editor-panel-profile').empty();

    const $form = $(`
      <form id="editor-profile-form" class="space-y-6">
        <div class="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-[#1E273D] bg-white dark:bg-[#0E1321] space-y-4">
          <div class="flex items-center justify-between gap-4">
            <h3 class="font-display text-base font-bold text-slate-950 dark:text-white">Hero &amp; Identity</h3>
            <button type="submit" class="accent-gradient-bg px-4 py-2 text-xs font-semibold rounded-lg text-[#090C15] hover:opacity-95 transition-opacity cursor-pointer">
              Save Profile Changes
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label class="editor-label" for="ed-brand">Brand Wordmark</label>
              <input id="ed-brand" name="brand" type="text" class="editor-input" value="${escapeHtml(profile.brand)}" required />
            </div>
            <div>
              <label class="editor-label" for="ed-firstName">First Name</label>
              <input id="ed-firstName" name="firstName" type="text" class="editor-input" value="${escapeHtml(profile.firstName)}" required />
            </div>
            <div>
              <label class="editor-label" for="ed-lastName">Last Name (optional)</label>
              <input id="ed-lastName" name="lastName" type="text" class="editor-input" value="${escapeHtml(profile.lastName)}" />
            </div>
            <div>
              <label class="editor-label" for="ed-initials">Monogram Initials</label>
              <input id="ed-initials" name="initials" type="text" maxlength="4" class="editor-input" value="${escapeHtml(profile.initials)}" required />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="editor-label" for="ed-name">Full Name (Resume &amp; Footer)</label>
              <input id="ed-name" name="name" type="text" class="editor-input" value="${escapeHtml(profile.name)}" required />
            </div>
            <div>
              <label class="editor-label" for="ed-college">College / Organization</label>
              <input id="ed-college" name="college" type="text" class="editor-input" value="${escapeHtml(profile.college)}" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="editor-label" for="ed-kicker">Hero Kicker</label>
              <input id="ed-kicker" name="kicker" type="text" class="editor-input" value="${escapeHtml(profile.kicker)}" />
            </div>
            <div>
              <label class="editor-label" for="ed-tagline">Tagline (optional)</label>
              <input id="ed-tagline" name="tagline" type="text" class="editor-input" value="${escapeHtml(profile.tagline)}" placeholder="e.g. Full-Stack &amp; Python Developer" />
            </div>
          </div>

          <div>
            <label class="editor-label" for="ed-bio">Hero Bio</label>
            <textarea id="ed-bio" name="bio" rows="2" class="editor-input">${escapeHtml(profile.bio)}</textarea>
          </div>

          <div>
            <label class="editor-label" for="ed-aboutHeading">About Section Heading</label>
            <input id="ed-aboutHeading" name="aboutHeading" type="text" class="editor-input" value="${escapeHtml(profile.aboutHeading || 'Learning by building clean, useful software.')}" />
          </div>

          <div>
            <label class="editor-label" for="ed-aboutBio">About Section Paragraph</label>
            <textarea id="ed-aboutBio" name="aboutBio" rows="3" class="editor-input">${escapeHtml(profile.aboutBio || '')}</textarea>
          </div>

          <div>
            <label class="editor-label" for="ed-availability">About Availability Note</label>
            <textarea id="ed-availability" name="availabilityNote" rows="2" class="editor-input">${escapeHtml(profile.availabilityNote)}</textarea>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100 dark:border-white/8">
            <div>
              <label class="editor-label" for="ed-learningLabel">Card Eyebrow Label</label>
              <input id="ed-learningLabel" name="learningLabel" type="text" class="editor-input" value="${escapeHtml(profile.learningLabel)}" />
            </div>
            <div>
              <label class="editor-label" for="ed-learningTitle">Card Title</label>
              <input id="ed-learningTitle" name="learningTitle" type="text" class="editor-input" value="${escapeHtml(profile.learningTitle)}" />
            </div>
            <div>
              <label class="editor-label" for="ed-corePills">Hero Skill Pills (comma-separated)</label>
              <input id="ed-corePills" name="coreSkillsList" type="text" class="editor-input" value="${escapeHtml((profile.coreSkillsList || []).join(', '))}" />
            </div>
          </div>
        </div>
      </form>
    `);

    $form.on('submit', function (e) {
      e.preventDefault();
      const formData = {
        brand: $('#ed-brand').val().trim() || 'SHREYASH',
        firstName: $('#ed-firstName').val().trim() || 'SHREYASH',
        lastName: $('#ed-lastName').val().trim(),
        initials: $('#ed-initials').val().trim() || 'SH',
        name: $('#ed-name').val().trim() || 'SHREYASH',
        college: $('#ed-college').val().trim(),
        kicker: $('#ed-kicker').val().trim(),
        tagline: $('#ed-tagline').val().trim(),
        bio: $('#ed-bio').val().trim(),
        aboutHeading: $('#ed-aboutHeading').val().trim(),
        aboutBio: $('#ed-aboutBio').val().trim(),
        availabilityNote: $('#ed-availability').val().trim(),
        learningLabel: $('#ed-learningLabel').val().trim(),
        learningTitle: $('#ed-learningTitle').val().trim(),
        coreSkillsList: parseCommaList($('#ed-corePills').val()),
      };
      applyMutation((draft) => {
        draft.profile = { ...draft.profile, ...formData };
      }, 'Profile updated');
    });

    // About Highlights Editor
    const $highlightsCard = $(`
      <div class="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-[#1E273D] bg-white dark:bg-[#0E1321] space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="font-display text-base font-bold text-slate-950 dark:text-white">About Highlights Rows</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Displayed in the summary card next to your About story.</p>
          </div>
          <button id="add-highlight-btn" type="button" class="px-3 py-1.5 text-xs font-semibold rounded-lg border border-blue-300 dark:border-[#304066] text-blue-700 dark:text-[#7BB8FF] hover:bg-blue-50 dark:hover:bg-[#131C32] transition-colors cursor-pointer">
            + Add Row
          </button>
        </div>
        <div id="highlights-rows" class="space-y-3"></div>
      </div>
    `);

    const $rowsWrap = $highlightsCard.find('#highlights-rows');
    (profile.aboutHighlights || []).forEach((item, index) => {
      const $row = $(`
        <div class="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center p-3 rounded-xl bg-slate-50 dark:bg-[#131A2D] border border-slate-200/80 dark:border-white/8">
          <div class="sm:col-span-4">
            <input type="text" class="hl-label editor-input" placeholder="Label (e.g. Focus)" value="${escapeHtml(item.label)}" />
          </div>
          <div class="sm:col-span-6">
            <input type="text" class="hl-value editor-input" placeholder="Value" value="${escapeHtml(item.value)}" />
          </div>
          <div class="sm:col-span-2 flex justify-end gap-2">
            <button type="button" class="hl-save px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 text-white dark:bg-[#7BB8FF] dark:text-[#090C15] cursor-pointer">Save</button>
            <button type="button" class="hl-del px-2.5 py-1.5 text-xs font-medium rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer">Delete</button>
          </div>
        </div>
      `);

      $row.find('.hl-save').on('click', () => {
        const label = $row.find('.hl-label').val().trim();
        const value = $row.find('.hl-value').val().trim();
        applyMutation((draft) => {
          draft.profile.aboutHighlights[index] = { label, value };
        }, 'Highlight saved');
      });

      $row.find('.hl-del').on('click', () => {
        applyMutation((draft) => {
          draft.profile.aboutHighlights.splice(index, 1);
        }, 'Highlight removed');
        renderProfileTab();
      });

      $rowsWrap.append($row);
    });

    $highlightsCard.find('#add-highlight-btn').on('click', () => {
      applyMutation((draft) => {
        draft.profile.aboutHighlights.push({ label: 'New Item', value: 'Edit value here' });
      }, 'Highlight added');
      renderProfileTab();
    });

    $panel.append($form, $highlightsCard);
  }

  function renderProjectsTab() {
    const { projects } = store.getState();
    const $panel = $('#editor-panel-projects').empty();

    if (editingProjectId !== null) {
      const isNew = editingProjectId === '__new__';
      const existing = isNew
        ? {
            id: '',
            title: '',
            subtitle: '',
            category: 'Web Dev',
            year: String(new Date().getFullYear()),
            role: 'Developer',
            duration: '3 weeks',
            image: '',
            imageAlt: '',
            featured: false,
            summary: '',
            challenge: '',
            architecture: '',
            outcomes: [
              { label: 'Core modules', value: '01' },
              { label: 'Stack', value: 'Web' },
              { label: 'Status', value: 'Live' },
            ],
            stack: ['HTML', 'CSS', 'JavaScript'],
            liveUrl: '#projects',
            repoUrl: 'https://github.com',
          }
        : projects.find((p) => p.id === editingProjectId);

      if (!existing) {
        editingProjectId = null;
        renderProjectsTab();
        return;
      }

      const out0 = existing.outcomes?.[0] || { label: '', value: '' };
      const out1 = existing.outcomes?.[1] || { label: '', value: '' };
      const out2 = existing.outcomes?.[2] || { label: '', value: '' };

      const $form = $(`
        <form id="editor-project-form" class="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-[#1E273D] bg-white dark:bg-[#0E1321] space-y-5">
          <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-white/8">
            <h3 class="font-display text-lg font-bold text-slate-950 dark:text-white">
              ${isNew ? 'Add New Project' : `Edit Project: ${escapeHtml(existing.title)}`}
            </h3>
            <div class="flex items-center gap-2">
              <button type="button" id="proj-cancel-btn" class="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-[#252E45] text-slate-700 dark:text-slate-300 cursor-pointer">
                Back to List
              </button>
              <button type="submit" class="accent-gradient-bg px-4 py-2 text-xs font-semibold rounded-lg text-[#090C15] hover:opacity-95 transition-opacity cursor-pointer">
                ${isNew ? 'Create Project' : 'Save Project'}
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="editor-label" for="proj-title">Project Title *</label>
              <input id="proj-title" type="text" class="editor-input" value="${escapeHtml(existing.title)}" placeholder="e.g. Smart Attendance App" required />
            </div>
            <div>
              <label class="editor-label" for="proj-subtitle">Short Subtitle *</label>
              <input id="proj-subtitle" type="text" class="editor-input" value="${escapeHtml(existing.subtitle)}" placeholder="One-line summary shown on project cards" required />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label class="editor-label" for="proj-category">Category</label>
              <input id="proj-category" list="proj-category-options" type="text" class="editor-input" value="${escapeHtml(existing.category)}" required />
              <datalist id="proj-category-options">
                <option value="Web Dev"></option>
                <option value="Python"></option>
                <option value="UI / Systems"></option>
              </datalist>
            </div>
            <div>
              <label class="editor-label" for="proj-year">Year</label>
              <input id="proj-year" type="text" class="editor-input" value="${escapeHtml(existing.year)}" />
            </div>
            <div>
              <label class="editor-label" for="proj-role">Your Role</label>
              <input id="proj-role" type="text" class="editor-input" value="${escapeHtml(existing.role)}" />
            </div>
            <div>
              <label class="editor-label" for="proj-duration">Duration / Tag</label>
              <input id="proj-duration" type="text" class="editor-input" value="${escapeHtml(existing.duration)}" />
            </div>
          </div>

          <label class="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
            <input id="proj-featured" type="checkbox" class="w-4 h-4 rounded accent-blue-600" ${existing.featured ? 'checked' : ''} />
            <span>Featured project (spans full width on "All" view)</span>
          </label>

          <!-- Image URL or Upload -->
          <div class="p-4 rounded-xl bg-slate-50 dark:bg-[#131A2D] border border-slate-200/80 dark:border-white/8 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <label class="editor-label m-0" for="proj-image">Project Image (URL or upload from your device)</label>
              <div class="flex items-center gap-2">
                <label class="px-3 py-1.5 text-xs font-semibold rounded-lg border border-blue-300 dark:border-[#304066] text-blue-700 dark:text-[#7BB8FF] hover:bg-blue-50 dark:hover:bg-[#131C32] cursor-pointer">
                  <span>Upload Image</span>
                  <input id="proj-image-upload" type="file" accept="image/*" class="hidden" />
                </label>
                <button id="proj-image-clear" type="button" class="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-[#252E45] text-slate-600 dark:text-slate-300 cursor-pointer">
                  Clear
                </button>
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input id="proj-image" type="text" class="editor-input" value="${escapeHtml(existing.image || '')}" placeholder="https://... or /src/assets/images/..." />
              <input id="proj-imageAlt" type="text" class="editor-input" value="${escapeHtml(existing.imageAlt || '')}" placeholder="Image alt description" />
            </div>
            <div id="proj-image-preview" class="hidden rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 max-h-40"></div>
          </div>

          <div>
            <label class="editor-label" for="proj-summary">Detailed Summary</label>
            <textarea id="proj-summary" rows="3" class="editor-input">${escapeHtml(existing.summary)}</textarea>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="editor-label" for="proj-challenge">Problem &amp; Constraints</label>
              <textarea id="proj-challenge" rows="3" class="editor-input">${escapeHtml(existing.challenge)}</textarea>
            </div>
            <div>
              <label class="editor-label" for="proj-architecture">System Architecture</label>
              <textarea id="proj-architecture" rows="3" class="editor-input">${escapeHtml(existing.architecture)}</textarea>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="editor-label">Highlight Metric 1</label>
              <div class="grid grid-cols-2 gap-2">
                <input id="proj-out0-val" type="text" class="editor-input" value="${escapeHtml(out0.value)}" placeholder="Value" />
                <input id="proj-out0-lbl" type="text" class="editor-input" value="${escapeHtml(out0.label)}" placeholder="Label" />
              </div>
            </div>
            <div>
              <label class="editor-label">Highlight Metric 2</label>
              <div class="grid grid-cols-2 gap-2">
                <input id="proj-out1-val" type="text" class="editor-input" value="${escapeHtml(out1.value)}" placeholder="Value" />
                <input id="proj-out1-lbl" type="text" class="editor-input" value="${escapeHtml(out1.label)}" placeholder="Label" />
              </div>
            </div>
            <div>
              <label class="editor-label">Highlight Metric 3</label>
              <div class="grid grid-cols-2 gap-2">
                <input id="proj-out2-val" type="text" class="editor-input" value="${escapeHtml(out2.value)}" placeholder="Value" />
                <input id="proj-out2-lbl" type="text" class="editor-input" value="${escapeHtml(out2.label)}" placeholder="Label" />
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label class="editor-label" for="proj-stack">Tech Stack (comma-separated)</label>
              <input id="proj-stack" type="text" class="editor-input" value="${escapeHtml((existing.stack || []).join(', '))}" placeholder="HTML, CSS, JavaScript, Python" />
            </div>
            <div>
              <label class="editor-label" for="proj-liveUrl">Live Preview URL</label>
              <input id="proj-liveUrl" type="text" class="editor-input" value="${escapeHtml(existing.liveUrl)}" placeholder="https://... or #projects" />
            </div>
            <div>
              <label class="editor-label" for="proj-repoUrl">Source / GitHub URL</label>
              <input id="proj-repoUrl" type="text" class="editor-input" value="${escapeHtml(existing.repoUrl)}" placeholder="https://github.com/..." />
            </div>
          </div>
        </form>
      `);

      const updateImagePreview = (src) => {
        const $preview = $form.find('#proj-image-preview').empty();
        if (src) {
          $preview
            .removeClass('hidden')
            .append(`<img src="${escapeHtml(src)}" alt="Preview" class="w-full h-36 object-cover" />`);
        } else {
          $preview.addClass('hidden');
        }
      };

      updateImagePreview(existing.image);

      $form.find('#proj-image').on('input', function () {
        updateImagePreview($(this).val().trim());
      });

      $form.find('#proj-image-clear').on('click', function () {
        $('#proj-image').val('');
        updateImagePreview('');
      });

      $form.find('#proj-image-upload').on('change', async function () {
        const file = this.files && this.files[0];
        if (!file) return;
        try {
          const dataUrl = await compressImageFileToDataUrl(file);
          $('#proj-image').val(dataUrl);
          updateImagePreview(dataUrl);
          showStatus('Image attached (remember to click Save)', false);
        } catch (err) {
          showStatus(err.message || 'Image upload failed', true);
        }
      });

      $form.find('#proj-cancel-btn').on('click', () => {
        editingProjectId = null;
        renderProjectsTab();
      });

      $form.on('submit', (e) => {
        e.preventDefault();
        const title = $('#proj-title').val().trim();
        const subtitle = $('#proj-subtitle').val().trim();
        if (!title) return;

        const outcomes = [
          {
            label: $('#proj-out0-lbl').val().trim() || 'Highlight',
            value: $('#proj-out0-val').val().trim() || '01',
          },
          {
            label: $('#proj-out1-lbl').val().trim(),
            value: $('#proj-out1-val').val().trim(),
          },
          {
            label: $('#proj-out2-lbl').val().trim(),
            value: $('#proj-out2-val').val().trim(),
          },
        ].filter((o) => o.label || o.value);

        const nextProject = {
          id: isNew ? createId('project', title) : existing.id,
          title,
          subtitle: subtitle || title,
          category: $('#proj-category').val().trim() || 'Web Dev',
          year: $('#proj-year').val().trim() || String(new Date().getFullYear()),
          role: $('#proj-role').val().trim() || 'Developer',
          duration: $('#proj-duration').val().trim() || 'Project',
          image: $('#proj-image').val().trim(),
          imageAlt: $('#proj-imageAlt').val().trim() || title,
          featured: $('#proj-featured').is(':checked'),
          summary: $('#proj-summary').val().trim() || subtitle || title,
          challenge: $('#proj-challenge').val().trim(),
          architecture: $('#proj-architecture').val().trim(),
          outcomes: outcomes.length > 0 ? outcomes : [{ label: 'Status', value: 'Complete' }],
          stack: parseCommaList($('#proj-stack').val()),
          liveUrl: $('#proj-liveUrl').val().trim() || '#projects',
          repoUrl: $('#proj-repoUrl').val().trim() || 'https://github.com',
        };

        const saved = applyMutation((draft) => {
          if (isNew) {
            draft.projects.unshift(nextProject);
          } else {
            const idx = draft.projects.findIndex((p) => p.id === existing.id);
            if (idx !== -1) {
              draft.projects[idx] = nextProject;
            }
          }
        }, isNew ? 'New project added' : 'Project updated');

        if (saved) {
          editingProjectId = null;
          renderProjectsTab();
        }
      });

      $panel.append($form);
      return;
    }

    // Project list view
    const $header = $(`
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 class="font-display text-base font-bold text-slate-950 dark:text-white">Your Projects (${projects.length})</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400">Add new projects, reorder cards, or update existing details.</p>
        </div>
        <button id="editor-add-project-btn" type="button" class="accent-gradient-bg px-4 py-2 text-xs font-semibold rounded-xl text-[#090C15] hover:opacity-95 transition-opacity cursor-pointer">
          + Add New Project
        </button>
      </div>
    `);

    $header.find('#editor-add-project-btn').on('click', () => {
      editingProjectId = '__new__';
      renderProjectsTab();
    });

    const $list = $('<div class="space-y-3"></div>');
    if (projects.length === 0) {
      $list.append(`
        <div class="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-[#26314A] text-center space-y-2">
          <p class="text-sm font-medium text-slate-700 dark:text-slate-300">No projects added yet.</p>
          <p class="text-xs text-slate-500 dark:text-slate-400">Click "+ Add New Project" above to create your first project card.</p>
        </div>
      `);
    } else {
      projects.forEach((project, idx) => {
        const $item = $(`
          <div class="p-4 rounded-2xl border border-slate-200 dark:border-[#1E273D] bg-white dark:bg-[#0E1321] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div class="flex items-center gap-3.5 min-w-0">
              <div class="w-16 h-12 rounded-lg overflow-hidden bg-slate-100 dark:bg-[#161E33] shrink-0 flex items-center justify-center text-[10px] text-slate-400">
                ${
                  project.image
                    ? `<img src="${escapeHtml(project.image)}" alt="" class="w-full h-full object-cover" />`
                    : 'No img'
                }
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-2">
                  <p class="font-display text-sm font-bold text-slate-950 dark:text-white truncate">${escapeHtml(project.title)}</p>
                  ${
                    project.featured
                      ? '<span class="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-blue-50 text-blue-700 dark:bg-[#15223E] dark:text-[#7BB8FF]">Featured</span>'
                      : ''
                  }
                </div>
                <p class="text-xs text-slate-500 dark:text-slate-400 truncate">${escapeHtml(project.category)} · ${escapeHtml(project.year)} · ${escapeHtml(project.subtitle)}</p>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-2 shrink-0">
              <button type="button" class="proj-up px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-[#252E45] text-slate-600 dark:text-slate-300 disabled:opacity-40 cursor-pointer" ${idx === 0 ? 'disabled' : ''}>↑</button>
              <button type="button" class="proj-down px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-[#252E45] text-slate-600 dark:text-slate-300 disabled:opacity-40 cursor-pointer" ${idx === projects.length - 1 ? 'disabled' : ''}>↓</button>
              <button type="button" class="proj-edit px-3 py-1.5 text-xs font-semibold rounded-lg border border-blue-300 dark:border-[#304066] text-blue-700 dark:text-[#7BB8FF] hover:bg-blue-50 dark:hover:bg-[#131C32] cursor-pointer">Edit</button>
              <button type="button" class="proj-del px-3 py-1.5 text-xs font-medium rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer">Delete</button>
            </div>
          </div>
        `);

        $item.find('.proj-up').on('click', () => {
          if (idx === 0) return;
          applyMutation((draft) => {
            const [moved] = draft.projects.splice(idx, 1);
            draft.projects.splice(idx - 1, 0, moved);
          }, 'Project moved up');
          renderProjectsTab();
        });

        $item.find('.proj-down').on('click', () => {
          if (idx === projects.length - 1) return;
          applyMutation((draft) => {
            const [moved] = draft.projects.splice(idx, 1);
            draft.projects.splice(idx + 1, 0, moved);
          }, 'Project moved down');
          renderProjectsTab();
        });

        $item.find('.proj-edit').on('click', () => {
          editingProjectId = project.id;
          renderProjectsTab();
        });

        $item.find('.proj-del').on('click', () => {
          applyMutation((draft) => {
            draft.projects = draft.projects.filter((p) => p.id !== project.id);
          }, 'Project deleted');
          renderProjectsTab();
        });

        $list.append($item);
      });
    }

    $panel.append($header, $list);
  }

  function renderSkillsTab() {
    const { skills } = store.getState();
    const $panel = $('#editor-panel-skills').empty();

    if (editingSkillId !== null) {
      const isNew = editingSkillId === '__new_core__' || editingSkillId === '__new_next__';
      const defaultGroup = editingSkillId === '__new_next__' ? 'Learning Next' : 'Core';
      const existing = isNew
        ? {
            id: '',
            name: '',
            group: defaultGroup,
            level: defaultGroup === 'Core' ? 'Core Skill' : 'Expanding',
            description: '',
            usedIn: '',
          }
        : skills.find((s) => s.id === editingSkillId);

      if (!existing) {
        editingSkillId = null;
        renderSkillsTab();
        return;
      }

      const $form = $(`
        <form class="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-[#1E273D] bg-white dark:bg-[#0E1321] space-y-4">
          <div class="flex items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-white/8">
            <h3 class="font-display text-base font-bold text-slate-950 dark:text-white">
              ${isNew ? 'Add Skill' : `Edit Skill: ${escapeHtml(existing.name)}`}
            </h3>
            <div class="flex items-center gap-2">
              <button type="button" id="skill-cancel-btn" class="px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-[#252E45] text-slate-700 dark:text-slate-300 cursor-pointer">Back</button>
              <button type="submit" class="accent-gradient-bg px-4 py-1.5 text-xs font-semibold rounded-lg text-[#090C15] cursor-pointer">Save Skill</button>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label class="editor-label" for="sk-name">Skill Name *</label>
              <input id="sk-name" type="text" class="editor-input" value="${escapeHtml(existing.name)}" required />
            </div>
            <div>
              <label class="editor-label" for="sk-group">Section</label>
              <select id="sk-group" class="editor-input">
                <option value="Core" ${existing.group === 'Core' ? 'selected' : ''}>Core Stack</option>
                <option value="Learning Next" ${existing.group === 'Learning Next' ? 'selected' : ''}>Currently Building / Learning Next</option>
              </select>
            </div>
            <div>
              <label class="editor-label" for="sk-level">Level Badge</label>
              <input id="sk-level" type="text" class="editor-input" value="${escapeHtml(existing.level)}" placeholder="e.g. Primary Language" />
            </div>
          </div>

          <div>
            <label class="editor-label" for="sk-desc">Description</label>
            <textarea id="sk-desc" rows="2" class="editor-input">${escapeHtml(existing.description)}</textarea>
          </div>

          <div>
            <label class="editor-label" for="sk-usedIn">Used In (shown at bottom of Core skill cards)</label>
            <input id="sk-usedIn" type="text" class="editor-input" value="${escapeHtml(existing.usedIn)}" />
          </div>
        </form>
      `);

      $form.find('#skill-cancel-btn').on('click', () => {
        editingSkillId = null;
        renderSkillsTab();
      });

      $form.on('submit', (e) => {
        e.preventDefault();
        const name = $('#sk-name').val().trim();
        if (!name) return;
        const item = {
          id: isNew ? createId('skill', name) : existing.id,
          name,
          group: $('#sk-group').val(),
          level: $('#sk-level').val().trim() || 'Core',
          description: $('#sk-desc').val().trim(),
          usedIn: $('#sk-usedIn').val().trim(),
        };
        applyMutation((draft) => {
          if (isNew) {
            draft.skills.push(item);
          } else {
            const idx = draft.skills.findIndex((s) => s.id === existing.id);
            if (idx !== -1) draft.skills[idx] = item;
          }
        }, 'Skill saved');
        editingSkillId = null;
        renderSkillsTab();
      });

      $panel.append($form);
      return;
    }

    const renderGroup = (title, groupName, addKey) => {
      const groupItems = skills.filter((s) => s.group === groupName);
      const $card = $(`
        <div class="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-[#1E273D] bg-white dark:bg-[#0E1321] space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <h3 class="font-display text-base font-bold text-slate-950 dark:text-white">${escapeHtml(title)} (${groupItems.length})</h3>
            <button type="button" class="add-group-skill px-3 py-1.5 text-xs font-semibold rounded-lg border border-blue-300 dark:border-[#304066] text-blue-700 dark:text-[#7BB8FF] hover:bg-blue-50 dark:hover:bg-[#131C32] cursor-pointer">
              + Add Skill
            </button>
          </div>
          <div class="group-list space-y-2.5"></div>
        </div>
      `);

      $card.find('.add-group-skill').on('click', () => {
        editingSkillId = addKey;
        renderSkillsTab();
      });

      const $list = $card.find('.group-list');
      groupItems.forEach((skill) => {
        const $row = $(`
          <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-[#131A2D] border border-slate-200/80 dark:border-white/8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="min-w-0">
              <p class="font-display text-sm font-bold text-slate-950 dark:text-white">${escapeHtml(skill.name)} <span class="font-mono text-[11px] font-normal text-slate-500">· ${escapeHtml(skill.level)}</span></p>
              <p class="text-xs text-slate-500 dark:text-slate-400 truncate">${escapeHtml(skill.description)}</p>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <button type="button" class="sk-edit px-3 py-1.5 text-xs font-semibold rounded-lg border border-blue-300 dark:border-[#304066] text-blue-700 dark:text-[#7BB8FF] cursor-pointer">Edit</button>
              <button type="button" class="sk-del px-3 py-1.5 text-xs font-medium rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 cursor-pointer">Delete</button>
            </div>
          </div>
        `);

        $row.find('.sk-edit').on('click', () => {
          editingSkillId = skill.id;
          renderSkillsTab();
        });
        $row.find('.sk-del').on('click', () => {
          applyMutation((draft) => {
            draft.skills = draft.skills.filter((s) => s.id !== skill.id);
          }, 'Skill deleted');
          renderSkillsTab();
        });

        $list.append($row);
      });

      return $card;
    };

    $panel.append(
      renderGroup('Core Stack Skills', 'Core', '__new_core__'),
      renderGroup('Currently Building With & Expanding', 'Learning Next', '__new_next__')
    );
  }

  function renderEducationTab() {
    const state = store.getState();
    const $panel = $('#editor-panel-education').empty();

    // Education Form
    if (editingEduId !== null) {
      const isNew = editingEduId === '__new__';
      const existing = isNew
        ? { id: '', degree: '', institution: '', location: '', period: '', badge: '', details: '', coursework: [] }
        : state.education.find((e) => e.id === editingEduId);

      const $form = $(`
        <form class="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-[#1E273D] bg-white dark:bg-[#0E1321] space-y-4">
          <div class="flex items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-white/8">
            <h3 class="font-display text-base font-bold text-slate-950 dark:text-white">${isNew ? 'Add Education' : 'Edit Education'}</h3>
            <div class="flex items-center gap-2">
              <button type="button" id="edu-cancel" class="px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-[#252E45] text-slate-700 dark:text-slate-300 cursor-pointer">Back</button>
              <button type="submit" class="accent-gradient-bg px-4 py-1.5 text-xs font-semibold rounded-lg text-[#090C15] cursor-pointer">Save</button>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label class="editor-label">Degree / Program *</label><input id="edu-degree" type="text" class="editor-input" value="${escapeHtml(existing.degree)}" required /></div>
            <div><label class="editor-label">Institution *</label><input id="edu-inst" type="text" class="editor-input" value="${escapeHtml(existing.institution)}" required /></div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div><label class="editor-label">Location</label><input id="edu-loc" type="text" class="editor-input" value="${escapeHtml(existing.location)}" /></div>
            <div><label class="editor-label">Period</label><input id="edu-period" type="text" class="editor-input" value="${escapeHtml(existing.period)}" placeholder="2024 — 2028" /></div>
            <div><label class="editor-label">Badge (optional)</label><input id="edu-badge" type="text" class="editor-input" value="${escapeHtml(existing.badge || '')}" placeholder="3rd Year · Current" /></div>
          </div>
          <div><label class="editor-label">Details</label><textarea id="edu-details" rows="2" class="editor-input">${escapeHtml(existing.details)}</textarea></div>
          <div><label class="editor-label">Coursework (comma-separated)</label><input id="edu-coursework" type="text" class="editor-input" value="${escapeHtml((existing.coursework || []).join(', '))}" /></div>
        </form>
      `);
      $form.find('#edu-cancel').on('click', () => {
        editingEduId = null;
        renderEducationTab();
      });
      $form.on('submit', (e) => {
        e.preventDefault();
        const item = {
          id: isNew ? createId('edu', $('#edu-degree').val()) : existing.id,
          degree: $('#edu-degree').val().trim(),
          institution: $('#edu-inst').val().trim(),
          location: $('#edu-loc').val().trim(),
          period: $('#edu-period').val().trim(),
          badge: $('#edu-badge').val().trim(),
          details: $('#edu-details').val().trim(),
          coursework: parseCommaList($('#edu-coursework').val()),
        };
        applyMutation((draft) => {
          if (isNew) draft.education.unshift(item);
          else {
            const idx = draft.education.findIndex((x) => x.id === existing.id);
            if (idx !== -1) draft.education[idx] = item;
          }
        }, 'Education saved');
        editingEduId = null;
        renderEducationTab();
      });
      $panel.append($form);
      return;
    }

    // Experience Form
    if (editingExpId !== null) {
      const isNew = editingExpId === '__new__';
      const existing = isNew
        ? { id: '', role: '', company: '', location: '', period: '', summary: '', highlights: [], stack: [] }
        : state.experience.find((e) => e.id === editingExpId);

      const $form = $(`
        <form class="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-[#1E273D] bg-white dark:bg-[#0E1321] space-y-4">
          <div class="flex items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-white/8">
            <h3 class="font-display text-base font-bold text-slate-950 dark:text-white">${isNew ? 'Add Experience' : 'Edit Experience'}</h3>
            <div class="flex items-center gap-2">
              <button type="button" id="exp-cancel" class="px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-[#252E45] text-slate-700 dark:text-slate-300 cursor-pointer">Back</button>
              <button type="submit" class="accent-gradient-bg px-4 py-1.5 text-xs font-semibold rounded-lg text-[#090C15] cursor-pointer">Save</button>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label class="editor-label">Role / Title *</label><input id="exp-role" type="text" class="editor-input" value="${escapeHtml(existing.role)}" required /></div>
            <div><label class="editor-label">Organization / Company *</label><input id="exp-comp" type="text" class="editor-input" value="${escapeHtml(existing.company)}" required /></div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label class="editor-label">Location</label><input id="exp-loc" type="text" class="editor-input" value="${escapeHtml(existing.location)}" /></div>
            <div><label class="editor-label">Period</label><input id="exp-period" type="text" class="editor-input" value="${escapeHtml(existing.period)}" placeholder="2025 — Present" /></div>
          </div>
          <div><label class="editor-label">Summary</label><textarea id="exp-summary" rows="2" class="editor-input">${escapeHtml(existing.summary)}</textarea></div>
          <div><label class="editor-label">Highlights (one bullet per line)</label><textarea id="exp-highlights" rows="4" class="editor-input">${escapeHtml((existing.highlights || []).join('\n'))}</textarea></div>
          <div><label class="editor-label">Tech Stack (comma-separated)</label><input id="exp-stack" type="text" class="editor-input" value="${escapeHtml((existing.stack || []).join(', '))}" /></div>
        </form>
      `);
      $form.find('#exp-cancel').on('click', () => {
        editingExpId = null;
        renderEducationTab();
      });
      $form.on('submit', (e) => {
        e.preventDefault();
        const item = {
          id: isNew ? createId('exp', $('#exp-role').val()) : existing.id,
          role: $('#exp-role').val().trim(),
          company: $('#exp-comp').val().trim(),
          location: $('#exp-loc').val().trim(),
          period: $('#exp-period').val().trim(),
          summary: $('#exp-summary').val().trim(),
          highlights: parseLineList($('#exp-highlights').val()),
          stack: parseCommaList($('#exp-stack').val()),
        };
        applyMutation((draft) => {
          if (isNew) draft.experience.unshift(item);
          else {
            const idx = draft.experience.findIndex((x) => x.id === existing.id);
            if (idx !== -1) draft.experience[idx] = item;
          }
        }, 'Experience saved');
        editingExpId = null;
        renderEducationTab();
      });
      $panel.append($form);
      return;
    }

    // Capabilities Form
    if (editingCapId !== null) {
      const isNew = editingCapId === '__new__';
      const existing = isNew
        ? { id: '', title: '', description: '', items: [] }
        : state.capabilities.find((c) => c.id === editingCapId);

      const $form = $(`
        <form class="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-[#1E273D] bg-white dark:bg-[#0E1321] space-y-4">
          <div class="flex items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-white/8">
            <h3 class="font-display text-base font-bold text-slate-950 dark:text-white">${isNew ? 'Add Summary Group' : 'Edit Summary Group'}</h3>
            <div class="flex items-center gap-2">
              <button type="button" id="cap-cancel" class="px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-[#252E45] text-slate-700 dark:text-slate-300 cursor-pointer">Back</button>
              <button type="submit" class="accent-gradient-bg px-4 py-1.5 text-xs font-semibold rounded-lg text-[#090C15] cursor-pointer">Save</button>
            </div>
          </div>
          <div><label class="editor-label">Group Title *</label><input id="cap-title" type="text" class="editor-input" value="${escapeHtml(existing.title)}" required /></div>
          <div><label class="editor-label">Description</label><textarea id="cap-desc" rows="2" class="editor-input">${escapeHtml(existing.description)}</textarea></div>
          <div><label class="editor-label">Items (comma-separated)</label><input id="cap-items" type="text" class="editor-input" value="${escapeHtml((existing.items || []).join(', '))}" /></div>
        </form>
      `);
      $form.find('#cap-cancel').on('click', () => {
        editingCapId = null;
        renderEducationTab();
      });
      $form.on('submit', (e) => {
        e.preventDefault();
        const item = {
          id: isNew ? createId('cap', $('#cap-title').val()) : existing.id,
          title: $('#cap-title').val().trim(),
          description: $('#cap-desc').val().trim(),
          items: parseCommaList($('#cap-items').val()),
        };
        applyMutation((draft) => {
          if (isNew) draft.capabilities.push(item);
          else {
            const idx = draft.capabilities.findIndex((x) => x.id === existing.id);
            if (idx !== -1) draft.capabilities[idx] = item;
          }
        }, 'Summary group saved');
        editingCapId = null;
        renderEducationTab();
      });
      $panel.append($form);
      return;
    }

    // List view for Education, Experience, and Summary Groups
    const buildSectionCard = (heading, items, onAdd, renderLabel, onEdit, onDelete) => {
      const $card = $(`
        <div class="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-[#1E273D] bg-white dark:bg-[#0E1321] space-y-4">
          <div class="flex items-center justify-between gap-3">
            <h3 class="font-display text-base font-bold text-slate-950 dark:text-white">${escapeHtml(heading)} (${items.length})</h3>
            <button type="button" class="sec-add px-3 py-1.5 text-xs font-semibold rounded-lg border border-blue-300 dark:border-[#304066] text-blue-700 dark:text-[#7BB8FF] cursor-pointer">+ Add</button>
          </div>
          <div class="sec-list space-y-2.5"></div>
        </div>
      `);
      $card.find('.sec-add').on('click', onAdd);
      const $list = $card.find('.sec-list');
      items.forEach((item) => {
        const meta = renderLabel(item);
        const $row = $(`
          <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-[#131A2D] border border-slate-200/80 dark:border-white/8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="min-w-0">
              <p class="font-display text-sm font-bold text-slate-950 dark:text-white truncate">${escapeHtml(meta.title)}</p>
              <p class="text-xs text-slate-500 dark:text-slate-400 truncate">${escapeHtml(meta.subtitle)}</p>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <button type="button" class="sec-edit px-3 py-1.5 text-xs font-semibold rounded-lg border border-blue-300 dark:border-[#304066] text-blue-700 dark:text-[#7BB8FF] cursor-pointer">Edit</button>
              <button type="button" class="sec-del px-3 py-1.5 text-xs font-medium rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 cursor-pointer">Delete</button>
            </div>
          </div>
        `);
        $row.find('.sec-edit').on('click', () => onEdit(item.id));
        $row.find('.sec-del').on('click', () => onDelete(item.id));
        $list.append($row);
      });
      return $card;
    };

    $panel.append(
      buildSectionCard(
        'Education',
        state.education,
        () => {
          editingEduId = '__new__';
          renderEducationTab();
        },
        (e) => ({ title: e.degree, subtitle: `${e.institution} · ${e.period}` }),
        (id) => {
          editingEduId = id;
          renderEducationTab();
        },
        (id) => {
          applyMutation((draft) => {
            draft.education = draft.education.filter((x) => x.id !== id);
          }, 'Education removed');
          renderEducationTab();
        }
      ),
      buildSectionCard(
        'Experience & Campus Work',
        state.experience,
        () => {
          editingExpId = '__new__';
          renderEducationTab();
        },
        (e) => ({ title: e.role, subtitle: `${e.company} · ${e.period}` }),
        (id) => {
          editingExpId = id;
          renderEducationTab();
        },
        (id) => {
          applyMutation((draft) => {
            draft.experience = draft.experience.filter((x) => x.id !== id);
          }, 'Experience removed');
          renderEducationTab();
        }
      ),
      buildSectionCard(
        'Resume Summary Groups',
        state.capabilities,
        () => {
          editingCapId = '__new__';
          renderEducationTab();
        },
        (c) => ({ title: c.title, subtitle: (c.items || []).join(' · ') }),
        (id) => {
          editingCapId = id;
          renderEducationTab();
        },
        (id) => {
          applyMutation((draft) => {
            draft.capabilities = draft.capabilities.filter((x) => x.id !== id);
          }, 'Summary group removed');
          renderEducationTab();
        }
      )
    );
  }

  function renderContactTab() {
    const { profile } = store.getState();
    const $panel = $('#editor-panel-contact').empty();

    const $form = $(`
      <form id="editor-contact-form" class="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-[#1E273D] bg-white dark:bg-[#0E1321] space-y-4">
        <div class="flex items-center justify-between gap-4">
          <h3 class="font-display text-base font-bold text-slate-950 dark:text-white">Direct Contact Details</h3>
          <button type="submit" class="accent-gradient-bg px-4 py-2 text-xs font-semibold rounded-lg text-[#090C15] hover:opacity-95 cursor-pointer">
            Save Contact
          </button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label class="editor-label" for="ct-email">Email Address *</label>
            <input id="ct-email" type="email" class="editor-input" value="${escapeHtml(profile.email)}" required />
          </div>
          <div>
            <label class="editor-label" for="ct-location">Location</label>
            <input id="ct-location" type="text" class="editor-input" value="${escapeHtml(profile.location)}" />
          </div>
          <div>
            <label class="editor-label" for="ct-timezone">Timezone</label>
            <input id="ct-timezone" type="text" class="editor-input" value="${escapeHtml(profile.timezone)}" />
          </div>
        </div>
      </form>
    `);

    $form.on('submit', (e) => {
      e.preventDefault();
      applyMutation((draft) => {
        draft.profile.email = $('#ct-email').val().trim();
        draft.profile.location = $('#ct-location').val().trim();
        draft.profile.timezone = $('#ct-timezone').val().trim();
      }, 'Contact updated');
    });

    const $socialsCard = $(`
      <div class="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-[#1E273D] bg-white dark:bg-[#0E1321] space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="font-display text-base font-bold text-slate-950 dark:text-white">Profiles &amp; Social Links</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Edit GitHub, LinkedIn, Email, or add new links (e.g. Portfolio, LeetCode, Instagram).</p>
          </div>
          <button id="add-social-btn" type="button" class="px-3 py-1.5 text-xs font-semibold rounded-lg border border-blue-300 dark:border-[#304066] text-blue-700 dark:text-[#7BB8FF] cursor-pointer">
            + Add Link
          </button>
        </div>
        <div id="socials-rows" class="space-y-3"></div>
      </div>
    `);

    const $rows = $socialsCard.find('#socials-rows');
    (profile.socials || []).forEach((social, index) => {
      const $row = $(`
        <div class="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center p-3 rounded-xl bg-slate-50 dark:bg-[#131A2D] border border-slate-200/80 dark:border-white/8">
          <div class="sm:col-span-3">
            <input type="text" class="soc-label editor-input" placeholder="Label (e.g. GitHub)" value="${escapeHtml(social.label)}" />
          </div>
          <div class="sm:col-span-3">
            <input type="text" class="soc-handle editor-input" placeholder="Display handle" value="${escapeHtml(social.handle)}" />
          </div>
          <div class="sm:col-span-4">
            <input type="text" class="soc-href editor-input" placeholder="https://... or mailto:..." value="${escapeHtml(social.href)}" />
          </div>
          <div class="sm:col-span-2 flex justify-end gap-2">
            <button type="button" class="soc-save px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 text-white dark:bg-[#7BB8FF] dark:text-[#090C15] cursor-pointer">Save</button>
            <button type="button" class="soc-del px-2.5 py-1.5 text-xs font-medium rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 cursor-pointer">Delete</button>
          </div>
        </div>
      `);

      $row.find('.soc-save').on('click', () => {
        applyMutation((draft) => {
          draft.profile.socials[index] = {
            label: $row.find('.soc-label').val().trim() || 'Link',
            handle: $row.find('.soc-handle').val().trim(),
            href: $row.find('.soc-href').val().trim() || '#',
          };
        }, 'Link saved');
      });

      $row.find('.soc-del').on('click', () => {
        applyMutation((draft) => {
          draft.profile.socials.splice(index, 1);
        }, 'Link removed');
        renderContactTab();
      });

      $rows.append($row);
    });

    $socialsCard.find('#add-social-btn').on('click', () => {
      applyMutation((draft) => {
        draft.profile.socials.push({
          label: 'Website',
          handle: 'example.com',
          href: 'https://example.com',
        });
      }, 'Link added');
      renderContactTab();
    });

    $panel.append($form, $socialsCard);
  }

  function renderBackupTab() {
    const $panel = $('#editor-panel-backup').empty();
    const $card = $(`
      <div class="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-[#1E273D] bg-white dark:bg-[#0E1321] space-y-6">
        <div class="space-y-1">
          <h3 class="font-display text-base font-bold text-slate-950 dark:text-white">Export, Import &amp; Reset</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400">
            Your edits are saved automatically in this browser. You can also export a JSON backup, download an updated <code class="font-mono">profileData.js</code> for your source code, or restore defaults.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <button id="export-json-btn" type="button" class="accent-gradient-bg px-4 py-2.5 text-xs font-semibold rounded-xl text-[#090C15] cursor-pointer">
            Export Backup (.json)
          </button>
          <button id="export-js-btn" type="button" class="px-4 py-2.5 text-xs font-semibold rounded-xl border border-slate-300 dark:border-[#252E45] text-slate-800 dark:text-slate-100 hover:border-blue-400 dark:hover:border-[#7BB8FF] cursor-pointer">
            Download Updated profileData.js
          </button>
          <label class="px-4 py-2.5 text-xs font-semibold rounded-xl border border-slate-300 dark:border-[#252E45] text-slate-800 dark:text-slate-100 hover:border-blue-400 dark:hover:border-[#7BB8FF] cursor-pointer">
            <span>Import Backup (.json)</span>
            <input id="import-json-input" type="file" accept="application/json,.json" class="hidden" />
          </label>
        </div>

        <div class="pt-5 border-t border-slate-200/80 dark:border-white/8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p class="text-sm font-semibold text-red-600 dark:text-red-400">Reset to Default Profile</p>
            <p class="text-xs text-slate-500 dark:text-slate-400">Clears saved browser edits and restores the original portfolio content.</p>
          </div>
          <div class="flex items-center gap-2">
            <button id="reset-arm-btn" type="button" class="px-4 py-2 text-xs font-semibold rounded-xl border border-red-300 dark:border-red-900/70 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer">
              ${confirmResetArmed ? 'Click again to confirm Reset' : 'Reset Everything'}
            </button>
          </div>
        </div>
      </div>
    `);

    $card.find('#export-json-btn').on('click', () => {
      const state = store.getState();
      downloadTextFile('shreyash-portfolio-backup.json', JSON.stringify(state, null, 2));
      showStatus('JSON backup downloaded', false);
    });

    $card.find('#export-js-btn').on('click', () => {
      const code = generateProfileDataModuleCode(store.getState());
      downloadTextFile('profileData.js', code, 'text/javascript');
      showStatus('profileData.js downloaded', false);
    });

    $card.find('#import-json-input').on('change', function () {
      const file = this.files && this.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          const res = store.replace(parsed);
          if (res.ok) {
            showStatus('Backup imported successfully', false);
            renderActiveTab();
          } else {
            showStatus(res.error || 'Import failed', true);
          }
        } catch {
          showStatus('Invalid JSON backup file', true);
        }
      };
      reader.readAsText(file);
    });

    $card.find('#reset-arm-btn').on('click', () => {
      if (!confirmResetArmed) {
        confirmResetArmed = true;
        renderBackupTab();
        return;
      }
      confirmResetArmed = false;
      store.reset();
      showStatus('Restored original defaults', false);
      renderBackupTab();
    });

    $panel.append($card);
  }

  function renderActiveTab() {
    if (activeTab === 'profile') renderProfileTab();
    else if (activeTab === 'projects') renderProjectsTab();
    else if (activeTab === 'skills') renderSkillsTab();
    else if (activeTab === 'education') renderEducationTab();
    else if (activeTab === 'contact') renderContactTab();
    else if (activeTab === 'backup') renderBackupTab();
  }

  // Event bindings
  $('.editor-tab-btn').on('click', function () {
    editingProjectId = null;
    editingSkillId = null;
    editingEduId = null;
    editingExpId = null;
    editingCapId = null;
    confirmResetArmed = false;
    setTab(String($(this).data('editor-tab') || 'profile'));
  });

  $('#profile-editor-close').on('click', close);
  $('#profile-editor-modal').on('click', function (event) {
    if (event.target === this) {
      close();
    }
  });
  $('#profile-editor-card').on('click', function (event) {
    event.stopPropagation();
  });

  return {
    open,
    close,
    isOpen: () => isOpen,
  };
}
