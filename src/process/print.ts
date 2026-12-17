/**
 * Print mode for the PDF: /process?print lays the page out as the printed document (landscape pages,
 * no app chrome, videos as stills with their links, animations in their finished state).
 * Generate the PDF with headless Chrome from that URL; see public/process-media/README.md.
 */
export const PRINT = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('print');

if (PRINT) document.documentElement.classList.add('process-print');
