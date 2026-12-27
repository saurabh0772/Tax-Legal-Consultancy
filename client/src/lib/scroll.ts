import type { MouseEvent } from 'react';

const CONTENT_TARGETS: Record<string, string> = {
  services: 'services-content',
  entities: 'entities-content',
  process: 'process-content',
  team: 'team-content',
  insights: 'insights-content',
  faq: 'faq-content',
  contact: 'contact-content',
};

export function scrollToSection(id: string) {
  const cleanId = id.replace(/^#/, '');

  if (cleanId === 'top') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    const preferredId = CONTENT_TARGETS[cleanId];
    const target =
      (preferredId ? document.getElementById(preferredId) : null) ||
      document.getElementById(cleanId);

    if (target) {
      const headerEl = document.querySelector('header');
      const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 104;
      const gap = window.innerWidth >= 1024 ? 20 : 14;
      const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerHeight - gap);
      window.scrollTo({ top, behavior: 'smooth' });
    }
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
