/**
 * Safe Advisory Agent Response Parser, Normalizer, and Speech Sanitizer (PRJ-17).
 *
 * Responsibilities:
 * 1. Parses Markdown text from AdvisoryAgent into structured sections and safe AST blocks
 *    (headings, bold/italic/inline-code, ordered lists, bullet lists, paragraphs).
 * 2. Organizes both Q&A Markdown answers and structured advisory payloads into canonical,
 *    farmer-friendly sections without altering underlying agronomic meaning.
 * 3. Removes duplicate section headings, duplicate recommendation points, repeated
 *    labels (e.g., repeated "Favorable Conditions:" / "ಅನುಕೂಲಕರ ಪರಿಸ್ಥಿತಿ:"), and empty sections.
 * 4. Produces clean plain-text transcripts without Markdown symbols for Web Speech TTS.
 */

export const CANONICAL_SECTION_ORDER = [
  'overview',
  'causes_pathogen',
  'spread',
  'symptoms',
  'management',
  'monitoring',
  'organic',
  'prevention',
  'kvk',
  'general',
  'safety_warning',
];

export const SECTION_METADATA = {
  overview: {
    key: 'overview',
    icon: '🌿',
    titleEn: 'Disease Overview',
    titleKn: 'ರೋಗದ ಅವಲೋಕನ',
    variant: 'overview',
  },
  causes_pathogen: {
    key: 'causes_pathogen',
    icon: '🔬',
    titleEn: 'Causes and Pathogen',
    titleKn: 'ರೋಗದ ಕಾರಣ ಮತ್ತು ರೋಗಾಣು',
    variant: 'science',
  },
  spread: {
    key: 'spread',
    icon: '🌬️',
    titleEn: 'Spread and Transmission',
    titleKn: 'ರೋಗ ಹರಡುವಿಕೆ ವಿಧಾನಗಳು',
    variant: 'spread',
  },
  symptoms: {
    key: 'symptoms',
    icon: '🔍',
    titleEn: 'Symptoms',
    titleKn: 'ಗುರುತಿಸಲಾದ ರೋಗ ಲಕ್ಷಣಗಳು',
    variant: 'symptoms',
  },
  management: {
    key: 'management',
    icon: '🌾',
    titleEn: 'Disease Management',
    titleKn: 'ರೋಗ ನಿರ್ವಹಣೆ ಮತ್ತು ಕೃಷಿ ಕ್ರಮಗಳು',
    variant: 'management',
  },
  monitoring: {
    key: 'monitoring',
    icon: '🔎',
    titleEn: 'Crop Monitoring Schedule',
    titleKn: 'ಬೆಳೆ ಮೇಲ್ವಿಚಾರಣೆ ವೇಳಾಪಟ್ಟಿ',
    variant: 'management',
  },
  organic: {
    key: 'organic',
    icon: '🌱',
    titleEn: 'Organic Remedies',
    titleKn: 'ಸಾವಯವ ಮತ್ತು ಜೈವಿಕ ಪರಿಹಾರಗಳು',
    variant: 'organic',
  },
  prevention: {
    key: 'prevention',
    icon: '🛡️',
    titleEn: 'Prevention',
    titleKn: 'ರೋಗ ತಡೆಗಟ್ಟುವ ಕ್ರಮಗಳು',
    variant: 'prevention',
  },
  kvk: {
    key: 'kvk',
    icon: '🏛️',
    titleEn: 'Expert Guidance (KVK)',
    titleKn: 'ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ (KVK)',
    variant: 'kvk',
  },
  safety_warning: {
    key: 'safety_warning',
    icon: '⚠️',
    titleEn: 'Important Safety Notice',
    titleKn: 'ಪ್ರಮುಖ ಸುರಕ್ಷತಾ ಮಾಹಿತಿ',
    variant: 'warning',
  },
  general: {
    key: 'general',
    icon: '📋',
    titleEn: 'Advisory Guidance',
    titleKn: 'ಕೃಷಿ ಸಲಹಾ ವಿವರಗಳು',
    variant: 'general',
  },
};

/**
 * Strips stray Markdown tokens from a heading string before classification.
 */
