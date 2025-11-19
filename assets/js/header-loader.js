// Header loader function
function loadHeader() {
    fetch('./header.html')
        .then(response => response.text())
        .then(data => {
            document.getElementById('header-placeholder').innerHTML = data;
            // Set active menu item based on current page
            setActiveMenuItem();
        })
        .catch(error => {
            console.error('Error loading header:', error);
        });
}

// Function to set active menu item
function setActiveMenuItem() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const menuItems = document.querySelectorAll('.nav-menu a, .canvas-menu a');
    
    menuItems.forEach(item => {
        const href = item.getAttribute('href');
        if (href && (href.includes(currentPage) || (currentPage === '' && href.includes('index.html')))) {
            item.parentElement.classList.add('active');
        }
    });
}

// Load header when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    loadHeader();
});
