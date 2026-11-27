/* ===== Locale-aware formatting helpers — mirrors React lib/format.ts ===== */
(function (global) {
  const LOCALE_MAP = {
    'pt-BR': { locale: 'pt-BR', currency: 'BRL' },
    en: { locale: 'en-US', currency: 'USD' },
    es: { locale: 'es-ES', currency: 'EUR' },
  };

  function cfgFor(lang) {
    return LOCALE_MAP[lang] || LOCALE_MAP['pt-BR'];
  }

  /** Format a currency value respecting the active i18n language (BRL by default). */
  function formatCurrency(value, lang) {
    const cfg = cfgFor(lang || 'pt-BR');
    return new Intl.NumberFormat(cfg.locale, {
      style: 'currency',
      currency: cfg.currency,
      maximumFractionDigits: value % 1 === 0 ? 0 : 2,
    }).format(value);
  }

  /** Compact number format, e.g. 2840 -> 2.8k */
  function formatCompact(value, lang) {
    const cfg = cfgFor(lang || 'pt-BR');
    return new Intl.NumberFormat(cfg.locale, { notation: 'compact', maximumFractionDigits: 1 }).format(value);
  }

  /** Locale-aware date format. */
  function formatDate(iso, lang) {
    const cfg = cfgFor(lang || 'pt-BR');
    return new Intl.DateTimeFormat(cfg.locale, { dateStyle: 'medium' }).format(new Date(iso));
  }

  /** "YYYY-MM" competence string -> localized "month year" (e.g. "mai. 2026"). */
  function formatCompetence(competence, lang) {
    const cfg = cfgFor(lang || 'pt-BR');
    const parts = competence.split('-').map(Number);
    const y = parts[0];
    const m = parts[1];
    return new Intl.DateTimeFormat(cfg.locale, { month: 'short', year: 'numeric' }).format(new Date(y, m - 1, 1));
  }

  /** Average of a numeric list, rounded to one decimal. Empty -> 0. */
  function average(values) {
    if (!values || values.length === 0) return 0;
    return Math.round((values.reduce((s, v) => s + v, 0) / values.length) * 10) / 10;
  }

  /** Format a grade score (0–10) with one decimal, or an em dash when null. */
  function formatScore(score) {
    if (score == null) return '—';
    return score.toFixed(1);
  }

  /** Person age in whole years from an ISO birth date. */
  function ageFrom(iso) {
    const birth = new Date(iso);
    const now = new Date();
    let age = now.getFullYear() - birth.getFullYear();
    const m = now.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
    return age;
  }

  global.Format = {
    formatCurrency,
    formatCompact,
    formatDate,
    formatCompetence,
    average,
    formatScore,
    ageFrom,
  };
})(window);
