import pdfMake from 'pdfmake/build/pdfmake.js';
import fonts from 'pdfmake/build/vfs_fonts.js';
import times from 'pdfmake/build/standard-fonts/Times.js';
import { letterWidth } from './resumeLayouts';

pdfMake.addVirtualFileSystem(fonts);
pdfMake.addFontContainer(times);
pdfMake.addFonts({
  Roboto: {
    normal: 'Roboto-Regular.ttf',
    bold: 'Roboto-Medium.ttf',
    italics: 'Roboto-Italic.ttf',
    bolditalics: 'Roboto-MediumItalic.ttf',
  },
  Times: {
    normal: 'Times-Roman',
    bold: 'Times-Bold',
    italics: 'Times-Italic',
    bolditalics: 'Times-BoldItalic',
  },
});

function pdfBlocks(block, layout, top = 0) {
  switch (block.type) {
    case 'entry': {
      const heading = block.date
        ? {
          columns: [
            { text: block.title, bold: true, width: '*' },
            { text: block.date, width: 105, alignment: 'right', fontSize: layout.bodySize - 1.4, color: '#54504b' },
          ],
          columnGap: 12,
        }
        : { text: block.title, bold: true };
      const content = [
        ...((block.title || block.date) ? [{ ...heading, headlineLevel: 2 }] : []),
        ...(block.subtitle ? [{ text: block.subtitle }] : []),
        ...block.blocks.flatMap((item) => pdfBlocks(item, layout)),
      ];
      if (content.length) content[0].margin = [0, top, 0, 0];
      return content;
    }
    case 'bullets':
      return [{ ul: [...block.items], margin: [0, top + 3, 0, 0] }];
    case 'link':
      return [{ text: block.text, link: block.url, decoration: 'underline', color: layout.accent, margin: [0, top + 3, 0, 0] }];
    default:
      return [{ text: block.text, margin: [0, top, 0, 0] }];
  }
}

export function createFile(resume) {
  const { title, name, contact, layout, sections } = resume;
  const contentWidth = letterWidth - 2 * layout.marginX;
  const rule = () => ({
    canvas: [{ type: 'line', x1: 0, y1: 0, x2: contentWidth, y2: 0, lineWidth: 0.7, lineColor: layout.ruleColor }],
    margin: layout.sectionRule === 'top' ? [0, 0, 0, 4] : [0, 3, 0, 0],
  });

  const content = [
    { text: name, fontSize: layout.nameSize, bold: !layout.serif, color: layout.titleColor, alignment: layout.alignment, headlineLevel: 1 },
    ...(contact ? [{
      text: contact, font: 'Roboto', color: '#514b44', fontSize: layout.bodySize - 1,
      alignment: layout.alignment, margin: [0, 3, 0, 0],
    }] : []),
    ...sections.flatMap((section) => {
      const heading = {
        text: section.title.toUpperCase(),
        font: 'Roboto',
        bold: true,
        color: layout.accent,
        fontSize: layout.sectionSize,
      };
      return [
        {
          stack: [
            ...(layout.sectionRule === 'top' ? [rule()] : []),
            heading,
            ...(layout.sectionRule === 'bottom' ? [rule()] : []),
          ],
          headlineLevel: 1,
          unbreakable: true,
          margin: [0, layout.sectionGap, 0, 5],
        },
        ...section.blocks.flatMap((block, index) => pdfBlocks(block, layout, index > 0 ? layout.entryGap : 0)),
      ];
    }),
  ];

  return pdfMake.createPdf({
    pageSize: 'LETTER',
    pageMargins: [layout.marginX, layout.marginY, layout.marginX, layout.marginY],
    info: { title, author: name },
    defaultStyle: { font: layout.serif ? 'Times' : 'Roboto', fontSize: layout.bodySize, lineHeight: 1.14, color: '#24221e' },
    content,
    pageBreakBefore(node, page) {
      return node.headlineLevel > 0
        && page.getFollowingNodesOnPage().length === 0
        && page.getNodesOnNextPage().length > 0;
    },
  }).getBlob();
}
