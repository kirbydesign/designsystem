/** Returns a function that restores scrolling. */
export function blockScroll(document: Document): () => void {
  const root = document.documentElement;
  const previousOverflow = root.style.overflow;
  root.style.overflow = 'hidden';

  return () => {
    root.style.overflow = previousOverflow;
  };
}
