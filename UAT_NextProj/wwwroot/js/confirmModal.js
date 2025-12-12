$(document).ready(function () {
    window.showModalDialog = showModalDialog;
    window.showModalDialogAttachment = showModalDialogAttachment;
function showactionDialog(message) {
    $("#actionDialog").css({ display: "block" });
    $("#actionDialog-message").text(message);
}

function hideactionDialog() {
    $("#actionDialog").css({ display: "none" });
}

// Modal dialog with Promise to wait for user action
function showModalDialog() {
    debugger
    return new Promise((resolve) => {
        console.log("Modal dialog opened...");
        showactionDialog("You have unsaved changes. Are you sure you want to proceed?");

        // Handle confirm
        $("#confirmBtn").off("click").on("click", function () {
            console.log("User clicked Yes");
            hideactionDialog();
            resolve(true); // User confirmed
        });

        // Handle cancel
        $("#cancelBtn").off("click").on("click", function () {
            console.log("User clicked No");
            hideactionDialog();
            resolve(false); // User canceled
        });

        // Handle close button
        $(".close-btn").off("click").on("click", function () {
            console.log("User closed the modal");
            hideactionDialog();
            resolve(false); // User closed the modal
        });
    });
}
    function showModalDialogAttachment() {
        /*debugger*/
        return new Promise((resolve) => {
            console.log("Modal dialog opened...");
            showactionDialog("This item will be permanently deleted.Do you wish to proceed?");

            // Handle confirm
            $("#confirmBtn").off("click").on("click", function () {
                console.log("User clicked Yes");
                hideactionDialog();
                resolve(true); // User confirmed
            });

            // Handle cancel
            $("#cancelBtn").off("click").on("click", function () {
                console.log("User clicked No");
                hideactionDialog();
                resolve(false); // User canceled
            });

            // Handle close button
            $(".close-btn").off("click").on("click", function () {
                console.log("User closed the modal");
                hideactionDialog();
                resolve(false); // User closed the modal
            });
        });
    }
});

