/* Packages */
import type { MouseEvent, RefObject } from 'react';
import { useEffect, useLayoutEffect } from 'react';
import { flushSync } from 'react-dom';
import { useLocation, useNavigate } from '@tanstack/react-router';

/* Scripts */
import { utilsBrowser } from '@displaycoffee/common/utils';

/* Shared hooks from @displaycoffee/common, so projects only need @displaycoffee/burmecia */
export * from '@displaycoffee/common/hooks';

/* Hooks for TanStack Router */
export const useAvailableMinHeight = (ref: RefObject<HTMLElement | null>) => {
	// main persists across routes, so a stale min-height can hold it at the old size and mask
	// the resize from ResizeObserver. Re-run on pathname change to force a fresh measurement.
	const location = useLocation();

	// Reserves the viewport space around this element (see utilsBrowser.setAvailableMinHeight)
	useLayoutEffect(() => {
		const element = ref.current;
		if (!element) return;

		return utilsBrowser.setAvailableMinHeight(element);
	}, [ref, location.pathname]);
};

/* Variables for useBodyClass */
const bodyPrefix = 'page-';

export const useBodyClass = (defaultPrefix: string) => {
	// Adds a page-* class to body for the current route, e.g. /some/path becomes page-some-path
	const location = useLocation();

	useEffect(() => {
		// Replace any body prefix, remove first slash, and replace any other slash with hyphen
		const page = location.pathname.replace(bodyPrefix, '').replace(/\/+$/, '').replace('/', '').replace(/\//g, '-');
		const className = `${bodyPrefix}${page || defaultPrefix}`;

		// Add new body class, and remove it again when the route changes or the component unmounts
		document.body.classList.add(className);
		return () => document.body.classList.remove(className);
	}, [location.pathname, defaultPrefix]);
};

type ViewTransitionOptions = {
	name?: string; // the view-transition-name to style with ::view-transition-*(name)
	selector?: string; // the element that transitions (the first match)
};

export const useViewTransition = (options: ViewTransitionOptions = {}) => {
	// Custom hook to use View Transitions API
	// Note: transitions .content as page-content by default, or another element (e.g. part of a page that changes with state)
	const { name = 'page-content', selector = '.content' } = options;
	const navigate = useNavigate();
	const location = useLocation();

	// Note: pass null for e when there's no click to read (e.g. a state update at the end of a form action)
	return (e: MouseEvent<HTMLElement> | null, target: string | (() => void)) => {
		const isUrl = typeof target === 'string';

		if (!document.startViewTransition || e?.ctrlKey || e?.metaKey || e?.shiftKey || (isUrl && target === location.pathname)) {
			// Skip the transition, but still run a state update (a link navigates on its own once the click isn't prevented)
			if (!isUrl) target();
			return false;
		} else {
			e?.preventDefault();

			const contentEl = document.querySelector<HTMLElement>(selector);
			if (contentEl) contentEl.style.viewTransitionName = name;
			let newContentEl: HTMLElement | null = null;

			void document
				.startViewTransition(async () => {
					// navigate() is async even for loaded routes, so wait for it to resolve (after the new page renders)
					if (isUrl) {
						await navigate({ href: target });
					} else {
						flushSync(() => target());
					}

					// The update can swap the element for a new one (e.g. a keyed component remounts), which needs the name too
					// Note: without it, the old snapshot has nothing to transition to and the element swaps instantly
					newContentEl = document.querySelector<HTMLElement>(selector);
					if (newContentEl && newContentEl !== contentEl) newContentEl.style.viewTransitionName = name;

					// Wait for visible images that haven't loaded, so the content doesn't change size mid-transition
					const pendingImages = [...document.querySelectorAll<HTMLImageElement>(`${selector} img`)].filter((img) => {
						return !img.complete && img.getBoundingClientRect().top < window.innerHeight;
					});
					pendingImages.forEach((img) => {
						img.loading = 'eager'; // Lazy images may not start loading while rendering is paused for the transition
					});

					// Cap the wait so a slow image can't stall the transition
					await Promise.race([
						Promise.all(pendingImages.map((img) => img.decode().catch(() => undefined))),
						new Promise((resolve) => setTimeout(resolve, 300)),
					]);
				})
				.finished.finally(() => {
					if (contentEl) contentEl.style.viewTransitionName = '';
					if (newContentEl) newContentEl.style.viewTransitionName = '';
				});
		}
	};
};
