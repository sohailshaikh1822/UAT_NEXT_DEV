

$(document).ready(function () {
    updateArrowState();



    //tinymce.init({
    //    selector: "#description",
    //    license_key: 'gpl',
    //    width: 850,
    //    height: 300,
    //    plugins: [
    //        //   "advlist",
    //           "autolink",
    //           "link",
    //        //   "image",
    //        //   "lists",
    //        //   "charmap",
    //        //   "preview",
    //        //   "anchor",
    //        //   "pagebreak",
    //        //   "searchreplace",
    //        //   "wordcount",
    //        //   "visualblocks",
    //        "code",
    //        //"fullscreen",
    //        "insertdatetime",
    //        "media",
    //        "table",
    //        "emoticons",
    //        //"template",
    //        "codesample",
    //    ],
    //    toolbar:
    //        " fontfamily fontsize styles  bold italic underline strikethrough  bullist numlist outdent indent alignleft aligncenter alignright alignjustify " +
    //        " forecolor backcolor link code table  ",
    //    menu: {
    //        favs: {
    //            title: "menu",
    //            items: "code visualaid | searchreplace | emoticons",
    //        },
    //    },
    //    menubar: "favs file edit view insert format tools table",
    //    content_style:
    //        "body{font-family:Arial, Helvetica Neue, sans-serif; font-weight: 400; font-size:12px}",
    //});

    $('#rotatable-image').on('click', toggleProperty);

    let isRotate = false;
    function toggleProperty() {
        const property = document.getElementById('property-collapsed');
        const image = document.getElementById('rotatable-image');
        let rotation = 0;
        rotation = (rotation + 90) % 360;
        if (isRotate) {
            // Restore the image to its original form (0 degrees rotation)
            image.style.transform = 'rotate(0deg)';
        } else {
            // Rotate the image by 90 degrees
            image.style.transform = 'rotate(180deg)';
        }
        if (property.style.display !== "none") {
            // Collapse the sidebar
            property.style.display = "none";
        } else {
            // Expand the sidebar
            property.style.display = "flex";
        }
        isRotate = !isRotate;
    }
    $('#addtestStep').click(function () {
        $('#newTestStepsModal').addClass('show');
    });

    $('#closeModal').click(function () {

        $('#addCalledTestcaseSearchMessageLabel').text("");
        $('#newTestStepsModal').removeClass('show');
    });

    $(window).click(function (event) {
        if (event.target.id === 'newTestStepsModal') {
            $('#newTestStepsModal').removeClass('show');
        }
    });
    $('#discardButton').click(function () {
        // Remove new rows
        $('#existing-steps .new-row').remove();

        // Clear fields of existing rows
        $('#existing-steps tr').not('.new-row').each(function () {
            var uatCategorySelect = $(this).find('select');
            var stepDescriptionInput = $(this).find('input[type="text"]').eq(0);
            var expectedResultInput = $(this).find('input[type="text"]').eq(1);

            uatCategorySelect.val('');
            stepDescriptionInput.val('');
            expectedResultInput.val('');
        });

        updateStepNumbers();
    });
    function updateStepNumbers() {
        $('#existing-steps tr').each(function (index, row) {
            $(row).find('td:first').text(index + 1);
        });
    }

    $('#addcalledTestCase').on('click', function () {
        $('#addCalledTestCaseModal').show();
    });

    // Get the elements
    const searchButton = $('#searchTCButton');
    const searchInput = $('#searchInputTCModal');
    const validationMessage = $('#validationMessage'); // Element to display validation messages

    // Function to perform the search
    async function searchTestCases() {
        debugger;

        validationMessage.text(''); // Clear any previous validation messages
        $('#searchResults').html('');
        let query = searchInput.val().trim();

        console.log('Search Input Value:', query);

        // Validation check 1: Empty query
        if (query === "") {
            //showModal('Please enter a test case ID to search');
            displayNonApiBlankResults("Please enter a test case ID to search");
            return;
        }

        // Convert query to uppercase if it starts with "tc-"
        //if (query.startsWith('tc-')) {
            query = query.toUpperCase();
        //}

        // Validation check 2: Must start with "tc-" or "TC-"
        if (!query.startsWith('TC-')) {
            //showModal('Please enter a valid Test case Id');
            displayNonApiBlankResults("Please enter a valid Test case Id");
            return;
        }
        ;
        try {

            $('#defectSearchScrollableContainer').empty();
            // Show loading spinner
            renderRowsForLoading();
            const response = await fetch(`/AuthorUAT/SearchTestCases?query=${encodeURIComponent(query)}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            console.log("response: ", response);
            if (response.status === 404) {
                displayApiBlankResults("No matching records found");
                // Show loading spinner
                //removeLoader();
                return;
            }

            if (response.status === 500) {
                displayApiBlankResults("No matching records found");
                //removeLoader();
                return;
            }

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const result = await response.json();
            ;
            console.log('Search Results:', result);


            // Validation check 3: Check if test case is found (result is not null)
            if (result != null) {
                displayResults(result);
                //removeLoader();
            }
            else {
                displayApiBlankResults("No matching records found");
                //removeLoader();
                return;
            }


        } catch (error) {
            console.error('Error fetching search results:', error);
            displayApiBlankResults("No matching records found");
            //removeLoader();

        }
    }

    // Event listener for the search button
    searchButton.on('click', searchTestCases);

    // Function to display the search results
    function displayResults(result) {
        //debugger;
        //$('.defect-modal-header-2').show();
        $('#addCalledTestcaseSearchMessageLabel').text("");
        var tableRow = '<div class="defect-modal-row">' +
            '<div class="defect-modal-cell defect-row-id"><div class="defect-modal-text-wrapper-3">' + result.pid + '</div></div>' +
            '<div class="defect-modal-cell defect-row-summary"><div class="defect-modal-text-wrapper-3 summary-word-wrap">' + result.name + '</div></div>' +
            '</div>';

        //Clear the existing rows to show only single result at a time ( note: multiple results can not be displayed)
        $('#defectSearchScrollableContainer').empty();
        // Append cells to each column
        $('#defectSearchScrollableContainer').append(tableRow);
        $('.defect-modal-row:last').on('click', function () {

            // Call the handleResultClick function
            handleResultClick(result.id, result.name);
            $('#defectSearchScrollableContainer').empty();
            searchInput.val('');
        });
    }

    function displayApiBlankResults(message) {
        //debugger;
        $('#addCalledTestcaseSearchMessageLabel').text("");
        var tableRow = '<div class="defect-modal-row">' +
            '<div class="defect-modal-text-wrapper-3" style="width: 100%;">' + message + '</div>' + '</div>';

        // Clear the existing rows to show only a single result at a time
        $('#defectSearchScrollableContainer').empty();
        // Append cells to each column
        $('#defectSearchScrollableContainer').append(tableRow);
    }
    function displayNonApiBlankResults(message) {
        //debugger;
        $('#addCalledTestcaseSearchMessageLabel').text(message);
        // Clear the existing rows to show only a single result at a time
        //$('#defectSearchScrollableContainer').empty();
    }

    // Handle result click to add a new row to the table
    function handleResultClick(id, name) {
        //debugger
        console.log("ID Name " + id + " " + name);
        $('#addCalledTestCaseModal').hide();
        $('#searchInput').val('');
        $('#searchResults').empty();
        var lastStepNumber = parseInt($('.table-row .step span').last().text()) || 0;
        var newStepNumber = lastStepNumber + 1;
        var newRow = `
        <div class="table-row">
            <!-- Step -->
            <div class="table-cell step" id="order">
                 <div class="step-container">
                    <span class="step-number">${newStepNumber}</span>
                        <div class="reorder">
                            <i class="fa-solid fa-sort-up move-up"></i>
                            <i class="fa-solid fa-caret-down move-down"></i>
                        </div>
                  </div>
        </div>

            <!-- Step Description (Input) -->
            <div class="table-cell description">
               <div class="call-tc-container">
                <span>Call </span>
                    <input class="inputs called-tc" value="${name}" readonly>
                        <a href="#" class="link-icon" aria-label="Link">
                    <i class="fas fa-link"></i>
                </a>
                </div>
            </div>

            <!-- Expected Result (Input) -->
            <div class="table-cell result">
                <input class="inputs" value="" readonly>
            </div>

             <!-- UAT Category (Dropdown) -->
            <div class="table-cell category">
                <div class="testcase-input-7">
                </div>
            </div>
             <input type="hidden" id="CalledTestStepId" value="${id}" />

            <!-- Action (Image) -->
            <div class="table-cell action">
                <div>
                    <button type="button" class="deleteRowButton"><i class="fas fa-trash-alt"></i></button>
                </div>
            </div>
        </div>
    `;

        // Append the new row to the table
        $('.table-body').append(newRow);
        var $newRow = $('.table-body .table-row').last();
        $newRow[0].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        updateArrowState();
        //Set the inputs change
        window.isStateModified = true

    }

    /* Optional: Allow pressing Enter to perform search*/
    searchInput.on('keypress', function (event) {

        $('#addCalledTestcaseSearchMessageLabel').text("");
        if (event.key === "Enter") {
            searchTestCases();
        }
    });

    // Event listener for closing the modal
    $('#closeModal').on('click', function () {
        // Hide the modal
        $('#addCalledTestCaseModal').hide();

        // Clear the search input and results
        $('#searchInputTCModal').val('');
        $('#defectSearchScrollableContainer').html('');


    });


    $(window).on('click', function (event) {
        if ($(event.target).is('#addCalledTestCaseModal')) {
            $('#addCalledTestCaseModal').hide();
        }
    });

    $(document).on('click', '.deleteRowButton', function () {
        $(this).closest('tr').remove();
    });

    // Event delegation for move-up and move-down buttons
    $(document).off('click', '.move-up').on('click', '.move-up', function () {
        var row = $(this).closest('.table-row');
        var prevRow = row.prev('.table-row');
        ;
        console.log('Current Row:', row);
        console.log('Previous Row:', prevRow);
        if (prevRow.length) {
            row.insertBefore(prevRow);
            updateStepNumbers();
        }
    });

    $(document).off('click', '.move-down').on('click', '.move-down', function () {
        var row = $(this).closest('.table-row');
        var nextRow = row.next('.table-row');
        ;
        console.log('Current Row:', row);
        console.log('Next Row:', nextRow);

        if (nextRow.length) {
            row.insertAfter(nextRow);
            updateStepNumbers();
        }
    });
     
    function updateArrowState() {
        const rows = $('.table-row');

        // Disable the up arrow for the first row
        rows.first().find('.move-up').prop('disabled', true);

        // Disable the down arrow for the last row
        rows.last().find('.move-down').prop('disabled', true);

        // Enable arrows for all other rows
        rows.each(function (index) {
            const row = $(this);
            const moveUpBtn = row.find('.move-up');
            const moveDownBtn = row.find('.move-down');

            if (index === 0) {
                moveUpBtn.prop('disabled', true);
                moveUpBtn.addClass("disable");
            } else {
                moveUpBtn.prop('disabled', false);
                moveUpBtn.removeClass("disable");
            }

            if (index === rows.length - 1) {
                moveDownBtn.prop('disabled', true);
                moveDownBtn.addClass("disable");
            } else {
                moveDownBtn.prop('disabled', false);
                moveDownBtn.removeClass("disable");
            }
        });
    }

    //----------------------------------------------------------------------------
    $(document).ready(function () {

        window.isStateModified = false
        $("#tc-description").on('change input', function (event) {
            debugger

            window.isStateModified = true
            /*$("#saveButton").removeAttr("style disabled")*/


        })
        //if (!window.isinputsModified) {
        //    $('#saveButton').css({"cursor":"no-drop","background-color":"gray"})
        //    $('#saveButton').attr('disabled', 'disabled')
        //}

        $('#saveButton').on('click', function () {
            window.isStateModified = false;

            const testCaseId = document.getElementById("testCaseId")?.value || '';
            const testCaseName = document.getElementById("testCaseName")?.value || '';

            const assignedToFieldId = document.getElementById("assignedToFieldId")?.value || '';
            const nonQaUserFieldId = document.getElementById("nonQaUserFieldId")?.value || '';
            const priorityFieldId = document.getElementById("priorityFieldId")?.value || '';
            const typeFieldId = document.getElementById("typeFieldId")?.value || '';
            const automationFieldId = document.getElementById("automationFieldId")?.value || '';
            const statusFieldId = document.getElementById("statusFieldId")?.value || '';

            const assignedTo = document.querySelector("#assignedTo select").value;
            const nonQaUser = document.querySelector("#nonQaUser select").value;
            const priority = document.querySelector("#priority select").value;
            const type = document.querySelector("#type select").value;
            const automation = document.querySelector("#automation select").value;
            const status = document.querySelector("#status select").value;

            const description = document.getElementById("descriptionTestDetails").innerHTML.trim().replace(/\"/g, '\\"');
            const precondition = document.getElementById("precondition").value.trim().replace(/\n/g, '\\n');

            // Collect the test steps
            const testSteps = [];
            const rows = document.querySelectorAll(".table-row");

            let hasEmptyDescription = false;
            let firstErrorMessageElement = null; // To store the first error message for scrolling

            rows.forEach(row => {
                const stepNo = row.querySelector(".step span").innerText;

                const UATCategoryElement = row.querySelector(".category select");
                const UATCategory = UATCategoryElement ? UATCategoryElement.value : null;

                // Skip "call test case" row by checking for the `called-tc` class
                const isCallTestCase = row.querySelector(".called-tc") !== null;
                // Get the step description directly from the editable div
                let stepDescription = '';
                const descriptionElement = row.querySelector(".description .non-expandable-textarea");

                let descriptionMainContent = '';
                if (descriptionElement) {
                    stepDescription = descriptionElement.innerHTML.trim().replace(/\"/g, '\\"');
                    // Strip out all <br> tags and check if content is still empty
                    descriptionMainContent = stepDescription.replace(/<br\s*\/?>/g, '')
                        .replace(/<p><\/p>/g, '')
                        .replace(/<div><\/div>/g, '')
                        .replace(/&nbsp;/g, ' ')
                        .trim();
                } else {
                    const calledTcElement = row.querySelector(".called-tc");
                    stepDescription = calledTcElement ? calledTcElement.value.trim() : '';
                }

                // If the step description is empty or only contains spaces, show an error message
                if (!isCallTestCase && !descriptionMainContent) {
                    hasEmptyDescription = true;
                    // Append error message if it's empty
                    const parentDescriptionCell = row.querySelector('.table-cell.description');
                    if (parentDescriptionCell && !parentDescriptionCell.querySelector('.validation-message-container')) {
                        const errorMessage = document.createElement('span');
                        errorMessage.classList.add('validation-message-container');
                        errorMessage.innerHTML = '<span class="validation-message">! Provide value in step description</span>';
                        parentDescriptionCell.appendChild(errorMessage);

                        // Add the input-error class to highlight the error (optional)
                        descriptionElement.classList.add('input-error');

                        // Store the first error message element to scroll to
                        if (!firstErrorMessageElement) {
                            firstErrorMessageElement = errorMessage;
                        }

                        // Exit the loop early to stop further validation
                        return;
                    }
                } else {
                    // If description is not empty, remove any existing error messages
                    const existingErrorMessage = row.querySelector('.validation-message-container');
                    if (existingErrorMessage) {
                        existingErrorMessage.remove();
                    }
                    if (descriptionElement) {
                        descriptionElement.classList.remove('input-error');
                    }
                }


                // Get the expected result directly from the editable div
                let stepExpected = '';
                const expectedResultElement = row.querySelector(".result .non-expandable-textarea");
                if (expectedResultElement) {
                    stepExpected = expectedResultElement.innerHTML.trim().replace(/\"/g, '\\"');
                }



                //const stepDescription = editor.get('DescriptionTestStep').getContent().replace(/"/g, '\\"');
                //const stepExpected = row.querySelector(".result input")?.value || '';
                const testStepId = row.querySelector("#TestStepId")?.value || 0;
                const customFieldInfoValue = row.querySelector("#customFieldInfoValue")?.value || 0;
                const CalledTestStepIdElement = row.querySelector("#CalledTestStepId");
                const CalledTestStepId = CalledTestStepIdElement ? CalledTestStepIdElement.value : null;
                const CalledTestStepVersionElement = row.querySelector("#CalledTestStepVersion");
                const CalledTestStepVersion = CalledTestStepVersionElement ? CalledTestStepVersionElement.value : null;
                // Create a base object for testStep
                let testStep = {
                    order: stepNo,
                    description: stepDescription,
                    expected: stepExpected,
                    customFieldInfo: [
                        {
                            id: row.querySelector("#customFieldInfoId")?.value || 0,
                            value: UATCategory
                        }
                    ]
                };
                if (testStepId) {
                    testStep.id = testStepId;
                }

                if (CalledTestStepId) {
                    testStep.called_test_case = {
                        id: CalledTestStepId,
                        version: CalledTestStepVersion
                    };
                }

                // Push the test step to the array
                testSteps.push(testStep);
            });

            // If there are empty descriptions or only spaces, stop the save process and scroll to the first error message
            if (hasEmptyDescription) {
                // Scroll to the first error message if it exists
                if (firstErrorMessageElement) {
                    const parentFrame = document.querySelector('#rightPanel');  // Adjust this if needed for your container

                    parentFrame.scrollTo({
                        top: firstErrorMessageElement.offsetTop - parentFrame.offsetTop - 20,  // Adjust scroll position
                        behavior: 'smooth'  // This makes the scrolling smooth
                    });
                }

                // Re-enable the save button in case the user wants to fix the errors
                $('#saveButton').prop('disabled', false);
                return;
            }

            //// Check if the required fields contain only spaces or are empty
            //if (!description.trim() || !testCaseName.trim()) {
            //    alert("Test case name and description must not be empty or just whitespace!");
            //    $('#saveButton').prop('disabled', false);
            //    return;
            //}

            // Create a FormData object for the form submission
            var formData = new FormData();
            formData.append('testCaseId', testCaseId);
            formData.append('testCaseName', testCaseName);
            formData.append('assignedToFieldId', assignedToFieldId);
            formData.append('nonQaUserFieldId', nonQaUserFieldId);
            formData.append('priorityFieldId', priorityFieldId);
            formData.append('typeFieldId', typeFieldId);
            formData.append('automationFieldId', automationFieldId);
            formData.append('statusFieldId', statusFieldId);
            formData.append('assignedTo', assignedTo);
            formData.append('nonQaUser', nonQaUser);
            formData.append('priority', priority);
            formData.append('type', type);
            formData.append('automation', automation);
            formData.append('status', status);
            formData.append('description', description);
            formData.append('precondition', precondition);
            formData.append('testSteps', JSON.stringify(testSteps));

            // Show loading spinner
            showLoadingSpinner();

            // Make an AJAX PUT request to save the data
            $.ajax({
                url: '/AuthorUAT/GetDataForTestCases',
                method: 'PUT',
                data: formData,
                processData: false,
                contentType: false,
                success: function (response) {
                    showBannerNotification('Test Case Updated successfully!');
                    window.ReloadTestDetailsPage();
                },
                error: function (xhr, status, error) {
                    console.error('Failed to save data:', error);
                    showBannerNotification('Failed to Update data. Please try again.');
                },
                complete: function () {
                    hideLoadingSpinner();
                }
            });
        });
    });

    // Function to handle validation logic
    function validateDescription(event) {
        // Check if the event target is a description field with the required class
        if (event.target && event.target.classList.contains('non-expandable-textarea')) {
            const descriptionElement = event.target;
            const row = descriptionElement.closest('.table-row'); // Find the row where this description belongs
            let desciptionMainContent = '';
            let stepDescription = descriptionElement.innerHTML.trim().replace(/\"/g, '\\"');
            desciptionMainContent = stepDescription.replace(/<br\s*\/?>/g, '')
                .replace(/<p><\/p>/g, '')
                .replace(/<div><\/div>/g, '')
                .trim();
            // Check if the description is valid (not empty and doesn't contain only <br> tags)
            if (desciptionMainContent && stepDescription !== "<br>" && stepDescription !== "<br />" && stepDescription !== "") {
                // If valid, remove any existing error message and input error class
                const existingErrorMessage = row.querySelector('.validation-message-container');
                if (existingErrorMessage) {
                    existingErrorMessage.remove();
                    descriptionElement.classList.remove('input-error');
                }
            }
        }
    }

    // Attach the validation to both loaded and dynamically added rows using event delegation
    document.querySelector('.table-body').addEventListener('input', validateDescription);

    $('#closeButton').on('click', async function (event) {
        debugger;
        if (window.isStateModified) {
            const userConfirmed = await showModalDialog();

            if (!userConfirmed) {
                return; // Exit if the user does not confirm
            }
        }
        window.isStateModified = false;
        sessionStorage.setItem('CurrentPageName', 'AuthorTestCasesPage');
        showLoadingSpinner();

        event.preventDefault(); // Prevent the default action of the button
        //closePage(); // Call a function to handle closing the page
        onCloseTestCaseDetails();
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
    //add the loading spinner to defect modal
    function renderRowsForLoading() {
        //debugger;
        let rowHtml = `<div class="defect-modal-row-spinner" id="loader">
                            
                                <div class="add-called-tc-table-left-cell-no-data">
                                  <div class="spinners"></div>
                                </div>
                           
                        </div>`;
        $('#defectSearchScrollableContainer').append(rowHtml);
    }

    //remove loader
    function removeLoader() {
        $('#loader').remove();
    }

    $('#addRowIcon').on('click', function () {
        //debugger
        console.log("add row function called");

        // Retrieve the current highest step number from the table
        var lastStepNumber = parseInt($('.table-row .step span').last().text()) || 0;
        var newStepNumber = lastStepNumber + 1;
        console.log("Last step: ", lastStepNumber, "New step: ", newStepNumber);

        //// Get the selected value and text from the UAT Category dropdown
        //var selectedValue = parseInt($('#uatCategoryDropdown').val());
        //var selectedText = $('#uatCategoryDropdown option:selected').text();
        //console.log("Selected Value", selectedValue);

        // Fetch content from the contenteditable divs
        //let description = $('#testcase-row-description').html();
        //let status = $('#testcase-row-status').html();
        //console.log("Description: ", description, "Status: ", status);


        //parsedUatCategoryFieldValues = JSON.parse(uatCategoryFieldValues);
        //debugger;

        //// Create a new row HTML structure
        var newRow = `
        <div class="table-row">
        <!-- Step -->
        <div class="table-cell step" id="order">
        <div class="step-container">
        <span class="step-number">${newStepNumber}</span>
        <div class="reorder">
        <i class="fa-solid fa-sort-up move-up"></i>
        <i class="fa-solid fa-caret-down move-down"></i>
        </div>
        </div>
        </div>
        <!-- Step Description (Input) -->
        <div class="table-cell description">
        <div class="text-container Description">
        <div contenteditable="true" class="non-expandable-textarea" id="DescriptionTestStep-${newStepNumber}" data-id="DescriptionTestStep-${newStepNumber}">
        </div>
        <div contenteditable="false" class="editor-icon" style="display:none;">
        <i class="fa fa-pencil"></i>
        </div>
        </div>
        </div>
        <!-- Expected Result (Input) -->
        <div class="table-cell result">
        <div class="text-container Description">
        <div contenteditable="true" class="non-expandable-textarea" data-expected-id="teststepExpected-${newStepNumber}">
        </div>
        <div contenteditable="false" class="editor-icon" style="display:none;">
        <i class="fa fa-pencil"></i>
        </div>
        </div>
        </div>
        <!-- UAT Category (Dropdown) -->
        <div class="table-cell category">
        <div class="testcase-input-7">
        <select class="testcase-text-wrapper-15 testcase-select">
        <!-- Dynamically populate options here -->
                                            ${parsedAuthorUatCategoryFieldValues.map(function (item) {
                    return `<option value="${item.value}">${item.label}</option>`;
                }).join('')}
        </select>
        <img class="testcase-img" src="/images/chevron-down-8.svg">
        </div>
        </div>
        <input type="hidden" id="TestStepId" value="" />
        <input type="hidden" id="customFieldInfoId" value="${uatCategory}" />
        <input type="hidden" id="customFieldInfoValue" />
        <!-- Action (Image) -->
        <div class="table-cell action">
        <div>
        <button type="button" class="deleteRowButton"><i class="fas fa-trash-alt"></i></button>
        </div>
        </div>
        </div>
`;

        // Append the new row to the table
        $('.table-body').append(newRow);
        var $newRow = $('.table-body .table-row').last();
        $newRow[0].scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        // Clear the contenteditable divs after appending the row
        $('#testcase-row-description').html('');
        $('#testcase-row-status').html('');

        // Update step numbers in case steps are deleted or modified
        updateStepNumbers();

        setupEditableFields();
        linkClickEvent();

        //Reinitialize updated table with tinymceeditor

        window.initTinyMCE()

    });

    // Initialize fields and icons
    setupEditableFields();

    // Function to handle field click and show the editor icon
    function setupEditableFields() {
        $(".Description, .description, .result,.testcase-cell-12").each(function () {
            const parentField = $(this); // Parent div (Description, description, or result)
            const editableField = parentField.find(".description-text, .non-expandable-textarea"); // Editable child element
            const icon = parentField.find(".editor-icon"); // Icon inside the parent div

            // Handle field click to position and show the icon
            parentField.on("click", function (e) {
                e.stopPropagation(); // Prevent event bubbling
                $(".editor-icon").hide(); // Hide all icons first

                // Change the border color only if the parent has the .Description class
                if (parentField.hasClass("Description")) {
                    parentField.css('border-color', '#006ce7'); // Change border color for .Description class only
                }
                icon.show(); // Show the icon for the clicked field
            });

            // Open the TinyMCE popup editor when the icon is clicked
            icon.on("click", function (e) {
                e.stopPropagation(); // Prevent the click event from bubbling
                const errorMessage = parentField.find('.validation-message-container');
                if (errorMessage.length > 0) {
                    errorMessage.remove(); // Remove the error message block
                    const descriptionElement = parentField.find('.non-expandable-textarea');
                    descriptionElement.removeClass('input-error'); // Remove error highlight
                }
                $(".Description, .description, .result, .testcase-cell-12").css('border-color', ''); // Reset border color for all fields
                currentField = editableField[0]; // Set the current editable field
                let content = editableField.html().replace(/<p>/g, "<div>").replace(/<\/p>/g, "</div>"); 

                console.log("content\n", content)
                // Set content in the TinyMCE editor
                const editor = tinymce.get("popupEditorTextarea");
                if (editor) {
                    editor.setContent(content);
                }

                // Reset the popup editor position to the center of the page
                const popupEditor = $("#popupEditor");
                popupEditor.css({
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)", // Ensure centering
                    position: "fixed", // Ensure the popup is fixed relative to the viewport
                });

                // Show the popup editor
                popupEditor.show();

                icon.hide(); // Optionally hide the icon
            });

            // Optionally, add logic to handle textarea focus for border color changes
            editableField.on("focus", function () {
                parentField.css('border-color', '#006ce7'); // Change border color on focus
            });

            editableField.on("blur", function () {
                // Optionally reset the border color if necessary (e.g., if the field loses focus)
                parentField.css('border-color', ''); // Remove border color when focus is lost
            });
        });
        $(document).on("click", function () {
            if (!$(".description-text:focus, .non-expandable-textarea:focus").length) {
                $(".editor-icon").hide(); // Hide icons if no textarea is focused
            }
        });
    }

    // Handle the Save button functionality
    $("#popupSaveBtn").on("click", function () {
        //debugger
        const editor = tinymce.get("popupEditorTextarea");
        if (editor && currentField) {
            const updatedContent = editor.getContent();
            console.log("Updated content:\n", updatedContent);
            if ($(currentField).html(updatedContent)) // Update the content of the editable field
            {
                window.isStateModified = true;
            }

        }
        $("#popupEditor").hide(); // Hide the popup editor
        $(".editor-icon").hide(); // Hide all icons
        currentField = null; // Reset the current field
    });

    // Close button functionality in the popup editor
    $("#popupCloseBtn").on("click", function () {
        $("#popupEditor").hide(); // Hide the popup
        $(".editor-icon").hide(); // Hide all icons
        currentField = null; // Reset the current field
    });

    function linkClickEvent() {
        $('.Description').on('click', 'a', function (e) {
            e.preventDefault(); // Prevent default behavior
            const href = $(this).attr('href');
            if (href) {
                const parentDiv = $(this).closest('.Description'); // Find the closest .Description container
                const editableDiv = parentDiv.find('[contenteditable="true"]'); // Locate the editable div

                // Disable editing temporarily
                editableDiv.attr('contenteditable', 'false');

                // Choose to open the link in a new tab or the same tab
                if (parentDiv.hasClass('testcase-prototype')) {
                    // For testcase-prototype, open in a new tab
                    window.open(href, '_blank');
                } else if (parentDiv.hasClass('text-container')) {
                    // For text-container, open in the same tab
                    window.open(href, '_blank');
                }

                // Re-enable editing after a short delay
                setTimeout(() => {
                    editableDiv.attr('contenteditable', 'true');
                }, 100); // Delay to allow interaction
            }
        });
    }

    linkClickEvent();

    function updateStepNumbers() {
        $('.table-row .step span').each(function (index) {
            $(this).text(index + 1); // Update the step number (1-based)
        });
        updateArrowState();
    }


    $(document).on('click', '.deleteRowButton', function () {
        // Remove the parent row of the clicked delete button
        $(this).closest('.table-row').remove();
        // Update the step numbers to ensure they are in sequence
        updateStepNumbers();
    });

    $('#hideTechnical').change(function () {
        const isChecked = $(this).is(':checked');

        // Loop through each row in the table
        $('.table-row').each(function () {
            // Get the selected value of the dropdown in the current row
            const selectValue = $(this).find('.testcase-select').val();
            const selectText = $(this).find('.testcase-select option:selected').text();
            //debugger;

            if (isChecked) {
                // Hide the row if the selected value is "Technical" 
                if (parseInt(selectValue) === technicalCategory.value) {
                    $(this).hide();
                }
            } else {
                // Show the row if the selected value is "Technical"
                if (parseInt(selectValue) === technicalCategory.value) {
                    $(this).show();
                }
            }
        });

        // Update step numbers if needed
        updateStepNumberNonTechnical();
    });

    function updateStepNumberNonTechnical() {
        let stepCounter = 1;

        // Loop through each visible table row and update the step number
        $('.table-row:visible .step span').each(function () {
            $(this).text(stepCounter); // Update the step number (1-based)
            stepCounter++;
        });
    }

   
    const dropdowns = document.querySelectorAll('.testcase-select');
    const tooltip = document.querySelector('.testcase-selected-text');

    // Iterate over each dropdown to handle hover and change events
    dropdowns.forEach(dropdown => {
        dropdown.addEventListener('change', function () {
            const selectedOption = dropdown.options[dropdown.selectedIndex].text;

            // Update tooltip text with the selected option
            tooltip.textContent = selectedOption;
        });

        // On hover, display the full text of the selected option in the tooltip
        dropdown.addEventListener('mouseover', function () {
            const selectedOption = dropdown.options[dropdown.selectedIndex];

            // Ensure that a valid option is selected before showing the tooltip
            if (selectedOption && selectedOption.text && selectedOption.text !== "Select an option") {
                tooltip.textContent = selectedOption.text;

                console.log('Dropdown:', selectedOption.text);
                // Dynamically position the tooltip below the dropdown
                const rect = dropdown.getBoundingClientRect();

                const frame2Rect = document.querySelector('.frame-4').getBoundingClientRect();

                // Calculate the scroll offset relative to the .frame-2 container (not the window)
                let scrollTop = document.querySelector('.frame-4').scrollTop;
                console.log('Rect:', rect);

                tooltip.style.left = `${30}px`;

                tooltip.style.top = `${rect.bottom - frame2Rect.top + scrollTop - 150}px`; // Place it just below the dropdown

                // Show the tooltip
                tooltip.style.display = 'block';
            }
        });

        // On hover leave, hide the tooltip
        dropdown.addEventListener('mouseout', function () {
            tooltip.style.display = 'none'; // Hide the tooltip
            tooltip.textContent = '';
        });
    });

});


