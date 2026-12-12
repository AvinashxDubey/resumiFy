import {
  AlignmentType, BorderStyle, Document, ExternalHyperlink, HeadingLevel,
  Packer, Paragraph, Tab, TabStopType, TextRun,
} from 'docx';
import { letterHeight, letterWidth } from './resumeLayouts';

const twips = (points) => Math.round(points * 20);
const halfPoints = (points) => Math.round(points * 2);
const hex = (color) => color.slice(1).toUpperCase();

function runs(text, options = {}) {
  return text.split(/\r?\n/).map((line, index) => new TextRun({
    ...options, text: line, break: index ? 1 : undefined,
  }));
}

function wordBlocks(block, layout, before = 0) {
  const spacing = { before: twips(before), after: 0 };
  switch (block.type) {
    case 'entry': {
      const children = runs(block.title, { bold: true });
      const width = twips(letterWidth - 2 * layout.marginX);
      if (block.date) {
        children.push(new TextRun({
          children: [new Tab(), block.date],
          color: '54504B',
          size: halfPoints(layout.bodySize - 1.4),
        }));
      }
      return [
        ...((block.title || block.date) ? [new Paragraph({
          children, spacing,
          tabStops: [{ type: TabStopType.RIGHT, position: width }],
          keepNext: Boolean(block.subtitle || block.blocks.length),
        })] : []),
        ...(block.subtitle ? [new Paragraph({
          children: runs(block.subtitle), keepNext: Boolean(block.blocks.length),
          spacing: block.title || block.date ? undefined : spacing,
        })] : []),
        ...block.blocks.flatMap((item, index) => wordBlocks(
          item, layout, !block.title && !block.date && !block.subtitle && index === 0 ? before : 0,
        )),
      ];
    }
    case 'bullets':
      return block.items.map((item, index) => new Paragraph({
        bullet: { level: 0 }, spacing: { before: index === 0 ? twips(before + 3) : 0, after: 0 },
        children: runs(item),
      }));
    case 'link':
      return [new Paragraph({
        spacing: { before: twips(before + 3), after: 0 },
        children: [new ExternalHyperlink({
          link: block.url,
          children: runs(block.text, { color: hex(layout.accent), underline: {} }),
        })],
      })];
    default:
      return [new Paragraph({ children: runs(block.text), spacing })];
  }
}

export function createFile(resume) {
  const { title, name, contact, layout, sections } = resume;
  const font = layout.serif ? 'Times New Roman' : 'Arial';
  const alignment = layout.alignment === 'center' ? AlignmentType.CENTER : AlignmentType.LEFT;
  const spacing = { after: 0, line: 272 };
  const marginX = twips(layout.marginX);
  const marginY = twips(layout.marginY);
  const border = layout.sectionRule === 'none' ? undefined : {
    [layout.sectionRule]: { style: BorderStyle.SINGLE, color: hex(layout.ruleColor), size: 6, space: 4 },
  };

  const children = [
    new Paragraph({
      heading: HeadingLevel.TITLE, alignment, keepNext: Boolean(contact || sections.length),
      spacing: { before: 0, after: 0 },
      children: runs(name, { font, bold: !layout.serif, size: halfPoints(layout.nameSize), color: hex(layout.titleColor) }),
    }),
    ...(contact ? [new Paragraph({
      alignment, keepNext: Boolean(sections.length), spacing: { ...spacing, before: twips(3) },
      children: runs(contact, { font: 'Arial', size: halfPoints(layout.bodySize - 1), color: '514B44' }),
    })] : []),
    ...sections.flatMap((section) => [
      new Paragraph({
        heading: HeadingLevel.HEADING_1, keepNext: true, border,
        spacing: { before: twips(layout.sectionGap), after: twips(5) },
        children: runs(section.title.toUpperCase(), {
          font: 'Arial', bold: true, size: halfPoints(layout.sectionSize), color: hex(layout.accent),
        }),
      }),
      ...section.blocks.flatMap((block, index) => wordBlocks(block, layout, index > 0 ? layout.entryGap : 0)),
    ]),
  ];

  return Packer.toBlob(new Document({
    title,
    creator: name,
    styles: {
      default: {
        document: { run: { font, size: halfPoints(layout.bodySize), color: '24221E' }, paragraph: { spacing } },
        title: { paragraph: { spacing: { before: 0, after: 0 } } },
        heading1: { paragraph: { spacing } },
      },
    },
    sections: [{
      properties: {
        page: {
          size: { width: twips(letterWidth), height: twips(letterHeight) },
          margin: { left: marginX, right: marginX, top: marginY, bottom: marginY },
        },
      },
      children,
    }],
  }));
}
