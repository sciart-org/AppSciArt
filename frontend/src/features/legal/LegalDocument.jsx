import { useEffect, useState } from "react";
import Markdown from "react-markdown";
import { Link, useParams, useSearchParams } from "react-router";
import Button from "../../components/ui/Button";
import Loading from "../../components/ui/Loading";
import NotFound from "../errors/NotFound";
import {
  chooseLegalLanguage,
  isLegalDocument,
  LEGAL_LANGUAGE_NAMES,
  legalDocumentPath,
  loadLegalDocument,
} from "./legalDocuments";
import styles from "./LegalDocument.module.css";
import remarkGfm from "remark-gfm";

const PRINT_LABEL = {
  es: "Imprimir o guardar en PDF",
  en: "Print or save as PDF",
};

function useLegalDocumentRoute() {
  const { documentName } = useParams();
  const [searchParams] = useSearchParams();
  return {
    documentName,
    language: chooseLegalLanguage(searchParams.get("lang")),
  };
}

function MarkdownLink({ href, children }) {
  const target = new URL(href, window.location.origin);
  if (target.origin === window.location.origin) {
    return <Link to={target.pathname + target.search}>{children}</Link>;
  }
  return <a href={href}>{children}</a>;
}

function LegalDocumentTitle({ children }) {
  const { documentName, language } = useLegalDocumentRoute();
  return (
    <header className={styles.header}>
      <h1>{children}</h1>
      <div className={styles.tools}>
        <nav aria-label="Idioma / Language" className={styles.languages}>
          {Object.entries(LEGAL_LANGUAGE_NAMES).map(([code, name]) => (
            <Link
              key={code}
              to={legalDocumentPath(documentName, code)}
              lang={code}
              aria-current={code === language ? "page" : undefined}
              className={styles.language}
            >
              {name}
            </Link>
          ))}
        </nav>
        <Button type="button" size="sm" onClick={() => window.print()}>
          {PRINT_LABEL[language]}
        </Button>
      </div>
    </header>
  );
}

function MarkdownTable({ children }) {
  return (
    <div className={styles.tableWrapper}>
      <table>{children}</table>
    </div>
  );
}

const REMARK_PLUGINS = [remarkGfm];

const MARKDOWN_COMPONENTS = {
  a: MarkdownLink,
  h1: LegalDocumentTitle,
  table: MarkdownTable,
};

function LegalDocumentText({ documentName, language }) {
  const [legalText, setLegalText] = useState();

  useEffect(() => {
    let isCurrentDocument = true;
    setLegalText(undefined);
    loadLegalDocument(documentName, language).then((text) => {
      if (isCurrentDocument) {
        setLegalText(text);
      }
    });
    return () => {
      isCurrentDocument = false;
    };
  }, [documentName, language]);

  if (legalText === undefined) {
    return <Loading />;
  }
  return (
    <article lang={language} className={styles.document}>
      <Markdown
        skipHtml
        remarkPlugins={REMARK_PLUGINS}
        components={MARKDOWN_COMPONENTS}
      >
        {legalText}
      </Markdown>
    </article>
  );
}

export default function LegalDocument() {
  const { documentName, language } = useLegalDocumentRoute();

  if (!isLegalDocument(documentName)) {
    return <NotFound />;
  }
  return (
    <div className={styles.page}>
      <LegalDocumentText documentName={documentName} language={language} />
    </div>
  );
}
