$(document).ready(function () {
    //var currentPage = 1;
    //var itemsPerPage = 7;
    //var allTestCases = [];
    const addRowButton = $('#addRowButton');
    const newTestCasesTable = $('#newTestCasesTable tbody');
    const saveButton = $('#saveButton');
    

    const cache = {
        assignToOptions: null,
        nonQaUserOptions: null,
        priorityOptions: null,
        newtemplateAddTestCase:null
    };

 
    // Function to fetch "Assign To" options
    async function fetchAssignToOptions() {
        try {
            const response = await fetch('AuthorUAT/GetAssignToOptions');

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            const data = await response.json();
            return `<option value="0"></option>` +
                data.map(item => `<option value="${item.value}">${item.label}</option>`).join('');
        } catch (error) {
            console.error('Error fetching Assign To options:', error);
            return '<option value="">Error loading options</option>';
        }
    }

    // Function to fetch "Non-Qa-Users" options
    async function fetchNonQaUserOptions() {
        try {
            const response = await fetch('AuthorUAT/GetNonQaUserOptions');

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            const data = await response.json();
            return `<option value="0"></option>` +
                data.map(item => `<option value="${item.value}">${item.label}</option>`).join('');
        } catch (error) {
            console.error('Error fetching Non-QaUser options:', error);
            return '<option value="">Error loading options</option>';
        }
    }

    // Function to fetch "Priority" options (mocked for demonstration)
    async function fetchPriorityOptions() {
        try {
            const response = await fetch('AuthorUAT/GetPriorityOptions');

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            const data = await response.json();
            return `<option value="0"></option>` +
                data.map(item => `<option value="${item.value}">${item.label}</option>`).join('');
        } catch (error) {
            console.error('Error fetching Priority options:', error);
            return '<option value="">Error loading options</option>';
        }
    }

    // Populate the default rows' "Assign To" dropdowns
    async function populateDefaultRows() {
        if (!cache.assignToOptions || !cache.nonQaUserOptions || !cache.priorityOptions) {
            // Fetch data only if it is not in the cache
            const [assignToOptions, nonQaUserOptions, priorityOptions] = await Promise.all([
                fetchAssignToOptions(),
                fetchNonQaUserOptions(),
                fetchPriorityOptions()
            ]);

            // Store fetched data in the cache
            cache.assignToOptions = assignToOptions;
            cache.nonQaUserOptions = nonQaUserOptions;
            cache.priorityOptions = priorityOptions;

            $('.assignToDropdown').html(cache.assignToOptions);
            $('.nonQaUserDropdown').html(cache.nonQaUserOptions);
            $('.priorityDropdown').html(cache.priorityOptions);  

            var newRow = document.getElementById('templateAddTestCase').cloneNode(true);// Clone the template row
            newRow.id = '';  // Remove the ID
            cache.newtemplateAddTestCase = newRow;

        }
        else {

            $('.assignToDropdown').html(cache.assignToOptions);
            $('.nonQaUserDropdown').html(cache.nonQaUserOptions);
            $('.priorityDropdown').html(cache.priorityOptions);

        }
    }

    // Store the initial template row in cache if not already cached
    if (!cache.newtemplateAddTestCase) {
        cache.newtemplateAddTestCase = $('#templateAddTestCase').clone().removeAttr('id');
    }

    // Initially check if the Save button should be disabled
    toggleSaveButton();

    // Function to enable/disable the Save button based on row count and the presence of the default row
    // Function to enable/disable the Save button based on row count
    function toggleSaveButton() {
        // Check if there are no rows in the table
        if (newTestCasesTable.find('tr').length === 0) {
            // If no rows exist, disable the Save button
            saveButton.prop('disabled', true);
        } else {
            // Otherwise, enable the Save button
            saveButton.prop('disabled', false);
        }
    }

    // Event handler for adding a new row
    addRowButton.on('click', function () {
        // Clone the cached template row
        const newRow = $(cache.newtemplateAddTestCase.cloneNode(true));

        // Clear input values in the cloned row
        newRow.find('input').val('');

        // Append the new row to the table body
        newTestCasesTable.append(newRow);

        // Bind delete functionality to the new row’s delete button
        newRow.find('.deleteRowButton').on('click', function () {
            $(this).closest('tr').remove();
            toggleSaveButton(); // Recheck if the Save button should be disabled
        });

        // Enable the Save button since a new row has been added
        toggleSaveButton();
    });

    // Attach event to existing delete row buttons
    newTestCasesTable.on('click', '.deleteRowButton', function () {
        $(this).closest('tr').remove();
        toggleSaveButton(); // Recheck if the Save button should be disabled
    });

    async function getConfig() {
        try {
            const response = await fetch('/AuthorUAT/GetConfig');
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            const config = await response.json();
            //console.log('Fetched config:', config); // Logging fetched config
            return config;
        } catch (error) {
            console.error('Error fetching config:', error);
            return null;
        }
    }

    // Test Case Creation

    saveButton.on('click', async function () {
        // Disable the save button to prevent multiple clicks
        saveButton.prop('disabled', true);
        const config = await getConfig();
        const AssignToId = config.assignToId;
        const NonQAUserId = config.nonQaUserID;
        const PriorityID = config.priorityId;
        const CreatedByID = config.createdByID;
        const loggedInUsername = $('#loggedInUsername').val();

        if (config && typeof config.testCaseDestinationModuleId !== 'undefined') {
            const testCaseDestinationModuleId = config.testCaseDestinationModuleId;
            const testCaseDataList = [];
            let hasEmptyNameField = false;

            $('#newTestCasesTable tbody tr').each(function () {
                const row = $(this);
                const nameInput = row.find('input[name="name[]"]');
                const name = nameInput.val();

                // Validation for the 'name' field
                nameInput.next('.validation-message-container').remove();
                nameInput.removeClass('input-error');

                if (!name || name.trim() == '') {
                    hasEmptyNameField = true;
                    nameInput.after('<span class="validation-message-container"><span class="validation-message">! Provide value in name field</span>');
                    nameInput.addClass('input-error');
                    return false;
                }

                const description = row.find('input[name="description[]"]').val() || $('#descriptionInput').val();
                const precondition = row.find('input[name="precondition[]"]').val() || $('#preconditionInput').val();

                const assignedToValues = row.find('select[name="assignTo[]"] option:selected').map(function () {
                    return parseInt($(this).val(), 10);
                }).get();
                const assignedToNames = row.find('select[name="assignTo[]"] option:selected').map(function () {
                    return $(this).text();
                }).get();

                const nonQaUserValues = row.find('select[name="nonQaUser[]"] option:selected').map(function () {
                    return parseInt($(this).val(), 10);
                }).get();
                const nonQaUserNames = row.find('select[name="nonQaUser[]"] option:selected').map(function () {
                    return $(this).text();
                }).get();

                const priorityValue = row.find('select[name="priority[]"]').val();
                const priorityName = row.find('select[name="priority[]"] option:selected').text();

                // Construct properties array with conditional logic
                const properties = [];

                // Add "Assigned To" field only if it has values
                if (assignedToValues != 0) {
                    properties.push({
                        field_id: AssignToId,
                        field_name: "Assigned To",
                        field_value: '[' + assignedToValues.join(',') + ']',
                        field_value_name: '["' + assignedToNames.join('","') + '"]'
                    });
                }

                // Add "Non-QA User (UATNext Only)" field only if it has values
                if (nonQaUserValues != 0) {
                    properties.push({
                        field_id: NonQAUserId,
                        field_name: "Non-QA User (UATNext Only)",
                        field_value: nonQaUserValues.join(','),
                        field_value_name: '"' + nonQaUserNames.join('","') + '"'
                    });
                }

                // "Priority" field is assumed mandatory
                if (priorityValue != 0) {
                    properties.push({
                        field_id: PriorityID,
                        field_name: "Priority",
                        field_value: priorityValue,
                        field_value_name: priorityName
                    });
                }

                // "Created By" field is also assumed mandatory
                properties.push({
                    field_id: CreatedByID,
                    field_name: "Created By (UATNext Only)",
                    field_value: loggedInUsername
                });

                // Construct testCaseData with filtered properties
                const testCaseData = {
                    name: name,
                    properties: properties,
                    description: description,
                    precondition: precondition,
                    parent_id: testCaseDestinationModuleId
                };

                console.log(testCaseData);
                testCaseDataList.push(testCaseData);
            });

            if (hasEmptyNameField) {
                return; // Stop the save process if there are empty name fields
            }

            try {
                showModalLoadingSpinner();
                var reqID = $('#reqId').val();
                var pageActive = isLastPage();
                var nextPageFlag = isNextPageRequired();
                if (nextPageFlag) {
                    pageActive = pageActive + 1;
                }

                const response = await $.ajax({
                    type: 'POST',
                    url: `/AuthorUAT/CreateTestCaseMiddleware?reqID=${reqID}&pageNumber=${pageActive}`,
                    data: JSON.stringify(testCaseDataList),
                    contentType: 'application/json'
                });

                $('#newTestCasesTable tbody').empty();
                $('.modal').hide();

                if (response.errors && response.errors.length > 0) {
                    showBannerNotification('Some test cases failed to create.');
                } else {
                    showBannerNotification('All test cases created and linked successfully');
                    $('#partialTestCaseContainer').html(response);
                }
                saveButton.prop('disabled', false);

            } catch (error) {
                console.error('Error creating or linking test cases:', error);
                saveButton.prop('disabled', false);
                showModal('Test Case creation or linking failed');
            } finally {
                hideModalLoadingSpinner();
            }
        }
    });

    // Event listener to remove validation message when clicking on the input field
    $(document).on('focus', 'input[name="name[]"]', function () {
        const nameInput = $(this);
        nameInput.next('.validation-message-container').remove();
        nameInput.removeClass('input-error');
        toggleSaveButton();
    });


    $('#createTestCaseButton').click(function () {
        $('#createTestCasesModal').show();
        populateDefaultRows();
    });
    $('#newTestCasesTable').on('input', function () {
        debugger
        window.isStateModified = true
    })

    $('#closeModal').click( async function (event) {
        debugger;
        
        window.isStateModified = false;
        var table = $('#newTestCasesTable');
        var modal = $('#createTestCasesModal');

        // Remove all rows except the default row
        table.find('tbody tr:not(:first-child)').remove();

        // Reset the values of the default row
        table.find('tbody tr:first-child select').val(''); // Reset the dropdowns
        table.find('tbody tr:first-child input[type="text"]').val(''); // Reset the text inputs

        // Hide the modal
        modal.hide();
    });

    // Close modal when clicking outside of it
    $(window).on('click', function (event) {
        if (!window.isStateModified) {
            var modal = $('#createTestCasesModal');
            if (event.target == modal[0]) {
                modal.hide();
            }
        }
        
    });

    $('#gridContainerExistingTestCases').on('click', '.unlinkRowButton', function (e) {

        e.preventDefault();
        e.stopPropagation();


        var $button = $(this);
        var tcID = $button.data("testcaseid");
        var reqID = $('#reqId').val(); // Retrieve the value from the hidden input
        var pageNo = document.querySelector('.test-case-pagination-item').textContent.trim();

        console.log(tcID, reqID);
        // Position the popup using a wrapper or relative container


        $('#confirmUnlinkModal').show();

        $('#confirmYesButton').off('click').on('click', async function () {
            $('#confirmUnlinkModal').hide();
            try {
                showModalLoadingSpinner();

                const response = await $.ajax({
                    type: 'DELETE',
                    url: `/AuthorUAT/UnlinkTestCase?tcID=${tcID}&reqID=${reqID}&pageNumber=${pageNo}`,
                    contentType: 'application/json'
                });

                if (response.errors && response.errors.length > 0) {
  
                    showBannerNotification('Unlink Failed');
                } else {

                    $('#partialTestCaseContainer').html(response);
                    showBannerNotification('Successfully Unlinked');
                }

            } catch (error) {
                console.error('Error unlinking test case:', error);
                showModal('Test Case unlinking failed');
            } finally {
                hideModalLoadingSpinner();
            }
        });

        $('#confirmNoButton').off('click').on('click', function () {
            $('#confirmUnlinkModal').hide();
        });
        $('.confirm-close').on('click', function () {
            $('#confirmUnlinkModal').hide();
        });
    });
    function showModal(message) {
        $('#modalMessage').text(message);
        $('#myModal').show();
    }

    $('#okButton').on('click', function () {
        $('#myModal').hide();
    });


});