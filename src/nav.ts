import { useEffect, useState } from 'react';

/** The page lives on its own path so it can be linked to directly. */
export const PROCESS_PATH = '/process';

export function isProcessPath(path: string) {
  return path.replace(/\/+$/, '') === PROCESS_PATH;
}

/** Move to another in-app path without reloading (keeps the player and collection state alive). */
export function navigate(path: string) {
  if (window.location.pathname === path) return;
  window.history.pushState(null, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo(0, 0);
}

export function usePath() {
  const [path, setPath] = useState(() => window.location.pathname);
  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  return path;
}

/** A plain link that navigates in-app on a normal click (cmd/ctrl-click still opens a new tab). */
export function linkProps(path: string) {
  return {
    href: path,
    onClick: (e: { metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; button: number; preventDefault: () => void }) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      navigate(path);
    },
  };
}
