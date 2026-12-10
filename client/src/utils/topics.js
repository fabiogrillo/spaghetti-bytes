// Topic families: the three topic colours of the building-block set.
//
// Tags are free text written in the editor ("MachineLearning" and
// "Machine Learning" both exist), so they are normalised and mapped to one of
// three families. A family always has the same colour, everywhere: a tag's
// colour carries meaning, never its position in a list. Red is not a topic
// colour: it is reserved for actions.

export const FAMILIES = {
  ai: { id: 'ai', label: 'AI & ML', color: 'yellow', className: 'sb-topic-yellow' },
  data: { id: 'data', label: 'Data & Infra', color: 'blue', className: 'sb-topic-blue' },
  craft: { id: 'craft', label: 'Craft & Career', color: 'green', className: 'sb-topic-green' },
};

// Normalised tag -> family. Add new tags here as posts introduce them.
const KNOWN = {
  ai: [
    'ai', 'llm', 'llms', 'ollama', 'machinelearning', 'machinelearningalgorithms',
    'opensourceai', 'localllms', 'aiinfrastructure', 'aidevelopment', 'deeplearning',
    'nlp', 'genai', 'rag', 'agents',
  ],
  data: [
    'data', 'datascience', 'datasciencebasics', 'learningdatascience', 'datascienceresources',
    'dataengineering', 'docker', 'mongodb', 'database', 'databases', 'sql', 'python',
    'kubernetes', 'devops', 'cloud', 'infrastructure', 'backend',
  ],
  craft: [
    'learning', 'softwareengineering', 'careergrowth', 'personalgrowth', 'projectmanagement',
    'bookreview', 'beginnerguide', 'career', 'productivity', 'webdevelopment', 'react',
    'javascript', 'opinion',
  ],
};

const LOOKUP = Object.entries(KNOWN).reduce((map, [family, tags]) => {
  tags.forEach((tag) => { map[tag] = family; });
  return map;
}, {});

const FAMILY_IDS = Object.keys(FAMILIES);

export const normalizeTag = (tag) => String(tag || '').toLowerCase().replace(/[^a-z0-9]/g, '');

// Unknown tags get a stable family from a small string hash, so they keep
// their colour across pages and visits.
const hashFamily = (key) => {
  let h = 0;
  for (let i = 0; i < key.length; i += 1) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return FAMILY_IDS[h % FAMILY_IDS.length];
};

export const tagFamily = (tag) => {
  const key = normalizeTag(tag);
  return FAMILIES[LOOKUP[key] || hashFamily(key)];
};

// A post's family: the most common known family among its tags, ties going to
// the earliest tag. Posts with no known tag fall back to their first tag.
export const postFamily = (tags = []) => {
  const counts = {};
  let first = null;
  tags.forEach((tag) => {
    const family = LOOKUP[normalizeTag(tag)];
    if (!family) return;
    counts[family] = (counts[family] || 0) + 1;
    if (!first) first = family;
  });
  const ranked = Object.keys(counts).sort((a, b) => counts[b] - counts[a] || (a === first ? -1 : b === first ? 1 : 0));
  if (ranked.length) return FAMILIES[ranked[0]];
  return tags.length ? tagFamily(tags[0]) : FAMILIES.craft;
};
