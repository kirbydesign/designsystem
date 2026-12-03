/**
 * Stops the page from scrolling, e.g. behind a modal overlay. Returns a function that lets it
 * scroll again.
 */
export function blockScroll(document: Document): () => void {
  const root = document.documentElement;
  const previousOverflow = root.style.overflow;
  root.style.overflow = 'hidden';

  return () => {
    root.style.overflow = previousOverflow;
  };
}
