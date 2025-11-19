// Component Loader for pages in assets/pages/
// This script handles header and footer loading for pages in subdirectories

class ComponentLoader {
    constructor() {
        this.loadHeader();
        this.loadFooter();
    }

    // Header loader function for pages in assets/pages/
    async loadHeader() {
        try {
            const response = await fetch('../components/header.html');
            const data = await response.text();
            const headerElement = document.getElementById('header-placeholder');
            if (headerElement) {
                headerElement.innerHTML = data;
                // Fix navigation paths for sub pages
                this.fixNavigationPaths(true);
                // Set active menu item AFTER header is loaded and paths are fixed
                setTimeout(() => {
                    this.setActiveNavigation();
                }, 200);
            }
        } catch (error) {
            console.error('Error loading header:', error);
        }
    }

    // Footer loader function for pages in assets/pages/
    async loadFooter() {
        try {
            const response = await fetch('../components/footer.html');
            const data = await response.text();
            const footerElement = document.getElementById('footer-placeholder');
            if (footerElement) {
                footerElement.innerHTML = data;
                // Ensure footer links have correct paths on sub pages
                this.fixNavigationPaths(true);
            }
        } catch (error) {
            console.error('Error loading footer:', error);
        }
    }

        // Function to fix navigation paths for subpages
    fixNavigationPaths() {
        // Fix navigation links in header and footer
        const menuItems = document.querySelectorAll('.nav-menu a[data-root-page], .canvas-menu a[data-root-page], .nav-menu a[data-sub-page], .canvas-menu a[data-sub-page], .fs-widget a[data-root-page], .fs-widget a[data-sub-page], .fw-recent a[data-sub-page], .fa-logo a[data-root-page]');
        
        menuItems.forEach(item => {
            const href = item.getAttribute('href');
            const isRootPage = item.hasAttribute('data-root-page');
            const isSubPageLink = item.hasAttribute('data-sub-page');
            
            // Only process links that start with ./ and haven't been processed yet
            if (href && href.startsWith('./') && !href.includes('../../')) {
                if (isRootPage) {
                    // Links to root pages need ../../ prefix
                    const newPath = href.replace('./', '../../');
                    item.setAttribute('href', newPath);
                }
                // Sub-page links stay as ./ (same level)
            }
        });

        // Fix logo paths in both header and footer
        const logoImgs = document.querySelectorAll('img[data-logo-img]');
        logoImgs.forEach(logoImg => {
            const logoSrc = logoImg.getAttribute('src');
            // Only process if not already processed
            if (logoSrc && logoSrc.startsWith('assets/')) {
                // For sub pages, logo needs ../ prefix
                const newLogoPath = logoSrc.replace('assets/', '../');
                logoImg.setAttribute('src', newLogoPath);
            }
        });

        // Highlight current page in navigation
        this.setActiveNavigation();
    }

    // Function to set active menu item
    setActiveNavigation() {
        // Get current page name
        const currentPage = window.location.pathname.split('/').pop();
        
        // Remove active class from all menu items
        document.querySelectorAll('.nav-menu li.active, .canvas-menu li.active').forEach(li => li.classList.remove('active'));

        // Helper to mark active inside a container (prefer desktop first)
        const markActiveIn = (containerSelector) => {
            let selectors = [];
            if (!currentPage || currentPage === 'index.html') {
                selectors = [
                    `${containerSelector} a[href="./index.html"]`,
                    `${containerSelector} a[href="index.html"]`,
                    `${containerSelector} a[href$="/index.html"]`
                ];
            } else {
                selectors = [
                    `${containerSelector} a[href$="./${currentPage}"]`,  // ./class-details.html
                    `${containerSelector} a[href$="/${currentPage}"]`,   // ../pages/class-details.html
                    `${containerSelector} a[href$="${currentPage}"]`    // class-details.html
                ];
            }
            const matches = selectors.flatMap(sel => Array.from(document.querySelectorAll(sel)));
            matches.forEach(a => a.closest('li')?.classList.add('active'));
        };

        // Prefer marking in the visible desktop nav, then offcanvas
        markActiveIn('.nav-menu');
        markActiveIn('.canvas-menu');
    }
}

// Initialize component loader when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    const loader = new ComponentLoader();
    
    // Backup: Set active navigation again after everything is loaded
    window.addEventListener('load', function() {
        setTimeout(() => {
            loader.setActiveNavigation();
        }, 500);
    });
});
