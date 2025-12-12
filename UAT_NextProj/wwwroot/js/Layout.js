$(document).ready(function () {
    const navItems = document.querySelectorAll(".navmenu a");

    // Function to remove active class from all nav items
    function removeActiveClass() {
        navItems.forEach(item => item.classList.remove("active"));
    }

    // Function to show the loading spinner
    function showLoadingSpinner() {
        $('#loading-spinner').show();
    }

    // Function to hide the loading spinner
    function hideLoadingSpinner() {
        $('#loading-spinner').hide();
    }

    // Function to add active class to the clicked nav item
    navItems.forEach(item => {
        item.addEventListener("click", function (event) {
            removeActiveClass();
            this.classList.add("active");

            // Optionally, store the active state in local storage to persist after page reload
            localStorage.setItem('activeNavItem', this.id);

            // Show loading spinner
            showLoadingSpinner();
        });
    });

    // On page load, check for active nav item in local storage and set it
    const activeNavItemId = localStorage.getItem('activeNavItem');
    if (activeNavItemId) {
        removeActiveClass();
        const activeNavItem = document.getElementById(activeNavItemId);
        if (activeNavItem) {
            activeNavItem.classList.add("active");
        }
    } else {
        // If no active item is found in local storage, set the first nav item as active by default
        if (navItems.length > 0) {
            navItems[0].classList.add("active");
        }
    }

    // Hide the loading spinner once the page is fully loaded
    $(window).on('load', function () {
        hideLoadingSpinner();
    });
    
});
