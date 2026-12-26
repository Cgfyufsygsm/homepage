const sectionOrder = ['news', 'publications', 'internship', 'background', 'projects', 'cv'];

export function getSections(flags = {}) {
  return sectionOrder.filter((id) => {
    if (id === 'background') {
      return ['education', 'service', 'awards'].some((key) => flags[key] !== false);
    }
    return flags[id] !== false;
  });
}
