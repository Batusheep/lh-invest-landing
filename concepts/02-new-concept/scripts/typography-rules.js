import Typograf from 'typograf';

// An explicit list avoids binding every short Russian word (e.g. «мы», «он»).
Typograf.setData({ 'ru/shortWord': 'а|без|безо|в|во|да|для|до|за|и|из|изо|из-за|из-под|или|к|ко|на|над|надо|не|ни|но|о|об|обо|от|ото|по|под|подо|при|про|с|со|у' });
const tp = new Typograf({ locale: 'ru' });
tp.disableRule('*');
tp.enableRule('common/nbsp/afterShortWordByList');
tp.enableRule('ru/nbsp/beforeParticle');

// Return edits in ORIGINAL offsets so inline markup and event handlers survive.
export function getSpaceEdits(text) {
  const gaps = [];
  let normalized = '', end = 0;
  for (const match of text.matchAll(/[ \t\r\n\f]+/g)) {
    normalized += text.slice(end, match.index);
    gaps.push({ index: normalized.length, start: match.index, end: match.index + match[0].length });
    normalized += ' ';
    end = match.index + match[0].length;
  }
  normalized += text.slice(end);
  // The sentinel lets beforeParticle handle a particle at the end of a block.
  const formatted = tp.execute(normalized + ' ').slice(0, -1);
  // Typograf also understands HTML entities; never apply shifted offsets to DOM text.
  if (formatted.length !== normalized.length) return [];
  for (let i = 0; i < normalized.length; i++) {
    if (formatted[i] !== normalized[i] && !(normalized[i] === ' ' && formatted[i] === '\u00a0')) return [];
  }
  return gaps.filter(gap => formatted[gap.index] === '\u00a0');
}

export function typographNodes(nodes) {
  const original = nodes.map(node => node.data);
  const edits = getSpaceEdits(original.join(''));
  let offset = 0;
  nodes.forEach((node, index) => {
    const text = original[index], limit = offset + text.length;
    let result = text;
    for (let i = edits.length - 1; i >= 0; i--) {
      const edit = edits[i];
      if (edit.start >= limit || edit.end <= offset) continue;
      const start = Math.max(edit.start, offset) - offset;
      const end = Math.min(edit.end, limit) - offset;
      result = result.slice(0, start) + (edit.start >= offset ? '\u00a0' : '') + result.slice(end);
    }
    if (result !== text) node.data = result;
    offset = limit;
  });
}
