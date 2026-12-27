import { CopyButton } from "./CopyButton";

export function CodeBlock({
  title,
  language,
  code,
}: {
  title?: string;
  language?: string;
  code: string;
}) {
  return (
    <div className="code-block">
      <div className="code-header">
        <div className="code-dots" aria-hidden="true">
          <span className="code-dot code-dot-red" />
          <span className="code-dot code-dot-amber" />
          <span className="code-dot code-dot-green" />
        </div>
        <span className="code-title">
          {title ? title : language ? `snippet.${language}` : "terminal"}
        </span>
        <div className="code-actions">
          {language ? <span className="code-lang">{language}</span> : null}
          <CopyButton text={code} label="Copy" copiedLabel="Đã copy" />
        </div>
      </div>
      <pre className="code-pre">
        <code>{code}</code>
      </pre>
    </div>
  );
}
