import type { MouseEvent } from 'react';

export function scrollToSection(id: string) {
  const cleanId = id.replace(/^#/, '');
  if (cleanId === 'top') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    document.getElementById(cleanId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  if (window.location.hash) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
}

export function onSectionClick(id: string, callback?: () => void) {
  return (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    callback?.();
    scrollToSection(id);
  };
}
