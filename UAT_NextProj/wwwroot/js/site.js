function onCloseTestCaseDetails() {
    const hiddenField = document.getElementById('hiddenActiveReqObj');
    const matchingReqDetail = JSON.parse(hiddenField.value);
 
    var pageNo = parseInt(sessionStorage.getItem('currentPage'), 10);
    sessionStorage.removeItem('currentPage');

    if (matchingReqDetail) {
        $.ajax({
            url: '../AuthorUAT/UpdateRightPanel',
            type: 'GET',
            data: {
                detail: JSON.stringify(matchingReqDetail), // Send matchingReqDetail as a string
                pageNumber: pageNo
            },
            success: function (response) {
                //let state = dataId;
                //history.pushState({ id: state }, '');
                $('#rightPanel').html(response);
            },
            error: function (xhr, status, error) {
                console.error("AJAX Error: ", status, error);
                //hideLoadingSpinner();
            },
            complete: function () {
                hideLoadingSpinner();
            }
        });
    }
}


function showModalLoadingSpinner() {
    document.getElementById('modal-loading-spinner').style.display = 'flex';
}

// Hide loading spinner
function hideModalLoadingSpinner() {
    document.getElementById('modal-loading-spinner').style.display = 'none';
}

function showactionDialog(message) {
    $("#actionDialog").css({ "display": "block" })
    $("#actionDialog-message").text(message)
}

function hideactionDialog() {
    $("#actionDialog").css({ "display": "none" })

}

//function showModalLoadingSpinner() {
//    $('#modal-loading-spinner').show();
//}

//function hideModalLoadingSpinner() {
//    $('#modal-loading-spinner').hide();
//}

function showBannerNotification(message) {
    // $('#modalMessage').text(message);

    // Get the notification element
  
    var notification = document.getElementById('notification');

    // Set the dynamic message
    notification.textContent = message;

    // Optionally change the background color based on the message type (success, error, etc.)
    if (message.includes("Error")) {
        notification.style.backgroundColor = "#f44336"; // Red for error
    } else {
        notification.style.backgroundColor = "#4caf50"; // Green for success
    }

    // Add the 'show' class to make it visible
    notification.classList.add('show');

    // After 3 seconds, remove the 'show' class to hide the notification
    setTimeout(function () {
        notification.classList.remove('show');
    }, 3000); // Adjust the time here (3000ms = 3 seconds)


    // $('#myModal').show();
}
function showBannerNotificationFail(message) {
    // $('#modalMessage').text(message);

    // Get the notification element

    var notification = document.getElementById('notification');

    // Set the dynamic message
    notification.textContent = message;

    notification.style.backgroundColor = "#f44336"; // Red for error
   

    // Add the 'show' class to make it visible
    notification.classList.add('show');

    // After 3 seconds, remove the 'show' class to hide the notification
    setTimeout(function () {
        notification.classList.remove('show');
    }, 3000); // Adjust the time here (3000ms = 3 seconds)


    // $('#myModal').show();
}

// Handling synchronous errors (e.g., reference errors)
window.onerror = function (message, source, lineno, colno, error) {
    //debugger;
    // Log the error in the console for debugging
    console.error(`Error occurred: ${message} at ${source}:${lineno}:${colno}`);
    console.error('Stack trace:', error.stack);

    // Optionally, send error details to a logging service (e.g., Sentry, LogRocket, etc.)

    // Redirect to the global error page
    //window.location.href = `../Error/HandleClientSideError?message=${encodeURIComponent(message)}&source=${encodeURIComponent(source)}&lineno=${lineno}&colno=${colno}&stackTrace=${encodeURIComponent(error.stack)}`;
    displayErrorPage(message, error.stack, source);

    // Return true to prevent the default browser error handling (optional)
    return true;  // Prevents the browser's default error handling (e.g., showing an alert)
};

// Handling unhandled promise rejections
window.addEventListener('unhandledrejection', function (event) {
    //debugger;
    // Log the unhandled promise rejection reason
    console.error(`Unhandled promise rejection: ${event.reason}`);

    // Optionally, send error details to a logging service

    // Redirect to the global error page
    //window.location.href = `../Error/HandleClientSideError?message=${encodeURIComponent(event.reason.message)}&stackTrace=${encodeURIComponent(event.reason.stack)}&source=unhandledPromiseRejection`;
    displayErrorPage(event.reason.message, event.reason.stack, source = "unhandledPromiseRejection");
});

