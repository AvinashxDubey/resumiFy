export const letterWidth = 612;
export const letterHeight = 792;

export const resumeLayouts = {
  classic: {
    name: 'Classic',
    serif: true,
    accent: '#823b2b',
    ruleColor: '#b4725f',
    titleColor: '#2d231e',
    alignment: 'left',
    sectionRule: 'top',
    marginX: 49,
    marginY: 48,
    nameSize: 33,
    bodySize: 11,
    sectionSize: 9.5,
    sectionGap: 13,
    entryGap: 7,
  },
  modern: {
    name: 'Modern',
    serif: false,
    accent: '#244e71',
    ruleColor: '#91acc3',
    titleColor: '#193854',
    alignment: 'center',
    sectionRule: 'bottom',
    marginX: 53,
    marginY: 52,
    nameSize: 34,
    bodySize: 10.7,
    sectionSize: 10.3,
    sectionGap: 14,
    entryGap: 8,
  },
  compact: {
    name: 'Compact',
    serif: false,
    accent: '#242424',
    titleColor: '#161616',
    alignment: 'left',
    sectionRule: 'none',
    marginX: 42,
    marginY: 39,
    nameSize: 27,
    bodySize: 10.3,
    sectionSize: 9.7,
    sectionGap: 9,
    entryGap: 5,
  },
};

export function resumeLayoutId(value) {
  return typeof value === 'string' && Object.hasOwn(resumeLayouts, value) ? value : 'classic';
}