function cleanHeadingText(raw) {
  return String(raw || '')
    .replace(/^#+\s*/, '')
    .replace(/\*\*/g, '')
    .replace(/__/g, '')
    .replace(/[:：\s]+$/, '')
    .trim();
}

/**
 * Maps raw English or Kannada section headings to a canonical section key.
 */
export function classifySectionHeading(rawHeading) {
  const cleaned = cleanHeadingText(rawHeading);
  const lower = cleaned.toLowerCase();

  if (
    lower.includes('important safety') ||
    lower.includes('safety notice') ||
    lower.includes('dosage safety') ||
    cleaned.includes('ಸುರಕ್ಷತಾ')
  ) {
    return 'safety_warning';
  }

  if (
    lower.includes('disease overview') ||
    lower === 'overview' ||
    cleaned.includes('ಅವಲೋಕನ')
  ) {
    return 'overview';
  }

  if (
    lower.includes('cause') ||
    lower.includes('pathogen') ||
    cleaned.includes('ಕಾರಣ') ||
    cleaned.includes('ರೋಗಾಣು')
  ) {
    return 'causes_pathogen';
  }

  if (
    lower.includes('spread') ||
    lower.includes('transmission') ||
    cleaned.includes('ಹರಡುವಿಕೆ')
  ) {
    return 'spread';
  }

  if (
    lower.includes('symptom') ||
    cleaned.includes('ಲಕ್ಷಣ')
  ) {
    return 'symptoms';
  }

  if (
    lower.includes('organic') ||
    lower.includes('biological') ||
    lower.includes('remed') ||
    cleaned.includes('ಸಾವಯವ') ||
    cleaned.includes('ಜೈವಿಕ')
  ) {
    return 'organic';
  }

  if (
    lower.includes('prevent') ||
    lower.includes('prophylactic') ||
    cleaned.includes('ತಡೆಗಟ್ಟು') ||
    cleaned.includes('ಮುನ್ನೆಚ್ಚರಿಕೆ')
  ) {
    return 'prevention';
  }

  if (
    lower.includes('monitor') ||
    lower.includes('scout') ||
    cleaned.includes('ಮೇಲ್ವಿಚಾರಣೆ')
  ) {
    return 'monitoring';
  }

  if (
    lower.includes('soil') ||
    lower.includes('nutrition') ||
    cleaned.includes('ಮಣ್ಣಿನ') ||
    cleaned.includes('ಪೋಷಕಾಂಶ') ||
    lower.includes('management') ||
    lower.includes('cultural') ||
    lower.includes('irrigation') ||
    cleaned.includes('ನಿರ್ವಹಣೆ') ||
    cleaned.includes('ಕೃಷಿ ಕ್ರಮ') ||
    cleaned.includes('ನೀರಾವರಿ')
  ) {
    return 'management';
  }

  if (
    lower.includes('expert') ||
    lower.includes('kvk') ||
    lower.includes('consultation') ||
    cleaned.includes('ತಜ್ಞರ') ||
    cleaned.includes('ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ')
  ) {
    return 'kvk';
  }

  return 'general';
}

/**
 * Normalizes a string for duplicate comparison (language-safe Unicode letters & digits).
 */
function normalizeForDedup(text) {
  return String(text || '')
    .replace(/\*\*/g, '')
    .replace(/__/g, '')
    .replace(/`/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Detects whether a line is a list item and extracts its marker type & body.
 */
function matchListItem(line) {
  const orderedMatch = line.match(/^\s*([0-9\u0CE6-\u0CEF]+)[.)]\s+(.+)$/);
  if (orderedMatch) {
    return { ordered: true, text: orderedMatch[2].trim() };
  }
  const bulletMatch = line.match(/^\s*(?:[-*•]+)\s+(.+)$/);
  if (bulletMatch) {
    return { ordered: false, text: bulletMatch[1].trim() };
  }
  return null;
}

/**
 * Detects whether a line is a standalone section heading.
 */
function matchHeadingLine(line) {
  const trimmed = line.trim();
  if (!trimmed) return null;

  const atxMatch = trimmed.match(/^(#{1,4})\s+(.+?)\s*#*$/);
  if (atxMatch) {
    return cleanHeadingText(atxMatch[2]);
  }

  // Matches **Heading** or **Heading:** on its own line
  const boldLineMatch = trimmed.match(/^\*\*([^*]+)\*\*\s*:?\s*$/);
  if (boldLineMatch) {
    return cleanHeadingText(boldLineMatch[1]);
  }

  return null;
}

/**
 * Cleans repeated or redundant lead-in labels across items in a list
 * (e.g., repeated "Favorable Conditions:" / "Favourable Conditions:" / "ಅನುಕೂಲಕರ ಪರಿಸ್ಥಿತಿ:").
 */
function cleanRepeatedItemPrefixes(items) {
  if (!Array.isArray(items) || items.length === 0) return [];

  const prefixCounts = new Map();
  const parsed = items.map((raw) => {
    const text = String(raw || '').trim();
    const match = text.match(/^([^:：\n]{2,45})[:：]\s+(.+)$/);
    if (match) {
      const label = match[1].replace(/\*\*/g, '').trim();
      const body = match[2].trim();
      const normLabel = label.toLowerCase();
      prefixCounts.set(normLabel, (prefixCounts.get(normLabel) || 0) + 1);
      return { raw: text, label, normLabel, body };
    }
    return { raw: text, label: null, normLabel: null, body: text };
  });

  const redundantConditionLabels = new Set([
    'favorable conditions',
    'favourable conditions',
    'ಅನುಕೂಲಕರ ಪರಿಸ್ಥಿತಿ',
    'ಅನುಕೂಲಕರ ಪರಿಸ್ಥಿತಿಗಳು',
  ]);

  return parsed.map((entry) => {
    if (!entry.label || !entry.body) {
      return entry.raw;
    }

    const count = prefixCounts.get(entry.normLabel) || 0;
    const isRedundantCondition = redundantConditionLabels.has(entry.normLabel);

    // Strip repeated "Favorable Conditions:" / "ಅನುಕೂಲಕರ ಪರಿಸ್ಥಿತಿ:" labels or any
    // prefix repeated across multiple unrelated list items in the same section.
    if ((isRedundantCondition && (count > 1 || /^favo?ured\s+by/i.test(entry.body))) || count > 1) {
      // Preserve initial capitalization when cleanly stripping English prefix
      if (/^[a-z]/.test(entry.body)) {
        return entry.body.charAt(0).toUpperCase() + entry.body.slice(1);
      }
      return entry.body;
    }

    return entry.raw;
  });
}

/**
 * Parses a block of raw Markdown text inside one section into structured blocks:
 * { type: 'paragraph', text } | { type: 'ordered-list' | 'bullet-list', items: string[] } | { type: 'subheading', text }
 */
function parseSectionBlocks(rawLines) {
  const blocks = [];
  let currentList = null;
  let currentParagraph = [];

  const flushParagraph = () => {
    if (currentParagraph.length > 0) {
      const joined = currentParagraph.join(' ').replace(/\s+/g, ' ').trim();
      if (joined) {
        blocks.push({ type: 'paragraph', text: joined });
      }
      currentParagraph = [];
    }
  };

  const flushList = () => {
    if (currentList && currentList.items.length > 0) {
      blocks.push(currentList);
    }
    currentList = null;
  };

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    const listMatch = matchListItem(trimmed);
    if (listMatch) {
      flushParagraph();
      const targetType = listMatch.ordered ? 'ordered-list' : 'bullet-list';
      if (!currentList || currentList.type !== targetType) {
        flushList();
        currentList = { type: targetType, items: [] };
      }
      currentList.items.push(listMatch.text);
      continue;
    }

    // Continuation line for an active list item or standalone paragraph
    if (currentList && !matchHeadingLine(trimmed)) {
      const lastIdx = currentList.items.length - 1;
      currentList.items[lastIdx] = `${currentList.items[lastIdx]} ${trimmed}`.trim();
      continue;
    }

    flushList();
    currentParagraph.push(trimmed);
  }

  flushParagraph();
  flushList();

  return blocks;
}

/**
 * Deduplicates list items & paragraphs inside and across sections while cleaning repeated labels,
 * and coalesces consecutive lists of the same type after merging duplicate section headings.
 */
function cleanAndDeduplicateSectionBlocks(blocks, seenGlobally) {
  const cleanedBlocks = [];

  for (const block of blocks) {
    if (block.type === 'ordered-list' || block.type === 'bullet-list') {
      const prefixCleaned = cleanRepeatedItemPrefixes(block.items);
      const uniqueItems = [];
      for (const item of prefixCleaned) {
        const trimmed = item.trim();
        if (!trimmed) continue;
        const norm = normalizeForDedup(trimmed);
        if (!norm || seenGlobally.has(norm)) continue;
        seenGlobally.add(norm);
        uniqueItems.push(trimmed);
      }
      if (uniqueItems.length > 0) {
        const prevBlock = cleanedBlocks[cleanedBlocks.length - 1];
        if (prevBlock && prevBlock.type === block.type) {
          prevBlock.items.push(...uniqueItems);
        } else {
          cleanedBlocks.push({ type: block.type, items: uniqueItems });
        }
      }
    } else if (block.type === 'paragraph') {
      const trimmed = (block.text || '').trim();
      if (!trimmed) continue;
      const norm = normalizeForDedup(trimmed);
      if (!norm || seenGlobally.has(norm)) continue;
      seenGlobally.add(norm);
      cleanedBlocks.push({ type: 'paragraph', text: trimmed });
    }
  }

  return cleanedBlocks;
}

/**
 * Parses an AdvisoryAgent Markdown response string into clean, deduplicated,
 * canonical structured sections in logical order.
 */
export function parseAdvisoryMarkdownResponse(rawText, language = 'en') {
  const text = String(rawText || '').trim();
  if (!text) return [];

  const isKn = String(language || 'en').toLowerCase().startsWith('kn');
  const lines = text.split(/\r?\n/);

  // 1. Group raw lines by detected section heading
  const rawSections = [];
  let active = null;

  for (const line of lines) {
    const heading = matchHeadingLine(line);
    if (heading) {
      if (active) {
        rawSections.push(active);
      }
      const key = classifySectionHeading(heading);
      active = {
        key,
        rawHeading: heading,
        lines: [],
      };
    } else {
      if (!active) {
        active = {
          key: 'overview',
          rawHeading: '',
          lines: [],
        };
      }
      active.lines.push(line);
    }
  }
  if (active) {
    rawSections.push(active);
  }

  // 2. Merge sections that resolve to the same canonical key (eliminates duplicate headings)
  const mergedMap = new Map();
  for (const sec of rawSections) {
    const blocks = parseSectionBlocks(sec.lines);
    if (blocks.length === 0) continue;

    if (!mergedMap.has(sec.key)) {
      const meta = SECTION_METADATA[sec.key] || SECTION_METADATA.general;
      const title =
        sec.key === 'general' && sec.rawHeading
          ? sec.rawHeading
          : isKn
          ? meta.titleKn
          : meta.titleEn;

      mergedMap.set(sec.key, {
        key: sec.key,
        icon: meta.icon,
        title,
        variant: meta.variant,
        blocks: [...blocks],
      });
    } else {
      mergedMap.get(sec.key).blocks.push(...blocks);
    }
  }

  // 3. Deduplicate items/paragraphs, strip repeated prefixes, and drop empty sections
  const seenGlobally = new Set();
  const orderedSections = [];

  const sortedKeys = Array.from(mergedMap.keys()).sort((a, b) => {
    const idxA = CANONICAL_SECTION_ORDER.indexOf(a);
    const idxB = CANONICAL_SECTION_ORDER.indexOf(b);
    return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
  });

  for (const key of sortedKeys) {
    const section = mergedMap.get(key);
    const cleanedBlocks = cleanAndDeduplicateSectionBlocks(section.blocks, seenGlobally);
    if (cleanedBlocks.length > 0) {
      orderedSections.push({
        ...section,
        blocks: cleanedBlocks,
      });
    }
  }

  return orderedSections;
}

/**
 * Converts a string or array field into clean non-empty items.
 */
function normalizeAdvisoryFieldToList(value) {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.map((item) => String(item || '').trim()).filter(Boolean);
  }
  const str = String(value).trim();
  return str ? [str] : [];
}

/**
 * Organizes a structured `advisory` payload (from LiveDiagnosis pipeline / AdvisoryAgent.get_advisory)
 * into the canonical structured sections, omitting any empty sections.
 */
export function buildStructuredAdvisorySections(advisory, options = {}) {
  if (!advisory || typeof advisory !== 'object') return [];

  const lang = options.language || 'en';
  const isKn = String(lang).toLowerCase().startsWith('kn');
  const cropName = options.crop || advisory.crop_localized || advisory.crop || '';
  const diseaseName = options.disease || advisory.disease_localized || advisory.disease || '';
  const pathogen = (advisory.pathogen || '').trim();
  const summary = (advisory.summary || '').trim();

  const sections = [];
  const seenGlobally = new Set();

  const pushSection = (key, blocks) => {
    const cleaned = cleanAndDeduplicateSectionBlocks(blocks, seenGlobally);
    if (cleaned.length === 0) return;
    const meta = SECTION_METADATA[key] || SECTION_METADATA.general;
    sections.push({
      key,
      icon: meta.icon,
      title: isKn ? meta.titleKn : meta.titleEn,
      variant: meta.variant,
      blocks: cleaned,
    });
  };

  // 1. Disease Overview (only actual returned metadata; never invent fields)
  const overviewLines = [];
  if (summary) {
    overviewLines.push({ type: 'paragraph', text: summary });
  } else if (cropName && diseaseName) {
    const overviewLine = isKn
      ? `ಬೆಳೆ: **${cropName}** • ಸ್ಥಿತಿ: **${diseaseName}**`
      : `Crop: **${cropName}** • Diagnosis: **${diseaseName}**`;
    overviewLines.push({ type: 'paragraph', text: overviewLine });
  }
  if (pathogen) {
    const pathogenLine = isKn ? `ರೋಗಾಣು: **${pathogen}**` : `Causal Pathogen: **${pathogen}**`;
    overviewLines.push({ type: 'paragraph', text: pathogenLine });
  }
  if (advisory.source_institution) {
    const sourceLine = isKn
      ? `ಅಧಿಕೃತ ಮೂಲ: ${advisory.source_institution}`
      : `Verified Extension Source: ${advisory.source_institution}`;
    overviewLines.push({ type: 'paragraph', text: sourceLine });
  }
  pushSection('overview', overviewLines);

  // 2. Causes and Pathogen
  const causesList = normalizeAdvisoryFieldToList(advisory.causes_and_conditions);
  if (causesList.length > 0) {
    pushSection(
      'causes_pathogen',
      causesList.length > 1
        ? [{ type: 'ordered-list', items: causesList }]
        : [{ type: 'paragraph', text: causesList[0] }]
    );
  }

  // 3. Spread and Transmission
  const spreadList = normalizeAdvisoryFieldToList(advisory.spread_and_transmission);
  if (spreadList.length > 0) {
    pushSection(
      'spread',
      spreadList.length > 1
        ? [{ type: 'ordered-list', items: spreadList }]
        : [{ type: 'paragraph', text: spreadList[0] }]
    );
  }

  // 4. Symptoms
  const symptomsList = normalizeAdvisoryFieldToList(advisory.symptoms);
  if (symptomsList.length > 0) {
    pushSection('symptoms', [{ type: 'ordered-list', items: symptomsList }]);
  }

  // 5. Disease Management
  const mgmtList = normalizeAdvisoryFieldToList(advisory.cultural_management);
  if (mgmtList.length > 0) {
    pushSection('management', [{ type: 'ordered-list', items: mgmtList }]);
  }

  // 6. Organic Remedies
  const organicList = normalizeAdvisoryFieldToList(advisory.organic_biological_methods);
  if (organicList.length > 0) {
    pushSection('organic', [{ type: 'ordered-list', items: organicList }]);
  }

  // 7. Prevention
  const preventionList = normalizeAdvisoryFieldToList(advisory.preventative_measures);
  if (preventionList.length > 0) {
    pushSection('prevention', [{ type: 'ordered-list', items: preventionList }]);
  }

  // 8. Expert Guidance (KVK)
  const kvkText = (advisory.expert_consultation_guidance || '').trim();
  if (kvkText) {
    pushSection('kvk', [{ type: 'paragraph', text: kvkText }]);
  }

  // 9. Safety Warning
  const safetyText = (advisory.safety_notice_localized || advisory.safety_notice || '').trim();
  if (safetyText) {
    pushSection('safety_warning', [{ type: 'paragraph', text: safetyText }]);
  }

  return sections;
}

/**
 * Safely parses inline Markdown into typed tokens for pure JSX rendering.
 * Never outputs raw HTML strings. Supports **bold**, __bold__, *italic*, `code`, and [text](https://...).
 */
export function parseInlineMarkdownTokens(rawText) {
  const input = String(rawText || '');
  if (!input) return [];

  // Highlight a clean lead-in label (e.g. "Causal Pathogen: ...") when not already marked bold
  let normalized = input;
  if (!normalized.includes('**')) {
    const labelMatch = normalized.match(/^([^:：\n]{2,42}[:：])\s+(.+)$/);
    if (labelMatch && !/^https?:/i.test(labelMatch[1])) {
      normalized = `**${labelMatch[1]}** ${labelMatch[2]}`;
    }
  }

  const tokens = [];
  const tokenRegex =
    /(\*\*[^*\n]+?\*\*|__[^_\n]+?__|`[^`\n]+?`|\[[^\]\n]+?\]\(https?:\/\/[^\s)]+\)|\*[^*\n]+?\*)/g;

  let lastIndex = 0;
  let match;

  while ((match = tokenRegex.exec(normalized)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({
        type: 'text',
        text: normalized.slice(lastIndex, match.index).replace(/\*\*/g, ''),
      });
    }

    const raw = match[0];
    if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push({ type: 'bold', text: raw.slice(2, -2) });
    } else if (raw.startsWith('__') && raw.endsWith('__')) {
      tokens.push({ type: 'bold', text: raw.slice(2, -2) });
    } else if (raw.startsWith('`') && raw.endsWith('`')) {
      tokens.push({ type: 'code', text: raw.slice(1, -1) });
    } else if (raw.startsWith('[') && raw.includes('](') && raw.endsWith(')')) {
      const splitIdx = raw.indexOf('](');
      const label = raw.slice(1, splitIdx);
      const href = raw.slice(splitIdx + 2, -1);
      tokens.push({ type: 'link', text: label, href });
    } else if (raw.startsWith('*') && raw.endsWith('*')) {
      tokens.push({ type: 'italic', text: raw.slice(1, -1) });
    } else {
      tokens.push({ type: 'text', text: raw });
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < normalized.length) {
    tokens.push({
      type: 'text',
      text: normalized.slice(lastIndex).replace(/\*\*/g, ''),
    });
  }

  return tokens;
}

