/* Packages */
import type { Route } from 'next';
import type { MouseEvent, RefObject } from 'react';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { usePathname, useRouter } from 'next/navigation';

/* Scripts */
import { utilsBrowser } from '@displaycoffee/common/utils';

/* Shared hooks from @displaycoffee/common, so projects only need @displaycoffee/alexandria */
export * from '@displaycoffee/common/hooks';

/* Hooks for Next.js (App Router) client components */
export const useAvailableMinHeight = (ref: RefObject<HTMLElement | null>) => {
	// main persists across routes, so a stale min-height can hold it at the old size and mask
	// the resize from ResizeObserver. Re-run on pathname change to force a fresh measurement.
	const pathname = usePathname();

	// Reserves the viewport space around this element (see utilsBrowser.setAvailableMinHeight)
	useLayoutEffect(() => {
		const element = ref.current;
		if (!element) return;

		return utilsBrowser.setAvailableMinHeight(element);
	}, [ref, pathname]);
};

/* Variables for useBodyClass */
const bodyPrefix = 'page-';

export const useBodyClass = (defaultPrefix: string) => {
	// Adds a page-* class to body for the current route, e.g. /some/path becomes page-some-path
	const pathname = usePathname();

	useEffect(() => {
		// Replace any body prefix, remove first slash, and replace any other slash with hyphen
		const page = pathname.replace(bodyPrefix, '').replace(/\/+$/, '').replace('/', '').replace(/\//g, '-');
		const className = `${bodyPrefix}${page || defaultPrefix}`;

		// Add new body class, and remove it again when the route changes or the component unmounts
		document.body.classList.add(className);
		return () => document.body.classList.remove(className);
	}, [pathname, defaultPrefix]);
};

type ViewTransitionOptions = {
	name?: string; // the view-transition-name to style with ::view-transition-*(name)
	selector?: string; // the element that transitions (the first match)
};

export const useViewTransition = (options: ViewTransitionOptions = {}) => {
	// Custom hook to use View Transitions API
	// Note: transitions .content as page-content by default, or another element (e.g. part of a page that changes with state)
	const { name = 'page-content', selector = '.content' } = options;
	const router = useRouter();
	const pathname = usePathname();

	// router.push() can't be awaited, so resolve navigation once the new pathname has rendered
	const resolveNavigation = useRef<(() => void) | null>(null);

	useLayoutEffect(() => {
		resolveNavigation.current?.();
		resolveNavigation.current = null;
	}, [pathname]);

	// The component that started the navigation can unmount before the pathname effect runs (e.g. a link in the page content, or in a route group layout when moving between groups)
	// Note: it unmounts as the new page commits, so the navigation is done by then (without this, the transition waits for the 2 second cap)
	useLayoutEffect(() => {
		return () => {
			resolveNavigation.current?.();
			resolveNavigation.current = null;
		};
	}, []);

	// Note: pass null for e when there's no click to read (e.g. a state update at the end of a form action)
	return (e: MouseEvent<HTMLElement> | null, target: Route | (() => void)) => {
		const isUrl = typeof target === 'string';

		if (!document.startViewTransition || e?.ctrlKey || e?.metaKey || e?.shiftKey || (isUrl && target === pathname)) {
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
					// Wait for the new page to render before the transition captures it
					// Note: capped in case the pathname never changes (e.g. only the query or hash differs)
					if (isUrl) {
						await Promise.race([
							new Promise<void>((resolve) => {
								resolveNavigation.current = resolve;
								router.push(target);
							}),
							new Promise((resolve) => setTimeout(resolve, 2000)),
						]);
					} else {
						flushSync(() => target());
					}

					// The update can swap the element for a new one (e.g. moving between route groups swaps the group layout, or a keyed component remounts), which needs the name too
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
