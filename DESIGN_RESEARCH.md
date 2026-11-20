# Design decisions and primary references

This update addresses the supplied screenshots without changing the AMPEC backend business rules. It is not a WCAG conformance certification or a performance benchmark.

## Tooltip placement

A fixed, viewport-clamped wrapper determines position; a separate inner element handles the animation. This avoids combining CSS centering transforms with animation transforms on the same element. Tooltips appear on hover/keyboard focus, can be dismissed with Escape, and are connected using aria-describedby. Modal opening focuses the dialog, not its close button.

Reference: W3C WAI-ARIA Authoring Practices, Tooltip Pattern.
https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/

## Focus and selects

The input wrapper owns the rounded border/focus indication. The nested native input no longer draws another rectangular outline. Visible keyboard focus is retained. Select-only comboboxes use keyboard navigation, an active option, Escape dismissal, and a viewport-aware listbox rather than relying on unstyleable operating-system option panels.

References:
https://developer.mozilla.org/en-US/docs/Web/CSS/:focus-visible
https://www.w3.org/WAI/ARIA/apg/patterns/combobox/

## Dimensional effects without blurred text

Raised edges, gradients, and directional shadows create a consistent depth hierarchy. Entry animations use small transforms and opacity and finish at an untransformed rest state. Pointer lighting is updated through requestAnimationFrame and CSS variables, without React state updates for every pointer movement. No continuous WebGL scene, scroll-wheel interception, or blanket blur filter was introduced. Minimal disables decorative movement; system reduced-motion preferences also override it.

References:
https://web.dev/articles/animations-guide
https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion

## Responsive map and reflow

The map viewport has one bounded responsive height; the old fixed-height ancestor is removed so attribution and metadata are not clipped. Grid columns use minmax(0, ...) and become a vertical layout before they overflow. The map itself remains a normal embedded map rather than a tilted bitmap. Natural page scrolling and essential short-screen sidebar/modal scrolling are preserved instead of hiding content to remove scrollbars. Layout tests at narrow CSS widths are reported separately from native browser zoom, which was not directly tested.

Reference:
https://www.w3.org/WAI/WCAG22/Understanding/reflow.html

## Persistence and failure handling

Guest form drafts are session-scoped and explicitly clearable. Remember Me retains persistent token storage only when selected, while the backend controls expiry and revocation. A network or server failure during refresh is not treated as proof that credentials are invalid. The application retries safely and avoids rendering protected pages before successful revalidation. Application code never saves a password. This preserves the existing token architecture; it does not claim to replace a separate backend/session security review.

Reference:
https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API