function displayErrorPage(message, stackTrace, source = null) {
    // Get the current page (either AuthorTab or ExecuteTab)
    //debugger;
    const currentPageName = sessionStorage.getItem("CurrentPageName");

    // Determine the target panel based on the active page
    //var targetPanel = currentPage === "AuthorTestCaseDetailsPage" || "AuthorTestCasesPage" ? "#rightPanel" : "#execute_rightPanel";
    var targetPanel = (currentPageName === "AuthorTestCaseDetailsPage" || currentPageName === "AuthorTestCasesPage") ? "#rightPanel" : "#execute_rightPanel";


    // Check environment (development, staging, production)
    var environment = window.env;  // Assuming 'env' is set globally

    // Decide the error content to show based on the environment
    var errorContent;

    if (environment.toLowerCase().startsWith('dev')) {
        // Show detailed error message and stack trace in development environment
        errorContent = `
            <div class="global-error-message-wrapper">
                    <p>Message: ${message}</p>
                    <p>Source: ${source}</p>
                    <p>Stack Trace: ${stackTrace}</p>
            </div>
        `;
    } else {
        // Show a generic error message in staging and production environments
        errorContent = `
            <div class="global-error-message-wrapper">
                <h2>An unexpected error has occurred. Please try again.</h2>
            </div>
        `;
    }

    // Use an AJAX request to load the error page content into the target panel
    $.ajax({
        url: `../Error/HandleClientSideError?message=${encodeURIComponent(message)}&stackTrace=${encodeURIComponent(stackTrace)}&source=${source}`, // The URL to the error handling action
        method: 'GET',
        //data: {
        //    message: encodeURIComponent(message),
        //    stackTrace: encodeURIComponent(stackTrace),
        //    source: encodeURIComponent(source)
        //},
        success: function () {
            // Inject the appropriate error content into the target panel
            $(targetPanel).html(errorContent);
        },
        error: function (xhr, status, error) {
            // Fallback in case of an AJAX error
            console.error('Error loading the error page:', error);
            alert('An error occurred while loading the error page.');
        },
        complete: function () {
            hideLoadingSpinner();
        }
    });
}

function hideLoadingSpinner() {
    $('#loading-spinner').hide();
}
// Listen for session expiration events across tabs
//window.addEventListener("storage", function (event) {
//    if (event.key === "sessionExpired" && event.newValue === "true") {
//        showBannerNotification("Your session has timed out.");
//        setTimeout(function () {
//            window.location.href = "../Account/Logout";
//        }, 3000);
//    }
//});
//$.ajaxSetup({
//    error: function (xhr, status, error) {
//        debugger;
//        console.error("AJAX Error globally: ", status, error);
//        if (xhr.status === 401) {
//            var redirectUrl = xhr.responseJSON.redirectURL;
//            showBannerNotification("Your session has timed out.");
//            setTimeout(function () {
//                window.location.href = `../Account/Logout?redirectUrl=${encodeURIComponent(redirectUrl)}`;
//            }, 3000);
//        } else {
//            console.error('AJAX Request failed globally:', error);
//        }
//    }
//});
//function handle401Error() {
//    debugger;
//    // Create an iframe dynamically
//    var iframe = document.createElement('iframe');
//    iframe.style.display = 'none'; // Hide the iframe
//    iframe.src = '../Account/Login'; // Endpoint that will initiate WS-Federation
//    $('#rightPanel').append(iframe);

//    // Optionally, you can add a callback or event listener to handle the response
//    iframe.onload = function () {
//        console.log('Re-authentication iframe loaded');
//    };
//}

//// Global AJAX setup to catch 401 errors
//$(document).ajaxError(function (event, jqxhr, settings, thrownError) {
//    if (jqxhr.status === 401) {
//        handle401Error();
//    }
//});

