import { buildResumeDocument } from './resumeDocument';

const exporters = {
  pdf: () => import('./exportPdf'),
  docx: () => import('./exportWord'),
};

export async function downloadResume(resume, format) {
  const model = buildResumeDocument(resume);
  const title = model.title.replace(/\p{C}/gu, '').replace(/[<>:"/\\|?*]/g, '-').slice(0, 100).trim() || 'Resume';
  const { createFile } = await exporters[format]();
  const file = await createFile(model);
  const link = document.createElement('a');
  const url = URL.createObjectURL(file);
  link.href = url;
  link.download = title + ' - ' + model.layout.name + '.' + format;
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
}
