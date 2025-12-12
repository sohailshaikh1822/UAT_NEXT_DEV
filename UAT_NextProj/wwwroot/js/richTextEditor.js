$(document).ready(function () {
    let currentField = null; // Keeps track of the currently selected field

    // Attach initTinyMCE to the window object to make it globally accessible
    window.initTinyMCE = function () {
        tinymce.init({
            selector: "#popupEditorTextarea",
            license_key: 'gpl',
            menubar: false,
            plugins: ["autolink", "link", "insertdatetime", "media", "emoticons", "codesample"],
            formats: {
                strikethrough: { inline: 'span', styles: { 'text-decoration': 'line-through' } },
            },
            toolbar: "fontfamily bold italic underline strikethrough bullist numlist alignleft aligncenter alignright alignjustify forecolor backcolor link",
            font_family_formats: "Arial=arial,helvetica,sans-serif;" +
                "Courier New=courier new,courier,monospace;" +
                "Times New Roman=times new roman,times,serif;",
            content_style: "a { color: #006ce7; text-decoration: underline; }",
            forced_root_block: false,
            setup: function (editor) {
                editor.on("keydown", function (e) {
                    if (e.key === "Enter") {
                        e.preventDefault(); // Prevent default behavior
                        editor.execCommand("InsertLineBreak"); // Insert a single line break (same as Shift+Enter)
                    }
                });
            }
        });
    };

   

    // Initialize TinyMCE
    window.initTinyMCE();
   
  

    $(function () {
        let isDragging = false;
        let offsetX = 0;
        let offsetY = 0;

        $(".popup-editor-header").on("mousedown", function (e) {
            isDragging = true;
            offsetX = e.clientX - $("#popupEditor")[0].offsetLeft;
            offsetY = e.clientY - $("#popupEditor")[0].offsetTop;
            $(".popup-editor-header").css("cursor", "grabbing");
        });

        $(document).on("mousemove", function (e) {
            if (isDragging) {
                const newLeft = e.clientX - offsetX;
                const newTop = e.clientY - offsetY;
                $("#popupEditor").css({ top: newTop + "px", left: newLeft + "px" });
            }
        });

        $(document).on("mouseup", function () {
            if (isDragging) {
                isDragging = false;
                $(".popup-editor-header").css("cursor", "grab");
            }
        });
    });

});
