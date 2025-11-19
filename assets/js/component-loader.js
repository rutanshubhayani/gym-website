// Combined Header and Footer Loader
// This single script handles both header and footer loading

class ComponentLoader {
    constructor() {
        this.loadHeader();
        this.loadFooter();
    }

    // Header loader function
    async loadHeader() {
        try {
            const response = await fetch('./assets/components/header.html');
            const data = await response.text();
            const headerElement = document.getElementById('header-placeholder');
            if (headerElement) {
                headerElement.innerHTML = data;
                // Fix navigation paths for root pages
                this.fixNavigationPaths(false);
                // Set active menu item AFTER header is loaded and paths are fixed
                setTimeout(() => {
                    this.setActiveNavigation();
                }, 200);
            }
        } catch (error) {
            console.error('Error loading header:', error);
        }
    }

    // Footer loader function
    async loadFooter() {
        try {
            const response = await fetch('./assets/components/footer.html');
            const data = await response.text();
            const footerElement = document.getElementById('footer-placeholder');
            if (footerElement) {
                footerElement.innerHTML = data;
                // Ensure footer links have correct paths on root pages
                this.fixNavigationPaths(false);
            }
        } catch (error) {
            console.error('Error loading footer:', error);
        }
    }

        // Function to fix navigation paths based on current location
    fixNavigationPaths(isSubPage = false) {
        // Fix navigation links in header and footer
        const menuItems = document.querySelectorAll('.nav-menu a[data-root-page], .canvas-menu a[data-root-page], .nav-menu a[data-sub-page], .canvas-menu a[data-sub-page], .fs-widget a[data-root-page], .fs-widget a[data-sub-page], .fw-recent a[data-sub-page], .fa-logo a[data-root-page]');
        
        menuItems.forEach(item => {
            const href = item.getAttribute('href');
            const isRootPage = item.hasAttribute('data-root-page');
            const isSubPageLink = item.hasAttribute('data-sub-page');
            
            // Only process links that start with ./ and haven't been processed yet
            if (href && href.startsWith('./') && !href.includes('assets/pages/') && !href.includes('../../')) {
                if (isSubPage) {
                    // For pages in assets/pages/ folder
                    if (isRootPage) {
                        // Links to root pages need ../../ prefix
                        const newPath = href.replace('./', '../../');
                        item.setAttribute('href', newPath);
                    }
                    // Sub-page links stay as ./ (same level)
                } else {
                    // For root pages
                    if (isSubPageLink) {
                        // Links to sub pages need assets/pages/ prefix
                        const newPath = href.replace('./', './assets/pages/');
                        item.setAttribute('href', newPath);
                    }
                    // Root page links stay as ./ 
                }
            }
        });

        // Fix logo paths in both header and footer
        const logoImgs = document.querySelectorAll('img[data-logo-img]');
        logoImgs.forEach(logoImg => {
            const logoSrc = logoImg.getAttribute('src');
            // Only process if not already processed
            if (logoSrc && logoSrc.startsWith('assets/') && !logoSrc.startsWith('../')) {
                if (isSubPage) {
                    // For sub pages, logo needs ../ prefix
                    const newLogoPath = logoSrc.replace('assets/', '../');
                    logoImg.setAttribute('src', newLogoPath);
                }
                // For root pages, logo path stays as assets/img/logo.png
            }
        });
    }

    // Function to set active menu item for root pages
    setActiveNavigation() {
        // Get current page name
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        
        // Remove active class from all menu items
        document.querySelectorAll('.nav-menu li.active, .canvas-menu li.active').forEach(li => li.classList.remove('active'));

        // Helper to mark active inside a container (prefer desktop first)
        const markActiveIn = (containerSelector) => {
            let selectors = [];
            if (currentPage === 'index.html' || currentPage === '') {
                selectors = [
                    `${containerSelector} a[href="./index.html"]`,
                    `${containerSelector} a[href="index.html"]`,
                    `${containerSelector} a[href$="/index.html"]`
                ];
            } else {
                selectors = [
                    `${containerSelector} a[href$="./${currentPage}"]`,
                    `${containerSelector} a[href$="/${currentPage}"]`,
                    `${containerSelector} a[href$="${currentPage}"]`
                ];
            }
            const matches = selectors.flatMap(sel => Array.from(document.querySelectorAll(sel)));
            matches.forEach(a => a.closest('li')?.classList.add('active'));
        };

        // Prefer marking in the visible desktop nav, then offcanvas
        markActiveIn('.nav-menu');
        markActiveIn('.canvas-menu');
    }

    // Function to set active menu item
    setActiveMenuItem() {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        const menuItems = document.querySelectorAll('.nav-menu a, .canvas-menu a');
        
        menuItems.forEach(item => {
            const href = item.getAttribute('href');
            if (href && (href.includes(currentPage) || (currentPage === '' && href.includes('index.html')))) {
                item.parentElement.classList.add('active');
            }
        });
    }
}

// Load components when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    const loader = new ComponentLoader();
    
    // Backup: Set active navigation again after everything is loaded
    window.addEventListener('load', function() {
        setTimeout(() => {
            loader.setActiveNavigation();
        }, 500);
    });
});
