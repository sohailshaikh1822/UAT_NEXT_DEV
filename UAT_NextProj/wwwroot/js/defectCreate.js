$(document).ready(function () {
    let selectedFiles = [];
    let imageCache = {};
    // Handle browse button click
    $('#browse-button').on('click', function (e) {
        e.preventDefault();
        $('#uploadfile').click(); // Trigger the file input click
    });
    // Handle file input change
    $('#uploadfile').on('change', function () {
        const files = this.files;
        ;
        handleFiles(files);
    });

    // Drag-and-drop functionality
    const dropArea = $('#drop-area');

    // Prevent default behavior (Prevent file from being opened)
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropArea.on(eventName, preventDefaults, false);
        $(document).on(eventName, preventDefaults, false);
    });

    // Highlight the drop area when a file is dragged over
    dropArea.on('dragover', () => dropArea.addClass('highlight'));
    dropArea.on('dragleave', () => dropArea.removeClass('highlight'));

    // Handle dropped files (multiple files)
    dropArea.on('drop', function (e) {
        const dt = e.originalEvent.dataTransfer;
        const files = dt.files; // Get the dropped files
        handleFiles(files);
    });

    function handleFiles(files) {
        const allowedExtensions = /(\.xlsx|\.xls|\.doc|\.docx|\.jpg|\.jpeg|\.png|\.pdf|\.mp4)$/i;
        const validFiles = [];

        for (let file of files) {
            // Check file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                alert(`${file.name} exceeds 5MB. Please select smaller files.`);
                continue;
            }

            // Check file extension
            if (allowedExtensions.exec(file.name) == null) {
                alert(`${file.name} is not a valid file type.`);
                continue;
            }

            // Add file to the valid files array
            validFiles.push(file);
        }

        if (validFiles.length > 0) {
            selectedFiles = selectedFiles.concat(validFiles);
            updateFileInput();
            displayFileNames(selectedFiles);
        }
        //if (file) {
        //    if (file.size > 5 * 1024 * 1024) { // Check if file size exceeds 5MB
        //        alert('File size exceeds 5MB. Please select a smaller file.');
        //        $('#uploadfile').val(''); // Clear the file input
        //        $('#file-name').text(''); // Clear the displayed file name
        //        $('#remove-button').hide(); // Hide remove button
        //        return;
        //    }
        //    const fileName = file.name;
        //    if (allowedExtensions.exec(fileName) == null) { // Check if file type
        //        alert('Please select a valid file type.');
        //        $('#uploadfile').val(''); // Clear the file input
        //        $('#file-name').text(''); // Clear the displayed file name
        //        $('#remove-button').hide(); // Hide remove button
        //        //also show the file type message
        //        return;
        //    }
        //    displayFileName(fileName);
        //    // Clear existing files and add the new file
        //    const dataTransfer = new DataTransfer();
        //    dataTransfer.items.add(file);
        //    $('#uploadfile')[0].files = dataTransfer.files; // Set the files to the input
        //}
    }
    function updateFileInput() {
        const input = $('#uploadfile')[0];

        // Create a DataTransfer object to merge the current files with the newly added files
        const dataTransfer = new DataTransfer();

        // Add all the files from the selectedFiles array
        selectedFiles.forEach(file => {
            dataTransfer.items.add(file);
        });

        // Update the input element's files property with the merged files
        input.files = dataTransfer.files;
    }

    function displayFileNames(files) {
        const fileInfoContainer = $('#file-info');
        fileInfoContainer.find('.new-file-entry').remove();

        // Display each file's name and a remove button for each
        files.forEach(file => {
            const fileNameElement = $('<span>').text(`Selected file: ${file.name}`);
            const mainFileContainer = $('<div>').addClass('file-container'); // Create a div to wrap the span and remove icon
            const fileContainer = $('<div>').attr('id', `file-${CSS.escape(file.name)}`).addClass('file-entry new-file-entry');
            //const removeButton = $('<button type="button">').text('Remove').on('click', function () {
            //    removeFile(file);
            //});

            const removeButton = $('<button>')
                .attr('type', 'button') // Set type to 'button'
                .addClass('defect-remove-button') // Add the necessary class
                .on('click', function () {
                    removeFile(file); // Call removeFile when clicked
                });

            const removeSymbol = $('<i>')
                .addClass('fa-regular fa-circle-xmark defect-remove-symbol')
                .css('color', '#f3303a'); // Set the color

            removeButton.append(removeSymbol);
            fileContainer.append(fileNameElement).append(removeButton).append('<br/>');
            mainFileContainer.append(fileContainer);
            fileInfoContainer.append(mainFileContainer);
        });
    }
    //function displayFileName(fileName) {
    //    $('#file-name').text(`Selected file: ${fileName}`); // Display the file name
    //    $('#remove-button').show(); // Show the remove button
    //}

    // Remove file functionality
    //$('#remove-button').on('click', function () {
    //    $('#uploadfile').val(''); // Clear the file input
    //    $('#file-name').text(''); // Clear the displayed file name
    //    $(this).hide(); // Hide the remove button
    //});
    // Remove a file from the list
    function removeFile(fileToRemove) {
        // Remove the file from the selectedFiles array
        selectedFiles = selectedFiles.filter(file => file.name !== fileToRemove.name);

        // Update the file input element and the display
        updateFileInput();
        displayFileNames(selectedFiles);
        // Remove the file from the input
        //const input = $('#uploadfile')[0];
        //const fileList = Array.from(input.files);
        //const newFileList = fileList.filter(f => f.name !== file.name);

        //// Update the input with the new file list
        //const dataTransfer = new DataTransfer();
        //newFileList.forEach(f => dataTransfer.items.add(f));
        //input.files = dataTransfer.files;

        //// Re-render the displayed files
        //handleFiles(input.files);
    }

    $('.defect-remove-button').on('click', async function () {
        const defectId = $(this).data('defect-id');
        const attachmentId = $(this).data('attachment-id');
        const listItem = $(this).prev('span');
        const buttonitem = $(this).parent();
        const userConfirmed = await showModalDialogAttachment();
        if (!userConfirmed) {
            return;
        }
        $.ajax({
            type: 'DELETE',
            url: `/QTest/DeleteAttachment?defectId=${defectId}&attachmentId=${attachmentId}`,
            contentType: 'application/json',
            success: function () {
                console.log("Attachment deleted successfully");
                listItem.remove(); // Remove from UI on success
                buttonitem.remove();
            },
            error: function (xhr, status, error) {
                console.error("Failed to delete attachment:", error);
            }
        });
    });



    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    $('#createDefect').on('click', function (e) {

        e.preventDefault();
        const summaryField = document.getElementById('DefSummary');
        if (!summaryField.value.trim()) {
            // If summary is empty, show validation error
            summaryField.setCustomValidity('Please fill this field');
            summaryField.reportValidity();
        } else {
            showLoadingSpinner();
            //alert($(this).attr('id'))

            //var newObj = Object.fromEntries(new FormData(document.getElementById("formDefect")))


            //$('select').each(function () {

            //    var checkattr = $(this).attr("name")

            //    if (checkattr.endsWith("value")) {


            //        newObj[`${checkattr}_name`] = $(`[name=${checkattr}] option:selected`).text();
            //    }
            //})

            //var data = JSON.stringify(newObj);
            ////console.log(newObj)
            //console.log(data)
            //;
            var formElement = document.getElementById("formDefect");
            var formData = new FormData(formElement); // Use FormData

            $('#formDefect  select').each(function () {
                //debugger
                var checkattr = $(this).attr("name");
                if (checkattr.endsWith("value")) {
                    formData.append(`${checkattr}_name`, $(`[name=${checkattr}] option:selected`).text());
                }
            });
            //window.isinputsModified = false
            $.ajax({
                url: '/QTest/defectCreateSave',
                method: 'POST',
                //contentType: 'application/json;charset=UTF-8',
                //data: data,
                processData: false,
                contentType: false,
                data: formData,
                success: function (result) {
                    ;
                    if (result != null) {
                        var parsedResult = JSON.parse(result);
                        var parsedResponse = JSON.parse(parsedResult.response);
                        //alert(`New Defect Created with pid: ${res.pid}`)
                        //;
                        //showModal(`New Defect Created with pid: ${res.pid}`);
                        //sessionStorage.setItem('pid', res.pid);
                        //;
                        //history.back();
                        //history.pushState({ modalOpen: true }, 'Modal Open', '/QTest');
                        var testLogId = JSON.parse(parsedResult.testLogId);
                        ;
                        $.ajax({
                            url: '/QTest/LinkDefectsToTestLogs',
                            type: 'POST',
                            contentType: 'application/json',
                            data: JSON.stringify({ pid: [parsedResponse.pid], testLogId: testLogId }),
                            success: function (response) {
                                ;
                                //showModal("Defects linked successfully:", response);
                                showBannerNotification('Defect created and linked successfully');
                                //window.history.back();
                                setTimeout(function () {
                                    //window.history.back();
                                    //window.location.href = '/QTest';
                                    var params = sessionStorage.getItem("params");
                                    //debugger;
                                    $.ajax({
                                        type: 'GET',
                                        url: `../QTest/_GetTestLogs?${params.toString()}`, // Replace with your backend URL
                                        success: function (response) {
                                            $("#execute_rightPanel").html(response)
                                            hideLoadingSpinner();
                                        }
                                    });
                                }, 3000);
                            },
                            error: function (error) {
                                console.error('Error linking defects:', error);
                                //showModal("Error linking defects.");
                                showBannerNotification('Error. Defect is not created and linked.');
                            },
                            complete: function () {
                                //hideLoadingSpinner();
                            }
                        });
                    }


                    // console.log(response);

                },
                error: function (xhr, status, error) {
                    console.error('Failed to save data:', error);
                    //alert('Failed to save data. Please try again.');
                    //showModal('Failed to create defect. Please try again');
                    showBannerNotification('Failed to create defect. Please try again');
                },
                complete: function () {
                    hideLoadingSpinner();
                }
            });
        }
        //$.ajax({
        //    url: '/QTest/defectCreateSave',
        //    method: 'POST',
        //    contentType: 'application/json;charset=UTF-8',
        //    data: data,

        //    success: function (response) {
        //        console.log("response==",response);
        //        if (response != "") {
        //            var res = JSON.parse(response);
        //            //alert(`New Defect Created with pid: ${res.pid}`)
        //            showModal(`New Defect Created with pid: ${res.pid}`);
        //            console.log("Created Sucessfully", res.pid)
        //            sessionStorage.setItem('pid', res.pid);
        //            history.back();
        //        }


        //        // console.log(response);

        //    },
        //    error: function (xhr, status, error) {
        //        console.error('Failed to save data:', error);
        //        //alert('Failed to save data. Please try again.');
        //        showModal('Failed to create defect. Please try again');
        //    },
        //    complete: function () {
        //        hideLoadingSpinner();
        //    }
        //});

    });

    $('#updateDefect').on('click', function (e) {

        e.preventDefault();
        const summaryField = document.getElementById('DefSummary');
        if (!summaryField.value.trim()) {
            // If summary is empty, show validation error
            summaryField.setCustomValidity('Please fill this field');
            summaryField.reportValidity();
        } else {
            showLoadingSpinner();
            var formElement = document.getElementById("formDefect");
            var formData = new FormData(formElement); // Use FormData

            $('#formDefect  select').each(function () {
                //debugger
                var checkattr = $(this).attr("name");
                if (checkattr.endsWith("value")) {
                    formData.append(`${checkattr}_name`, $(`[name=${checkattr}] option:selected`).text());
                }
            });
            var defectId = document.getElementById("defectId")?.value;
            /* var defectId = $('.defect-breadcrumbs .defect-text-wrapper').text();*/
            formData.append('defectId', defectId);
            debugger
            //window.isinputsModified = false
            $.ajax({
                url: '/QTest/defectUpdateSave',
                method: 'PUT',
                //contentType: 'application/json;charset=UTF-8',
                //data: data,
                processData: false,
                contentType: false,
                data: formData,
                success: function (result) {
                    ;
                    showBannerNotification('Defect updated successfully');
                    //window.history.back();
                    setTimeout(function () {
                        //window.history.back();
                        //window.location.href = '/QTest';
                        var params = sessionStorage.getItem("params");
                        //debugger;
                        $.ajax({
                            type: 'GET',
                            url: `../QTest/_GetTestLogs?${params.toString()}`, // Replace with your backend URL
                            success: function (response) {
                                $("#execute_rightPanel").html(response)
                                hideLoadingSpinner();
                            }
                        });
                    }, 3000);
                },
                error: function (xhr, status, error) {
                    console.error('Failed to update data:', error);
                    //alert('Failed to save data. Please try again.');
                    //showModal('Failed to create defect. Please try again');
                    showBannerNotification('Failed to update defect. Please try again');
                },
                complete: function () {
                    hideLoadingSpinner();
                }
            });
        }

    });


    //const originalAjax = $.ajax;
    //$.ajax = function (options) {
    //    debugger
    //    if (window.isinputsModified && isOutsideContainer()) {

    //        showModalDialog().then((result) => {
    //            if (result) {
    //                originalAjax(options); // Proceed with the AJAX call
    //                window.isinputsModified = false
    //            }
    //        }).catch((result) => {
    //            console.log('API call canceled:', result);
    //            hideLoadingSpinner()

    //        });
    //    } else {
    //        originalAjax(options); // Proceed normally if inside container
    //    }
    //};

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
    //            reject(false); // Rejecting with "false" indicating user canceled
    //        });

    //        //// Handle the close button (Reject the promise)
    //        //$(".close-btn").on('click', () => {
    //        //    hideactionDialog(); // Hide the modal
    //        //    reject(false); // Rejecting with "false" if user closes the modal
    //        //});
    //    });
    //}


    function isOutsideContainer() {
        //debugger
        const container = document.getElementById("df-input-contents");
        const rect = container.getBoundingClientRect();

        // Get the current position of the event (can be modified based on event handling)
        const position = {
            x: window.event ? window.event.clientX : 0,
            y: window.event ? window.event.clientY : 0,
        };
        // Check if the position is outside the container's bounds
        return !(
            position.x >= rect.left &&
            position.x <= rect.right &&
            position.y >= rect.top &&
            position.y <= rect.bottom
        );
    }

    //window.addEventListener('beforeunload', function (event) {
    //    debugger
    //    if (window.isinputsModified) {
    //        event.preventDefault();
    //    }
    //});

    //Detecting the inputs
    $("#df-input-contents").on('change input', function (event) {
        //debugger

        window.isStateModified = true
        /*$("#saveButton").removeAttr("style disabled")*/


    })

    // Event listener for the Close button
    //$('#closeButton').on('click', function (event) {
    //    debugger
    //    event.preventDefault(); // Prevent the default action of the button

    //    let params = sessionStorage.getItem('params')
    //    $.ajax({

    //        type: 'GET',
    //        url: `../QTest/_GetTestLogs?${params.toString()}`, // Replace with your backend URL

    //        success: function (response) {

    //            hideLoadingSpinner();
    //            $("#execute_rightPanel").html(response)
    //            hideLoadingSpinner();
    //        }

    //    })
    //});

    $('#closeButton').on('click', async function (event) {
        sessionStorage.setItem('CurrentPageName', 'TestExecutionDetailsPage');
        //debugger;
        // Prevent the default action of the button
        if (window.isStateModified) {
            const userConfirmed = await showModalDialog();
            if (!userConfirmed) {
                return; // Cancel the operation if user cancels
            }
            //window.history.back()
        }
        window.isStateModified = false;
        var params = sessionStorage.getItem("params");
        //debugger;
        showLoadingSpinner()
        $.ajax({
            type: 'GET',
            url: `../QTest/_GetTestLogs?${params.toString()}`, // Replace with your backend URL
            success: function (response) {
                $("#execute_rightPanel").html(response);
                hideLoadingSpinner();
            }
        });
    });


    let isPreviewVisible = false;
    let imageLoading = false;
    let imageTimeout = null;

    $('.downloadLink').click(function (event) {
        event.preventDefault();
        var fileName = $(this).text();
        const defectId = $(this).data('defect-id');
        const attachmentId = $(this).data('attachment-id');
        // Redirect to the download URL
        const downloadUrl = `/QTest/DownloadAttachment?defectId=${defectId}&attachmentId=${attachmentId}&fileName=${fileName}`;
        window.location.href = downloadUrl;
    });

    $('.downloadLink').on('mouseover', function (event) {
        event.preventDefault();
        var fileName = $(this).text();
        const defectId = $(this).data('defect-id');
        const attachmentId = $(this).data('attachment-id');
        const fileExtension = fileName.split('.').pop().toLowerCase();
        const imageFileTypes = ['jpg', 'jpeg', 'png'];

        if (imageFileTypes.includes(fileExtension)) {
            const cacheKey = `${defectId}-${attachmentId}-${fileName}`;
            if (imageCache[cacheKey]) {
                showPreview(imageCache[cacheKey], event.currentTarget);
                return;
            }

            if (!imageLoading) {
                imageLoading = true;
                $.ajax({
                    url: `/QTest/DownloadAttachment?defectId=${defectId}&attachmentId=${attachmentId}&fileName=${fileName}`,
                    type: 'GET',
                    xhrFields: { responseType: 'blob' },
                    success: function (data) {
                        const imageUrl = URL.createObjectURL(data);
                        imageCache[cacheKey] = imageUrl;
                        showPreview(imageUrl, event.currentTarget);
                    },
                    error: function (xhr, status, error) {
                        console.error('Error:', error);
                        alert('Error downloading file: ' + error);
                    },
                    complete: function () {
                        imageLoading = false;
                    }
                });
            }
        }
    });

    function showPreview(imageUrl, linkElement) {
        if (isPreviewVisible) return;

        const previewContainer = $('<div>', { class: 'preview-container' }).css({
            position: 'absolute',
            zIndex: 1500,
            border: '1px solid #ccc',
            backgroundColor: '#fff',
            padding: '5px',
            boxShadow: '2px 2px 10px rgba(0,0,0,0.3)',
            borderRadius: '5px'
        });

        const popImage = $('<img>', {
            src: imageUrl,
            class: 'preview-image',
            css: { width: '300px', height: '200px', display: 'block' }
        });

        //const closeButton = $('<span>', {
        //    text: '×',
        //    css: {
        //        position: 'absolute',
        //        top: '-6px',
        //        right: '-11px',
        //        cursor: 'pointer',
        //        fontSize: '18px',
        //        color: 'red'
        //    }
        //}).on('click', removePreview);

        const offset = $(linkElement).offset();
        previewContainer.css({ left: offset.left, top: offset.top + $(linkElement).height() + 'px' });
        previewContainer.append(popImage)/*.append(closeButton)*/.appendTo('body');

        isPreviewVisible = true;
        imageTimeout = setTimeout(removePreview, 3000);
    }

    function removePreview() {
        clearTimeout(imageTimeout);
        $('.preview-container').remove();
        isPreviewVisible = false;
    }

    // Hide thumbnail on mouse out
    $('.downloadLink').on('mouseleave', function () {
        removePreview();
    });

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

    function showLoadingSpinner() {
        $('#loading-spinner').show();
    }

    function hideLoadingSpinner() {
        $('#loading-spinner').hide();
    }


    function loadDropdownOptions(endpoint, dropdownId) {
        const dropdown = $(`#${dropdownId}`);
        if (dropdown.children('option').length > 1) {
            return;
        }

        $.ajax({
            url: endpoint, // Endpoint for fetching dropdown options
            type: 'GET',
            success: function (response) {
                if (response && response.length > 0) {
                    dropdown.empty(); // Clear existing options
                    dropdown.append('<option value=""></option>'); // Add default empty option
                    response.forEach(item => {
                        dropdown.append(`<option value="${item.value}">${item.label}</option>`);
                    });

                } else {
                    alert('No options available.');
                }
            },
            error: function () {
                alert('Failed to load options. Please try again.');
            }

        });
        hideLoadingSpinner();
    }

    $('.dynamic-dropdown').on('click', function (event) {
        event.preventDefault();
        const dropdownId = $(this).attr('id');
        const endpoint = $(this).data('endpoint'); // Fetch endpoint dynamically
        loadDropdownOptions(endpoint, dropdownId);
    });

    // Attach event listeners to all dropdowns with the class 'select-dropdown'
    const dropdowns = document.querySelectorAll('.select-dropdown');

    dropdowns.forEach(dropdown => {
        // On change event, update the selected text div below the dropdown
        dropdown.addEventListener('change', function () {
            const selectedTextDiv = document.querySelector('.selected-text');
            const selectedOption = this.options[this.selectedIndex].text;
            console.log(selectedOption);
            selectedTextDiv.textContent = "Selected: " + selectedOption;
        });

        // On hover, display the full text of the selected option in the shared div
        dropdown.addEventListener('mouseover', function () {
            const selectedOption = dropdown.options[dropdown.selectedIndex];
            const selectedTextDiv = document.querySelector('.selected-text');

            // Ensure that a valid option is selected before showing text
            if (selectedOption && selectedOption.text) {
                selectedTextDiv.textContent = selectedOption.text;

                // Dynamically position the .selected-text div below the dropdown
                const rect = dropdown.getBoundingClientRect();
                const frame2Rect = document.querySelector('.test-execution-frame-2').getBoundingClientRect();

                // Calculate the scroll offset relative to the .frame-2 container (not the window)
                let scrollTop = document.querySelector('.test-execution-frame-2').scrollTop;

                // Logging for debugging
                console.log("Frame-2 Scroll Top", scrollTop);
                console.log("Dropdown Rect", rect);
                console.log("Frame-2 Rect", frame2Rect);

                selectedTextDiv.style.left = `${rect.left - 300}px`;  // Align left relative to .frame-2
                selectedTextDiv.style.top = `${rect.bottom - frame2Rect.top + scrollTop - 80}px`;  // Adjust position below the dropdown within .frame-2

                selectedTextDiv.style.display = "block";
            } else {
                selectedTextDiv.style.display = "none"; // Hide the text if no valid option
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
