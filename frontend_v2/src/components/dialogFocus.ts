// React 19 ref cleanup follows the actual mount/unmount, including exit animations.
export function dialogFocus(dialog: HTMLElement | null) {
  if (!dialog) return;
  const trigger = document.activeElement;
  const previousOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  dialog.tabIndex = -1;

  const controls = () => Array.from(dialog.querySelectorAll<HTMLElement>(
    'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]'
  )).filter(el => el.tabIndex >= 0 && el.getClientRects().length > 0);

  const trap = (event: KeyboardEvent) => {
    if (event.key !== 'Tab') return;
    const items = controls();
    const first = items[0] || dialog;
    const last = items.at(-1) || dialog;
    const active = document.activeElement;
    if (active === dialog || !dialog.contains(active) || active === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  };
  document.addEventListener('keydown', trap, true);
  dialog.focus({ preventScroll: true });
  return () => {
    document.removeEventListener('keydown', trap, true);
    document.body.style.overflow = previousOverflow;
    if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
  };
}
