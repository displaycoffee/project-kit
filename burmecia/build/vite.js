/* Shared Vite helpers from @displaycoffee/common, so projects only need @displaycoffee/burmecia */
export { cssTarget, tokensWatch } from '@displaycoffee/common/vite';

/* Get the route folder a file belongs to, skipping (group) folders, e.g. routes/page-two/index.lazy.tsx is page-two */
export const getRouteName = (filePath) => {
	if (!filePath) return null;
	const segments = filePath.replace(/\\/g, '/').split('/');
	const routesIndex = segments.lastIndexOf('routes');

	if (routesIndex == -1) return null;
	const routeSegments = segments.slice(routesIndex + 1, -1).filter((segment) => !segment.startsWith('('));

	return routeSegments.length != 0 ? routeSegments[routeSegments.length - 1] : 'index';
};

/* Name CSS by route (styles.page-two.[hash].css) and other assets by their own name */
export const assetFileNames = (file) => {
	if (file.name.includes('.css')) {
		const routeName = file.name == 'index.css' ? getRouteName(file.originalFileNames?.[0]) : file.name.replace(/\.css$/, '');
		const stem = routeName ? `.${routeName.toLowerCase()}` : '';
		return `assets/[ext]/styles${stem}.[hash].css`;
	} else {
		return `assets/[ext]/[name].[hash].[ext]`;
	}
};

/* Name route chunks by route instead of index (bundle.page-two.lazy.[hash].js) */
export const chunkFileNames = (file) => {
	const isGenericName = file.name == 'index' || file.name == 'index.lazy';
	const routeName = isGenericName ? getRouteName(file.facadeModuleId) : null;
	const suffix = file.name.endsWith('.lazy') ? '.lazy' : '';
	return `assets/js/bundle.${(routeName ?? file.name).toLowerCase()}${routeName ? suffix : ''}.[hash].js`;
};

export const entryFileNames = () => {
	return `assets/js/bundle.[hash].js`;
};
