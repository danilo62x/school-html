/* ===== School layout (three shells) + shared component library =====
   PUBLIC shell (navbar + footer) for the marketing site, APP shell (sidebar +
   topbar, guarded) for the office area, BLANK shell for auth and 404. Chooses by
   <body data-shell="public|app|blank">. Exposes UI.* render helpers (avatar,
   badge, statusPill, kpiCard, studentCard, studentTable, classCard, teacherCard,
   gradeTable, reportCard, attendanceGrid, tuitionRow, dataTable, tabs, modal,
   drawer, pagination, filterBar, emptyState, toast, ...) plus the Layout init.
   Mirrors the React layouts and the lms/crm html twins. */
(function (global) {
  const SHELL = (document.body.getAttribute('data-shell') || 'public').toLowerCase();
  const Q = global.Query;
  const F = global.Format;

  function t(key, opts) {
    return global.I18n ? global.I18n.t(key, opts) : key;
  }
  function tArr(key) {
    return global.I18n ? global.I18n.tArr(key) : [];
  }
  function lang() {
    return global.I18n ? global.I18n.getLang() : 'pt-BR';
  }
  function fmtCurrency(v) {
    return F.formatCurrency(v, lang());
  }
  function fmtDate(v) {
    return F.formatDate(v, lang());
  }
  function fmtCompetence(v) {
    return F.formatCompetence(v, lang());
  }
  function fmtScore(v) {
    return F.formatScore(v);
  }

  const LANGS = global.I18n ? global.I18n.LANGUAGES : [{ code: 'pt-BR', flag: '🇧🇷', label: 'Português' }];

  // Load shared scripts once (pwa).
  (function loadScriptsOnce() {
    ['assets/js/pwa.js'].forEach((src) => {
      if (!document.querySelector(`script[src="${src}"]`)) {
        const sc = document.createElement('script');
        sc.src = src;
        document.head.appendChild(sc);
      }
    });
  })();

  // ============================================================
  // Generic helpers
  // ============================================================
  function langMenu() {
    return LANGS.map(
      (l) =>
        `<button type="button" class="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 ${
          l.code === lang() ? 'font-medium text-brand-600' : 'text-body'
        }" data-action="set-lang" data-lang="${l.code}"><span>${l.flag}</span> ${l.label}${
          l.code === lang() ? icon('check', { size: 14, className: 'ml-auto' }) : ''
        }</button>`
    ).join('');
  }
  function langDropdown(id) {
    return (
      `<div class="relative" id="${id}"><button type="button" data-action="toggle-lang" data-menu="#${id}-menu" aria-label="${t(
        'common.theme'
      )}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-base hover:bg-gray-50 dark:hover:bg-gray-800">${
        LANGS.find((l) => l.code === lang()).flag
      }</button><div id="${id}-menu" class="surface-card absolute right-0 mt-3 w-44 rounded-xl border py-1 shadow-theme-lg hidden z-50">${langMenu()}</div></div>`
    );
  }

  function avatar(src, name, size) {
    const dims = { sm: 'h-9 w-9 text-xs', md: 'h-11 w-11 text-sm', lg: 'h-14 w-14 text-base', xl: 'h-16 w-16 text-lg' };
    const cls = dims[size] || dims.md;
    if (src) return `<img src="${src}" alt="${name || ''}" class="${cls} shrink-0 rounded-full object-cover"/>`;
    const initials = (name || '?')
      .split(' ')
      .slice(0, 2)
      .map((w) => (w[0] || '').toUpperCase())
      .join('');
    return `<span class="flex shrink-0 items-center justify-center rounded-full bg-brand-500 font-semibold text-white ${cls}">${initials}</span>`;
  }

  const BADGE_COLORS = {
    success: 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500',
    warning: 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500',
    error: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500',
    brand: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400',
    gray: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  };
  const DOT_COLORS = {
    success: 'bg-success-500',
    warning: 'bg-warning-500',
    error: 'bg-error-500',
    brand: 'bg-brand-500',
    gray: 'bg-gray-400',
  };
  function badge(label, color, opts) {
    color = color || 'gray';
    opts = opts || {};
    const dot = opts.dot ? `<span class="mr-1.5 h-1.5 w-1.5 rounded-full ${DOT_COLORS[color] || DOT_COLORS.gray}"></span>` : '';
    return `<span class="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
      BADGE_COLORS[color] || BADGE_COLORS.gray
    }">${dot}${label}</span>`;
  }

  // statusPill(kind, value) — kind: 'student' | 'tuition'
  const STUDENT_STATUS_COLOR = { active: 'success', overdue: 'error', transferred: 'gray' };
  const TUITION_STATUS_COLOR = { paid: 'success', pending: 'warning', overdue: 'error' };
  function statusPill(kind, value) {
    if (kind === 'tuition') return badge(t('finance.statuses.' + value), TUITION_STATUS_COLOR[value] || 'gray', { dot: true });
    return badge(t('students.statuses.' + value), STUDENT_STATUS_COLOR[value] || 'gray', { dot: true });
  }

  const KPI_ACCENT = {
    brand: 'bg-brand-50 text-brand-500 dark:bg-brand-500/15',
    success: 'bg-success-50 text-success-600 dark:bg-success-500/15',
    warning: 'bg-warning-50 text-warning-600 dark:bg-warning-500/15',
    error: 'bg-error-50 text-error-600 dark:bg-error-500/15',
    info: 'bg-blue-light-50 text-blue-light-500 dark:bg-blue-light-500/15',
  };
  const TREND_COLOR = { up: 'text-success-600', down: 'text-error-600' };
  function kpiCard(o) {
    const trend = o.trend
      ? `<span class="inline-flex items-center gap-1 text-xs font-medium ${TREND_COLOR[o.trend] || ''}">${icon(o.trend === 'down' ? 'trending-down' : 'trending-up', { size: 13 })}${o.trendValue || ''}</span>`
      : '';
    return (
      `<div class="surface-card rounded-2xl border p-5">` +
      `<div class="flex items-center justify-between"><span class="flex h-11 w-11 items-center justify-center rounded-xl ${KPI_ACCENT[o.accent] || KPI_ACCENT.brand}">${icon(o.icon, { size: 22 })}</span>${trend}</div>` +
      `<p class="mt-4 text-sm text-muted">${o.title}</p>` +
      `<p class="mt-1 text-2xl font-bold text-heading">${o.value}</p>` +
      `</div>`
    );
  }

  function emptyState(o) {
    o = o || {};
    return (
      `<div class="flex flex-col items-center justify-center py-16 text-center">` +
      `<span class="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">${icon(o.icon || 'folder', { size: 28 })}</span>` +
      `<h3 class="mt-5 text-lg font-semibold text-heading">${o.title || ''}</h3>` +
      (o.description ? `<p class="mt-2 max-w-sm text-sm text-muted">${o.description}</p>` : '') +
      (o.action ? `<div class="mt-6">${o.action}</div>` : '') +
      `</div>`
    );
  }

  function breadcrumb(items) {
    const lis = items
      .map((item, i) => {
        const last = i === items.length - 1;
        const content =
          item.href && !last
            ? `<a href="${item.href}" class="text-muted transition hover:text-brand-600 dark:hover:text-brand-400">${item.label}</a>`
            : `<span ${last ? 'aria-current="page"' : ''} class="${last ? 'font-medium' : 'text-muted'}">${item.label}</span>`;
        const sep = !last ? icon('chevron-right', { size: 14, className: 'opacity-60' }) : '';
        return `<li class="flex items-center gap-1.5">${content}${sep}</li>`;
      })
      .join('');
    return `<nav aria-label="Breadcrumb"><ol class="flex flex-wrap items-center gap-1.5 text-sm">${lis}</ol></nav>`;
  }

  function pageHeader(o) {
    return (
      `<div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">` +
      `<div>` +
      (o.crumbs && o.crumbs.length ? `<div class="mb-2">${breadcrumb(o.crumbs)}</div>` : '') +
      `<h1 class="text-2xl font-bold text-heading">${o.title}</h1>` +
      (o.subtitle ? `<p class="mt-1 text-sm text-muted">${o.subtitle}</p>` : '') +
      `</div>` +
      (o.action ? `<div class="shrink-0">${o.action}</div>` : '') +
      `</div>`
    );
  }

  function switchToggle(checked, attrs) {
    return (
      `<button type="button" role="switch" aria-checked="${!!checked}" ${attrs || ''} class="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
        checked ? 'bg-brand-500' : 'bg-gray-300 dark:bg-gray-700'
      }"><span class="inline-block h-4 w-4 transform rounded-full bg-white shadow-theme-xs transition ${
        checked ? 'translate-x-6' : 'translate-x-1'
      }"></span></button>`
    );
  }

  function filterBar(controls, resetLabel) {
    return (
      `<div class="surface-card mb-4 flex flex-wrap items-center gap-3 rounded-xl border p-4">` +
      controls +
      (resetLabel
        ? `<button type="button" data-filter-reset class="ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-muted transition hover:text-heading">${icon('refresh-cw', { size: 15 })} ${resetLabel}</button>`
        : '') +
      `</div>`
    );
  }

  // ---- School cards -----------------------------------------------------
  function studentCard(student, opts) {
    opts = opts || {};
    const cls = opts.className
      ? `<p class="mt-1 inline-flex items-center gap-1 text-xs text-muted">${icon('users', { size: 13 })} ${opts.className}</p>`
      : '';
    return (
      `<button type="button" ${opts.attrs || ''} class="surface-card flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition hover:shadow-theme-md">` +
      avatar(student.photo, student.name, 'lg') +
      `<div class="min-w-0 flex-1"><p class="truncate font-semibold text-heading">${student.name}</p>` +
      `<p class="text-xs text-muted">${t('students.registration')}: ${student.registration}</p>${cls}</div>` +
      statusPill('student', student.status) +
      `</button>`
    );
  }

  const SHIFT_COLOR = { morning: 'warning', afternoon: 'brand', evening: 'gray' };
  function classCard(cls, teacherNm, studentCount, opts) {
    opts = opts || {};
    return (
      `<button type="button" ${opts.attrs || ''} class="surface-card flex w-full flex-col rounded-2xl border p-5 text-left transition hover:shadow-theme-md">` +
      `<div class="flex items-center justify-between"><span class="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">${icon('users', { size: 22 })}</span>${badge(t('classes.shifts.' + cls.shift), SHIFT_COLOR[cls.shift] || 'gray')}</div>` +
      `<h3 class="mt-4 text-lg font-semibold text-heading">${cls.name}</h3>` +
      `<p class="text-sm text-muted">${cls.grade}</p>` +
      `<dl class="mt-4 space-y-1.5 text-sm">` +
      `<div class="flex items-center gap-2 text-muted">${icon('award', { size: 15 })} ${teacherNm}</div>` +
      `<div class="flex items-center gap-2 text-muted">${icon('building', { size: 15 })} ${cls.room}</div>` +
      `<div class="flex items-center gap-2 text-muted">${icon('graduation-cap', { size: 15 })} ${t('classes.studentCount', { count: studentCount })}</div>` +
      `</dl></button>`
    );
  }

  function teacherCard(teacher, subjects, opts) {
    opts = opts || {};
    const names = teacher.subjectIds.map((id) => Q.subjectName(subjects, id)).filter((n) => n && n !== '—');
    const editBtn = opts.editAttrs
      ? `<button type="button" ${opts.editAttrs} class="rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800" aria-label="${t('common.edit')}">${icon('edit', { size: 16 })}</button>`
      : '';
    return (
      `<div class="surface-card flex flex-col rounded-2xl border p-5">` +
      `<div class="flex items-center gap-4">${avatar(teacher.photo, teacher.name, 'lg')}<div class="min-w-0 flex-1"><p class="truncate font-semibold text-heading">${teacher.name}</p><p class="truncate text-xs text-muted">${teacher.email}</p></div>${editBtn}</div>` +
      `<div class="mt-4 flex flex-wrap gap-1.5">${names.map((n) => badge(n, 'brand')).join('')}</div>` +
      `</div>`
    );
  }

  // ---- Tables -----------------------------------------------------------
  // dataTable({columns:[{header, cell(row), align}], rows, empty}) — static markup.
  function dataTable(o) {
    const head = o.columns
      .map((c) => `<th class="px-5 py-3 font-medium ${c.align === 'right' ? 'text-right' : ''}">${c.header || ''}</th>`)
      .join('');
    let body;
    if (!o.rows.length) {
      body = `<tr><td colspan="${o.columns.length}" class="px-5 py-10 text-center text-muted">${o.empty || t('common.noResults')}</td></tr>`;
    } else {
      body = o.rows
        .map(
          (row) =>
            `<tr class="border-b border-themed last:border-0">` +
            o.columns.map((c) => `<td class="px-5 py-3 ${c.align === 'right' ? 'text-right' : ''}">${c.cell(row)}</td>`).join('') +
            `</tr>`
        )
        .join('');
    }
    return (
      `<div class="surface-card overflow-hidden rounded-xl border"><div class="overflow-x-auto">` +
      `<table class="w-full text-left text-sm"><thead><tr class="border-b border-themed text-muted">${head}</tr></thead><tbody>${body}</tbody></table>` +
      `</div></div>`
    );
  }

  // studentTable(students, classes) — name+photo, class, guardian, status, actions.
  function studentTable(students, classes) {
    return dataTable({
      columns: [
        {
          header: t('students.columns.name'),
          cell: (s) =>
            `<button type="button" data-open-student="${s.id}" class="flex items-center gap-3 text-left">${avatar(s.photo, s.name, 'sm')}<div><p class="font-medium text-heading hover:text-brand-600">${s.name}</p><p class="text-xs text-muted">${s.registration}</p></div></button>`,
        },
        { header: t('students.columns.class'), cell: (s) => `<span class="text-muted">${Q.className(classes, s.classId)}</span>` },
        { header: t('students.columns.guardian'), cell: (s) => `<span class="text-muted">${s.guardian.name}</span>` },
        { header: t('students.columns.status'), cell: (s) => statusPill('student', s.status) },
        {
          header: '',
          align: 'right',
          cell: (s) =>
            `<div class="flex justify-end gap-1"><button type="button" data-edit-student="${s.id}" class="rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800" aria-label="${t('common.edit')}">${icon('edit', { size: 16 })}</button>` +
            `<button type="button" data-remove-student="${s.id}" class="rounded-md p-1.5 text-muted hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/10" aria-label="${t('common.delete')}">${icon('trash', { size: 16 })}</button></div>`,
        },
      ],
      rows: students,
    });
  }

  // gradeTable(rows) — editable single-bimester entry. rows: [{student, grade}]
  function gradeTable(rows) {
    const PASSING = Q.PASSING_AVERAGE;
    const head =
      `<tr class="border-b border-themed text-muted"><th class="px-5 py-3 font-medium">${t('grades.student')}</th><th class="px-5 py-3 font-medium">${t('grades.score')}</th><th class="px-5 py-3 font-medium">${t('grades.situation')}</th></tr>`;
    let body;
    if (!rows.length) {
      body = `<tr><td colspan="3" class="px-5 py-10 text-center text-muted">${t('common.noResults')}</td></tr>`;
    } else {
      body = rows
        .map(({ student, grade }) => {
          const score = grade && grade.score != null ? grade.score : null;
          const passing = score != null && score >= PASSING;
          const situation =
            score == null ? `<span class="text-muted">—</span>` : badge(passing ? t('grades.passing') : t('grades.failing'), passing ? 'success' : 'error');
          return (
            `<tr class="border-b border-themed last:border-0">` +
            `<td class="px-5 py-3"><div class="flex items-center gap-3">${avatar(student.photo, student.name, 'sm')}<div><p class="font-medium text-heading">${student.name}</p><p class="text-xs text-muted">${student.registration}</p></div></div></td>` +
            `<td class="px-5 py-3"><input type="number" min="0" max="10" step="0.1" value="${score != null ? score : ''}" data-grade-input="${student.id}" placeholder="—" aria-label="${t('grades.score')}" class="focus-ring w-20 rounded-lg border border-themed bg-transparent px-3 py-1.5 text-sm text-body"/></td>` +
            `<td class="px-5 py-3">${situation}</td>` +
            `</tr>`
          );
        })
        .join('');
    }
    const avg = F.average(rows.map((r) => (r.grade && r.grade.score != null ? r.grade.score : null)).filter((s) => s != null));
    return (
      `<div class="surface-card overflow-hidden rounded-xl border"><div class="overflow-x-auto">` +
      `<table class="w-full text-left text-sm"><thead>${head}</thead><tbody>${body}</tbody></table></div>` +
      `<div class="flex items-center justify-between border-t border-themed px-5 py-3 text-sm text-muted"><span>${t('grades.classAverage')}</span><span class="font-semibold text-heading">${fmtScore(avg)}</span></div>` +
      `</div>`
    );
  }

  // reportCard(rows, overall) — read-only boletim grid (subject × bimester).
  function reportCard(rows, overall) {
    const bims = [1, 2, 3, 4];
    const head =
      `<tr class="border-b border-themed text-muted"><th class="px-5 py-3 font-medium">${t('grades.subject')}</th>` +
      bims.map((b) => `<th class="px-3 py-3 text-center font-medium">${t('grades.bimesterShort', { n: b })}</th>`).join('') +
      `<th class="px-3 py-3 text-center font-medium">${t('grades.average')}</th><th class="px-5 py-3 font-medium">${t('grades.situation')}</th></tr>`;
    const body = rows
      .map(
        (row) =>
          `<tr class="border-b border-themed last:border-0"><td class="px-5 py-3 font-medium text-heading">${row.subject.name}</td>` +
          bims.map((b) => `<td class="px-3 py-3 text-center text-body">${fmtScore(row.byBimester[b])}</td>`).join('') +
          `<td class="px-3 py-3 text-center font-semibold text-heading">${fmtScore(row.average)}</td>` +
          `<td class="px-5 py-3">${badge(row.passing ? t('grades.passing') : t('grades.failing'), row.passing ? 'success' : 'error')}</td></tr>`
      )
      .join('');
    return (
      `<div class="surface-card overflow-hidden rounded-xl border"><div class="overflow-x-auto">` +
      `<table class="w-full text-left text-sm"><thead>${head}</thead><tbody>${body}</tbody></table></div>` +
      `<div class="flex items-center justify-between border-t border-themed px-5 py-3"><span class="text-sm text-muted">${t('grades.overallAverage')}</span><span class="text-lg font-bold text-heading">${fmtScore(overall)}</span></div>` +
      `</div>`
    );
  }

  // attendanceGrid(rows) — toggle present/absent/justified per student. rows:[{student,record}]
  const ATT_OPTIONS = [
    { value: 'present', icon: 'check', active: 'bg-success-500 text-white border-success-500' },
    { value: 'absent', icon: 'x', active: 'bg-error-500 text-white border-error-500' },
    { value: 'justified', icon: 'file-text', active: 'bg-warning-500 text-white border-warning-500' },
  ];
  function attendanceGrid(rows) {
    if (!rows.length) {
      return `<div class="surface-card overflow-hidden rounded-xl border"><ul class="divide-y divide-themed"><li class="px-5 py-10 text-center text-muted">${t('common.noResults')}</li></ul></div>`;
    }
    const items = rows
      .map(({ student, record }) => {
        const status = record && record.status ? record.status : 'present';
        const btns = ATT_OPTIONS.map((opt) => {
          const active = status === opt.value;
          return (
            `<button type="button" data-attendance="${student.id}" data-status="${opt.value}" title="${t('attendance.statuses.' + opt.value)}" aria-pressed="${active}" class="flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition ${
              active ? opt.active : 'border-themed text-muted hover:text-heading'
            }">${icon(opt.icon, { size: 14, strokeWidth: 2.4 })}<span class="hidden sm:inline">${t('attendance.statuses.' + opt.value)}</span></button>`
          );
        }).join('');
        return (
          `<li class="flex items-center gap-3 px-5 py-3">${avatar(student.photo, student.name, 'sm')}` +
          `<div class="min-w-0 flex-1"><p class="truncate font-medium text-heading">${student.name}</p><p class="text-xs text-muted">${student.registration}</p></div>` +
          `<div class="flex items-center gap-1.5">${btns}</div></li>`
        );
      })
      .join('');
    return `<div class="surface-card overflow-hidden rounded-xl border"><ul class="divide-y divide-themed">${items}</ul></div>`;
  }

  // tuitionRow(tuition, studentNm) — a <tr> for the finance table.
  function tuitionRow(tuition, studentNm) {
    let action = '';
    if (tuition.status !== 'paid') {
      action = `<button type="button" data-pay="${tuition.id}" class="rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-brand-600">${t('finance.registerPayment')}</button>`;
    } else if (tuition.paidAt) {
      action = `<span class="text-xs text-muted">${fmtDate(tuition.paidAt)}</span>`;
    }
    return (
      `<tr class="border-b border-themed last:border-0">` +
      `<td class="px-5 py-3 font-medium text-heading">${studentNm}</td>` +
      `<td class="px-5 py-3 text-body">${fmtCompetence(tuition.competence)}</td>` +
      `<td class="px-5 py-3 font-semibold text-heading">${fmtCurrency(tuition.amount)}</td>` +
      `<td class="px-5 py-3 text-muted">${fmtDate(tuition.dueDate)}</td>` +
      `<td class="px-5 py-3">${statusPill('tuition', tuition.status)}</td>` +
      `<td class="px-5 py-3 text-right">${action}</td>` +
      `</tr>`
    );
  }

  // tabs(items, active) — items: [{label, icon}]. Panels rendered by caller via onTabChange.
  function tabs(items, active) {
    active = active || 0;
    const heads = items
      .map(
        (it, i) =>
          `<button type="button" data-tab="${i}" class="flex items-center gap-2 whitespace-nowrap border-b-2 px-1 pb-3 text-sm font-medium transition ${
            i === active ? 'border-brand-500 text-brand-600 dark:text-brand-400' : 'border-transparent text-muted hover:text-heading'
          }">${it.icon ? icon(it.icon, { size: 16 }) : ''}${it.label}</button>`
      )
      .join('');
    return `<div data-tabs><div class="flex gap-6 overflow-x-auto border-b border-themed no-scrollbar">${heads}</div><div data-tab-panel class="pt-6"></div></div>`;
  }

  // pagination(page, totalPages) — emits data-page buttons; handler re-renders.
  function pagination(page, totalPages) {
    if (totalPages <= 1) return '';
    const btn = (label, target, disabled, active) =>
      `<button type="button" data-page="${target}" ${disabled ? 'disabled' : ''} class="flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-medium transition disabled:opacity-40 ${
        active ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:text-heading'
      }">${label}</button>`;
    const nums = [];
    for (let i = 1; i <= totalPages; i++) nums.push(btn(String(i), i, false, i === page));
    return (
      `<div class="mt-4 flex flex-wrap items-center justify-center gap-2">` +
      btn(icon('chevron-left', { size: 16 }), page - 1, page <= 1, false) +
      nums.join('') +
      btn(icon('chevron-right', { size: 16 }), page + 1, page >= totalPages, false) +
      `</div>`
    );
  }

  // modal(id, opts) — opts: { title, subtitle, body, size }. Hidden by default.
  const MODAL_SIZE = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-3xl' };
  function modal(id, opts) {
    opts = opts || {};
    const header = opts.title
      ? `<div class="flex items-start justify-between border-b border-themed px-6 py-4"><div><h2 class="text-lg font-semibold text-heading">${opts.title}</h2>${opts.subtitle ? `<p class="mt-0.5 text-sm text-muted">${opts.subtitle}</p>` : ''}</div><button type="button" data-modal-close class="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:text-heading">${icon('x', { size: 20 })}</button></div>`
      : `<button type="button" data-modal-close class="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-muted hover:text-heading dark:bg-gray-dark/80">${icon('x', { size: 20 })}</button>`;
    return (
      `<div id="${id}" class="fixed inset-0 z-[80] hidden" data-modal>` +
      `<div class="absolute inset-0 bg-gray-900/50" data-modal-close></div>` +
      `<div class="relative flex min-h-full items-center justify-center p-4"><div class="surface-card w-full ${MODAL_SIZE[opts.size] || MODAL_SIZE.md} rounded-2xl border shadow-theme-xl">` +
      header +
      `<div class="max-h-[70vh] overflow-y-auto px-6 py-5" data-modal-body>${opts.body || ''}</div>` +
      `</div></div></div>`
    );
  }
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }
  function closeModal(id) {
    const el = typeof id === 'string' ? document.getElementById(id) : id;
    if (el) el.classList.add('hidden');
  }

  // drawer(id, opts) — right-side panel. opts: { header, body }. Hidden by default.
  function drawer(id, opts) {
    opts = opts || {};
    return (
      `<div id="${id}" class="fixed inset-0 z-[80] hidden" data-drawer>` +
      `<div class="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" data-drawer-close></div>` +
      `<div class="absolute right-0 top-0 flex h-full w-full max-w-md flex-col"><div class="surface-card flex h-full flex-col border-l shadow-theme-xl">` +
      `<div data-drawer-header>${opts.header || ''}</div>` +
      `<div class="flex-1 overflow-y-auto p-5" data-drawer-body>${opts.body || ''}</div>` +
      `</div></div></div>`
    );
  }
  function openDrawer(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }
  function closeDrawer(id) {
    const el = typeof id === 'string' ? document.getElementById(id) : id;
    if (el) el.classList.add('hidden');
  }

  // ============================================================
  // Chrome: public navbar / footer
  // ============================================================
  const PUBLIC_LINKS = [
    ['cursos.html', 'nav.levels'],
    ['sobre.html', 'nav.about'],
    ['contato.html', 'nav.contact'],
  ];

  function renderNavbar() {
    const dark = UIState.get().darkMode;
    const isAuth = Auth.isAuthenticated();
    const here = window.location.pathname.split('/').pop() || 'index.html';
    const navLink = (href, label) => {
      const active = href === here;
      return `<a href="${href}" class="rounded-lg px-3 py-2 text-sm font-medium transition ${active ? 'text-brand-600 dark:text-brand-400' : 'text-body hover:text-heading'}">${label}</a>`;
    };
    const authCta = isAuth
      ? `<a href="app.html" class="hidden h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex">${t('nav.dashboard')}</a>`
      : `<a href="login.html" class="hidden h-10 items-center rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800 sm:flex">${t('nav.login')}</a><a href="registro.html" class="hidden h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex">${t('nav.enroll')}</a>`;

    return (
      `<div class="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">` +
      `<a href="index.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white shadow-theme-md">${icon('graduation-cap', { size: 18 })}</span><span class="text-lg font-bold text-heading">${t('brand')}</span></a>` +
      `<nav class="ml-6 hidden items-center gap-1 lg:flex">${PUBLIC_LINKS.map((l) => navLink(l[0], t(l[1]))).join('')}</nav>` +
      `<div class="ml-auto flex items-center gap-1 sm:gap-2">` +
      `<button type="button" data-action="toggle-dark" aria-label="${t('common.theme')}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">${icon(dark ? 'sun' : 'moon', { size: 18 })}</button>` +
      langDropdown('tx-lang') +
      authCta +
      `<button type="button" data-action="toggle-mobile-menu" class="flex h-10 w-10 items-center justify-center rounded-lg text-body lg:hidden" aria-label="Menu">${icon('menu', { size: 22 })}</button>` +
      `</div></div>` +
      `<div id="tx-mobile-menu" class="surface-card border-t border-themed lg:hidden hidden"><nav class="flex flex-col gap-1 px-4 py-4 sm:px-6">` +
      PUBLIC_LINKS.map((l) => `<a href="${l[0]}" class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${t(l[1])}</a>`).join('') +
      `<div class="mt-2 flex flex-col gap-2 border-t border-themed pt-3">${
        isAuth
          ? `<a href="app.html" class="flex h-11 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white">${t('nav.dashboard')}</a>`
          : `<a href="login.html" class="flex h-11 items-center justify-center rounded-lg border border-themed text-sm font-medium text-body">${t('nav.login')}</a><a href="registro.html" class="flex h-11 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white">${t('nav.enroll')}</a>`
      }</div></nav></div>`
    );
  }

  function renderFooter() {
    const year = new Date().getFullYear();
    const links = [
      ['cursos.html', 'nav.levels'],
      ['sobre.html', 'nav.about'],
      ['contato.html', 'nav.contact'],
      ['login.html', 'nav.login'],
    ]
      .map((l) => `<a href="${l[0]}" class="text-muted transition hover:text-brand-600">${t(l[1])}</a>`)
      .join('');
    const social = ['github', 'globe', 'mail']
      .map((ic) => `<a href="#" aria-label="${ic}" class="flex h-9 w-9 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-500">${icon(ic, { size: 16 })}</a>`)
      .join('');
    return (
      `<div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">` +
      `<div class="flex flex-col items-start justify-between gap-8 lg:flex-row">` +
      `<div class="max-w-sm"><a href="index.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">${icon('graduation-cap', { size: 18 })}</span><span class="text-lg font-bold text-heading">${t('brand')}</span></a>` +
      `<p class="mt-4 text-sm text-muted">${t('landing.footer.tagline')}</p></div>` +
      `<div class="flex flex-wrap gap-x-10 gap-y-2 text-sm">${links}</div>` +
      `</div>` +
      `<div class="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row"><p class="text-xs text-muted">© ${year} ${t('brand')}. ${t('landing.footer.rights')}</p><div class="flex items-center gap-3">${social}</div></div>` +
      `</div>`
    );
  }

  // ============================================================
  // Chrome: app sidebar / topbar
  // ============================================================
  const APP_SECTIONS = [
    {
      titleKey: 'appNav.main',
      items: [
        { href: 'app.html', labelKey: 'appNav.dashboard', icon: 'dashboard' },
        { href: 'app-alunos.html', labelKey: 'appNav.students', icon: 'graduation-cap' },
        { href: 'app-turmas.html', labelKey: 'appNav.classes', icon: 'users' },
      ],
    },
    {
      titleKey: 'appNav.academic',
      items: [
        { href: 'app-notas.html', labelKey: 'appNav.grades', icon: 'book' },
        { href: 'app-frequencia.html', labelKey: 'appNav.attendance', icon: 'calendar-check' },
        { href: 'app-professores.html', labelKey: 'appNav.teachers', icon: 'award' },
      ],
    },
    {
      titleKey: 'appNav.management',
      items: [
        { href: 'app-financeiro.html', labelKey: 'appNav.finance', icon: 'dollar' },
        { href: 'app-configuracoes.html', labelKey: 'appNav.settings', icon: 'settings' },
      ],
    },
  ];

  function renderSidebar() {
    const collapsed = UIState.get().sidebarCollapsed;
    const here = window.location.pathname.split('/').pop() || 'app.html';
    const navCls = (active) =>
      `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${collapsed ? 'justify-center' : ''} ${
        active ? 'is-sidebar-active' : 'is-sidebar-inactive'
      }`;
    const sections = APP_SECTIONS.map(
      (section) =>
        `<nav>${collapsed ? '' : `<h3 class="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider">${t(section.titleKey)}</h3>`}<ul class="flex flex-col gap-1">${section.items
          .map(
            (item) =>
              `<li><a href="${item.href}" class="${navCls(item.href === here)}" ${collapsed ? `title="${t(item.labelKey)}"` : ''}>${icon(item.icon, { size: 20 })}${
                collapsed ? '' : `<span class="flex-1">${t(item.labelKey)}</span>`
              }</a></li>`
          )
          .join('')}</ul></nav>`
    ).join('');

    return (
      `<div class="flex items-center pt-7 pb-6 ${collapsed ? 'justify-center' : 'justify-between'}">` +
      `<a href="app.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white shadow-theme-sm">${icon('graduation-cap', { size: 18 })}</span>${
        collapsed ? '' : `<span data-brand-text class="text-lg font-semibold">${t('brand')}</span>`
      }</a>` +
      (collapsed
        ? ''
        : `<button type="button" data-action="toggle-sidebar" class="is-sidebar-inactive hidden h-8 w-8 items-center justify-center rounded-lg border border-themed lg:flex" title="${t('appNav.collapse')}">${icon('chevron-right', { size: 14, className: 'rotate-180' })}</button>`) +
      `</div>` +
      `<div class="flex flex-col gap-5 overflow-y-auto no-scrollbar pb-4">${sections}</div>` +
      `<div class="mt-auto space-y-3 border-t border-themed py-4">` +
      (collapsed
        ? ''
        : `<div class="rounded-xl bg-brand-50 p-4 dark:bg-brand-500/10"><p class="text-xs font-medium text-muted">${t('appNav.proTitle')}</p><p class="mt-0.5 text-sm font-semibold text-heading">${t('appNav.proDesc')}</p><a href="app-financeiro.html" class="mt-3 flex h-9 w-full items-center justify-center rounded-lg bg-brand-500 text-xs font-medium text-white transition hover:bg-brand-600">${t('appNav.viewFinance')}</a></div>`) +
      `<button type="button" data-action="logout" class="${navCls(false)} w-full" ${collapsed ? `title="${t('appNav.logout')}"` : ''}>${icon('logout', { size: 20 })}${collapsed ? '' : `<span>${t('appNav.logout')}</span>`}</button>` +
      `</div>`
    );
  }

  function renderTopbar() {
    const dark = UIState.get().darkMode;
    const user = Auth.getUser();
    const NOTIFS = [
      { key: 'enrollment', name: 'Ana Souza', time: 'Há 8 min', read: false },
      { key: 'payment', name: 'Pedro Santos', time: 'Há 41 min', read: false },
      { key: 'meeting', name: '5º Ano A', time: 'Há 1 hora', read: false },
    ];
    const notifs = NOTIFS.map(
      (n) =>
        `<li class="flex gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800"><span class="mt-1.5 flex h-2 w-2 shrink-0 rounded-full ${
          n.read ? 'bg-gray-300' : 'bg-brand-500'
        }"></span><div class="flex-1"><p class="text-sm text-body">${t('notifications.' + n.key, { name: n.name })}</p><p class="mt-0.5 text-xs text-muted">${n.time}</p></div></li>`
    ).join('');

    return (
      `<div class="flex flex-grow items-center justify-between gap-4 px-4 py-3 md:px-6 2xl:px-10">` +
      `<div class="flex items-center gap-3">` +
      `<button type="button" data-action="toggle-sidebar-responsive" class="flex h-10 w-10 items-center justify-center rounded-lg border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="Toggle sidebar">${icon('menu', { size: 20 })}</button>` +
      `<div class="hidden md:block"><div class="relative"><span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">${icon('search', { size: 18 })}</span><input type="text" placeholder="${t('appNav.searchPlaceholder')}" class="h-10 w-[260px] rounded-lg border border-themed bg-gray-50 pl-10 pr-4 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900 xl:w-[340px]"/></div></div>` +
      `</div>` +
      `<div class="flex items-center gap-2">` +
      langDropdown('tx-app-lang') +
      `<button type="button" data-action="toggle-dark" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="${t('common.theme')}">${icon(dark ? 'sun' : 'moon', { size: 18 })}</button>` +
      `<div class="relative" id="tx-notif"><button type="button" data-action="toggle-menu" data-menu="#tx-notif-menu" class="relative flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="${t('appNav.notifications')}">${icon('bell', { size: 18 })}<span class="absolute top-1.5 right-1.5 flex h-2 w-2"><span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-error-400 opacity-75"></span><span class="relative inline-flex h-2 w-2 rounded-full bg-error-500"></span></span></button><div id="tx-notif-menu" class="surface-card absolute right-0 mt-3 w-80 rounded-xl border shadow-theme-lg hidden z-50"><div class="flex items-center justify-between border-b border-themed px-4 py-3"><p class="text-sm font-semibold text-heading">${t('appNav.notifications')}</p></div><ul class="max-h-72 divide-y divide-themed overflow-y-auto">${notifs}</ul></div></div>` +
      `<div class="relative" id="tx-profile"><button type="button" data-action="toggle-menu" data-menu="#tx-profile-menu" class="ml-1 flex items-center gap-3"><span class="hidden text-right lg:block"><span class="block text-sm font-medium text-heading">${
        (user && user.name) || 'Convidado'
      }</span><span class="block text-xs text-muted">${(user && user.role) || '—'}</span></span>${avatar(null, (user && user.name) || '?', 'sm')}${icon('chevron-down', { size: 16, className: 'text-muted' })}</button><div id="tx-profile-menu" class="surface-card absolute right-0 mt-3 w-56 rounded-xl border shadow-theme-lg hidden z-50"><div class="border-b border-themed px-4 py-3"><p class="text-sm font-medium text-heading">${
        (user && user.name) || 'Convidado'
      }</p><p class="text-xs text-muted">${(user && user.email) || ''}</p></div><ul class="py-1"><li><a href="app-configuracoes.html" class="flex items-center gap-2 px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800">${icon('settings', { size: 16 })} ${t('appNav.settings')}</a></li></ul><div class="border-t border-themed py-1"><button type="button" data-action="logout" class="flex w-full items-center gap-2 px-4 py-2 text-sm text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10">${icon('logout', { size: 16 })} ${t('appNav.logout')}</button></div></div></div>` +
      `</div></div>`
    );
  }

  // ============================================================
  // Toasts
  // ============================================================
  const TOAST_STYLES = {
    success: { border: 'border-success-200 dark:border-success-500/30', icon: 'check-circle', color: 'text-success-500' },
    error: { border: 'border-error-200 dark:border-error-500/30', icon: 'x', color: 'text-error-500' },
    warning: { border: 'border-warning-200 dark:border-warning-500/30', icon: 'bell', color: 'text-warning-500' },
    info: { border: 'border-blue-light-200 dark:border-blue-light-500/30', icon: 'bell', color: 'text-blue-light-500' },
  };
  function notify(message, type, duration) {
    type = type || 'info';
    duration = duration || 4000;
    const s = TOAST_STYLES[type] || TOAST_STYLES.info;
    const stack = document.getElementById('tx-toast-stack');
    if (!stack) {
      console.log('[notify]', message);
      return;
    }
    const el = document.createElement('div');
    el.className = 'pointer-events-auto flex w-80 items-start gap-3 rounded-lg border bg-white p-4 shadow-theme-md dark:bg-gray-dark ' + s.border;
    el.innerHTML =
      '<span class="' + s.color + '">' + icon(s.icon, { size: 20 }) + '</span>' +
      '<div class="flex-1"><p class="text-sm font-medium text-heading">' + message + '</p></div>' +
      '<button type="button" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">' + icon('x', { size: 16 }) + '</button>';
    el.querySelector('button').addEventListener('click', () => el.remove());
    stack.appendChild(el);
    setTimeout(() => el.remove(), duration);
  }

  // ============================================================
  // DOM update helpers
  // ============================================================
  function updateNavbar() {
    const el = document.getElementById('tx-navbar');
    if (el) el.innerHTML = renderNavbar();
  }
  function updateFooter() {
    const el = document.getElementById('tx-footer');
    if (el) el.innerHTML = renderFooter();
  }
  function updateSidebar() {
    const el = document.getElementById('tx-sidebar');
    if (!el) return;
    el.style.width = UIState.get().sidebarCollapsed ? '90px' : '280px';
    el.innerHTML = renderSidebar();
  }
  function updateTopbar() {
    const el = document.getElementById('tx-topbar');
    if (el) el.innerHTML = renderTopbar();
  }
  function updateSidebarMobile() {
    const el = document.getElementById('tx-sidebar');
    const overlay = document.getElementById('tx-sidebar-overlay');
    if (!el) return;
    const open = UIState.get().sidebarMobileOpen;
    el.classList.toggle('translate-x-0', open);
    el.classList.toggle('-translate-x-full', !open);
    if (overlay) overlay.classList.toggle('hidden', !open);
  }

  // ============================================================
  // Event delegation
  // ============================================================
  function closeAllMenus(except) {
    document.querySelectorAll('[id$="-menu"]').forEach((m) => {
      if (m !== except) m.classList.add('hidden');
    });
  }

  function handleClick(e) {
    const trigger = e.target.closest('[data-action], [data-tab], [data-modal-close], [data-drawer-close], [data-page]');

    if (
      !trigger ||
      ((trigger.getAttribute('data-action') || '').indexOf('toggle-menu') === -1 &&
        trigger.getAttribute('data-action') !== 'toggle-lang')
    ) {
      closeAllMenus();
    }
    if (!trigger) return;

    if (trigger.hasAttribute('data-tab')) {
      const wrap = trigger.closest('[data-tabs]');
      if (wrap && typeof global.onTabChange === 'function') global.onTabChange(Number(trigger.getAttribute('data-tab')), wrap);
      return;
    }

    if (trigger.hasAttribute('data-page')) {
      if (typeof global.onPageChange === 'function') global.onPageChange(Number(trigger.getAttribute('data-page')));
      return;
    }

    if (trigger.hasAttribute('data-modal-close')) {
      closeModal(trigger.closest('[data-modal]'));
      return;
    }
    if (trigger.hasAttribute('data-drawer-close')) {
      closeDrawer(trigger.closest('[data-drawer]'));
      return;
    }

    const action = trigger.getAttribute('data-action');
    switch (action) {
      case 'toggle-dark':
        UIState.toggleDarkMode();
        if (SHELL === 'app') updateTopbar();
        else updateNavbar();
        if (typeof global.onThemeChange === 'function') global.onThemeChange();
        break;
      case 'toggle-lang':
      case 'toggle-menu': {
        e.stopPropagation();
        const sel = trigger.getAttribute('data-menu');
        const menu = sel && document.querySelector(sel);
        closeAllMenus(menu);
        if (menu) menu.classList.toggle('hidden');
        break;
      }
      case 'set-lang':
        e.stopPropagation();
        closeAllMenus();
        if (global.I18n) global.I18n.setLang(trigger.getAttribute('data-lang'));
        break;
      case 'toggle-mobile-menu':
        document.getElementById('tx-mobile-menu') && document.getElementById('tx-mobile-menu').classList.toggle('hidden');
        break;
      case 'toggle-sidebar':
        UIState.toggleSidebar();
        updateSidebar();
        break;
      case 'toggle-sidebar-responsive':
        if (window.innerWidth < 1024) UIState.toggleSidebarMobile();
        else {
          UIState.toggleSidebar();
          updateSidebar();
        }
        break;
      case 'close-sidebar-mobile':
        UIState.toggleSidebarMobile(false);
        break;
      case 'logout':
        Auth.logout();
        window.location.href = 'login.html';
        break;
    }
  }

  // ============================================================
  // Shells
  // ============================================================
  function buildPublicShell(inner) {
    return (
      `<div class="flex min-h-screen flex-col" style="background-color:var(--tx-body-bg)">` +
      `<header id="tx-navbar" class="surface-header sticky top-0 z-40 border-b border-themed"></header>` +
      `<main id="tx-main" class="flex-1">${inner}</main>` +
      `<footer id="tx-footer" class="border-t border-themed bg-white dark:bg-gray-dark"></footer>` +
      `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>` +
      `</div>`
    );
  }

  function buildAppShell(inner) {
    return (
      `<div class="flex h-screen overflow-hidden" style="background-color:var(--tx-body-bg)">` +
      `<aside id="tx-sidebar" class="surface-sidebar fixed left-0 top-0 z-50 flex h-screen flex-col overflow-y-hidden border-r px-4 transition-transform duration-300 -translate-x-full lg:static lg:translate-x-0" style="width:280px"></aside>` +
      `<div id="tx-sidebar-overlay" class="fixed inset-0 z-40 bg-gray-900/50 lg:hidden hidden" data-action="close-sidebar-mobile"></div>` +
      `<div class="relative flex flex-1 flex-col overflow-x-hidden overflow-y-auto">` +
      `<header id="tx-topbar" class="surface-header sticky top-0 z-30 flex w-full border-b"></header>` +
      `<main class="flex-1"><div class="mx-auto max-w-screen-2xl p-4 md:p-6 2xl:p-10">${inner}</div></main>` +
      `</div>` +
      `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>` +
      `</div>`
    );
  }

  function buildBlankShell(inner) {
    return inner + `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>`;
  }

  function init() {
    const app = document.getElementById('app');
    if (!app) return;

    if (SHELL === 'app' || document.body.getAttribute('data-guard') === 'true') {
      if (!Auth.requireAuth()) return;
    }

    const inner = app.innerHTML;
    if (SHELL === 'app') app.outerHTML = buildAppShell(inner);
    else if (SHELL === 'blank') app.outerHTML = buildBlankShell(inner);
    else app.outerHTML = buildPublicShell(inner);

    global.UIToast = notify;
    global.notify = notify;

    const renderChrome = () => {
      if (SHELL === 'app') {
        updateSidebar();
        updateTopbar();
        updateSidebarMobile();
      } else if (SHELL === 'public') {
        updateNavbar();
        updateFooter();
      }
    };
    renderChrome();

    document.addEventListener('i18n:changed', () => {
      renderChrome();
      if (typeof global.renderPage === 'function') global.renderPage();
    });

    UIState.subscribe(() => {
      if (SHELL === 'app') updateSidebarMobile();
    });

    document.addEventListener('click', handleClick);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllMenus();
        document.querySelectorAll('[data-modal]:not(.hidden)').forEach((m) => m.classList.add('hidden'));
        document.querySelectorAll('[data-drawer]:not(.hidden)').forEach((m) => m.classList.add('hidden'));
        if (UIState.get().sidebarMobileOpen) UIState.toggleSidebarMobile(false);
      }
    });

    if (global.I18n) global.I18n.whenReady(() => typeof global.renderPage === 'function' && global.renderPage());
    else if (typeof global.renderPage === 'function') global.renderPage();
  }

  global.UI = {
    t,
    tArr,
    lang,
    fmtCurrency,
    fmtDate,
    fmtCompetence,
    fmtScore,
    icon,
    notify,
    avatar,
    badge,
    statusPill,
    kpiCard,
    emptyState,
    breadcrumb,
    pageHeader,
    switchToggle,
    filterBar,
    studentCard,
    classCard,
    teacherCard,
    dataTable,
    studentTable,
    gradeTable,
    reportCard,
    attendanceGrid,
    tuitionRow,
    tabs,
    pagination,
    modal,
    openModal,
    closeModal,
    drawer,
    openDrawer,
    closeDrawer,
  };
  global.Layout = { init, updateSidebar, updateTopbar, updateNavbar, updateFooter };

  if (document.getElementById('app')) init();
  else document.addEventListener('DOMContentLoaded', init);
})(window);
