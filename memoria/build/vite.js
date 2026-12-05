/* Shared Vite helpers from @displaycoffee/common, so projects only need @displaycoffee/memoria */
export { cssTarget, tokensWatch } from '@displaycoffee/common/vite';

/* Name CSS by file (styles.[name].[hash].css, or styles.[hash].css for index.css) and other assets by their own name */
export const assetFileNames = (file) => {
	if (file.name.includes('.css')) {
		const stem = file.name == 'index.css' ? `` : `.${file.name.toLowerCase().replace(/\.css$/, '')}`;
		return `assets/[ext]/styles${stem}.[hash].css`;
	} else {
		return `assets/[ext]/[name].[hash].[ext]`;
	}
};

/* Name chunks bundle.[name].[hash].js */
export const chunkFileNames = (file) => {
	return `assets/js/bundle.${file.name.toLowerCase()}.[hash].js`;
};

/* Name the entry bundle bundle.[hash].js */
export const entryFileNames = () => {
	return `assets/js/bundle.[hash].js`;
};
