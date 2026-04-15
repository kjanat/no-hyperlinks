const page = document.body.dataset.page;

if (page) {
	for (const link of document.querySelectorAll('.site-nav a')) {
		const href = link.getAttribute('href') ?? '';
		const active = (page === 'home' && (href === '/' || href === 'index.html'))
			|| href === `/${page}`
			|| href === `${page}.html`;
		if (active) {
			link.setAttribute('aria-current', 'page');
		}
	}
}
