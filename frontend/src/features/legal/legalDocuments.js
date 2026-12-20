export const SUPPORT_EMAIL = "imora@us.es";

export const LEGAL_LANGUAGE_NAMES = { es: "Español", en: "English" };
const DEFAULT_LEGAL_LANGUAGE = "es";

const LEGAL_TEXT_FILES = {
  privacy: { es: "es/politica-privacidad.md", en: "en/privacy-policy.md" },
  terms: { es: "es/condiciones-uso.md", en: "en/terms-of-use.md" },
  accessibility: {
    es: "es/declaracion-accesibilidad.md",
    en: "en/accessibility-statement.md",
  },
};

const SIGNUP_NOTICE_FILES = {
  es: "es/aviso-registro.md",
  en: "en/signup-notice.md",
};

const LEGAL_TEXTS_IMPORT_PREFIX = "../../../../docs/legal/";

const LEGAL_TEXT_LOADERS = import.meta.glob(
  "../../../../docs/legal/{es,en}/*.md",
  { query: "?raw", import: "default" },
);

const LEGAL_TEXT_DATES = import.meta.env.LEGAL_TEXT_DATES;

const DATE_LOCALE_BY_LANGUAGE = { es: "es-ES", en: "en-GB" };

const PLACEHOLDER = /{{(\w+)}}/g;

export function isLegalDocument(documentName) {
  return Object.hasOwn(LEGAL_TEXT_FILES, documentName);
}

export function legalDocumentPath(documentName, language) {
  return `/legal/${documentName}?lang=${language}`;
}

export function chooseLegalLanguage(requestedLanguage) {
  if (Object.hasOwn(LEGAL_LANGUAGE_NAMES, requestedLanguage)) {
    return requestedLanguage;
  }
  return DEFAULT_LEGAL_LANGUAGE;
}

function formatLastUpdated(commitDate, language) {
  return new Intl.DateTimeFormat(DATE_LOCALE_BY_LANGUAGE[language], {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${commitDate}T00:00:00Z`));
}

function placeholderValues(legalTextFile, language) {
  const appUrl = window.location.origin;
  return {
    supportEmail: SUPPORT_EMAIL,
    lastUpdated: formatLastUpdated(LEGAL_TEXT_DATES[legalTextFile], language),
    privacyPolicyUrl: appUrl + legalDocumentPath("privacy", language),
    termsUrl: appUrl + legalDocumentPath("terms", language),
    appUrl,
  };
}

async function loadLegalText(legalTextFile, language) {
  const loadLegalTextFile =
    LEGAL_TEXT_LOADERS[LEGAL_TEXTS_IMPORT_PREFIX + legalTextFile];
  const text = await loadLegalTextFile();
  const values = placeholderValues(legalTextFile, language);
  return text.replace(
    PLACEHOLDER,
    (placeholder, name) => values[name] ?? placeholder,
  );
}

export function loadLegalDocument(documentName, language) {
  return loadLegalText(LEGAL_TEXT_FILES[documentName][language], language);
}

export function loadSignupNotice(language) {
  return loadLegalText(SIGNUP_NOTICE_FILES[language], language);
}
