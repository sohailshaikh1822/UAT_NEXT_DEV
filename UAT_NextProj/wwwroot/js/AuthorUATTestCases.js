$(document).ready(function () {

    function handleCalledTestCaseClick(id) {
        ////debugger;
        console.log("Called Test Case ID:", id);

    }
    //For Checking the tab section
    var isLoading = false;
    $("#execute").on('click', async (e) => {
        //debugger
        if (window.isStateModified) {
            const userConfirmed = await showModalDialog();
            if (!userConfirmed) {
                return; // Exit if the user does not confirm
            }
            
        }
        window.isStateModified = false;
        if (!isLoading) {
            showLoadingSpinner()
            isLoading = true;
        let urlLink = ''
        if (e.target.id == "execute") {
            urlLink = '/QTest/'
        }
        //debugger
        $.ajax({

            type: 'GET',
            url: urlLink,
            success: function (response, status) {

                //debugger
                if (response) {

                    $('body').html(response);
                    //hideLoadingSpinner()
                }
            }
            ,
            error: function (jqxhr, status, error) {
                ////debugger;
                // This will allow you to capture the error directly in this AJAX call
                console.error("AJAX Error from #execute click:", status, error);
                // You can also trigger the global error handler manually if needed
                //$(document).trigger('ajaxError', [jqxhr, status, error]);
            },
            complete: function () {
                isLoading = false;
            }

        });
    }
    })
    //For the execute tab
    //$("#execute").on('click', (e) => {
    //    showLoadingSpinner()
    //    //debugger
    //    $.ajax({

    //        type: 'GET',
    //        url: '/QTest/',
    //        success: function (response, status) {

    //            ////debugger
    //            if (response) {

    //                $('body').html(response);
    //                hideLoadingSpinner()
    //            }
    //        }
    //        ,
    //        error: function (jqxhr, status, error) {
    //            ////debugger;
    //            // This will allow you to capture the error directly in this AJAX call
    //            console.error("AJAX Error from #execute click:", status, error);
    //            // You can also trigger the global error handler manually if needed
    //            //$(document).trigger('ajaxError', [jqxhr, status, error]);
    //        }

    //    });
    //})
   
    //$("#execute").on('click', () => {
    //    showLoadingSpinner()

    //    //debugger
    //    $.ajax({

    //        type: 'GET',
    //        url: '/QTest/',
    //        success: function (response) {

    //            //debugger
    //            if (response) {

    //                $('body').html(response);
    //                hideLoadingSpinner()
    //            }
    //        }

    //    });
    //})
    //window.isAjaxTrue = true
    //originalAjax = $.ajaxSetup
    //$.ajaxSetup({
    //    beforeSend: function (xhr) {
    //        //debugger
    //        if (!window.isAjaxTrue) {
    //            xhr.status = 401
    //            xhr.abort(xhr.status)
    //        }
    //        // show progress spinner
    //    },
    //    complete: function (e) {
    //    }
    //});


    //
    /*$('.content').hide();*/
    var isSearch = false;
    let isTeamfilter = false;
    // Set initial state
    var isCollapsed = false;

    // Remove any inline margin-left style for the content class
    $('.content').css('margin-left', '');

    // Create the collapse button
    var collapseButton = $('<div class="collapse-button expanded"></div>');
    $('body').append(collapseButton);

    // Position the button initially
    collapseButton.css({
        top: '100px', // Center vertically
        left: '356px' // Align with the sidebar width
    });

    // Toggle sidebar on button click
    collapseButton.click(function () {
        if (isCollapsed) {
            // Expand the sidebar
            $('#sidebar').removeClass('collapsed').addClass('expanded');
            $('.content').removeClass('collapsed').addClass('expanded');
            collapseButton.removeClass('collapsed').addClass('expanded');
            collapseButton.css('left', '356px'); // Adjust to align with expanded sidebar
            isCollapsed = false;
        } else {
            // Collapse the sidebar
            $('#sidebar').removeClass('expanded').addClass('collapsed');
            $('.content').removeClass('expanded').addClass('collapsed');
            collapseButton.removeClass('expanded').addClass('collapsed');
            collapseButton.css('left', '10px'); // Adjust to align with collapsed sidebar
            isCollapsed = true;
        }
    });




    function showLoadingSpinner() {
        $('#loading-spinner').show();
    }

    // Hide loading spinner
    function hideLoadingSpinner() {
        $('#loading-spinner').hide();
    }


    //console.log(JSON.parse(requirements))
    let search = false
    let searchUrl = "";
    let requirementsData = [];
    let customUrl = "";
    let moduleData = [];
    let initialModuleData = []
    let epicData = []
    let epics = []
    let maximumRecords = 0
    $.when(call_AJAX(url = '../AuthorUAT/FetchModules', type = 'GET')).done(function (modules) {
        //$.when(call_AJAX(url = @Url.Action('FetchModules', 'AuthorUAT') , type = 'GET')).done(function (modules) {

        moduleData = JSON.parse(modules);
        initialModuleData = moduleData
        var featureids = []

        if (moduleData) {
            $("#projectDropdown").html(`${moduleData.name}`)
            epicData = getDropdownEpicChildren(moduleData)

        }
        //Getting Id of the Epic on change
        ;
        $("#epicDropdown").on('change', function () {
            //debugger
            //$("#teamDropdown option").prop("selected", function () {
            //    return this.defaultSelected
            //})

            $("#searchInput").val("");
            moduleData = initialModuleData
            isSearch = false
            $("#featureDropdown option").prop("selected", function () {
                return this.defaultSelected
            })

            var features = "<option selected=true id=0 >Please Select</option>"
            var epicid = $(this).children(":selected").attr("id")


            if (epicid != '0') {

                $("#featureDropdown option").prop("selected", function () {
                    return this.defaultSelected
                })

                epics = epicData.find(function (item) {
                    return item.id == epicid
                })
                if (epics["children"] != null) {


                    $.each(epics["children"], function (index, item) {

                        features += `<option  id=${item.id}>${item.name}</option>`

                    })
                    $("#featureDropdown").html(features)

                }
                moduleData = epics
            } else {

                $("#featureDropdown").find('option').not(':first').remove()
                moduleData = initialModuleData


            }



            //if (epics["children"] != null) {
            //    $.each(epics["children"], function (index, item) {

            //        features += `<option  id=${item.id}>${item.name}</option>`

            //    })
            //    $("#featureDropdown").html(features)
            //}
            ////debugger;
            getDataTable()
        });
        let table = getDataTable();



        //changes made by sohail
        $('#requirements-table').on('click', '.tree-view-table-row', async function () {
            //debugger
            if (window.isStateModified) {
                const userConfirmed = await showModalDialog();
                if (!userConfirmed) {
                    return; // Exit if the user does not confirm
                }
            }
            //debugger;
            window.isStateModified = false;
            showLoadingSpinner();
            $('.tree-view-table-row .table-left-cell-5, .tree-view-table-row .table-left-cell-6, .tree-view-table-row .table-left-cell-7').removeClass('active-row');

            // Add 'active-row' class to cells of the clicked row
            $(this).find('.table-left-cell-5, .table-left-cell-6, .table-left-cell-7').addClass('active-row');
            // Get data from the clicked row
            let dataId = $(this).data('id');

            console.log("Selected ID:", dataId);

            // Find the matching object in reqDetails
            let matchingReqDetail = reqDetails.find(req => req.id === dataId);
            const hiddenActiveRequirementObj = document.getElementById('hiddenActiveReqObj');
            hiddenActiveRequirementObj.value = JSON.stringify(matchingReqDetail);
            //;
            if (dataId && matchingReqDetail) {
                $.ajax({
                    url: '../AuthorUAT/UpdateRightPanel',
                    type: 'POST',
                    data: {
                        detail: JSON.stringify(matchingReqDetail) // Send matchingReqDetail as a string
                    },
                    success: function (response) {
                        let state = dataId;
                        history.pushState({ id: state }, '');
                        $('#rightPanel').html(response);
                        hideLoadingSpinner();
                    },
                    error: function (xhr, status, error) {
                        console.error("AJAX Error: ", status, error);
                        hideLoadingSpinner();
                    }
                });
            }

        });

    })

    // Function to handle the search
    function handleSearch() {
        ////debugger;
        // Resetting the filters
        $("#teamDropdown option").prop("selected", function () {
            return this.defaultSelected;
        });
        $("#featureDropdown option").prop("selected", function () {
            return this.defaultSelected;
        });
        $("#epicDropdown option").prop("selected", function () {
            return this.defaultSelected;
        });

        // Fetching the value from the search input field
        let pid = $("#searchInput").val().trim();
        console.log("pid==>", pid);

        // Set search flag
        const isWhitespaceString = str => !str.replace(/\s/g, '').length;
        if (pid.length > 0) {
            ////debugger;
            isSearch = true;
            isTeamfilter = false;
            getDataTable({ search: isSearch, pid: pid });
        }
    }

    // Click event for the search icon
    $(".search-icon").click(function () {
        handleSearch();
    });

    // Enter key detection for the search input field
    $("#searchInput").on("keypress", function (e) {
        if (e.which === 13) { // Check if Enter key is pressed
            e.preventDefault(); // Prevent default form submission (if any)
            handleSearch(); // Trigger the search
        }
    });

    // Add input event listener to reset the table when the search input is cleared
    $("#searchInput").on('input', function () {
        if ($(this).val() === "") {
            moduleData = initialModuleData;
            isSearch = false;
            getDataTable();
        }
    });

    $("#searchInput").on('search', function () {

        if (isSearch) {
            ////debugger;
            moduleData = initialModuleData
            isSearch = false
            getDataTable()
        }

    })
    //All Functions
    let feature = false;
    let tables = ''
    let dataParam = null
    function clearTable() {
        $('#requirements-table').empty();
    }
    function renderHeader() {
        let headerHtml = `
        <div class="treeview-row-wrapper">
            <div class="treeview-row">
                <div class="tree-view-table-row-wrapper">
                    <div class="tree-view-table-row-header">
                        <div class="table-left-cell">
                            <div class="text-wrapper-3">ID</div>
                            
                        </div>
                        <div class="table-left-cell-2">
                            <div class="text-wrapper-3">ADO ID</div>
                           
                        </div>
                        <div class="table-left-cell-3">
                            <div class="text-wrapper-4">Requirement</div>
                            
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
        $('#requirements-table').append(headerHtml);
    }
    function renderRows(data) {

        data.forEach(item => {
            //item.properties.find(x => x.field_name === 'Description').field_value = null
            //item.properties.find(x => x.field_name === 'Acceptance Criteria').field_value = null
            let rowHtml = `
        <div class="frame-3">
            <div class="tree-view-table-row" data-id="${item.id}">
                <div class="table-left-cell-7">
                    <div class="text-wrapper-8">${item.pid}</div>
                </div>
                <div class="table-left-cell-5">
                    <div class="text-wrapper-6">${item.properties.find(x => x.field_name === 'Link ID').field_value}</div>
                </div>
                <div class="table-left-cell-6">
                    <div class="text-wrapper-7" title="${item.name}">${item.name}</div>
                </div>
                <!-- Hidden fields for item.pid and item.properties -->
                <input type="hidden" class="hidden-pid" value="${item.parent_id}">
                <textarea type="hidden" style="display:none;" class="hidden-properties" value='${JSON.stringify(item.properties)}'></textarea>

           </div>
        </div>
    `;
            $('#requirements-table').append(rowHtml);
        });
    }
    function renderRowsForNoData() {
        let rowHtml = `
            <div class="frame-3">
                <div class="tree-view-table-row-header">
                    <div class="table-left-cell-no-data">
                        <div class="text-wrapper-8">There is no data</div>
                    </div>
               </div>
            </div>
        `;
        $('#requirements-table').append(rowHtml);
    }
    function renderRowsForLoading() {
        let rowHtml = `
        <div class="frame-3" id="loader">
            <div class="tree-view-table-row-header">
                <div class="table-left-cell-no-data">
                    <div class="spinners"></div>
                </div>
            </div>
        </div>
    `;
        $('#requirements-table').append(rowHtml);
    }

    //Tool Tip for Render Rows
    $(".text-wrapper-7").tooltip();
    function removeLoader() {
        $('#loader').remove();
    }

    let currentPage = 1;
    const pageSize = 10; // Adjust as needed
    let totalPages = 1;
    let totalEntries = 0;
    var reqDetails = [];
    let pids = 0;
    let selectedTeamValues = 0
    async function getDataTable({ search = false, pid = pids, filter = false, selectedId = 0, features = feature, data = moduleData, selectedTeamValue = selectedTeamValues, page = 1 } = {}) {
        //debugger;
        if (isSearch) {
            pids = pid
        }
        if (isTeamfilter) {
            selectedTeamValues = selectedTeamValue
        }
        let customUrl;
        let modulePid = moduleData["pid"];
        let moduleName = (moduleData["name"]).trimEnd();
        console.log("team value:", selectedTeamValue)
        if (!isSearch && !isTeamfilter && !features) {
            customUrl = `../AuthorUAT/SearchRequirement?moduleQuery='Module' in '${modulePid} ${moduleName}'`;
        } else if (isTeamfilter) {
            customUrl = `../AuthorUAT/SearchRequirement?teamQuery=Team = '${selectedTeamValues}'&moduleQuery='Module' in '${modulePid} ${moduleName}'`
        } else if (features && selectedId != 0) {
            customUrl = `../AuthorUAT/SearchRequirement?moduleQuery='Module' in '${modulePid} ${moduleName}'`;
        } else if (isSearch) {
            customUrl = `../AuthorUAT/SearchRequirement?qdata=${pids}`;
        }

        // Append page and pageSize to the URL
        customUrl += `&page=${page}&pageSize=${pageSize}`;
        console.log("url: ", customUrl);
        try {


            $.ajax({
                type: "POST",
                url: customUrl,
                dataType: "json",
                contentType: "application/x-www-form-urlencoded",
                data: { start: (page - 1) * pageSize }, // Send 'start' index
                success: function (response) {

                    if (response != null) {
                        $("#error-message").hide();
                        reqDetails = response.items;
                        console.log('AJAX Response:', reqDetails);

                        // Render table header

                        if (response.items.length > 0) {
                            removeLoader();
                            renderRows(response.items);    // Render table rows

                            // Update pagination variables
                            totalEntries = response.totalCount;
                            totalPages = Math.ceil(totalEntries / pageSize);
                            currentPage = page;

                            // Update the "Showing x-y of z Entries" text
                            let startEntry = (currentPage - 1) * pageSize + 1;
                            let endEntry = Math.min(currentPage * pageSize, totalEntries);
                            $('.pagination .wrapper-2 .p').text(`Total ${totalEntries} Entries`);

                            // Render pagination controls
                            renderPagination();
                        } else {

                            renderRowsForNoData()
                            $('.pagination .wrapper-2 .p').text(``);
                            // Optionally, handle empty state
                        }
                    } else {
                        $("#error-message").show();
                        renderRowsForNoData()
                        $('.pagination .wrapper-2 .p').text(``);
                    }

                },
                beforeSend: function () {
                    clearTable();                      // Clear existing table data
                    clearPagination();
                    renderHeader();
                    renderRowsForLoading()
                },
                complete: function () {
                    removeLoader();
                }
            });



        } catch (error) {
            console.error("AJAX Error: ", error);
        }
    }

    function clearPagination() {

        $('.pagination .wrapper-3').empty();
    }
    function renderPagination() {
        let paginationHtml = '';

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


        $('.pagination .wrapper-3').html(paginationHtml);
    }
    // Handle Page Number Clicks
    //$(document).on('click', '.pagination-item[data-page]', function () {
    //    const selectedPage = parseInt($(this).attr('data-page'));
    //    if (selectedPage && selectedPage !== currentPage) {
    //        getDataTable({ page: selectedPage });
    //    }
    //});

    //Handle Previous and Next Button Clicks
    $(document).on('click', '.pagination-button[data-page]', function () {
        ////debugger;
        const selectedPage = parseInt($(this).attr('data-page'));
        if (selectedPage && selectedPage !== currentPage) {
            getDataTable({ page: selectedPage });
        }
    });

    //Populating Epic Dropdown

    //Filter Data accprding to Feature
    $("#featureDropdown").on('change', function () {
        //debugger
        moduleData = epics
        let featureData = []
        //$("#searchInput").val("");
        ///*moduleData = initialModuleData*/
        //isSearch = false
        //
        //$("#teamDropdown option").prop("selected", function () {
        //    return this.defaultSelected
        //})
        let featureid = $(this).children(":selected").attr('id')

        if (moduleData["children"] != null) {

            if (featureid != '0') {
                featureData = moduleData["children"].find(function (x) {
                    return x.id == featureid
                })
                moduleData = featureData
            }



        }

        ////debugger;
        getDataTable()
    })
    function getDropdownEpicChildren(data) {


        var epics = ""

        if (data["children"] != null) {

            $.each(data["children"], function (index, item) {
                epics += `<option  id=${item.id}>${item.name}</option>`

            })
            $("#epicDropdown").append(epics)

        }
        return data["children"]


    }
    //Populating Team Dropdown
    $.when(call_AJAX(url = '../AuthorUAT/FetchTeamValues', type = 'GET')).done(function (data) {

        html = ""
        var allowed_values = JSON.parse(data)
        $.each(allowed_values, function (index, item) {
            html += `<option id=${item.value}>${item.label}</option>`
            //console.log(item)
        })
        $("#teamDropdown").append(html)


        $("#teamDropdown").on('change', function () {

            isTeamfilter = true

            isSearch = false
            $("#searchInput").val("");


            let selectedTeamValue = $(this).children(":selected").val();
            console.log("teamDropdown: ", selectedTeamValue);
            if ($("#featureDropdown").val() !== null) {
                if (selectedTeamValue === '0') {
                    isTeamfilter = false
                }
                features = true
            } else {
                features = false
            }
            console.log(isTeamfilter)
            ////debugger;
            getDataTable({ filter: isTeamfilter, selectedTeamValue: selectedTeamValue })
        })

    })
    function call_AJAX(url, type) {
        //
        showLoadingSpinner();
        return $.ajax({
            type: type,
            url: url,

            error: function (error) {
                console.error('Error calling backend function:', error);
            },
            complete: function () {
                hideLoadingSpinner();
            }
        });
    }

    const dropdowns = document.querySelectorAll('.select-dropdown');

    dropdowns.forEach(dropdown => {
        // On change event, update the selected text div below the dropdown
        dropdown.addEventListener('change', function () {
            const selectedTextDiv = document.querySelector('.selected-text');
            const selectedOption = this.options[this.selectedIndex].text;
            console.log(selectedOption);
            //selectedTextDiv.textContent = "Selected: " + selectedOption;
        });

        // On hover, display the full text of the selected option in the shared div
        dropdown.addEventListener('mouseover', function () {
            const selectedOption = dropdown.options[dropdown.selectedIndex];
            const selectedTextDiv = document.querySelector('.selected-text');

            console.log(selectedOption);
            // Ensure that a valid option is selected before showing text
            if (selectedOption && selectedOption.text && selectedOption.text !== "Please Select") {
                selectedTextDiv.textContent = selectedOption.text;

                console.log(selectedTextDiv.textContent);
                // Dynamically position the .selected-text div below the dropdown
                const rect = dropdown.getBoundingClientRect();

                selectedTextDiv.style.left = `${rect.left + 60}px`;  
                selectedTextDiv.style.top = `${rect.bottom - 60}px`;  // Adjust position below the dropdown within .frame-2

                selectedTextDiv.style.display = "block";
            } else {
                selectedTextDiv.style.display = "none"; // Hide the text if no valid option or if "Please Select"
            }
        });

        // On hover leave, reset the text in the shared div
        dropdown.addEventListener('mouseout', function () {
            const selectedTextDiv = document.querySelector('.selected-text');
            selectedTextDiv.style.display = "none";
            selectedTextDiv.textContent = ""; // Clear the text when not hovering
        });
    });
});