/**
 * Strips all Markdown syntax and formatting artifacts for clean Web Speech TTS reading.
 */
export function sanitizeMarkdownForSpeech(rawText, language = 'en') {
  const text = String(rawText || '').trim();
  if (!text) return '';

  // Try structured parse first so speech matches cleaned, deduplicated sections
  const sections = parseAdvisoryMarkdownResponse(text, language);
  if (sections.length > 0) {
    const speechParts = [];
    for (const sec of sections) {
      const heading = sec.title.replace(/[.!?]+$/, '');
      if (heading) {
        speechParts.push(`${heading}.`);
      }
      for (const block of sec.blocks) {
        if (block.type === 'paragraph') {
          const cleanP = stripRawMarkdownSymbols(block.text);
          if (cleanP) {
            speechParts.push(/[.!?]$/.test(cleanP) ? cleanP : `${cleanP}.`);
          }
        } else if (block.type === 'ordered-list' || block.type === 'bullet-list') {
          block.items.forEach((item, idx) => {
            const cleanItem = stripRawMarkdownSymbols(item);
            if (cleanItem) {
              const sentence = block.type === 'ordered-list' ? `${idx + 1}. ${cleanItem}` : cleanItem;
              speechParts.push(/[.!?]$/.test(sentence) ? sentence : `${sentence}.`);
            }
          });
        }
      }
    }
    return speechParts.join(' ').replace(/\s+/g, ' ').trim();
  }

  return stripRawMarkdownSymbols(text);
}

/**
 * Plain regex cleanup removing any Markdown formatting characters.
 */
export function stripRawMarkdownSymbols(rawText) {
  if (!rawText) return '';
  return String(rawText)
    .replace(/\[([^\]\n]+)\]\(https?:\/\/[^\s)]+\)/g, '$1')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/`([^`\n]+)`/g, '$1')
    .replace(/^#+\s+/gm, '')
    .replace(/^\s*[•\-*]\s+/gm, '')
    .replace(/\[(.*?)\]/g, '$1')
    .replace(/\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