$(document).ready(function () {

    //clear session storage testRunPid
    if (sessionStorage.getItem("testRunPid")) {
        sessionStorage.removeItem('testRunPid')
    }

    // You can adjust this to 1 hour i have kept it 10 sec
    //setTimeout(() => {
    //    window.isAjaxTrue = false
    //}, "10000");



    //window.isAjaxTrue = true
    //originalAjax = $.ajaxSetup
    //$.ajaxSetup({
    //    beforeSend: function (xhr) {
    //        debugger
    //        if (!window.isAjaxTrue) {
    //            xhr.status = 401
    //            xhr.abort(xhr.status)
    //        }
    //        // show progress spinner
    //    },
    //    complete: function (e) {
    //    }
    //});


    $(document).ajaxError(function (ajaxerror, jqxhr, settings, thrownError) {
        //debugger;
        if (thrownError == 'abort') {
            window.isAjaxAborted = true;
            return;
        } else
            if (jqxhr.status === 401) {
            var redirectUrl = jqxhr.responseJSON.redirectURL;
            showBannerNotification("Your session have timed out.");
            setTimeout(function () {
                window.location.href = `../Account/Logout?redirectUrl=${encodeURIComponent(redirectUrl)}`;
            }, 3000);
        } else {
            console.error('AJAX Request failed:', thrownError);
                //window.location.href = `../Error/HandleClientSideError?message=${encodeURIComponent(thrownError)}&source=AjaxError`;
                //window.location.href = `../Error/HandleClientSideError?message=${encodeURIComponent(thrownError)}&source=AjaxError&stackTrace=${encodeURIComponent(jqxhr.responseJSON.stackTrace)}`;
                var errorDetails = (jqxhr.responseJSON && jqxhr.responseJSON.exceptionDetails) ? jqxhr.responseJSON.exceptionDetails : thrownError;
                var stackTrace = jqxhr.responseJSON ? jqxhr.responseJSON.stackTrace : null;

                displayErrorPage(errorDetails, stackTrace, source = "AjaxError");
        }
        //if (status == '401') {
        //    showBannerNotification("Your session have timed out. Redirecting to Author page after successful SSO");
        //    setTimeout(function () {
        //        window.location.href = '../Account/Logout'
        //    }, 3000);

        //} else {
        //    console.error('AJAX Request failed:', ajaxerror);
        //}
    });
    //document.getElementById('logoutButton').addEventListener('click', function () {
    //    window.location.href = '../Account/Logout';
    //});

    // Toggle dropdown when chevron icon is clicked
    $('#chevron-logout').click(function () {
        $('#logoutDropdown').toggle(); // Show or hide the dropdown
    });

    // Close dropdown if user clicks outside of it
    $(document).click(function (event) {
        if (!$(event.target).closest('#chevron-logout, #logoutDropdown').length) {
            $('#logoutDropdown').hide(); // Hide the dropdown
        }
    });

    // Redirect to logout page when option is selected
    $('#logoutDropdown').change(function () {
        var selectedValue = $(this).val();
        if (selectedValue) {
            window.location.href = selectedValue;
        }
    });

    async function getPdfUrls() {
        try {
            const response = await fetch('/api/PdfsAndVideo/pdf-urls');
            if (!response.ok) throw new Error("Failed to load PDF URLs");
            return await response.json();
        } catch (error) {
            console.error("Error fetching PDF URLs:", error);
        }
    }
    async function getVideoUrls() {
        try {
            const response = await fetch('/api/PdfsAndVideo/video-urls');
            if (!response.ok) throw new Error("Failed to load Video URLs");
            return await response.json();
        } catch (error) {
            console.error("Error fetching Video URLs:", error);
        }
    }

    // Toggle dropdown when help button is clicked
    $('.help-btn').click(function (event) {
        event.stopPropagation(); // Prevent click from propagating to document
        $('.dropdown').toggle(); // Show or hide the dropdown
    });

    // Close dropdown if user clicks outside of it
    $(document).click(function (event) {
        if (!$(event.target).closest('.help-btn, .dropdown').length) {
            $('.dropdown').hide(); // Hide the dropdown
        }
    });

    // Handle Help dropdown item clicks
    $('.dropdown .help-dropdown-item:nth-child(1)').click(async function (event) {
        const currentPageName = sessionStorage.getItem("CurrentPageName");
        const pdfUrls = await getPdfUrls();

        if (currentPageName && pdfUrls[currentPageName]) {
            window.open(pdfUrls[currentPageName], '_blank');
        } else {
            alert("No PDF associated with this page.");
        }
    });

    $('.dropdown .help-dropdown-item:nth-child(2)').click(async function (event) {
        const currentPageName = sessionStorage.getItem("CurrentPageName");
        const videoUrls = await getVideoUrls();

        if (currentPageName && videoUrls[currentPageName]) {
            window.open(videoUrls[currentPageName], '_blank');
        } else {
            alert("No Video associated with this page.");
        }
    });


   

    

})

