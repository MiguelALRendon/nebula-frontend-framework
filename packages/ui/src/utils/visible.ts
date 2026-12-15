export function isVisible(element: HTMLElement): boolean {
  return !element.closest('[hidden],[inert]') && element.checkVisibility({ visibilityProperty: true })
}
