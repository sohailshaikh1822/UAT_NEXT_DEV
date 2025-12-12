$(document).ready(function () {


    //var currentPage = 1;
    //var itemsPerPage = 7;
    //var allTestCases = [];
    const addRowButton = $('#addRowButton');
    const newTestCasesTable = $('#newTestCasesTable tbody');


    // Event listener to remove validation message when clicking on the input field
    $(document).on('focus', 'input[name="name[]"]', function () {
        const nameInput = $(this);
        nameInput.next('.validation-message-container').remove();
        nameInput.removeClass('input-error');
    });
   
    // Bind the click event to the image with id "rotatable-image"
    $('#rotatable-image').on('click', toggleProperty);

    var isRotated = true;

    function toggleProperty() {
        const property = document.getElementById('property-collapsed');
        const image = document.getElementById('rotatable-image');
        const tableTc = document.getElementById('existingTestCasesInnerTable');
        let rotation = 180;
        rotation = (rotation + 90) % 360;

        if (isRotated) {
            // Restore the image to its original form (0 degrees rotation)
            image.style.transform = 'rotate(0deg)';
            property.style.display = "flex";

            //if (tableTc)
            //    tableTc.style.maxHeight = 'calc(100vh - 530px)';

        } else {
            // Rotate the image by 90 degrees
            image.style.transform = 'rotate(180deg)';
            // Expand the sidebar
            property.style.display = "none";
            //if (tableTc)
            //    tableTc.style.maxHeight = 'calc(100vh - 320px)';
        }

        isRotated = !isRotated;
    }


    $('#gridContainerExistingTestCases').on('click', '.unlinkRowButton', function (e) {
        console.log("called unlink function");
        e.preventDefault();
        e.stopPropagation();

       
        var $button = $(this);
        var tcID = $button.data("testcaseid");
        var reqID = $('#reqId').val(); // Retrieve the value from the hidden input
        console.log(tcID, reqID);
        // Position the popup using a wrapper or relative container
      

    });
    function showModal(message) {
        $('#modalMessage').text(message);
        $('#myModal').show();
    }

    $('#okButton').on('click', function () {
        $('#myModal').hide();
    });

    function showLoadingSpinner() {
        $('#loading-spinner').show();
    }

    // Hide loading spinner
    function hideLoadingSpinner() {
        $('#loading-spinner').hide();
    }


    const supportingTextWrapper = document.querySelector('.supporting-text-wrapper');
    const supportingText = document.querySelector('.supporting-text');
    const selectedTextDiv = document.querySelector('.req-name-tooltip');

    // Show full text on hover
    supportingTextWrapper.addEventListener('mouseover', function () {
        const fullText = supportingText.textContent;

        // Only display if the text is valid
        if (fullText && fullText !== "") {
            selectedTextDiv.textContent = fullText;

            // Dynamically position the tooltip div below the supporting-text element
            const rect = supportingText.getBoundingClientRect();

            selectedTextDiv.style.left = `${rect.left}px`; // Adjust the X position (if necessary)
            selectedTextDiv.style.top = `${rect.bottom - 120}px`; // Position the tooltip below the text

            // Show the tooltip
            // Add the 'visible' class to show the tooltip
            selectedTextDiv.classList.add('visible');
            selectedTextDiv.style.display = "block";
            //selectedTextDiv.style.opacity = 1;
        }
    });

    // Hide tooltip when mouse leaves
    supportingTextWrapper.addEventListener('mouseout', function () {
        selectedTextDiv.style.display = "none";
        selectedTextDiv.textContent = ""; // Clear the text when not hovering
        selectedTextDiv.classList.remove('visible');
        //selectedTextDiv.style.opacity = 0;
    });



    const tooltip = document.querySelector('.selected-name');

    // Get all testlistcell2 elements to apply hover effect
    const testlistCells = document.querySelectorAll('.table-name');

    testlistCells.forEach(cell => {
        const textElement = cell.querySelector('.element-verify-the'); // Text inside each cell

        // Show full text on hover
        cell.addEventListener('mouseover', function () {
            const fullText = textElement.textContent;

            // Only display if the text is valid
            if (fullText && fullText !== "") {
                tooltip.textContent = fullText;

                // Dynamically position the tooltip div below the text element
                const rect = cell.getBoundingClientRect();
                const frame2Rect = document.querySelector('.frame-4').getBoundingClientRect();

                // Calculate the scroll offset relative to the .frame-2 container (not the window)
                let scrollTop = document.querySelector('.frame-4').scrollTop;

                // Check if frame-7 is visible
                const frame7 = document.querySelector('.frame-7');
                const propertiesDiv = frame7 && frame7.style.display !== 'none' ? frame7.offsetHeight+17 : 0;

                tooltip.style.left = `${rect.left - 148}px`; // Adjust tooltip X position
                tooltip.style.top = `${rect.bottom - frame2Rect.top + scrollTop - propertiesDiv - 105}px`; // Position below the cell

                // Add the 'visible' class to show the tooltip
                tooltip.classList.add('visible');
            }
        });

        // Hide tooltip when mouse leaves the cell
        cell.addEventListener('mouseout', function () {
            tooltip.classList.remove('visible');
            tooltip.textContent = ""; // Clear the text when not hovering
        });
    });

});