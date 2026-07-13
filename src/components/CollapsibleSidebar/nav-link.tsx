import type { ComponentPropsWithoutRef, ElementType } from 'react'
import type { LinkComponent } from './types'

/**
 * Internal helper that renders a nav link with a swappable element. The default
 * `<a>` receives `href={url}`; any custom `linkComponent` (e.g. a router `Link`)
 * receives `to={url}`. Extra props (including those injected by `asChild`/`Slot`)
 * are forwarded to the rendered element. Not part of the public barrel.
 */
export function NavLink({
  linkComponent,
  url,
  children,
  ...props
}: {
  linkComponent?: LinkComponent
  url: string
} & ComponentPropsWithoutRef<'a'>) {
  const Comp = (linkComponent ?? 'a') as ElementType
  const linkProps =
    linkComponent && linkComponent !== 'a' ? { to: url } : { href: url }

  return (
    <Comp {...linkProps} {...props}>
      {children}
    </Comp>
  )
}
