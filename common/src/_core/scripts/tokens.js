/* Get the family a src token belongs to: the first word after src- (e.g. src-header-bold-italic is header, src-buttons is buttons) */
/* Note: so family names are one word, and the rest of the key is its bold / italic variant */
const getFamilyKey = (srcKey) => srcKey.replace('src-', '').split('-')[0];

/* Build fallback font families */
/* Note: fallback tokens are optional, so a project without them gets an empty list */
export const getFallbacks = (themeJson) => {
	const json = themeJson.fallback ?? {};
	const keys = Object.keys(json).filter((key) => key.startsWith('src-'));

	return keys.map((fallback) => {
		const key = getFamilyKey(fallback);

		return {
			family: json[`name-${key}`],
			size: json[`size-${key}`],
			src: json[fallback],
		};
	});
};

/* Build favicons */
/* Note: favicon tokens are optional, so a project without them gets an empty list */
export const getFavicons = (themeJson) => {
	const json = themeJson.favicon ?? {};
	const keys = Object.keys(json).filter((key) => key.startsWith('src-'));

	/* Not every favicon has head / manifest / purpose / sizes tokens, so these return a fallback when a token is missing */
	const getBoolean = (name) => json[name] === true;
	const getString = (name) => {
		const value = json[name];
		return typeof value === 'string' ? value : undefined;
	};

	return keys.map((favicon) => {
		const current = getString(favicon) ?? '';
		const key = favicon.replace('src-', '');
		const size = getString(`size-${key}`) ?? '';

		// Set type attribute
		let type = 'image/png';
		if (current.includes('.svg')) {
			type = 'image/svg+xml';
		} else if (current.includes('.ico')) {
			type = 'image/x-icon';
		}

		return {
			isHead: getBoolean(`head-${key}`),
			isManifest: getBoolean(`manifest-${key}`),
			purpose: getString(`purpose-${key}`) ?? 'any',
			rel: current.includes('apple-touch-icon') ? 'apple-touch-icon' : 'icon',
			src: current,
			size: size,
			sizes: getString(`sizes-${key}`) ?? size,
			type: type,
		};
	});
};

/* Build font families */
/* Note: font tokens are optional, so a project without them gets an empty list */
export const getFonts = (themeJson) => {
	const json = themeJson.font ?? {};
	const keys = Object.keys(json).filter((key) => key.startsWith('src-'));

	// Preload tokens (e.g. font.preload.header-bold) replace the default preloads, so only the files set to true are preloaded
	const hasPreloadTokens = Object.keys(json).some((key) => key.startsWith('preload-'));

	/* Get a token as a string (src and name tokens are always strings) */
	const getString = (name) => {
		const value = json[name];
		return typeof value === 'string' ? value : '';
	};

	return keys.map((font) => {
		const current = getString(font).trim();
		const key = getFamilyKey(font);
		const isBold = font.includes('bold');
		const srcSplit = current.split('.');

		// A weight in the file name (e.g. commit-mono-200.woff2 or commit-mono-200-italic.woff2) sets the font-face weight
		// Note: files without one use 700 for bold keys and 400 for the rest
		const weightMatch = current.match(/-(\d{3})(?:-italic)?\.\w+$/);
		const weight = weightMatch ? Number(weightMatch[1]) : isBold ? 700 : 400;

		// Fonts can be files or already installed on the device (e.g. local('Courier New'))
		const isLocal = current.startsWith('local(');

		// Without preload tokens, preload the first file each family needs: the non-italic file matching the header weight token for headers, and the base file (e.g. src-body or src-buttons) for every other family
		// Note: local fonts aren't downloaded, so they're never preloaded
		const isDefaultPreload = key === 'header' ? !font.includes('italic') && weight === json['weight-header'] : font === `src-${key}`;
		const isPreload = !isLocal && (hasPreloadTokens ? json[font.replace('src-', 'preload-')] === true : isDefaultPreload);

		return {
			display: 'swap',
			ext: isLocal ? '' : srcSplit[srcSplit.length - 1],
			family: getString(`name-${key}`),
			isLocal: isLocal,
			isPreload: isPreload,
			src: current,
			style: font.includes('italic') ? 'italic' : 'normal',
			weight: weight,
		};
	});
};

/* Build project settings */
/* Note: setting tokens are optional, so a project without them gets the defaults (light theme that follows the OS) */
export const getSettings = (themeJson) => {
	const json = themeJson.setting ?? {};
	const defaultTheme = json['theme-default'] === 'dark' ? 'dark' : 'light';

	return {
		theme: {
			default: defaultTheme,
			alternate: defaultTheme === 'dark' ? 'light' : 'dark',
			system: json['theme-system'] !== false,
		},
	};
};
