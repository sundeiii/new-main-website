// The secret theme's cookie: tells the server this browser unlocked it, so /api/site/aboutAlt
// answers (see src/routes/api/site/[key].ts). Browser only.
export function rememberUnlock() {
	document.cookie = `site-extra=1; path=/; max-age=31536000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
}
