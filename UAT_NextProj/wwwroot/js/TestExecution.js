$(document).ready(function () {

    //Modal handling
    var modal = document.getElementById("defectModal");
    var btn = document.getElementById("linkDefectBtn");
    var span = document.getElementsByClassName("closeH")[0];
    const cache = {
        affectedReleaseBuildFieldsDropdownValues: null,
        severityDropdownValues: null,
        fixedReleaseBuildDropdownValues: null,
        priorityDropdownValues: null,
        assignedToDropdownValues: null,
        statusDropdownValues: null,
        typeDropdownValues: null,
        targetReleaseBuildDropdownValues: null,
        reasonDropdownValues: null,
        categoryDropdownValues: null,
        applicationDropdownValues: null,
        teamDropdownValues: null
    };

    $('#linkDefectBtn').on('click', function (event) {
        
        event.preventDefault(); // Prevent the default action of the button
        var testLogId = $('#TestLogId').val();
        ;
        if (testLogId != 0) {
            populateModalWithExistingDefects();
            //window.isinputsModified = true
            linkDefectPopup(); // Call a function to handle opening the modal
        } else {
            showBannerNotificationFail('Please save the execution before submitting the defect.');
        }
    });

    // Function to handle opening the modal
    function linkDefectPopup() {
        $('#searchInput').val('');
        modal.style.display = "flex";

    }


    function populateModalWithExistingDefects() {
        $('#modalBody .modal-frame-1.data-row').remove();
        ////debugger;

        // Populate the modal with existing defects

        $('.modal-defect-data').each(function () {
            var pidValue = $(this).data('pid');
            var summaryValue = $(this).data('summary');
            var statusValue = $(this).data('status');
            if (pidValue) {
                var defectRow = `
                <div class="modal-frame-1 data-row">
                    <div class="modal-cell" data-defectId="${pidValue}">
                        <div class="modal-text-wrapper-2">${pidValue}</div>
                    </div>
                    <div class="modal-cell" data-defectId="${pidValue}">
                        <div class="modal-text-wrapper-2">${summaryValue}</div>
                    </div>
                    <div class="modal-cell" data-defectId="${pidValue}">
                        <div class="modal-text-wrapper-2">${statusValue}</div>
                    </div>
                    <div class="modal-cell" data-defectId="${pidValue}">
                        <img class="modal-img unlinkRowButton" data-defectId="${pidValue}" src="/images/cell.svg" />
                    </div>
                </div>`;

                // Append the new row to the modal body
                $('#modalBody').append(defectRow);
            }
        });
    }

    $(document).ready(function () {
        // Use delegated event binding for dynamic elements
        $(document).on('click', '.unlinkRowButton', function (event) {
            unlinkDefect(this, event);
        });

        $('#confirmYesButton').on('click', async function () {
            hideDefectLink();
            closeDefectPopup();
            $('#confirmModal').hide();
            // Call function to remove defects
            try {

                const defectId = $(this).data('defectid'); // Get defect ID from the clicked button
                const testLogId = $('#TestLogId').val();
                showModalLoadingSpinner();
                // AJAX request
                const response = await $.ajax({
                    type: 'DELETE',
                    url: `/QTest/DeleteDefectFromTestLogAsync/${testLogId}`, // Passing testLogId in the URL
                    contentType: 'application/json',
                    data: JSON.stringify({ defectId: defectId }) // Sending defectId in the request body
                });

                if (response && response.success) {
                    showBannerNotification('Successfully Unlinked');
                    showLoadingSpinner();
                    //window.location.href = '/QTest';
                    // $('#partialTestRunContainer').html(response);
                    // Remove the defect row from the UI
                    var params = sessionStorage.getItem("params");
                    ////debugger;
                    $.ajax({
                        type: 'GET',
                        url: `../QTest/_GetTestLogs?${params.toString()}`, // Replace with your backend URL
                        success: function (response) {
                            $("#execute_rightPanel").html(response)
                            hideLoadingSpinner();
                        },
                        error: function (jqxhr, status, error) {
                            ////debugger;
                            // This will allow you to capture the error directly in this AJAX call
                            console.error("AJAX Error from #execute click:", status, error);
                            // You can also trigger the global error handler manually if needed
                            //$(document).trigger('ajaxError', [jqxhr, status, error]);
                        }
                    });
                } else {
                    showBannerNotification('Unlink Failed');
                }

            } catch (error) {
                console.error('Error unlinking defect:', error);
                showModal('Test Case unlinking failed');
            } finally {
                hideModalLoadingSpinner();
                hideLoadingSpinner();
           }
            $('#confirmModal').hide(); // Hide the confirmation modal
        });

        $('#confirmNoButton').on('click', function () {
            $('#confirmModal').hide(); // Just hide the modal if No is clicked
        });
    });

    function unlinkDefect(button, event) {
        event.preventDefault();
        event.stopPropagation();

        // Get defect ID
        const defectId = $(button).data('defectid');

        // Show confirmation modal
        $('#confirmModal').show();
        $('#confirmYesButton').data('defectid', defectId);
    }

    function removeDefect(defectId) {
        $('#modalBody .modal-frame.data-row').each(function () {
            if ($(this).find('.modal-cell[data-defectId="' + defectId + '"]').length > 0) {
                $(this).remove(); // Remove the row if it contains the defectId
            }
        });
    }



    // Function to handle closing the modal
    function closeDefectPopup() {
        modal.style.display = "none";
    }

    // Close modal when the close icon is clicked
    $('#closeModalButton').on('click', function () {
        event.preventDefault();
        removeSearchResultMessage();
        closeDefectPopup();
        //clearDefectTable();
        $('#txtLinkDefPid').val('');
    });

    // Event listener for clicks outside the modal
    window.onclick = function (event) {
        ////debugger
        if (event.target == modal) {
            closeDefectPopup();
        }
    }

    function displayDefectLink(searchInput) {
        $('#searchInputDefectModal').val(searchInput);
        var defectmodal = document.getElementById("linkDefectModal");
        defectmodal.style.display = 'block';
    }
    function hideDefectLink() {
        var defectmodal = document.getElementById("linkDefectModal");
        defectmodal.style.display = 'none';
    }

    //This is for first time serach from the 1st modal
    $('#modalDefectSearch').on('click', function () {
        
        ////debugger;
        $('#searchInputDefectModal').val('');
        var searchInput = $('#searchInput').val().trim();
        if (!searchInput) {
            showSearchResultMessage("Please enter a valid search !");
        }
        else {
            removeSearchResultMessage();
            closeDefectPopup();
            displayDefectLink(searchInput);
            searchDefect(searchInput);
        }
    });

    // Enter key event for #searchInput
    $('#searchInput').on('keypress', function (e) {
        if (e.which === 13) { // Check if the Enter key is pressed
            ////debugger;
            e.preventDefault(); // Prevent default behavior
            $('#modalDefectSearch').click(); // Trigger the click event
        }
    });

    //This is for link defect modal
    $('#searchDefectButton').on('click', function () {
        var searchInput = $('#searchInputDefectModal').val().trim();
        if (!searchInput) {
            console.log("empty-text");
            showSearchResultMessage2("Please enter a valid search !");
        }
        else {
            removeSearchResultMessage2();
            searchDefect(searchInput);
        }
        /* showModalLoadingSpinner();*/
    });

    // Enter key event for #searchInputDefectModal
    $('#searchInputDefectModal').on('keypress', function (e) {
        if (e.which === 13) { // Check if the Enter key is pressed
            ////debugger;
            e.preventDefault(); // Prevent default behavior
            $('#searchDefectButton').click(); // Trigger the click event
        }
    });

    //Close the link defect modal
    $('#closeLinkDefectModal').on('click', function () {
        removeSearchResultMessage();
        hideDefectLink();
        removeRow();
        linkDefectPopup();
    });
    function searchDefect(searchInput) {
        //window.isinputsModified = false
        $('#defectSearchScrollableContainer').empty();
        $('.modalErrorMessage').remove();
        if (!searchInput || !searchInput.toUpperCase().startsWith('DF-')) {
            renderRowsForLoading();
            //Search Along with summary
            $.ajax({
                // url: '/QTest/GetDefectDetails', // Update with your API endpoint
                url: '/QTest/SearchDefect', // Update with your API endpoint
                method: 'GET',
                //data: { searchInput: searchInput },
                data: { qdata: searchInput },
                success: function (response) {
                    //console.log("AJAX call success, response: ", response);

                    //var defectDetails = JSON.parse(response);
                    var defectDetails = JSON.parse(response).items;

                    if (defectDetails.length > 0) {

                        console.log(defectDetails)
                            ;
                        defectDetails.forEach(item => {
                            addCellsToColumns(item);
                        });
                    }
                    else {
                        renderRowsForNoData("No matching records found");
                        return;
                    }
                },
                error: function (xhr, status, error) {
                    console.error("Error: " + error);
                    showModal("An error occurred while fetching the defect details.");
                },
                complete: function () {
                    removeLoader();
                }
            });
        } else {
            renderRowsForLoading();
            // AJAX call to search for defect
            $.ajax({
                // url: '/QTest/GetDefectDetails', // Update with your API endpoint
                url: '/QTest/GetDefectDetails', // Update with your API endpoint
                method: 'GET',
                data: { defectId: searchInput },
                success: function (response) {
                    //console.log("AJAX call success, response: ", response);

                    // Parse the response (assuming it's JSON)
                    var defectDetails = JSON.parse(response);
                    console.log(defectDetails);
                    // Check if the response is null, indicating defect not found
                    if (defectDetails != null) {
                        addCellsToColumns(defectDetails);
                    }
                    else {
                        renderRowsForNoData("No matching records found");
                        return;
                    }
                },
                error: function (xhr, status, error) {
                    console.error("Error: " + error);
                    //console.log("XHR: ", xhr);
                    //console.log("Status: ", status);
                    if (xhr.status == 400) {
                        //showModal("Invalid Defect Id");
                        //var errorMessage = '<div class="modalErrorMessage"><p>Entered value is an Invalid Defect Id</p></div>'
                        //$('.defect-modal-frame').append(errorMessage);
                        renderRowsForNoData("No matching records found");
                    } else {
                        showModal("An error occurred while fetching the defect details.");
                    }
                },
                complete: function () {
                    removeLoader();
                }
            });
        }
        //showLoadingSpinner();

    }

    //Add row to the 2nd modal
    function addCellsToColumns(defectDetails) {

        var summaryField = defectDetails.properties.find(prop => prop.field_name === "Summary");
        var statusField = defectDetails.properties.find(prop => prop.field_name === "Status");
        var flag = isDefectInTable(defectDetails.pid)
        var rowRadioButton = '';
        if (!flag) {
            rowRadioButton = '<div class="defect-modal-row">' +
                '<div class="defect-modal-cell"><input type="radio" name="defectOption" class="defect-modal-radio" value="' + defectDetails.pid + '"></div>';
        } else {
            rowRadioButton = '<div class="defect-modal-row linked-defect">' +
                '<div class="defect-modal-cell"><input type="radio" name="defectOption" class="defect-modal-radio" value="' +
                defectDetails.pid + '" disabled title="This defect is already linked"></div>';
        }

        // Cell content for each column
        // <div class="defect-modal-cell-5"><div class="defect-modal-text-wrapper-4">Incomplete</div></div>
        var tableRow = rowRadioButton +
            '<div class="defect-modal-cell defect-row-id"><div class="defect-modal-text-wrapper-3">' + defectDetails.pid + '</div></div>' +
            '<div class="defect-modal-cell defect-row-summary"><div class="defect-modal-text-wrapper-3 summary-word-wrap">' + (summaryField ? summaryField.field_value : 'N/A') + '</div></div>' +
            '<div class="defect-modal-cell defect-row-status"><div class="defect-modal-text-wrapper-3">' + (statusField ? statusField.field_value_name : 'N/A') + '</div></div>' +
            '</div>';

        // Append cells to each column
        $('#defectSearchScrollableContainer').append(tableRow);

    }

    //Claer table of 2nd modal
    function removeRow() {
        $('#defectSearchScrollableContainer .defect-modal-row').remove();
    }

    function addDefectButton(defectId) {
        var button = `<button class="test-run-div-wrapper"><div class="test-run-text-wrapper-5">${defectId}</div></button>`
        $('#defect').append(button)
    }

    //Getting the new Defect Create and trigger the linked defect
    //if (sessionStorage.getItem('pid') != null) {
    //    linkDefectPopup();
    //    $("#txtLinkDefPid").val(sessionStorage.getItem('pid'))
    //    $("#btnSearchDef").click()
    //}

    //$('#headerCheckbox').change(function () {
    //    var isChecked = $(this).prop('checked');
    //    $('.defect-modal-checkbox').prop('checked', isChecked);
    //});

    ////Row checkbox change
    //$('#modalDefectBody').on('change', '.defect-modal-checkbox', function () {
    //    var allChecked = $('.defect-modal-checkbox:checked').length === $('.defect-modal-checkbox').length;
    //    $('#headerCheckbox').prop('checked', allChecked);
    //    console.log('Row checkbox changed:', $(this).is(':checked'));
    //    console.log('All checked status:', allChecked);
    //});



    // Function to check if a defect is already in the first modal table
    function isDefectInTable(defectId) {
        var modalBody = document.getElementById("modalBody");
        // Select all cells that contain defect IDs in the modal
        var defectCells = modalBody.querySelectorAll(".modal-frame-1.data-row .modal-cell:first-child .modal-text-wrapper-2");

        // Check if the defectId exists in any of the defect cells
        return Array.from(defectCells).some(cell => {
            return defectId.toUpperCase().trim() === cell.innerText.trim();
        });
    }


    // Function to check if a defect is already in the second modal table
    //function checkDefectId(defectId) {
    //    var modalBody = document.getElementById("defectSearchScrollableContainer");
    //    var defectCells = modalBody.querySelectorAll(".defect-row-id .defect-modal-text-wrapper-3");
    //    console.log(defectCells);
    //    return Array.from(defectCells).some(cell => {
    //        return defectId.toUpperCase().trim() === cell.innerText.trim().toUpperCase();
    //    });
    //}

    // Function to display defect details in the modal
    function displayDefectDetails(defectDetails) {
        var summaryField = defectDetails.properties.find(prop => prop.field_name === "Summary");
        var statusField = defectDetails.properties.find(prop => prop.field_name === "Status");

        var detailsHtml =
            '<p><strong>ID:</strong> ' + defectDetails.pid + '</p>' +
            '<p><strong>Summary:</strong> ' + (summaryField ? summaryField.field_value : 'N/A') + '</p>' +
            '<p><strong>Status:</strong> ' + (statusField ? statusField.field_value_name : 'N/A') + '</p>';

        $('#defectDetails').html(detailsHtml);
    }

    // Function to add a defect to the table
    function addDefToTable(defectDetails) {

        // Extract the required fields from the response
        var id = defectDetails.pid;
        var summary = "";
        var status = "";

        // Loop through the properties to find the summary and status fields
        if (defectDetails.properties && Array.isArray(defectDetails.properties)) {
            for (var i = 0; i < defectDetails.properties.length; i++) {
                var field = defectDetails.properties[i];
                if (field.field_name === "Summary") {
                    summary = field.field_value;
                } else if (field.field_name === "Status") {
                    status = field.field_value_name;
                }
            }
        }

        // Append a new row to the table with the extracted values
        var table = document.getElementById("myTable");
        var row = table.insertRow(-1);
        var cell1 = row.insertCell(0);
        var cell2 = row.insertCell(1);
        var cell3 = row.insertCell(2);
        var cell4 = row.insertCell(3);

        cell1.innerHTML = id;
        cell2.innerHTML = summary;
        cell3.innerHTML = status;
        cell4.innerHTML = "<button type='button' class='deleteRowButton'><i class='fas fa-trash-alt'></i></button>";

        // Attach the removeDefect function to the newly created button
        cell4.querySelector('.deleteRowButton').addEventListener('click', function () {
            removeDefect(this);
        });
    }


    $('#linkDefect').click(function () {
        //var selectedRow = $('input[name="defectOption"]:checked');
        var selectedValue = $('input[name="defectOption"]:checked').val();
        ;
        
        var testLogId = $('#TestLogId').val();
        if (selectedValue) {
            //var selectedRow = $('input[name="defectOption"]:checked').closest('.defect-modal-row'); // Get the closest row
            ;
            addDefectButton(selectedValue);
            // Retrieve additional information
            //var defectID = selectedRow.find('.defect-row-id .defect-modal-text-wrapper-3').text();
            //var defectSummary = selectedRow.find('.defect-row-summary .defect-modal-text-wrapper-3').text();
            //var defectStatus = selectedRow.find('.defect-row-status .defect-modal-text-wrapper-3').text();
            showLoadingSpinner();
            $.ajax({
                url: '/QTest/LinkDefectsToTestLogs',
                type: 'POST',
                contentType: 'application/json',
                data: JSON.stringify({ pid: [selectedValue], testLogId: testLogId }),
                success: function (response) {
                    showBannerNotification("Defects linked successfully:", response);
                    removeRow();
                    hideDefectLink();
                    closeDefectPopup();
                    console.log(response);
                    //window.location.href = '/QTest';
                    var params = sessionStorage.getItem("params");
                    ////debugger;
                    $.ajax({
                        type: 'GET',
                        url: `../QTest/_GetTestLogs?${params.toString()}`, // Replace with your backend URL
                        success: function (response) {
                            $("#execute_rightPanel").html(response)
                            //window.isinputsModified = true
                            hideLoadingSpinner();
                        }
                    });
                },
                error: function (error) {
                    console.error('Error linking defects:', error);
                    showBannerNotification("Error linking defects.");
                },
                complete: function () {
                    hideLoadingSpinner();
                }
            });

            //console.log('Selected Value:', selectedValue);
        } else {
            showBannerNotification('Please select at least one defect');
        }
        /*var checkedValues = [];
        var testLogId = $('#TestLogId').val();
        // Iterate through checked row checkboxes
        $('.defect-modal-checkbox:checked').each(function () {
            var row = $(this).closest('.defect-modal-row'); // Get the closest row
            var value = row.find('.defect-row-id .defect-modal-text-wrapper-3').text(); // Get the value from the ID column
            checkedValues.push(value); // Store the value
           
        });
        checkedValues.forEach((item) => {
            addDefectButton(item)
        });

        console.log(checkedValues);
        if (checkedValues.length === 0) {
            console.log("null")
            showModal('Please select at least one defect')
        }
        else {
            $.ajax({
                url: '/QTest/LinkDefectsToTestLogs',
                type: 'POST',
                contentType: 'application/json',
                data: JSON.stringify({ pid: checkedValues, testLogId: testLogId }),
                success: function (response) {
                    showModal("Defects linked successfully:", response);
                    removeRow();
                    hideDefectLink();
                    closeDefectPopup();
                    console.log(response);
                },
                error: function (error) {
                    console.error('Error linking defects:', error);
                    showModal("Error linking defects.");
                }
            });
        }*/
    });
    // Function to remove a defect from the table
    window.removeDefect = function (button) {
        var row = button.parentNode.parentNode;
        row.parentNode.removeChild(row);
    }


    // Function to clear the defect table
    //function clearDefectTable() {
    //    var table = document.getElementById("myTable");
    //    var rowCount = table.rows.length;

    //    // Remove all rows except the header
    //    for (var i = rowCount - 1; i > 0; i--) {
    //        table.deleteRow(i);
    //    }
    //}

    //async function fetchDefectRequiredFieldsOptions() {
    //    try {
    //        const response = await fetch('QTest/GetRequiredDefectFieldsOptions');
    //        //debugger;

    //        if (!response.ok) {
    //            throw new Error('Network response was not ok');
    //        }
    //        const responseText = await response.Response.text();
    //        const data2 = JSON.parse(responseText);
    //        const data = JSON.parse(response.Response.json());
    //        //const data = await response.Response.json();
    //        return `<option value="0"></option>` +
    //            data.map(item => `<option value="${item.value}">${item.label}</option>`).join('');
    //    } catch (error) {
    //        console.error('Error fetching Assign To options:', error);
    //        return '<option value="">Error loading options</option>';
    //    }
    //}
    async function fetchFieldOptions(field) {
        try {
            const response = await fetch(`QTest/${field}`);
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            const data = await response.json();
            ////debugger;
            //return `<option value="0"></option>` +
            //    data.filter(item => item.is_active == true)
            //        .map(item => `<option value="${item.value}">${item.label}</option>`)
            //        .join('');
            return data;
        } catch (error) {
            console.error(`Error fetching ${field} release options:`, error);
            return '<option value="">Error loading options</option>';
        }
    }
    //function base64Encode(str) {
    //    return btoa(encodeURIComponent(str));  // Encode to base64
    //}
    //new Defect js
    async function initializeCache(selectedReleaseId) {
        const [affectedReleaseOptions, severityOptions, priorityOptions, fixedReleaseOptions, assignToOptions, targetReleaseBuildOptions, applicationOtions, statusOptions, typeOptions,
            reasonOptions, categoryOptions, teamOptions] = await Promise.all([
                fetchFieldOptions('GetAffectedReleaseOptions'),
                fetchFieldOptions('GetSeverityOptions'),

                fetchFieldOptions('GetPriorityOptions'),
                fetchFieldOptions('GetFixedReleaseOptions'),
                fetchFieldOptions('GetAssignToOptions'),
                fetchFieldOptions('GetTargetReleaseBuildOptions'),
                fetchFieldOptions('GetApplicationOptions'),
                fetchFieldOptions('GetStatusOptions'),
                fetchFieldOptions('GetTypeOptions'),

                fetchFieldOptions('GetReasonOptions'),
                fetchFieldOptions('GetCategoryOptions'),

                fetchFieldOptions('GetTeamOptions')
            ]);
        //targetReleaseBuildOptions, applicationOtions, assignToOptions, fixedReleaseOptions
        //fetchFieldOptions('GetTargetReleaseBuildOptions'),
        //fetchFieldOptions('GetApplicationOptions'),
        //fetchFieldOptions('GetAssignToOptions'),
        //fetchFieldOptions('GetFixedReleaseOptions'),
        //cache.affectedReleaseBuildFieldsDropdownValues = affectedReleaseOptions;
        cache.severityDropdownValues = severityOptions;
        cache.priorityDropdownValues = priorityOptions;
        cache.statusDropdownValues = statusOptions;
        cache.typeDropdownValues = typeOptions;
        cache.fixedReleaseBuildDropdownValues = fixedReleaseOptions;
        cache.assignedToDropdownValues = assignToOptions;
        cache.targetReleaseBuildDropdownValues = targetReleaseBuildOptions;
        cache.applicationDropdownValues = applicationOtions;
        cache.reasonDropdownValues = reasonOptions;
        cache.categoryDropdownValues = categoryOptions;
        cache.teamDropdownValues = teamOptions;

        //for affected release since its pre-populated value and whole dropdown list is not needed
        //math.abs comparison below is because  the affected release value from allowed values received from qTest has -ve values as well but the
        //value in sidebar is +ve so we need to send the actual allowed value as received from qTest
        ////debugger;
        const matchingRelease = affectedReleaseOptions.find(r => Math.abs(r.value) === Math.abs(selectedReleaseId));
        let affectedRelease = null;
        if (matchingRelease !== null && matchingRelease !== undefined) {
            affectedRelease = {
                value: matchingRelease.value,
                label: matchingRelease.label
            };
        }
        cache.affectedRelease = affectedRelease;
        var cacheString = JSON.stringify(cache);
        sessionStorage.setItem("cacheData", cacheString);
    }
    $('#btnNewDefect').on('click', async function (event) {
        closeDefectPopup();
        if (window.isStateModified) {
            const userConfirmed = await showModalDialog();
            if (!userConfirmed) {
                return; // Exit if the user does not confirm
            }
        }
        //debugger;
        window.isStateModified = false;
        sessionStorage.setItem('CurrentPageName', 'CreateDefectPage');
        //debugger;
        event.preventDefault();
        //if (
        //    cache.affectedReleaseBuildFieldsDropdownValues === null ||
        //    cache.severityDropdownValues === null ||
        //    cache.priorityDropdownValues === null ||
        //    cache.statusDropdownValues === null ||
        //    cache.typeDropdownValues === null ||
        //    cache.reasonDropdownValues === null ||
        //    cache.categoryDropdownValues === null ||
        //    cache.teamDropdownValues === null
        //) {
        //    // Initialize the cache if any of the required fields are null
        //    await initializeCache();
        //}
        let cachedData = sessionStorage.getItem("cacheData");
        var selectedReleaseId = $('#releaseDropdown option:selected').val();

        // Check if cachedData is null, empty, or invalid
        if (!cachedData) {
            // If cache data is not found, initialize it and store in sessionStorage
            await initializeCache(selectedReleaseId);
        }
        var testLogId = $('#TestLogId').val();
        var projectId = $('#projectDropdown').data('project-id');
        var projectPid = $('#projectDropdown').data('project-pid');
        var projectValue = ($('#projectDropdown').text()).trim();
        // Trim newline characters from the beginning and end
        //projectValue = projectValue.replace(/^\n+|\n+$/g, '');
        var projectLabel = projectPid + " " + projectValue;
        //var selectedReleaseName = $('#releaseDropdown option:selected').text();
        var selectedTestRunPid = $('#testRunPid').text();
        var selectedTestCasePid = $('#testCasePid').text();
        //debugger;
        //$('.***Dropdown').html(cache.affectedReleaseBuildFieldsDropdownValues);
        openDefectCreatePage(testLogId, selectedTestRunPid, selectedTestCasePid, projectId, projectLabel);
    });

    function openDefectCreatePage(testLogId, selectedTestRunPid, selectedTestCasePid, projectId, projectLabel) {
        //var compressedCache = base64Encode(cacheString);
        //console.log("Length***", cacheString.length);
        //console.log("Cache Length:", compressedCache.length);
        // Logic to open the defect creation page
        //window.location.href = `/QTest/defectCreate?testLogId=${testLogId}&selectedTestRunPid=${selectedTestRunPid}&selectedTestCasePid=${selectedTestCasePid}&projectId=${projectId}&selectedReleaseId=${selectedReleaseId}&projectLabel=${projectLabel}`;
        showLoadingSpinner()
        $.ajax({
            method: "GET",
            url: `/QTest/defectCreate?testLogId=${testLogId}&selectedTestRunPid=${selectedTestRunPid}&selectedTestCasePid=${selectedTestCasePid}
            &projectId=${projectId}&projectLabel=${projectLabel}`,
            //url: `/QTest/defectCreate`,
            //data: {
            //    testLogId: testLogId,
            //    selectedTestRunPid: selectedTestRunPid,
            //    selectedTestCasePid: selectedTestCasePid,
            //    projectId: projectId,
            //    selectedReleaseId: selectedReleaseId,
            //    projectLabel: projectLabel,
            //    cache: compressedCache
            //},
            success: function (response) {
                ////debugger
                //let state = history.state
                //history.pushState(state, '', ``)
                $("#execute_rightPanel").html(response)
                //hideLoadingSpinner()

            },
            
            complete: function () {
                hideLoadingSpinner()
            },
            error: function (xhr, status, error) {
                console.error("AJAX Error: ", status, error);
            }
        })

    }


    // Function to handle form submission
    //$('#testLogForm').on('submit', function (event) {
    //    event.preventDefault(); // Prevent the form from submitting the usual way
    //    saveData(); // Call a function to handle saving
    //});

    //#region Detecting Unsave Changes
    window.isStateModified = false

    //document.querySelector("#tc-description").addEventListener("change", function (event) {
    //    //debugger
    //    isInputsModified = true;
    //    console.log(event.target.name);
    //});



    //const originalAjax = $.ajax;
    //$.ajax = function (options) {
    //    //debugger
    //    if (window.isinputsModified && isOutsideContainer()) {

    //        showModalDialog().then((result) => {
    //            if (result) {
    //                originalAjax(options); // Proceed with the AJAX call
    //                window.isinputsModified = false
    //            }
    //        }).catch((result) => {
    //            //debugger
    //            console.log('API call canceled:', result);
    //            hideLoadingSpinner()

    //        });
    //    } else {
    //        originalAjax(options); // Proceed normally if inside container
    //    }
    //};

    //// 5. Check if the API call is made outside the container
    //function isOutsideContainer() {
    //    //debugger
    //    const container = document.getElementById("test-run-frames");
    //    const rect = container.getBoundingClientRect();

    //    // Get the current position of the event (can be modified based on event handling)
    //    const position = {
    //        x: window.event ? window.event.clientX : 0,
    //        y: window.event ? window.event.clientY : 0,
    //    };
    //    // Check if the position is outside the container's bounds
    //    return !(
    //        position.x >= rect.left &&
    //        position.x <= rect.right &&
    //        position.y >= rect.top &&
    //        position.y <= rect.bottom
    //    );
    //}






    //function showModalDialog() {
    //    return new Promise((resolve, reject) => {

    //        showactionDialog("You have unsaved changes. Are you sure you want to proceed?")

    //        // Handle the "Yes" button
    //        $("#confirmBtn").on('click', () => {
    //            hideactionDialog(); // Hide the modal
    //            resolve(true); // Resolving with "true" indicating user confirmed
    //        });

    //        // Handle the "No" button
    //        $("#cancelBtn").on('click', () => {
    //            hideactionDialog(); // Hide the modal
    //            //debugger
    //            reject(false); // Rejecting with "false" indicating user canceled
    //        });

    //        //// Handle the close button (Reject the promise)
    //        //$(".close-btn").on('click', () => {
    //        //    hideactionDialog(); // Hide the modal
    //        //    reject(false); // Rejecting with "false" if user closes the modal
    //        //});
    //    });
    //}
    $(".test-execution-frame-2 textarea, .test-execution-frame-2 select, .non-expandable-textarea[contenteditable='true']").on("input", function () {
        ////debugger;
        window.isStateModified = true; // Set the unsaved changes flag
        console.log(window.isStateModified);
    });


    //$(document).on("click", function (e) {
    //    ////debugger;
    //    try {
    //        window.isAjaxAborted = false;
    //        // Check if the click event occurred outside the #tc-description element
    //        var parent = $(e.target).closest("#test-run-frames");
    //        if (parent.length === 0) {
    //            $(document).ajaxSend(function (event, jqxhr, settings, status,) {
    //                //debugger;



    //                if (window.isStateModified) {
    //                    if (!window.isAjaxAborted) {
    //                        var res = confirm("Do you want to proceed?");
    //                    }
    //                    ////debugger
    //                    if (!res) {
    //                        //window.isAjaxAborted = true;
    //                        jqxhr.abort();

    //                        return;

    //                        console.log("HTTP request aborted!");
    //                    } else {

    //                        window.isStateModified = false;
    //                    }

    //                }
    //            });
    //        }
    //    } catch (err) {
    //        ////debugger
    //        console.log(err)
    //    }



    //});


    //$("#linkDefect").on("click", function () {
    //    //debugger
    //    window.isinputsModified = true
    //})



    //window.addEventListener('beforeunload', function (event) {
    //    //debugger
    //    if (window.isinputsModified) {
    //        event.preventDefault();
    //    }
    //});

    // Detecting Change inside of the frame
    //$("#test-run-frames").on('change input', function (event) {
    //    //debugger

    //    window.isinputsModified = true
    //    /*$("#saveButton").removeAttr("style disabled")*/


    //})

        //#endregion






    // Separate handler for the Save button
    $('#submitButton').on('click', function () {
        event.preventDefault(); // Prevent the form from submitting the usual way
        // Call validateStatusChange to check if the status is valid
        if (validateStatusChange()) {
            saveData(); // Only call saveData if validation passes
        }
    });

    // Event listener for the Update button
    $('#updateButton').on('click', function (event) {
        event.preventDefault(); // Prevent the default action of the button
        updateData(); // Call a function to handle updating
    });

    // Event listener for the Close button
    $('#closeButton').on('click', async function (event) {
        debugger;
        if (window.isStateModified) {
            const userConfirmed = await showModalDialog();

            if (!userConfirmed) {
                return; // Exit if the user does not confirm
            }
        }
        window.isStateModified = false;
        sessionStorage.setItem('CurrentPageName', 'ExecuteTestCasesPage');
        event.preventDefault(); // Prevent the default action of the button
        //closePage(); // Call a function to handle closing the page
        goBack()
        //if (window.isinputsModified) {
        //    showModalDialog().then((result) => {
        //        //debugger
        //        event.preventDefault();
        //        goBack()
        //    })
        //} else {
        //    goBack()
        //}

    });
    function goBack() {
        debugger;
       
        if (!window.isTestRunParentSelected) {
           
            const testRunPid = sessionStorage.getItem("testRunPid");
            window.fetchTestRunsByPid(testRunPid,true);
            //$.ajax({

            //    type: 'GET',
            //    url: '../QTest/GetTestRunByPid',
            //    data: { pid: testRunPid, page: 1 },
            //    success: function (response, status) {

            //        //debugger
            //        if (response) {
            //            //const testRunPid = sessionStorage.getItem("testRunPid");
            //            $('#execute_rightPanel').html(response);
            //            //window.initializeTree();
                       
            //            //hideLoadingSpinner()
            //        }
            //    }
            //    ,
            //    error: function (jqxhr, status, error) {
            //        //////debugger;
            //        // This will allow you to capture the error directly in this AJAX call
            //        console.error("AJAX Error from #execute click:", status, error);
            //        // You can also trigger the global error handler manually if needed
            //        //$(document).trigger('ajaxError', [jqxhr, status, error]);
            //    }

            //});
            return;
        }
        //const state = history.state;
        sessionStorage.removeItem('params');
        let currentParentId = sessionStorage.getItem("CurrentSelectedParentId")
        let currentParentType = sessionStorage.getItem("CurrentSelectedParentType")
        //var selectedTestSuiteId = history.state.selectedTestSuiteId;
        if (currentParentId) {
            $('.TriggerTestRun[data-id="' + currentParentId + '"][data-expanded="false"][data-type="' + currentParentType + '"]').addClass('active');


            //let currentLi = selectedTestSuite.closest('li.parent_li');
            //const spanElement = currentLi.find('> span');
            //selectedTestCycleName = spanElement.text();
            //selectedTestSuiteName = selectedTestSuite.data('name');

            const testRunPid = sessionStorage.getItem("testRunPid");
            if (testRunPid) {
                window.fetchTestRunsByPid(testRunPid, true);
            } else {
                window.FetchTestRuns(currentParentId, currentParentType)
            }

                $.ajax({

                    //url: `../QTest/UpdateRightPanel?id=${history.state.id}`,
                    url: `../QTest/GetTestRunDetails`,
                    //data: { selectedTestSuiteId: history.state.selectedTestSuiteId },
                    type: 'GET',
                    beforeSend: function () {

                        showLoadingSpinner()

                    },
                    success: function (response) {
                        ////debugger
                        //let state = history.state
                        //history.pushState(state, '', ``)
                        $('#execute_rightPanel').empty();


                        window.appendSearchBox();
                        var tableContent = $('<div class="test-execution-frame-35" id="execute_testrun_details"></div>');
                        $('#execute_rightPanel').append(tableContent);
                        $("#execute_testrun_details").html(response)

                        //hideLoadingSpinner()

                    },
                    error: function (xhr, status, error) {
                        console.error("AJAX Error: ", status, error);
                    }
                });
            if (sessionStorage.getItem("testRunPid")) {
                sessionStorage.removeItem('testRunPid')
            }
            
            
        }
        //history.forward(1)
    };

    //function collapseSidebarNodeById(id, type) {
    //    const $node = $('.TriggerTestRun[data-id="' + id + '"][data-type="' + type + '"]');

    //    if ($node.length) {
    //        $node.removeClass('active');

    //        const $li = $node.closest('li.parent_li');
    //        if ($li.length) {
    //            $li.attr('data-expanded', 'false');
    //            $li.children('ul').css('display', 'none');

    //            // Reset the toggle icon
    //            $li.find('> span.toggle .fa')
    //                .removeClass('fa-rotate-90')
    //                .addClass('fa-rotate-0');
    //        }
    //    }
    //}


    // Listen for changes on the status dropdown
    $('select[name="status"][data-test-run="unexecuted"]').on('change', function () {
        var statusDropdown = $(this);

        // If a value other than "Unexecuted" is selected, disable "Unexecuted" option
        if (statusDropdown.val() !== "605") { // "605" is the value for "Unexecuted"
            statusDropdown.find('option[value="605"]').prop('disabled', true);
        }
    });
    function validateStatusChange() {
        var statusDropdown = $('select[name="status"][data-test-run="unexecuted"]');

        // Check if the status dropdown is still set to "Unexecuted"
        if (statusDropdown.val() === "605") { // "605" represents "Unexecuted"
            showBannerNotificationFail('Please change the status to proceed.');
            return false; // Prevent save due to validation failure
        } else {
            return true; // Allow save due to validation success
        }
    }



    // Declaring the pid Variable --Kallol Dhar
    var pids = [];
    function saveData() {
        // Get the form data
        //;
        //window.isinputsModified = false
        var selectedTestRunId = $('#SelectedTestRunId').val();
        var testLogId = $('#TestLogId').val();
        var testCaseId = $('#TestCaseId').val();
        var testCaseVersionId = $('#TestCaseVersionId').val();
        var exeStartDate = $('#ExeStartDate').val();
        var exeEndDate = $('#ExeEndDate').val();
        var selectedstatusId = $('#status').val();
        var selectedstatusName = $('#status option:selected').text().trim();
        //console.log("start date", exeStartDate);
        //console.log("end date",exeEndDate);

        // Initialize an array to store table data
        var tableData = [];

        // Iterate over table rows and extract values

        $('.table-body .table-row').each(function () {
            console.log("triggered");
            ////debugger
            var stepNo = $(this).find('.step-number').text().trim();
            var statusSelect = $(this).find('select[name^="TestLogs[' + stepNo + '].status_id"]');
            var statusId = statusSelect.val();

            if (!statusId) {
                statusId = 605; // Default status ID if none selected
            }

            var statusName = statusSelect.find('option:selected').text().trim();
            var actualResult = $(this).find('div[name^="TestLogs[' + stepNo + '].actual_result"]').html(); // Fetch the HTML content
            // Replace /\"/g with '\\"'
            actualResult = actualResult.replace(/\"/g, '\\"').replace(/<p><\/p>/g, '').replace(/<div><\/div>/g, '').replace(/&nbsp;/g, ' ');

            console.log("======> status", statusName);

            var testStepId = $(this).find('input[name^="TestLogs[' + stepNo + '].test_step_id"]').val();
            var testStepLogId = $(this).find('input[name^="TestLogs[' + stepNo + '].test_step_log_id"]').val();
            var parentId = $(this).find('input[name^="TestLogs[' + stepNo + '].parent_id"]').val();
            var calledTestCaseId = $(this).find('input[name^="TestLogs[' + stepNo + '].called_test_case_id"]').val();

            // Create row data object
            var rowData = {
                testStepId: testStepId,
                testStepLogId: testStepLogId,
                parentId: parentId,
                statusId: statusId,
                statusName: statusName,
                actualResult: actualResult,
                calledTestCaseId: calledTestCaseId
            };

            console.log("521======> rowData", rowData);

            // Escape newline characters in string properties
            for (var key in rowData) {
                if (rowData[key] && typeof rowData[key] === 'string') {
                    rowData[key] = rowData[key].replace(/\n/g, '\\n').replace(/\r/g, '\\r');
                }
            }

            // Push row data to tableData array
            tableData.push(rowData);
        });

        //console.log("Table Data: ", tableData);
        //;
        debugger
        // Create a FormData object
        var formData = new FormData();
        formData.append('selectedTestRunId', selectedTestRunId);
        formData.append('testLogId', testLogId);
        formData.append('testCaseId', testCaseId);
        formData.append('testCaseVersionId', testCaseVersionId);
        formData.append('exeStartDate', exeStartDate);
        formData.append('exeEndDate', exeEndDate);
        formData.append('selectedstatusId', selectedstatusId);
        formData.append('selectedstatusName', selectedstatusName);
        formData.append('tableData', JSON.stringify(tableData));
        formData.append('attachments', JSON.stringify(attachmentData));

        //sending pids to do linking of defects  ---Kallol Dhar
        formData.append('pid', JSON.stringify(pids.length === 0 ? null : pids));

        // console.log("Form Data: ", json.stringify(formData));
        //for (var pair of formData.entries()) {
        //    console.log(pair[0] + ': ' + pair[1]);
        //}

        // Make an AJAX POST request with the form data

        showLoadingSpinner();

        $.ajax({
            url: '/QTest/CreateFunc', // Backend endpoint
            method: 'PUT',
            data: formData, // Send form data
            processData: false, // Prevent jQuery from automatically processing the data
            contentType: false, // Set content type to false to let the browser automatically set it
            success: function (response) {

                //console.log('Data saved successfully:', response);
                //alert('Test log saved successfully!');

                showBannerNotification('Test log saved successfully!');

                //location.reload()
                // Redirect to the previous page
                //window.history.back();
                var params = sessionStorage.getItem("params");
                ////debugger;
                $.ajax({

                    type: 'GET',
                    url: `../QTest/_GetTestLogs?${params.toString()}`, // Replace with your backend URL

                    success: function (response) {


                        $("#execute_rightPanel").html(response)
                        hideLoadingSpinner();
                    }

                });

            },
            error: function (xhr, status, error) {
                console.error('Failed to save data:', error);
                //alert('Failed to save data. Please try again.');
                showBannerNotification('Failed to save data. Please try again');

            },
            complete: function () {

                hideLoadingSpinner();
            }
        });
    }

    // Function to update the form data
    // function updateData() {
    //     alert('Update button clicked!');
    // }

    // Function to close the current page and display the previous page
    function closePage() {
        // Navigate back in the browser's history
        window.history.back();
    }

    // Cache master checkbox and row checkboxes for reuse
    const $masterCheckbox = $('#masterCheckbox');
    const $rowCheckboxes = $('.row-checkbox');

    // Event handler for master checkbox
    $masterCheckbox.change(function () {
        const isChecked = $(this).prop('checked');

        // Only check/uncheck rows that are visible (filtered by Business or Show All Steps)
        $('.table-body .table-row:visible .row-checkbox').prop('checked', isChecked);

        // If master checkbox is unchecked, reset the master checkbox state after updating status
        if (!isChecked) {
            $masterCheckbox.prop('checked', false);
        }
    });

    // Event handler for individual row checkboxes
    $rowCheckboxes.change(function () {
        // Check if all visible row checkboxes are checked
        const allVisibleChecked = $('.table-body .table-row:visible .row-checkbox:checked').length === $('.table-body .table-row:visible .row-checkbox').length;

        // If all visible rows are checked, check the master checkbox; otherwise, uncheck it
        $masterCheckbox.prop('checked', allVisibleChecked);
    });

    // Event handler for selected steps button
    $('#selectedStepsButton').on('click', function () {
        var selectedStatusId = $('#markStatus').val(); // Get the selected status ID from the dropdown
        var selectedStatusName = $('#markStatus option:selected').text().trim(); // Get the selected status name
        console.log("Selected Status ID: " + selectedStatusId);

        // Iterate over all row checkboxes that are visible
        $('.table-body .table-row:visible .row-checkbox').each(function () {
            if ($(this).prop('checked')) {
                // If the row checkbox is checked, update the status for that row

                // Find the select element for status in the corresponding row
                var $statusSelect = $(this).closest('.table-row').find('select[name*="status_id"]');

                // Set the selected status ID
                $statusSelect.val(selectedStatusId).trigger('change'); // Trigger 'change' event after setting value
            }
        });

        // If no individual rows are selected and master checkbox is not checked, handle this case
        if (!$('.row-checkbox:checked').length) {
            // No individual rows are selected
            // Optionally, display a message or perform any other action as needed
            console.log("No individual rows are selected.");
        }
    });



    // Event handler for radio buttons (filter change)
    $('input[name="filterRadio"]').change(function () {
        const filterValue = $(this).val();

        // Filter logic
        if (filterValue === 'Business') {
            $('.table-body .table-row').each(function () {
                const category = $(this).find('.uat-category').data('category');
                if (category !== businessCategory.value) {
                    $(this).hide();
                    $(this).find('.row-checkbox').prop('checked', false); // Uncheck rows outside the filter
                } else {
                    $(this).show();
                }
            });
        } else {
            $('.table-body .table-row').show(); // Show all rows for "Show All Steps"
        }

        // Reset the master checkbox
        const allVisibleChecked = $('.table-body .table-row:visible .row-checkbox:checked').length === $('.table-body .table-row:visible .row-checkbox').length;
        $masterCheckbox.prop('checked', allVisibleChecked);
    });

    function showSaveModal(message) {
        $('#modalMessage').text(message);
        $('#myModal').show();
        $('#okButton').on('click', function () {

            $('#myModal').hide();
            // Redirect to the previous page
            //window.history.back();
        });
    }


    function showModal(message) {
        $('#modalMessage').text(message);
        $('#myModal').show();
        //$('#okButton').on('click', function () {
        //    $('#myModal').hide();
        //    // Redirect to the previous page
        //    window.history.back();
        //});
    }

    // Close the modal when the OK button is clicked
    $('#okButton').on('click', function () {
        $('#myModal').hide();
    });

    //$('input[name="filterRadio"]').change(function () {
    //    var filterValue = $(this).val();
    //    //debugger;

    //    console.log(filterValue);
    //    if (filterValue === 'Business') {
    //        $('.table-body .table-row').each(function () {
    //            var category = $(this).find('.uat-category').data('category');
    //            console.log(category);
    //            if (category !== businessCategory.value) {
    //                $(this).hide();
    //            } else {
    //                $(this).show();
    //            }
    //        });
    //    } else {
    //        $('.table-body .table-row').show(); // Show all rows if filter is not 'Business'
    //    }
    //});

    $('.test-run-div-wrapper').on('click', async function (event) {
        sessionStorage.setItem('CurrentPageName', 'DefectDetailsPage');
        event.preventDefault();
        //if (
        //    cache.affectedReleaseBuildFieldsDropdownValues === null ||
        //    cache.severityDropdownValues === null ||
        //    cache.priorityDropdownValues === null ||
        //    cache.statusDropdownValues === null ||
        //    cache.typeDropdownValues === null ||
        //    cache.reasonDropdownValues === null ||
        //    cache.categoryDropdownValues === null ||
        //    cache.teamDropdownValues === null
        //) {
        //    // Initialize the cache if any of the required fields are null
        //    await initializeCache();
        //}
        let cachedData = sessionStorage.getItem("cacheData");
        var selectedReleaseId = $('#releaseDropdown option:selected').val();
        // Check if cachedData is null, empty, or invalid
        if (!cachedData) {
            // If cache data is not found, initialize it and store in sessionStorage
            await initializeCache(selectedReleaseId);
        } 
        var defectData = $(this).prev('.modal-defect-data').data();
        console.log(defectData.pid);
        var defectPid = defectData.pid; // Get the defect ID
        var defectId = $(this).data('id');
        var projectId = $('#projectDropdown').data('project-id');
        var projectPid = $('#projectDropdown').data('project-pid');
        var projectValue = ($('#projectDropdown').text()).trim();
        // Trim newline characters from the beginning and end
        //projectValue = projectValue.replace(/^\n+|\n+$/g, '');
        var projectLabel = projectPid + " " + projectValue;
        var selectedReleaseId = $('#releaseDropdown option:selected').val();
        //var selectedReleaseName = $('#releaseDropdown option:selected').text();
        var selectedTestRunPid = $('#testRunPid').text();
        var selectedTestCasePid = $('#testCasePid').text();
        //fetchDefectDetails(defectId);
        openDefectViewPage(selectedTestRunPid, selectedTestCasePid, projectId, projectLabel, defectPid, defectId); // Pass the defect ID
    });
    function fetchDefectDetails(defectId) {
        $.ajax({
            url: `QTest/GetDefectDetailsForLinkedDef?defectId=${defectId}`,
            type: 'GET',
            success: function (response) {
                console.log("Defect Details:", response);
                // Use response data as needed, e.g., populate a modal or display on the page
            },
            error: function (xhr, status, error) {
                console.error("An error occurred:", error);
            }
        });
    }

    function openDefectViewPage(testRunPid, selectedTestCasePid, ProjectId, ProjectLabel, defectPid, defectId) {
        //window.location.href = `/QTest/defectCreate?selectedTestRunPid=${testRunPid}&selectedTestCasePid=${selectedTestCasePid}&projectId=${ProjectId}&projectLabel=${ProjectLabel}&defectPid=${defectPid}&defectId=${defectId}&viewMode=true`; // Append viewMode=true to differentiate
        showLoadingSpinner()
        $.ajax({
            method: "GET",
            url: `/QTest/defectCreate?selectedTestRunPid=${testRunPid}&selectedTestCasePid=${selectedTestCasePid}&projectId=${ProjectId}&projectLabel=${ProjectLabel}&defectPid=${defectPid}&defectId=${defectId}&viewMode=true`,
            
            success: function (response) {
                ////debugger
                //let state = history.state
                //history.pushState(state, '', ``)
                $("#execute_rightPanel").html(response)
                //hideLoadingSpinner()

            },
            error: function (xhr, status, error) {
                console.error("AJAX Error: ", status, error);
            },
            complete: function () {
                hideLoadingSpinner()
            }
        })


    }

    // Initialize fields and icons
    setupEditableFields();

    // Function to handle field click and show the editor icon
    function setupEditableFields() {
        debugger;
        $(".actual-result").each(function () {
            const parentField = $(this); // Parent div (Description, description, or result)
            const editableField = parentField.find(".non-expandable-textarea"); // Editable child element
            const icon = parentField.find(".editor-icon"); // Icon inside the parent div

            // Handle field click to position and show the icon
            parentField.on("click", function (e) {
                e.stopPropagation(); // Prevent event bubbling
                $(".editor-icon").hide(); // Hide all icons first

                // Change the border color only if the parent has the .Description class
                if (parentField.hasClass("actual-result")) {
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
                $(".actual-result").css('border-color', ''); // Reset border color for all fields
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
        $('.table-row-cell-actual-result').on('click', 'a', function (e) {
            e.preventDefault(); // Prevent default behavior
            const href = $(this).attr('href');
            if (href) {
                const parentDiv = $(this).closest('.text-container'); // Find the closest .text-container
                const editableDiv = parentDiv.find('[contenteditable="true"]'); // Locate the editable div

                // Disable editing temporarily
                editableDiv.attr('contenteditable', 'false');

                // Choose to open the link in a new tab or the same tab
                if (parentDiv.hasClass('non-expandable-textarea')) {
                    // For non-expandable-textarea, open in a new tab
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

    function showLoadingSpinner() {
        $('#loading-spinner').show();
    }

    function hideLoadingSpinner() {
        $('#loading-spinner').hide();
    }

    function showModalLoadingSpinner() {
        $('#loading-spinner').show();

    }

    function hideModalLoadingSpinner() {
        $('#loading-spinner').hide();
    }

    //add the loading spinner to defect modal
    function renderRowsForLoading() {
        let rowHtml = `
    <div class="defect-modal-row-spinner" id="loader">
        <div class="defect-modal-cell-spinner">
            <div class="table-left-cell-no-data">
              <div class="spinners"></div>
            </div>
       </div>
    </div>
  `;
        $('#defectSearchScrollableContainer').append(rowHtml);
    }

    //remove loader
    function removeLoader() {
        $('#loader').remove();
    }

    function renderRowsForNoData(message) {
        let rowHtml = `
        <div class="defect-modal-row no-data">
            <div class="defect-modal-cell-spinner">
                <div class="table-left-cell-no-data">
                    <div class="no-data-text">${message}</div>
                </div>
            </div>
        </div>
  `;
        $('#defectSearchScrollableContainer').append(rowHtml);
    }

    $('#searchInput').on('input', function () {
        removeSearchResultMessage();// Hide the error message
    });

    //clear search result while entering value for 2nd model
    $('#searchInputDefectModal').on('input', function () {
        removeSearchResultMessage2();// Hide the error message
    });

    function showSearchResultMessage(message) {
        $('#error-text').text(message);
    }
    function removeSearchResultMessage() {
        $('#error-text').text("");
    }
    function showSearchResultMessage2(message) {
        $('#error-text-2').text(message);
    }
    function removeSearchResultMessage2() {
        $('#error-text-2').text("");
    }

    $(".attachment-popup").hide(); // Initially hide the popup

    // Show popup with dummy data when clicking #log-attachment
    $("#log-attachment").click(function () {
        //openPopup(["Document1.pdf", "Report.xlsx", "Image.png"]);
        $(".attachment-popup").fadeIn();
    });

    // Show popup with a larger dummy dataset when clicking .step-log-attachments
    $(".step-log-attachments").click(function () {
        //let data = [
        //    "Document1.pdf", "Report.xlsx", "Image.png",
        //    "Document2.docx", "Presentation.pptx", "Notes.txt",
        //    "Image2.jpg", "Spreadsheet.csv", "Summary.pdf"
        //];
        //openPopup(data);
        $(".attachment-popup").fadeIn();
    });

    // Close popup
    $(".attachment-close-btn").click(function () {
        closePopup();
    });



    // Save button action
    $(".attachment-save-btn").click(function () {
        saveAttachments();
    });

    // Remove an item from the list
    $(document).on("click", ".attachment-remove-item", function () {
        $(this).parent().remove();
    });

    // Handle file selection via input
    $("#attachment-file-input").on("change", function (event) {
        handleFiles(event.target.files);
    });

    // Drag & Drop Events
    let dropArea = $("#attachment-drop-area");

    dropArea.on("dragover", function (event) {
        event.preventDefault();
        dropArea.addClass("drag-over");
    });

    dropArea.on("dragleave", function () {
        dropArea.removeClass("drag-over");
    });

    dropArea.on("drop", function (event) {
        event.preventDefault();
        dropArea.removeClass("drag-over");

        let files = event.originalEvent.dataTransfer.files;
        handleFiles(files);
    });

    // Click "Browse" to trigger file input
    $("#attachment-file-select").click(function () {
        $("#attachment-file-input").click();
    });

    // Close popup
    function closePopup() {
        $(".attachment-popup").fadeOut(); // Hide popup smoothly
    }

    // Function to handle file selection

    let selectedFiles = [];
    function handleFiles(files) {

        const allowedExtensions = /(\.xlsx|\.xls|\.doc|\.docx|\.jpg|\.jpeg|\.png|\.pdf|\.mp4)$/i;
        const validFiles = [];

        for (let file of files) {
            // Check file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                alert(`${file.name} exceeds 5MB. Please select smaller files.`);
                return;
            }

            // Check file extension
            if (allowedExtensions.exec(file.name) == null) {
                alert(`${file.name} is not a valid file type.`);
                return;
            }

            // Add file to the valid files array
            validFiles.push(file);
        }
        if (validFiles.length > 0) {
            selectedFiles = selectedFiles.concat(validFiles);
            console.log("Selected Files: ", selectedFiles);
            updateFileInput();
        }

        let itemList = $("#attachment-list");

        $.each(files, function (index, file) {
            let fileName = file.name;

            let item = $(`
                    <div class="attachment-list-item">
                         <span>${fileName}</span>
                         <button class="attachment-remove-item">❌</button>
                    </div>
                `);

            // Bind the file to the click event
            item.find('.attachment-remove-item').on('click', () => removeFile(file));

            $('#attachment-list').append(item);
        });
    }

    $(document).on('click', '.attachment-delete-item',async function () {
        const attachmentId = $(this).data('attachment-id');
        const testLogId = $(this).data('testlog-id'); // If testLogId is not set, it will return `undefined`
        const parent = $(this).parent();
        console.log('Attachment ID:', attachmentId);
        console.log('Test Log ID:', testLogId);

        const userConfirmed = await showModalDialogAttachment();
        if (!userConfirmed) {
            return;
        }
        $.ajax({
            type: 'DELETE',
            url: `/QTest/DeleteTestLogAttachment?testLogId=${testLogId}&attachmentId=${attachmentId}`,
            contentType: 'application/json',
            success: function () {
                console.log("Attachment deleted successfully");
                parent.remove();
            },
            error: function (xhr, status, error) {
                console.error("Failed to delete attachment:", error);
            }
        });
    });

    function getAttachments(testLogId) {
        $.ajax({
            url: `/QTest/GetTestLogAttachments?testLogId=${testLogId}`,
            type: 'GET',
            success: function (response) {
                console.log('Attachments:', response);
                renderAttachments(response);
            },
            error: function (xhr) {
                console.error(`Failed to load attachments: ${xhr.responseText}`);
            }
        });
    }

    function renderAttachments(attachments) {
        let itemList = $('#attachment-list');
        itemList.empty(); // Clear the existing list
        attachments.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
        attachments.forEach(attachment => {
            let item = $(`
            <div class="attachment-list-item">
                <span>${attachment.name}</span>
                <button data-attachment-id="${attachment.id}" 
                        data-testlog-id="${attachment.artifact_id}" 
                        class="attachment-delete-item">
                    ❌
                </button>
            </div>
        `);

            //// Bind delete event to the button
            //item.find('.attachment-delete-item').on('click', function () {
            //    deleteAttachment(attachment.Id, attachment.Artifact_id);
            //});

            itemList.append(item);
        });
    }

    function updateFileInput() {
        const input = $('#attachment-file-input')[0];
        toggleSaveButton();
        // Create a DataTransfer object to merge the current files with the newly added files
        const dataTransfer = new DataTransfer();

        // Add all the files from the selectedFiles array
        selectedFiles.forEach(file => {
            dataTransfer.items.add(file);
        });

        console.log("DataTransfer: ", dataTransfer);
        // Update the input element's files property with the merged files
        input.files = dataTransfer.files;


    }

    function saveAttachments() {
        const testLogId = $('#TestLogId').val();
        
        if (!testLogId) {
            alert('TestLogId is required');
            return;
        }

        if (selectedFiles.length === 0) {
            //alert('No files selected');
            return;
        }
        showLoadingSpinner();
        let formData = new FormData();
        selectedFiles.forEach(file => {
            formData.append('files', file);
        });

        $.ajax({
            url: `/QTest/UploadTestLogAttachments?testLogId=${testLogId}`,
            type: 'POST',
            data: formData,
            contentType: false,
            processData: false,
            success: function (response) {
               
                getAttachments(testLogId);
                selectedFiles = [];
                updateFileInput();
                hideLoadingSpinner();
                closePopup();
                showBannerNotification('Files uploaded successfully');
                
                //renderFileList();

            },
            error: function (xhr) {
                alert(`Error uploading files: ${xhr.responseText}`);
            }
        });
    }

    function removeFile(fileToRemove) {
        // Remove the file from the selectedFiles array
        selectedFiles = selectedFiles.filter(file => file.name !== fileToRemove.name);

        // Update the file input element and the display
        updateFileInput();
    }



    // for create testlog(unexecuted test log)

    let attachmentData = []; // Global array to store file data

    // Handle file selection and convert to Base64
    function handleFilesforCreate(files) {
        const allowedExtensions = /\.(xlsx|xls|doc|docx|jpg|jpeg|png|pdf|mp4)$/i;
        const maxSize = 5 * 1024 * 1024; // 5MB

        for (let file of files) {
            if (file.size > maxSize) {
                alert(`${file.name} exceeds 5MB. Please select smaller files.`);
                return;
            }

            if (!allowedExtensions.test(file.name)) {
                alert(`${file.name} is not a valid file type.`);
                return;
            }

            const reader = new FileReader();
            reader.onload = function (e) {
                attachmentData.push({
                    id: Date.now(), // Generate a unique ID if not available
                    name: file.name,
                    data: e.target.result.split(',')[1] // Remove the data type header
                });

                // Render the file list after adding
                renderFileList();
            };
            reader.readAsDataURL(file);
        }
    }

    // Render file list
    function renderFileList() {
        let itemList = $('#attachment-list');
        itemList.empty();

        attachmentData.forEach((file, index) => {
            let item = $(`
            <div class="attachment-list-item">
                <span>${file.name}</span>
                <button class="attachment-remove-item-create" data-index="${index}">❌</button>
            </div>
        `);

            itemList.append(item);
        });
    }

    // Remove file from list
    $(document).on('click', '.attachment-remove-item-create', function () {
        let index = $(this).data('index');
        if (index !== undefined) {
            attachmentData.splice(index, 1); // Remove file from array
            renderFileList(); // Re-render file list
        }
    });

    // Handle file selection (on click)
    $('#attachment-file-select-create').on('click', function () {
        $('#attachment-file-input-create').click();
    });

    // Handle file input change
    $('#attachment-file-input-create').on('change', function (e) {
        handleFilesforCreate(e.target.files);
    });

    // Drag & Drop Events
    let dropAreaCreate = $("#attachment-drop-area-create");

    dropAreaCreate.on("dragover", function (event) {
        event.preventDefault();
        dropAreaCreate.addClass("drag-over");
    });

    dropAreaCreate.on("dragleave", function () {
        dropAreaCreate.removeClass("drag-over");
    });

    dropAreaCreate.on("drop", function (event) {
        event.preventDefault();
        dropAreaCreate.removeClass("drag-over");

        let files = event.originalEvent.dataTransfer.files;
        handleFilesforCreate(files);
    });


    //preview attachment
    let imageCache = {};
    let isPreviewVisible = false;
    let imageLoading = false; // Track if an image is currently loading
    $('.downloadLink').on('mouseover', function (event) {
        event.preventDefault();
        //showLoadingSpinner();
        ;
        //var id = $(this).attr('id');
        var fileName = $(this).text();
        const testLogId = $(this).data('testlog-id');
        const attachmentId = $(this).data('attachment-id');

        // Determine the file extension
        const fileExtension = fileName.split('.').pop().toLowerCase();
        // List of allowed image file types
        const imageFileTypes = ['jpg', 'jpeg', 'png'];

        if (imageFileTypes.includes(fileExtension)) {
            const cacheKey = `${testLogId}-${attachmentId}-${fileName}`; // Unique key

            if (imageCache[cacheKey]) {
                // If the image is already cached, show it immediately
                showPreview(imageCache[cacheKey], event.currentTarget);
                return;
            }
            imageLoading = true;
            // Fetch the image data using AJAX
            $.ajax({
                url: `/QTest/DownloadTestogAttachment?testogId=${testLogId}&attachmentId=${attachmentId}&fileName=${fileName}`,
                type: 'GET',
                xhrFields: {
                    responseType: 'blob' // Expect a binary response
                },
                success: function (data) {
                    ;
                    //// Assuming data is a Blob or an image URL

                    const imageUrl = URL.createObjectURL(data); // Create an object URL for Blob
                    imageCache[cacheKey] = imageUrl; // Store in cache
                    //showPreview(imageUrl, event.pageX, event.pageY);
                    if (isPreviewVisible) {
                        $('.preview-image').remove(); // Remove any existing preview
                    }
                    showPreview(imageUrl, event.currentTarget);
                },
                error: function (xhr, status, error) {
                    console.error('Error:', error);
                    alert('Error downloading file: ' + error);
                },
                complete: function () {
                    imageLoading = false;
                    //hideLoadingSpinner();
                }
            });
        }

    });

    // Function to show the preview thumbnail
    function showPreview(imageUrl, linkElement) {
        if (!isPreviewVisible) { // Only show if not already visible
            ;
            //const previewContainer = document.createElement('div');
            //const previewContainer = $('.downloadLink');
            //const previewElement = document.getElementById('downloadLink');
            const popImage = new Image();
            popImage.src = imageUrl;
            popImage.className = 'preview-image';
            popImage.style.position = "absolute";
            popImage.style.zIndex = "1001";
            popImage.style.width = "300px";
            popImage.style.height = "200px";
            //previewContainer.appendChild(popImage);
            // Position the image near the link
            const offset = $(linkElement).offset();
            popImage.style.left = offset.left + 'px';
            popImage.style.top = offset.top + $(linkElement).height() + 'px'; // Position below the link

            // Append to the body or a specific container
            $('body').append(popImage);
            isPreviewVisible = true;
        }
    }

    // Hide thumbnail on mouse out
    $('.downloadLink').on('mouseout', function () {
        ;
        if (!imageLoading) {
            $('.preview-image').remove();
            isPreviewVisible = false; // Mark the preview as hidden
        }
    });

    //download attachment
    $('.downloadLink').click(function (event) {
        event.preventDefault();
        var fileName = $(this).text();
        const testLogId = $(this).data('testlog-id');
        const attachmentId = $(this).data('attachment-id');
        // Redirect to the download URL
        const downloadUrl = `/QTest/DownloadTestogAttachment?testogId=${testLogId}&attachmentId=${attachmentId}&fileName=${fileName}`;
        window.location.href = downloadUrl;
    });

    // Function to toggle save button state
    function toggleSaveButton() {
        //debugger
        if (selectedFiles.length === 0) {
            $(".attachment-save-btn").addClass("disable-attachment-save-btn").removeClass("attachment-save-btn");
        } else {
            $(".disable-attachment-save-btn").addClass("attachment-save-btn").removeClass("disable-attachment-save-btn");
        }
    }
    toggleSaveButton();
});


