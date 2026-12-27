/* ==========================================================================
   ZeroSum — #lesson/<id> navigation helpers.
   A locked lesson shows the preview card; an unlocked one opens the player.
   Opening pushes a history entry tagged { lessonRoute: true } so that closing
   the card goes "back" to where the learner was (or to #journey when the card
   was opened from a pasted link / refresh).
   ========================================================================== */

export function lessonHash(lessonId: string): string {
  return `#lesson/${encodeURIComponent(lessonId)}`;
}

export function openLessonRoute(lessonId: string, options: { replace?: boolean } = {}): void {
  const next = lessonHash(lessonId);
  if (window.location.hash !== next) {
    if (options.replace) window.history.replaceState({ lessonRoute: true }, "", next);
    else window.history.pushState({ lessonRoute: true }, "", next);
  }
  // pushState does not fire "hashchange"; the app listens to it to decide
  // between the lesson player (unlocked) and the preview card (locked).
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

export function closeLessonPreviewRoute(): void {
  const state = window.history.state as { lessonRoute?: boolean } | null;
  if (state?.lessonRoute) window.history.back();
  else window.location.replace("#journey");
}
