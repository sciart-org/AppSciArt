import { Children, useEffect, useState } from "react";
import Markdown from "react-markdown";
import Loading from "../../components/ui/Loading";
import { LEGAL_LANGUAGE_NAMES, loadSignupNotice } from "./legalDocuments";
import styles from "./SignupNotice.module.css";

const SIGNUP_NOTICE_LANGUAGES = ["en", "es"];
const DEFAULT_SIGNUP_NOTICE_LANGUAGE = "en";
const TERMS_CHECKBOX_MARKER = "\n- [ ] ";

const SIGNUP_NOTICE_TITLE = {
  es: "Protección de datos",
  en: "Data protection",
};
const LABEL_COLON = /:$/;

function NewTabLink({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

function InlineParagraph({ children }) {
  return <>{children}</>;
}

function NoticeRow({ children }) {
  const [label, ...text] = Children.toArray(children);
  const labelText = String(label.props.children).replace(LABEL_COLON, "");
  return (
    <div className={styles.row}>
      <dt>{labelText}</dt>
      <dd>{text}</dd>
    </div>
  );
}

const NOTICE_COMPONENTS = { a: NewTabLink, p: NoticeRow };
const CHECKBOX_LABEL_COMPONENTS = { a: NewTabLink, p: InlineParagraph };

function splitTermsCheckboxLabel(signupNotice) {
  const [noticeText, termsCheckboxLabel] = signupNotice.split(
    TERMS_CHECKBOX_MARKER,
  );
  return { noticeText, termsCheckboxLabel: termsCheckboxLabel.trim() };
}

function useSignupNotice(language) {
  const [signupNotice, setSignupNotice] = useState();

  useEffect(() => {
    let isCurrentLanguage = true;
    loadSignupNotice(language).then((text) => {
      if (isCurrentLanguage) {
        setSignupNotice(splitTermsCheckboxLabel(text));
      }
    });
    return () => {
      isCurrentLanguage = false;
    };
  }, [language]);

  return signupNotice;
}

function LanguageSwitch({ language, setLanguage }) {
  return (
    <div
      role="group"
      aria-label="Idioma / Language"
      className={styles.languages}
    >
      {SIGNUP_NOTICE_LANGUAGES.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={code === language}
          className={styles.language}
          onClick={() => setLanguage(code)}
        >
          {LEGAL_LANGUAGE_NAMES[code]}
        </button>
      ))}
    </div>
  );
}

export default function SignupNotice({ acceptedTerms, setAcceptedTerms }) {
  const [language, setLanguage] = useState(DEFAULT_SIGNUP_NOTICE_LANGUAGE);
  const signupNotice = useSignupNotice(language);

  if (signupNotice === undefined) {
    return <Loading />;
  }
  return (
    <>
      <section
        lang={language}
        aria-labelledby="signup-notice-title"
        className={styles.notice}
      >
        <header className={styles.header}>
          <h2 id="signup-notice-title" className={styles.title}>
            {SIGNUP_NOTICE_TITLE[language]}
          </h2>
          <LanguageSwitch language={language} setLanguage={setLanguage} />
        </header>
        <dl className={styles.rows}>
          <Markdown skipHtml components={NOTICE_COMPONENTS}>
            {signupNotice.noticeText}
          </Markdown>
        </dl>
      </section>
      <label lang={language} className={styles.termsCheckbox}>
        <input
          type="checkbox"
          name="acceptedTerms"
          checked={acceptedTerms}
          onChange={(event) => setAcceptedTerms(event.target.checked)}
          required
        />
        <span>
          <Markdown skipHtml components={CHECKBOX_LABEL_COMPONENTS}>
            {signupNotice.termsCheckboxLabel}
          </Markdown>
        </span>
      </label>
    </>
  );
}
