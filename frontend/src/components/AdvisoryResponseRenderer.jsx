import React from 'react';
import {
  parseAdvisoryMarkdownResponse,
  buildStructuredAdvisorySections,
  parseInlineMarkdownTokens,
} from '../utils/advisoryFormatter';
import './AdvisoryResponseRenderer.css';

/**
 * Safely renders inline Markdown tokens as React elements (no raw HTML injection).
 */
function InlineMarkdownText({ text }) {
  const tokens = parseInlineMarkdownTokens(text);

  return (
    <>
      {tokens.map((tok, idx) => {
        if (tok.type === 'bold') {
          return <strong key={idx}>{tok.text}</strong>;
        }
        if (tok.type === 'italic') {
          return <em key={idx}>{tok.text}</em>;
        }
        if (tok.type === 'code') {
          return (
            <code key={idx} className="adv-inline-code">
              {tok.text}
            </code>
          );
        }
        if (tok.type === 'link') {
          return (
            <a
              key={idx}
              href={tok.href}
              target="_blank"
              rel="noopener noreferrer"
              className="adv-inline-link"
            >
              {tok.text}
            </a>
          );
        }
        return <React.Fragment key={idx}>{tok.text}</React.Fragment>;
      })}
    </>
  );
}

/**
 * AdvisoryResponseRenderer:
 * Renders either raw Markdown answers (from Advisory Q&A) or structured advisory
 * payloads (from the 7-component diagnosis pipeline) into clean, accessible,
 * farmer-friendly cards with bilingual Kannada & English typography support.
 */
export default function AdvisoryResponseRenderer({
  markdownText = '',
  advisoryData = null,
  crop = '',
  disease = '',
  language = 'en',
  layout = 'stack', // 'stack' (chat bubbles) or 'grid' (full diagnosis view)
  showSafetyNotice = true,
  safetyNoticeText = '',
  filterKeys = null,
}) {
  const isKn = String(language || 'en').toLowerCase().startsWith('kn');

  let sections = [];
  if (advisoryData) {
    sections = buildStructuredAdvisorySections(advisoryData, {
      language,
      crop,
      disease,
    });
  } else if (markdownText) {
    sections = parseAdvisoryMarkdownResponse(markdownText, language);
  }

  // Optionally suppress safety section or narrow to active tab keys
  const baseSections = showSafetyNotice
    ? sections
    : sections.filter((sec) => sec.key !== 'safety_warning');

  const visibleSections =
    Array.isArray(filterKeys) && filterKeys.length > 0
      ? baseSections.filter((sec) => filterKeys.includes(sec.key))
      : baseSections;

  if (visibleSections.length === 0) {
    if (!markdownText) return null;
    return (
      <div className={`adv-structured-root ${isKn ? 'adv-lang-kn' : 'adv-lang-en'}`} lang={isKn ? 'kn' : 'en'}>
        <p className="adv-paragraph">
          <InlineMarkdownText text={markdownText} />
        </p>
      </div>
    );
  }

  const hasExplicitWarning = visibleSections.some((sec) => sec.key === 'safety_warning');
  const fullWidthKeys = new Set(['overview', 'kvk', 'safety_warning']);

  return (
    <div
      className={`adv-structured-root ${layout === 'grid' ? 'adv-layout-grid' : 'adv-layout-stack'} ${
        isKn ? 'adv-lang-kn' : 'adv-lang-en'
      }`}
      lang={isKn ? 'kn' : 'en'}
    >
      {visibleSections.map((section) => {
        const isFullWidth = layout === 'grid' && fullWidthKeys.has(section.key);
        const cardRole = section.variant === 'warning' ? 'alert' : undefined;

        return (
          <section
            key={section.key}
            className={`adv-section-card adv-variant-${section.variant} ${isFullWidth ? 'adv-span-full' : ''}`}
            role={cardRole}
          >
            <header className="adv-section-header">
              <span className="adv-section-icon" aria-hidden="true">
                {section.icon}
              </span>
              <h4 className="adv-section-title">{section.title}</h4>
            </header>

            <div className="adv-section-body">
              {section.blocks.map((block, bIdx) => {
                if (block.type === 'ordered-list') {
                  return (
                    <ol key={bIdx} className="adv-ordered-list">
                      {block.items.map((item, iIdx) => (
                        <li key={iIdx} className="adv-list-item">
                          <InlineMarkdownText text={item} />
                        </li>
                      ))}
                    </ol>
                  );
                }

                if (block.type === 'bullet-list') {
                  return (
                    <ul key={bIdx} className="adv-bullet-list">
                      {block.items.map((item, iIdx) => (
                        <li key={iIdx} className="adv-list-item">
                          <InlineMarkdownText text={item} />
                        </li>
                      ))}
                    </ul>
                  );
                }

                return (
                  <p key={bIdx} className="adv-paragraph">
                    <InlineMarkdownText text={block.text} />
                  </p>
                );
              })}
            </div>
          </section>
        );
      })}

      {showSafetyNotice && !hasExplicitWarning && safetyNoticeText && (
        <aside className="adv-compact-safety-note" role="note">
          <span className="adv-compact-safety-icon" aria-hidden="true">
            ⚠️
          </span>
          <span className="adv-compact-safety-text">{safetyNoticeText}</span>
        </aside>
      )}
    </div>
  );
}
