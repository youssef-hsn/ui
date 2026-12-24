import { expect, waitFor, within } from 'storybook/test'

/** Queries for UI that Radix portals out of the story canvas into `document.body`. */
export function portal(canvasElement: HTMLElement) {
  return within(canvasElement.ownerDocument.body)
}

/** Waits until every Radix popover has unmounted, so Radix's `aria-hidden` on the page is gone. */
export async function waitForPopoverToClose(canvasElement: HTMLElement) {
  await waitFor(() =>
    expect(canvasElement.ownerDocument.querySelector('[data-slot="popover-content"]')).toBeNull(),
  )
}

/** Waits until every Radix menu has unmounted, so Radix's `aria-hidden` on the page is gone. */
export async function waitForMenuToClose(canvasElement: HTMLElement) {
  await waitFor(() =>
    expect(canvasElement.ownerDocument.querySelector('[data-slot="dropdown-menu-content"]')).toBeNull(),
  )
}
