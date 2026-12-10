// One date format everywhere (cards, articles, goals): "22 Apr 2026"
export const formatDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

// Machine-readable date for <time dateTime>
export const isoDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};

// Posts are numbered like pieces of a set, oldest first: #01, #02, ...
// Returns a map storyId -> "#06"
export const numberPosts = (stories = []) => {
  const ordered = [...stories].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  const width = Math.max(2, String(ordered.length).length);
  return ordered.reduce((map, story, i) => {
    map[story._id] = `#${String(i + 1).padStart(width, '0')}`;
    return map;
  }, {});
};
