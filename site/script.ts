const pageMap: Record<string, string> = {
	home: '/',
	spec: '/spec',
	adopt: '/adopt',
	faq: '/faq',
};

const currentPage = document.body.dataset.page;
const currentHref = currentPage ? pageMap[currentPage] : undefined;

if (currentHref) {
	for (const link of document.querySelectorAll('.site-nav a')) {
		if (link.getAttribute('href') === currentHref) {
			link.setAttribute('aria-current', 'page');
		}
	}
}
