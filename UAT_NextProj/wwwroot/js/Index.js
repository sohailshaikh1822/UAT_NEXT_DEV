$(document).ready(function () {

    $(document).ready(function () {
        var selectedProjectName = $('#projectDropdown').text();
        var selectedReleaseName = $('#releaseDropdown').text();
        var selectedTestCycleId;
        var selectedTestSuiteId;
        var selectedParentType;
        var selectedParentId;
        var currentPage = 1;
        var itemsPerPage = 10;
        var allTestRuns = [];
        var allTestCasePids = [];
        var allTestSuites = [];
        var NonQAUsers = [];
        var QAUsers = [];
        var allTestCasePids = [];
        let isFetchingTestRuns = false;
        window.isTestRunParentSelected = false; // Flag to check if a test suite is selected

        function displayAllTestRuns() {
            displayTestRuns(allTestRuns);
        }

        function formatDate(dateTimeStr) {
            if (!dateTimeStr) return 'N/A';
            var date = new Date(dateTimeStr);
            if (isNaN(date.getTime())) return 'N/A'; // Handle invalid date
            var day = ('0' + date.getDate()).slice(-2);
            var month = ('0' + (date.getMonth() + 1)).slice(-2);
            var year = date.getFullYear();
            return day + '-' + month + '-' + year;
        }

        function showSearchResultMessage(message) {

            $('#searchMessageLabel').text(message);
        }
        function removeSearchResultMessage() {
            $('#searchMessageLabel').text("");
        }
        function appendSearchBox(input) {
            //debugger;
            const rightPanel = document.getElementById('execute_rightPanel');
            const value = input ? input : '';
            const htmlContent = `
    <div class="test-execution-frame-3">
        <div class="test-execution-frame-4">
            <div class="test-execution-frame-5">
                <div class="search-box-container">
                    <div class="test-execution-searchbox">
                        <img class="test-execution-search" src="/images/search-1.svg" />
                        <div class="test-execution-div">
                            <input id="searchInput" type="text" value='${value}' class="test-execution-text" placeholder="Search for test cases/test runs across all releases" style="width: 100%;border: none;outline: none;" />
                        </div>
                    </div>
                    <div class="search-button-container">
                        <button class="test-execution-button" id="searchButton">
                            <div class="test-execution-label-3">SEARCH</div>
                        </button>
                        <button class="test-execution-button-2" id="clearsearchButton">
                            <div class="test-execution-clear">CLEAR</div>
                        </button>
                    </div>
                </div>
                <span id="searchMessageLabel" class="test-execution-search-label"></span>
            </div>
        </div>
    </div>
    `;

            if (rightPanel) {
                rightPanel.innerHTML += htmlContent;  // Append the HTML content to the right panel
            } else {
                console.error('Element with ID "right_panel" not found.');
            }
        }

        // Function to display the test run details without selecting testsuite
        function displayTestRun({ allTestRuns, page = 1, total = 1, isCalledFromTestLog = false, searchInputVal }) {
            //debugger
            // Clear the previous content (if any)
            console.log('====>', allTestRuns)
            isCalledFromTestLog ? $('#execute_rightPanel').empty() : $('#execute_rightPanel .table-content').remove();
            const newCssLink = document.createElement('link');
            newCssLink.id = 'dynamicCss';
            newCssLink.href = '/css/TestExecution/RightPanel.css'; // Adjust the path as needed
            newCssLink.rel = 'stylesheet';
            $('#execute_rightPanel').append(newCssLink);
            $('#execute_rightPanel #paginationTest').remove();
            isCalledFromTestLog ? appendSearchBox(searchInputVal) : '';

            // Create the table content wrapper dynamically
            var tableContent = $('<div class="table-content"></div>');
            $('#execute_rightPanel').append(tableContent);
            // Create the testRunsTable wrapper dynamically
            var testRunsTable = $('<div id="testRunsTable"></div>');

            // Append the testRunsTable to the tableContent
            tableContent.append(testRunsTable);

            // Append the tableContent to the righpanel
            isCalledFromTestLog ? $('#execute_rightPanel').append(tableContent) : $('#execute_testrun_details').append(tableContent);
            //$('#execute_testrun_details').append(tableContent);

            // Create the pagination content wrapper dynamically
            var paginationContent = $('<div class="PaginationTest" id="paginationTest"></div>');
            $('#execute_rightPanel').append(paginationContent)
            //if (isCalledFromTestLog) {
            // Create the header row
            var headerRow = `
                <div class="testlistrow">
                    <div class="header-1"><div class="text-wrapper-15">Test Run ID</div></div>
                    <div class="header-1"><div class="text-wrapper-15">Test Case ID</div></div>
                    <div class="header-name"><div class="text-wrapper-15">Name</div></div>
                    <div class="header-3"><div class="text-wrapper-15">QA User</div></div>
                    <div class="header-3"><div class="text-wrapper-15">Business User</div></div>
                    <div class="header-2"><div class="text-wrapper-15">Status</div></div>
                    <div class="header-5"><div class="text-wrapper-15">Planned Start Date</div></div>
                    <div class="header-5"><div class="text-wrapper-15">Planned End Date</div></div>
                    <div class="header-6"><div class="text-wrapper-19">Action</div></div>
                </div>
            `;

            // Append the header row to the testRunsTable
            $('#execute_rightPanel .table-content #testRunsTable').append(headerRow);
            //}

            var paginatedTestRuns = allTestRuns;

            if (paginatedTestRuns.length > 0) {
                // Loop through the paginated test runs and create rows dynamically
                $.each(paginatedTestRuns, function (index, item) {
                    var fieldValueName = item.properties.find(x => x.field_name === 'Assigned To') && item.properties.find(x => x.field_name === 'Assigned To').field_value_name ?
                        item.properties.find(x => x.field_name === 'Assigned To').field_value_name : 'Not Assigned';

                    var NonQAUserList = (item.properties.find(x => x.field_id === parseInt(nonQAUserId, 10)) && item.properties.find(x => x.field_id === parseInt(nonQAUserId, 10)).field_value_name || 'Not Assigned');
                    var status = item.properties.find(x => x.field_name === 'Status')?.field_value_name || 'N/A';
                    var priority = item.properties.find(x => x.field_name === 'Priority')?.field_value_name || 'N/A';

                    // Construct the row with dynamic data
                    var row = `
                <div class="requirement testlistframe-11">
                    <div class="testlistrow">
                        <div class="testlistcell1"><a class="text-wrapper-14 runButton" data-testrunid="${item.id}">${item.pid || 'N/A'}</a></div>
                        <div class="testlistcell1"><a class="text-wrapper-17">${item.testCaseId || 'N/A'}</a></div>
                        <div class="testlistcell-name"><div class="element-verify-the-wrapper"><p class="element-verify-the">${item.name || 'N/A'}</p></div></div>
                        <div class="testlistcell2"><div class="text-wrapper-17">${fieldValueName}</div></div>
                        <div class="testlistcell2"><div class="text-wrapper-17"><div class="bussiness-user">${NonQAUserList}</div><i class="fa fa-pencil edit-icon" data-itemid="${item.id}"></i></div></div>
                        <div class="testlistcell">
                            <div class="ellipse ${status}"></div>
                            <div class="text-wrapper-16">${status}</div>
                        </div>
                        <div class="testlistcell3"><div class="text-wrapper-17">${item.properties.find(x => x.field_name === 'Planned Start Date') ? formatDate(item.properties.find(x => x.field_name === 'Planned Start Date').field_value) : 'N/A'}</div></div>
                        <div class="testlistcell3"><div class="text-wrapper-17">${item.properties.find(x => x.field_name === 'Planned End Date') ? formatDate(item.properties.find(x => x.field_name === 'Planned End Date').field_value) : 'N/A'}</div></div>
                        <div class="testlistcell4">
                            <div class="frame-23">
                                <button class="cell-4 runButton" data-testrunid="${item.id}">
                                    <i class="fa-regular fa-circle-play fas-fa-run-icon"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;

                    // Append the constructed row to the testRunsTable
                    $('#execute_rightPanel .table-content #testRunsTable').append(row);
                });

                // Call function to attach listeners for pencil icons if necessary
                attachPencilIconListeners();
            } else {
                var naRow = '<div class="requirements testlistframe-11"><div class="testlistcell"><div class="frame-23">No matching results found</div></div>';
                testRunsTable.append(naRow);
            }

            // Render pagination after table population
            renderPagination(total, page);
        }
        function displayTestRuns({ allTestRuns, page = 1, total = 1, isCalledFromTestLog = false, searchInputVal }) {
            //debugger
            $('#paginationTest').remove();
            $('.requirements .testlistframe-11').remove();
            $('.testlistcell').remove();
            $('#execute_rightPanel .table-content #testRunsTable').empty();
            if (checkFetchTestRuns) {

                $('#statusDropdown').val(selectedStatus);

                $('input[name="SelectedRadioButton"][value="' + userEmail + '"]').prop("checked", true);

            }

            var paginatedTestRuns = allTestRuns;
            //isCalledFromTestLog ? displayTRtableHeader = true : displayTRtableHeader = false;
            isCalledFromTestLog ? $('#searchInput').val(searchInputVal) : '';

            //display header first time when the test run page loads and when this page was loaded after re-navigation from test log page
            //if (displayTRtableHeader && paginatedTestRuns.length > 0) {
                var headerRow = `
                <div class="testlistrow">
                    <div class="header-1"><div class="text-wrapper-15">Test Run ID</div></div>
                    <div class="header-1"><div class="text-wrapper-15">Test Case ID</div></div>
                    <div class="header-name"><div class="text-wrapper-15">Name</div></div>
                    <div class="header-3"><div class="text-wrapper-15">QA User</div></div>
                    <div class="header-3"><div class="text-wrapper-15">Business User</div></div>
                    <div class="header-2"><div class="text-wrapper-15">Status</div></div>
                    <div class="header-5"><div class="text-wrapper-15">Planned Start Date</div></div>
                    <div class="header-5"><div class="text-wrapper-15">Planned End Date</div></div>
                    <div class="header-6"><div class="text-wrapper-19">Action</div></div>
                </div>
            `;

                // Append the header row to the testRunsTable
            $('#execute_rightPanel .table-content #testRunsTable').append(headerRow);

            //}

            if (paginatedTestRuns.length > 0) {
                $.each(paginatedTestRuns, function (index, item) {
                    //////debugger;
                    var fieldValueName = item.properties.find(x => x.field_name === 'Assigned To') && item.properties.find(x => x.field_name === 'Assigned To').field_value_name ?
                        item.properties.find(x => x.field_name === 'Assigned To').field_value_name : 'Not Assigned';

                    var NonQAUserList = (item.properties.find(x => x.field_id === parseInt(nonQAUserId, 10)) && item.properties.find(x => x.field_id === parseInt(nonQAUserId, 10)).field_value_name || 'Not Assigned')
                    var status = item.properties.find(x => x.field_name === 'Status')?.field_value_name || 'N/A';
                    var priority = item.properties.find(x => x.field_name === 'Priority')?.field_value_name || 'N/A';


                    var row = '<div class="requirement testlistframe-11"><div class="testlistrow">' +
                        '<div class="testlistcell1"><a class="text-wrapper-14 runButton" data-testrunid="' + item.id + '">' + (item.pid || 'N/A') + '</a></div>' +
                        '<div class="testlistcell1"><a class="text-wrapper-17">' + (item.testCaseId || 'N/A') + '</a></div>' +
                        '<div class="testlistcell-name"><div class="element-verify-the-wrapper"><p class="element-verify-the">' + (item.name || 'N/A') + '</p></div></div>' +
                        '<div class="testlistcell2"><div class="text-wrapper-17">' + fieldValueName + '</div></div>' +
                        '<div class="testlistcell2"><div class="text-wrapper-17"><div class="bussiness-user">' + NonQAUserList +
                        '</div><i class="fa fa-pencil edit-icon" data-itemid="' + item.id + '"></i>' +
                        '</div></div>' +

                        // Status ellipse and text
                        '<div class="testlistcell">' +
                        '<div class="ellipse ' + status + '"></div>' + // Directly using status as class
                        '<div class="text-wrapper-16">' + status + '</div>' +
                        '</div>' +

                        //// Priority rectangle and text
                        //'<div class="testlistcell">' +
                        //'<div class="overlap-group">' +
                        //'<div class="rectangle ' + priority + '"></div>' + // Directly using priority as class
                        //'<div class="text-wrapper-18 ' + priority + '">' + priority + '</div>' + // Priority text with class
                        //'</div>' +
                        //'</div>' +

                        '<div class="testlistcell3"><div class="text-wrapper-17">' +
                        (item.properties.find(x => x.field_name === 'Planned Start Date') ? formatDate(item.properties.find(x => x.field_name === 'Planned Start Date').field_value) : 'N/A') +
                        '</div></div>' +

                        '<div class="testlistcell3"><div class="text-wrapper-17">' +
                        (item.properties.find(x => x.field_name === 'Planned End Date') ? formatDate(item.properties.find(x => x.field_name === 'Planned End Date').field_value) : 'N/A') +
                        '</div></div>' +

                        '<div class="testlistcell4"><div class="frame-23"><button class="cell-4 runButton" data-testrunid="' + item.id + '">' +
                        '<i class="fa-regular fa-circle-play fas-fa-run-icon"></i></button></div></div>' +
                        '</div></div>';


                    $('#execute_rightPanel #testRunsTable').append(row);
                });

                attachPencilIconListeners();
            } else {
                var naRow = '<div class="requirements testlistframe-11"><div class="testlistcell"><div class="frame-23">No matching results found</div></div>';
                $('#execute_rightPanel #testRunsTable').append(naRow);
            }

            // Create the pagination content wrapper dynamically
            var paginationContent = $('<div class="PaginationTest" id="paginationTest"></div>');
            $('#execute_rightPanel').append(paginationContent);

            renderPagination(total, page,)
        }

        let initialTestRuns = []
        let total = 0
        //sessionStorage.setItem("currentParentId", selectedParentId)
        function fetchTestRuns({ selectedParentId, selectedParentType, page = 1, filter = isFilter, customUrl }) {
            //debugger
            if (isFetchingTestRuns) return; // Prevent multiple calls if already running
            isFetchingTestRuns = true; // Set the flag to true


            showLoadingSpinner();
            if (!filter) {
                customUrl = '/QTest/GetTestRuns';
            }
            sessionStorage.setItem('customUrl', customUrl);
            $.ajax({
                type: 'GET',
                url: customUrl,
                data: { selectedParentId: selectedParentId, selectedParentType: selectedParentType, page: page },
                success: function (response) {
                    //debugger;
                    history.pushState({ selectedParentId: selectedParentId }, '')
                    console.log(history)
                    var testRunsResponse = response.testruns;
                    allTestCasePids = response.alltestcasePids;
                    //console.log("testRunsResponse:", testRunsResponse);

                    //console.log("allTestCasePids: ", allTestCasePids);

                    // Create testCasePidsSubset from allTestCasePids
                    var testCasePidsSubset = createTestCasePidsSubset(allTestCasePids);

                    // Update allTestRuns with matching testCasePidsSubset
                    allTestRuns = updateAllTestRuns(testCasePidsSubset, testRunsResponse.items);
                    if (initialTestRuns.length == 0) {
                        initialTestRuns = allTestRuns
                    }
                    total = response.total
                    displayTestRuns({ allTestRuns: allTestRuns, page: response.page, total: total });
                    checkFetchTestRuns = false;

                    /* ////debugger;*/
                    $.ajax({
                        type: 'GET',
                        url: '/QTest/GetAllUsers',
                        success: function (response) {
                            //////debugger
                            const { allnonQaUsers, allQaUsers } = response;
                            console.log('response:', response);
                            console.log('Non-QA Users:', allnonQaUsers);
                            console.log('QA Users:', allQaUsers);
                            NonQAUsers = allnonQaUsers;
                            QAUsers = allQaUsers;
                            // Attach event listeners to pencil icons after users are fetched
                            attachPencilIconListeners();
                        },
                        error: function (error) {
                            console.error('Error calling backend function:', error);
                        }
                    });
                },
                error: function (xhr, status, error) {
                    console.error('AJAX Error:', xhr.responseText);
                    isFetchingTestRuns = false; // Set the flag to false

                },
                complete: function () {
                    hideLoadingSpinner();
                    isFetchingTestRuns = false; // Set the flag to false
                }
            });
        }

        var checkFetchTestRuns = false;
        
        window.FetchTestRuns = function (testSuiteId, parentType) {
            debugger;
            checkFetchTestRuns = true;

            // Use the provided testSuiteId if selectedParentId is not set
            if (!selectedParentId) {
                selectedParentId = testSuiteId;
            }

            // Make sure to include selectedParentType
            const customUrl = sessionStorage.getItem('customUrl');
            fetchTestRuns({
                selectedParentId: testSuiteId,
                selectedParentType: parentType,
                customUrl: customUrl
            });
        }



        window.fetchTestRunsByPid = function (testRunPid, isCalledFromTestLog) {

            fetchTestRunsByPid(page = 1, testRunPid = testRunPid, isCalledFromTestLog = isCalledFromTestLog)
        }


        window.appendSearchBox = function () {
            //debugger;
            appendSearchBox('');
        }
        //Pencil icon event listener

        $(document).ready(function () {
            attachPencilIconListeners();
        });

        var originalText = "";
        var currentCell = null;
        var currentItemId = "";

        function attachPencilIconListeners() {
            // Remove any existing event listeners
            $('.edit-icon').off('click').on('click', function () {
                // If another cell is being edited, revert it to its original state
                if (currentCell && currentCell[0] !== $(this).closest('.text-wrapper-17')[0]) {
                    restoreOriginalContent();
                }

                var itemId = $(this).data('itemid');
                var cell = $(this).closest('.text-wrapper-17');

                // Store the original value in the global variable
                originalText = cell.text().trim();
                currentCell = cell;
                currentItemId = itemId;

                // Log the original text and cell for debugging
                console.log('Original Text:', originalText);
                console.log('Cell:', currentCell);

                // Clear any existing content in the cell
                cell.empty();

                var dropdown = createDropdown(NonQAUsers, itemId); // Pass itemId to createDropdown
                var iconsContainer = $('<div class="icons"></div>');
                cell.append(dropdown).append(iconsContainer);

                // Add cross icon initially
                var crossIcon = $('<i class="fa fa-times cross-icon"></i>');
                iconsContainer.append(crossIcon);

                // Attach event listener to the cross icon
                crossIcon.on('click', function () {
                    restoreOriginalContent();
                });
            });
        }

        function createDropdown(users, itemId) {
            var dropdown = $('<select class="custom-dropdown"></select>');

            // Add an empty option as the first option
            var emptyOption = $('<option value="">--Select--</option>');
            dropdown.append(emptyOption);

            users.forEach(function (user) {
                var option = $('<option></option>')
                    .attr('value', user.value)
                    .text(user.label);
                dropdown.append(option);
            });

            dropdown.on('change', function () {
                var selectedValue = $(this).val();
                var selectedLabel = $(this).find('option:selected').text();
                $(this).data('selectedValue', selectedValue);
                $(this).data('selectedLabel', selectedLabel);

                // Remove any existing tick icon
                currentCell.find('.tick-icon').remove();

                // Add tick icon when the dropdown value changes
                var tickIcon = $('<i class="fa fa-check tick-icon"></i>');
                currentCell.find('.icons').prepend(tickIcon);

                // Attach event listener to the tick icon
                tickIcon.on('click', function () {
                    saveChanges(itemId);
                });
            });

            return dropdown;
        }

        function saveChanges(itemId) {
            var dropdown = currentCell.find('.custom-dropdown');
            var selectedValue = dropdown.val();
            var selectedLabel = dropdown.find('option:selected').text();

            if (selectedValue && selectedLabel) {
                var savedData = {
                    itemId: itemId,
                    selectedValue: selectedValue,
                    selectedLabel: selectedLabel
                };

                showLoadingSpinner();
                ////debugger
                $.ajax({
                    type: 'PUT',
                    url: '/QTest/UpdateTestRun', // Replace with your backend URL
                    data: savedData,
                    success: function (response) {
                        originalText = selectedLabel;
                        // Restore the original cell content with the new value
                        currentCell.html(`<div class="bussiness-user">${selectedLabel}</div> <i class="fa fa-pencil edit-icon" data-itemid="${itemId}"></i>`);
                        attachPencilIconListeners(); // Re-attach the listener

                        showBannerNotification("Updated Successfully")
                        //////debugger;
                        window.isTestRunParentSelected ? applyFilters() : '';
                    },
                    error: function (error) {
                        console.error('Error updating test run:', error);
                        showModal('Save Failed'); // Optionally, show an error message modal
                    },
                    complete: function () {
                        hideLoadingSpinner();
                    }
                });
            }
        }

        function restoreOriginalContent() {
            if (currentCell) {
                currentCell.html(`<div class="bussiness-user">${originalText}</div><i class="fa fa-pencil edit-icon" data-itemid="${currentItemId}"></i>`);
                attachPencilIconListeners(); // Re-attach the listener
            }
        }

        // Show loading spinner
        function showLoadingSpinner() {
            //$('#overlay').show();
            $('#loading-spinner').show();
        }

        // Hide loading spinner
        function hideLoadingSpinner() {
            //$('#overlay').hide();
            $('#loading-spinner').hide();
        }

        function showModal(message) {

            $('#modalMessage').text(message);
            $('#myModal').show();
        }

        $(document).ready(function () {

            // Close the modal when the OK button is clicked
            $('#okButton').on('click', function () {
                $('#myModal').hide();
            });
        });


        function createTestCasePidsSubset(allTestCasePids) {

            var testCasePidsSubset = [];

            for (var i = 0; i < allTestCasePids.length; i++) {
                var testCase = allTestCasePids[i];

                testCasePidsSubset.push({
                    id: testCase.id,
                    pid: testCase.pid
                });
            }

            return testCasePidsSubset;
        }

        function updateAllTestRuns(allTestCasePids, testRunsResponse) {

            for (var i = 0; i < testRunsResponse.length; i++) {
                var testrun = testRunsResponse[i];
                for (var j = 0; j < allTestCasePids.length; j++) {
                    var testCase = allTestCasePids[j];

                    if (testrun.testCaseId === parseInt(testCase.id)) {
                        testrun.testCaseId = testCase.pid;

                        break; // Exit the inner loop once a match is found
                    }
                }
            }
            return testRunsResponse;
        }

        var currentPage = 1;
        var itemsPerPage = 10;
        function renderPagination(totalItems, page) {

            ////debugger
            currentPage = page

            let totalPages = Math.ceil(totalItems / itemsPerPage);

            let paginationHtml = `<p class="pagination-text">Total ${totalItems} Entries</p>`

            // Previous Button
            if (currentPage > 1) {
                paginationHtml += `<img class="img-2 active pagination-button" src="../images/chevron-right-8.svg" data-page="1" alt="First Page" style="cursor: pointer;transform: rotate(180deg);" />`;
            } else {
                paginationHtml += `<img class="img-2 disabled" src="../images/chevron-right.svg" alt="First Page" />`;
            }

            // Previous Button (go back one page)
            if (currentPage > 1) {
                paginationHtml += `<img class="img-2 active pagination-button" src="../images/chevron-right-7.svg" data-page="${currentPage - 1}" alt="Previous" style="cursor: pointer;transform: rotate(180deg);" />`;
            } else {
                paginationHtml += `<img class="img-2 disabled" src="../images/chevron-right-1.svg" alt="Previous" />`;
            }

            // Current Page Number
            paginationHtml += `<div class="pagination-item"><div class="text-wrapper-9">${currentPage}</div></div>`;

            // Next Button (go forward one page)
            if (currentPage < totalPages) {
                paginationHtml += `<img class="img-2 active pagination-button" src="../images/chevron-right-7.svg" data-page="${currentPage + 1}" alt="Next" style="cursor: pointer;" />`;
            } else {
                paginationHtml += `<img class="img-2 disabled" src="../images/chevron-right-1.svg" style="transform: rotate(180deg); alt="Next" />`;
            }

            // Next Button (go to the last page)
            if (currentPage < totalPages) {
                paginationHtml += `<img class="img-2 active pagination-button" src="../images/chevron-right-8.svg" data-page="${totalPages}" alt="Last Page" style="cursor: pointer;" />`;
            } else {
                paginationHtml += `<img class="img-2 disabled" src="../images/chevron-right.svg" style="transform: rotate(180deg); alt="Last Page" />`;
            }



            $('#paginationTest').empty();
            $('#paginationTest').html(paginationHtml);

        }

        //Handle Previous and Next Button Clicks
        $(document).on('click', '#execute_rightPanel #paginationTest .pagination-button[data-page]', function () {

            ////debugger
            const selectedPage = parseInt($(this).attr('data-page'));
            if (selectedPage && selectedPage !== currentPage) {
                // getDataTable({ page: selectedPage });
                var pid = $('#searchInput').val().trim();
                if (pid.toLowerCase().startsWith("tc-") && window.isSearch) {
                    fetchTestRunsByPid(page = selectedPage, testRunPid = pid)
                } else {
                    if (isFilter) {
                        applyFilters(selectedPage);
                    }
                    else {
                        fetchTestRuns({ selectedParentId: selectedParentId, selectedParentType: selectedParentType, page: selectedPage })

                    }
                }

            }
        });


        $('#sidebar-tree').on('click', '.TriggerTestRun', async function () {
            debugger;
            if (isFetchingTestRuns) return; // Prevent overlapping calls

            // Confirm navigation if unsaved changes exist
            if (window.isStateModified) {
                const userConfirmed = await showModalDialog();
                if (!userConfirmed) return;
            }

            // Clear session storage
            sessionStorage.removeItem('testRunPid');

            // Set global flags
            window.isStateModified = false;
            window.isTestRunParentSelected = true;
            window.isSearch = false;
            isFilter = false;

            // Clear search input
            $('#searchInput').val("");

            // UI: Remove previously active highlights
            const $clickedItem = $(this);
            $('.TriggerTestRun').removeClass('active');
            $clickedItem.addClass('active');
            debugger;
            // Set selected test suite details
            selectedParentId = $clickedItem.data('id');
            selectedParentName = $clickedItem.data('name');
            selectedParentType = $clickedItem.data('type');

            console.log('Selected Test Suite:', selectedParentName);
            // Clear right panel
            $("#execute_testrun_details").remove();
            $(".table-content").remove();
            $("#paginationTest").remove();

            // Fetch and render test run details partial
            $.ajax({
                type: 'GET',
                url: '/QTest/GetTestRunDetails',
                success: function (response) {
                    $('#execute_rightPanel').empty();

                    // Dynamically load CSS if needed
                    const newCssLink = document.createElement('link');
                    newCssLink.id = 'dynamicCss';
                    newCssLink.href = '/css/TestExecution/RightPanel.css';
                    newCssLink.rel = 'stylesheet';
                    $('#execute_rightPanel').append(newCssLink);

                    // Append search box and content container
                    appendSearchBox('');
                    const tableContent = $('<div class="test-execution-frame-35" id="execute_testrun_details"></div>');
                    $('#execute_rightPanel').append(tableContent);
                    $("#execute_testrun_details").html(response);

                    // Fetch actual test runs
                    fetchTestRuns({ selectedParentId, selectedParentType });
                },
                error: function (error) {
                    console.error('Error loading test run details:', error);
                }
            });
        });


        var selectedStatusValue = ''
        var selectedStatus = ''
        var userEmail = ''
        var userName = ''
        var isFilter = false
        var isQAUser = true

        function applyFilters(page) {
            debugger;
            isFilter = true;
            let isNonQaUserValid = false;
            let isQaUserValid = false;
            $('#searchInput').val("");
            selectedStatus = $('#statusDropdown').val();

            userEmail = $('input[name="SelectedRadioButton"]:checked').val();
            userName = $('input[name="SelectedRadioButton"]:checked').data('username');
            console.log(userEmail, userName);
            if (selectedParentType == "release") {
                var queryParentTypeParam = "Release";
            }
            else if (selectedParentType == "test-cycle") {
                var queryParentTypeParam = "Test Cycle";
            }
            else if (selectedParentType == "test-suite") {
                var queryParentTypeParam = "Test Suite";
            }
            let customUrl = `/QTest/SearchTestRun?page=${page}&query='${queryParentTypeParam}' = '${selectedParentId}'`;
            if (userEmail == 'all' && selectedStatus == 0) {//No Filter selected Generally for the First Time
                isFilter = false
                customUrl = '/QTest/GetTestRuns';
                fetchTestRuns({ selectedParentId: selectedParentId, selectedParentType:selectedParentType, filter: isFilter, customUrl})
                return
            }

            // Add status filter if a status is selected
            if (selectedStatus != 0) {
                const selectedStatusValue = $('#statusDropdown option:selected').text().trim();
                customUrl += ` and 'Status' = '${selectedStatusValue}'`;
            }
            // Add status filter if a assignTo is selected
            if (userEmail != 'all') {

                isNonQaUserValid = Array.isArray(NonQAUsers) && NonQAUsers.some(user => user.label === userEmail);
                isQaUserValid = Array.isArray(QAUsers) && QAUsers.some(user => user.label === userName);

                // Add user-based filters
                if (isQaUserValid && isNonQaUserValid) {
                    customUrl += ` and ('Assigned To' = '${userName}' or 'Non-QA User (UATNext Only)' = '${userEmail}')`;
                } else if (isQaUserValid) {
                    customUrl += ` and ('Assigned To' = '${userName}')`;
                } else if (isNonQaUserValid) {
                    customUrl += ` and ('Non-QA User (UATNext Only)' = '${userEmail}')`;
                } else {
                    displayTestRuns({ allTestRuns: [], page: 1, total: 0 });
                    return
                }
            }

            fetchTestRuns({ selectedParentId: selectedParentId, selectedParentType: selectedParentType, filter: isFilter, customUrl })

        }

        //$('#statusDropdown').change(applyFilters);
        $(document).on('change', '#statusDropdown', applyFilters);

        //$('input[name="SelectedRadioButton"]').change(applyFilters);

        $(document).on('change', 'input[name="SelectedRadioButton"]', applyFilters);

        $(document).on('click', '#searchButton', fetchTestRunsByPid)

        // Bind Enter key event to the input field
        $(document).on('keypress', '#searchInput', function (e) {
            //////debugger;
            removeSearchResultMessage();
            if (e.which === 13) { // Check if the Enter key is pressed
                e.preventDefault(); // Prevent default behavior (e.g., form submission)
                $('#searchButton').click(); // Trigger the search button's click event
            }
        });
        var page = 1
        window.isSearch = false
        function fetchTestRunsByPid(pages = page, testRunPid, isCalledFromTestLog = false) {
            //debugger;
            removeSearchResultMessage();

            var pid = !testRunPid ? $('#searchInput').val().trim() : testRunPid;

            if (!pid || (!pid.toUpperCase().startsWith('TR-') && !pid.toUpperCase().startsWith('TC-'))) {
                // alert('Please enter a search ID');
                showSearchResultMessage('Please enter a valid Test case/Test run Id');
            }
            else {
                window.isSearch = true;
                sessionStorage.setItem("testRunPid", pid);
                // console.log(pid);
                showLoadingSpinner();
                //debugger;
                $.ajax({
                    type: 'GET',
                    url: '../QTest/GetTestRunByPid', // Replace with your backend URL
                    // contentType: 'application/json',

                    data: { pid: pid, page: page },
                    success: function (response) {

                        //console.log('Response:', Object.keys(response).length);
                        //debugger;
                        if (Object.keys(response).length > 0) {
                            var testRunByPid = response.testRunByPid.items;
                            // console.log(testRunByPid);
                            var testCasePids = response.allTestCasePids;
                            // console.log(testCasePids);
                            if (response.cycleDetails.length > 0) {
                                selectedTestCycleName = response.cycleDetails[0].name;
                                console.log(selectedTestCycleName);
                            }
                            if (response.suiteDetails.length > 0) {
                                selectedTestSuiteName = response.suiteDetails[0].name;
                                console.log(selectedTestSuiteName);
                            }

                            allTestCasePids = testCasePids;
                            // Create testCasePidsSubset from allTestCasePids
                            var testCasePidsSubset = createTestCasePidsSubset(testCasePids);


                            // Update allTestRuns with matching testCasePidsSubset
                            allTestRuns = updateAllTestRuns(testCasePidsSubset, testRunByPid);
                            // console.log("allTestRuns", allTestRuns);
                            //isCalledFromTestLog ? displayTRtableHeader = true : displayTRtableHeader = false;
                            window.isTestRunParentSelected ? displayTestRuns({ allTestRuns: allTestRuns, page: response.testRunByPid.page, total: response.testRunByPid.total, isCalledFromTestLog, searchInputVal: pid }) :
                                displayTestRun({ allTestRuns: allTestRuns, page: response.testRunByPid.page, total: response.testRunByPid.total, isCalledFromTestLog, searchInputVal: pid });
                            $.ajax({
                                type: 'GET',
                                url: '/QTest/GetAllUsers',
                                success: function (response) {
                                    //////debugger
                                    const { allnonQaUsers, allQaUsers } = response;
                                    console.log('response:', response);
                                    console.log('Non-QA Users:', allnonQaUsers);
                                    console.log('QA Users:', allQaUsers);
                                    NonQAUsers = allnonQaUsers;
                                    QAUsers = allQaUsers;
                                    // Attach event listeners to pencil icons after users are fetched
                                    attachPencilIconListeners();
                                },
                                error: function (error) {
                                    console.error('Error calling backend function:', error);
                                }
                            });

                            $('.test-execution-frame-6').hide()
                            $('.TriggerTestRun').removeClass('active');

                        }
                        else {
                            if (window.isTestRunParentSelected) {
                                //console.log('inside else:');
                                displayTestRuns({ allTestRuns: [], page: 1, total: 0 });
                            }
                            else {
                                displayTestRun({ allTestRuns: [], page: 1, total: 0 });

                            }

                            $('.test-execution-frame-6').hide()
                            $('.TriggerTestRun').removeClass('active');
                        }

                    },
                    error: function (error) {
                        displayTestRuns({ allTestRuns: [], page: 1, total: 0 });

                        $('.test-execution-frame-6').hide()
                        $('.TriggerTestRun').removeClass('active');
                    },
                    complete: function () {
                        hideLoadingSpinner();
                    }
                });
            }
        };

        function showModal(message) {
            $('#modalMessage').text(message);
            $('#myModal').show();
        }



        $(document).on('click', '#clearsearchButton', function () {
            debugger;
            removeSearchResultMessage();
            $('.test-execution-frame-6').show()

            var searchInputVal = $('#searchInput').val();

            $(".file-icon").removeClass("active")
            //$('.TriggerTestRun[data-id=' + selectedParentId + ' ' + 'data-type=' + selectedParentType + ']').addClass("active");
            $('.TriggerTestRun[data-id="' + selectedParentId + '"][data-expanded="false"][data-type="' + selectedParentType + '"]').addClass('active');
            //console.log("search input", searchInputVal)
            console.log("selectedParentId:", selectedParentId)
            console.log("selectedParentType:", selectedParentType)
            if (!window.isSearch) {

                $('input[name="SelectedRadioButton"][value="all"]').prop('checked', true); // Check the "View All" radio button
                $('#searchInput').val("");
            }
            else {
                //debugger
                console.log("else blocked")
                //isCalledFromTestLog ? $('#testRunsTable').empty() : $('#testRunsTable .testlistframe-11').remove();
                //$('#testRunsTable .testlistframe-11').remove();
                $('#testRunsTable').empty();
                $('#searchInput').val(''); // Clear the search input
                $('#statusDropdown').val('0'); // Set the dropdown to "Select an Option"
                $('input[name="SelectedRadioButton"][value="all"]').prop('checked', true); // Check the "View All" radio button

                isFilter = false;
                window.isSearch = false;
                selectedStatusValue = '';
                var x = window.isTestRunParentSelected;
                //debugger;
                !window.isTestRunParentSelected ? ($('#execute_testrun_details').empty() ? $('#paginationTest').remove() : '') : '';
                window.isTestRunParentSelected ? fetchTestRuns({ selectedParentId: selectedParentId, selectedParentType: selectedParentType }) : '';
            }
        });


        $(document).on('click', '.runButton', async function () {
            const selectedTestRunId = $(this).data('testrunid');
            debugger
            try {
                const matchingTestRun = allTestRuns.find(tr => tr.id === selectedTestRunId);
                if (!matchingTestRun) return console.warn('No matching test run found');

                const matchingTestCase = allTestCasePids.find(tc => tc.pid === matchingTestRun.testCaseId);
                if (!matchingTestCase) return console.warn('No matching test case found');

                const SelectedTestRunName = matchingTestRun.name;
                const SelectedTestRunPid = matchingTestRun.pid;
                const SelectedTestRunTestCasePid = matchingTestRun.testCaseId;
                const SelectedTestRunStatus = matchingTestRun.properties.find(x => x.field_name === 'Status')?.field_value_name;
                const Precondition = matchingTestCase.properties.find(x => x.field_name === 'Precondition')?.field_value;
                const testCaseVersion = matchingTestCase.version;
                const testCaseId = matchingTestCase.id;
                const SelectedAssignTo = matchingTestRun.properties.find(x => x.field_name === 'Assigned To')?.field_value_name;
                const businessUser = matchingTestRun.properties.find(x => x.field_id === parseInt(nonQAUserId, 10))?.field_value_name;
                const isLatestTestLogAvailable = !!matchingTestRun.latest_test_log;

                const getIdFromLink = (rel) => {
                    const linkObj = matchingTestRun.links.find(l => l.rel === rel);
                    return linkObj ? parseInt(linkObj.href.split('/').pop(), 10) : null;
                };

                // Navigation logic
                const releaseId = getIdFromLink('release');
                const cycleId = getIdFromLink('test-cycle');
                const suiteId = getIdFromLink('test-suite');
                const parentType = matchingTestRun.parentType;
                const parentId = matchingTestRun.parentId;



                // Load test run content
                const params = new URLSearchParams({
                    selectedTestRunId,
                    selectedProjectName,
                    selectedReleaseName,
                    SelectedTestRunName,
                    SelectedTestRunPid,
                    SelectedTestRunTestCasePid,
                    SelectedTestRunStatus,
                    SelectedAssignTo,
                    Precondition,
                    TestCaseVersion: testCaseVersion,
                    TestCaseId: testCaseId,
                    isLatestTestLogAvailable,
                    businessUser
                });

                showLoadingSpinner();
                
                sessionStorage.setItem('params', params);

                if (!selectedParentId) {
                    selectedParentId = sessionStorage.getItem("CurrentSelectedParentId")
                }
                sessionStorage.setItem('CurrentSelectedParentId', selectedParentId);
                sessionStorage.setItem('CurrentSelectedParentType', selectedParentType);

                const response = await $.get(`../QTest/_GetTestLogs?${params.toString()}`);
                $("#execute_rightPanel").html(response);


                // Expand and highlight accordingly
                if (releaseId) {
                    if (parentType === 'release') {
                        highlightNode('release', releaseId);
                    } else {
                        await expandNodeIfNeeded('release', releaseId);

                        if (parentType === 'test-cycle') {
                            await highlightWhenAvailable('test-cycle', parentId);
                        } else if (parentType === 'test-suite') {
                            await expandNodeIfNeeded('test-cycle', cycleId, releaseId);
                            await highlightWhenAvailable('test-suite', parentId);
                        }
                    }
                }


                hideLoadingSpinner();


            } catch (err) {
                alert(err.message);
                hideLoadingSpinner();
            }
        });


        //Utility: Expand a node if not already expanded
        async function expandNodeIfNeeded(type, id) {
            return new Promise((resolve) => {
                let selector;

                if (type === 'release') {
                    selector = `.releaseNode[data-id="${id}"] .toggle-icon-wrapper`;
                } else if (type === 'test-cycle') {
                    selector = `span[data-type="test-cycle"][data-id="${id}"] .toggle-icon-wrapper`;
                }

                const $toggle = $(selector);

                if ($toggle.length > 0) {
                    const $node = $toggle.closest('[data-expanded]');
                    const isExpanded = $node.attr('data-expanded') === 'true';

                    if (!isExpanded) {
                        $toggle.trigger('click'); // triggers your click handler
                        // Wait for DOM to update
                        setTimeout(resolve, 2000); // adjust timeout as needed
                    } else {
                        resolve();
                    }
                } else {
                    // Retry logic if not yet loaded
                    const interval = setInterval(() => {
                        const $retryToggle = $(selector);
                        if ($retryToggle.length > 0) {
                            clearInterval(interval);
                            $retryToggle.trigger('click');
                            setTimeout(resolve, 300);
                        }
                    }, 100);
                }
            });
        }

        // Utility: Wait for element to appear and highlight it
        async function highlightWhenAvailable(type, id) {
            const selector = `span[data-type="${type}"][data-id="${id}"]`;

            return new Promise((resolve) => {
                const tryHighlight = () => {
                    const $node = $(selector);
                    if ($node.length > 0) {
                        // Show all ancestor ULs just in case some weren't expanded
                        $node.parentsUntil("#sidebar-tree", "ul").css("display", "block");

                        $('.TriggerTestRun.active').removeClass('active');
                        $node.addClass('active');
                        resolve();
                    } else {
                        setTimeout(tryHighlight, 100); // retry until node appears
                    }
                };

                tryHighlight();
            });
        }


        // Utility: Highlight node and scroll to view
        function highlightNode(type, id) {
            $('.TriggerTestRun').removeClass('active');
            const selector = `.TriggerTestRun[data-type="${type}"][data-id="${id}"]`;
            const node = $(selector);

            if (node.length) {
                node.parentsUntil("#sidebar", "ul").css("display", "block"); // ensure visible
                node.addClass('active');
                node[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }


       
        // Ensure the spinner is hidden once the new page is fully loaded
        $(window).on('load', function () {
            hideLoadingSpinner();
        });
        $("#author").on('click', async function (e) {

            //debugger
            if (window.isStateModified) {
                const userConfirmed = await showModalDialog();
                if (!userConfirmed) {
                    return; // Exit if the user does not confirm
                }
            }
            showLoadingSpinner()
            window.location.href = '/'
        })
      
    });
});

