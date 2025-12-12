$(document).ready(function () {
    const releaseDataCache = {};

    function buildTree(data, level = 0, parentId = null) {
        const ul = $("<ul>").addClass(`level-${level}`).css("display", "none");

        for (const item of data) {
            const li = $("<li>");
            let $span;

            const isSuite = item.pid && item.pid.startsWith("TS");
            const itemType = isSuite ? "test-suite" : "test-cycle";

            // Add parentId attribute so we can trace upward later
            $span = $(`<span data-id="${item.id}" 
                         data-name="${item.name}" 
                         data-type="${itemType}" 
                         data-parentid="${parentId || ''}" 
                         class="${isSuite ? 'file-icon' : 'folder-icon'} TriggerTestRun" 
                         ${!isSuite ? 'data-expanded="false"' : ''}>
            ${!isSuite ? '<span class="toggle-icon-wrapper"><i class="fa-solid fa-caret-right toggle-icon"></i></span>' : ''}
            <i class="fas ${isSuite ? 'fa-file' : 'fa-folder'}"></i> ${item.name}
        </span>`);

            li.append($span);

            const testCycles = item["test-cycles"] || item["testcycles"];
            const testSuites = item["test-suites"] || item["testsuites"];

            if ((testCycles && testCycles.length > 0) || (testSuites && testSuites.length > 0)) {
                li.addClass("parent_li");
                const childUl = $("<ul>").addClass("child-tree").css("display", "none");

                if (Array.isArray(testCycles)) {
                    childUl.append(buildTree(testCycles, level + 1, item.id).children());
                }
                if (Array.isArray(testSuites)) {
                    childUl.append(buildTree(testSuites, level + 1, item.id).children());
                }

                li.append(childUl);
            }

            ul.append(li);
        }

        return ul;
    }


    // Release node click handler
    $('#sidebar-tree').off('click', '.releaseNode .toggle-icon-wrapper').on('click', '.releaseNode .toggle-icon-wrapper', async function (e) {
        e.stopPropagation();

        const $wrapper = $(this);
        const $releaseNode = $wrapper.closest(".releaseNode"); // <== parent with data attributes
        const releaseId = $releaseNode.data("id");
        const $cycleList = $releaseNode.siblings(".cycle-list");
        const isExpanded = $releaseNode.attr("data-expanded") === "true";
        debugger
        if (isExpanded) {
            collapseAll($cycleList);
            $cycleList.css("display", "none");
            $releaseNode.attr("data-expanded", "false");
            rotateToggle($releaseNode, false);
        } else {
            $releaseNode.attr("data-expanded", "true");
            rotateToggle($releaseNode, true);

            if ($cycleList.children().length > 0) {
                $cycleList.css("display", "block");
            } else {
                $.ajax({
                    url: `/QTest/GetTestCyclesByRelease?releaseId=${releaseId}`,
                    type: "GET",
                    success: function (res) {
                        if (res.success && res.modules) {
                            try {
                                const data = JSON.parse(res.modules);
                                console.log(JSON.stringify(data)) ;
                                releaseDataCache[releaseId] = data;
                                const tree = buildTree(data, 1);
                                $cycleList.empty().append(tree.children()).css("display", "block");
                            } catch (err) {
                                $releaseNode.attr("data-expanded", "false");
                                rotateToggle($releaseNode, false);
                                $cycleList.css("display", "none");
                            }
                        } else {
                            $releaseNode.attr("data-expanded", "false");
                            rotateToggle($releaseNode, false);
                            $cycleList.css("display", "none");
                            console.error("Error loading test cycles:", res.message || "Unknown error");
                        }
                    },
                    error: function (xhr) {
                        $releaseNode.attr("data-expanded", "false");
                        rotateToggle($releaseNode, false);
                        $cycleList.css("display", "none");
                        console.error("AJAX error fetching test cycles:", xhr);
                    }
                });
            }
        }
    });



    // Test cycle click handler
    $('#sidebar-tree').off('click', '.toggle-icon-wrapper').on('click', '.toggle-icon-wrapper', async function (e) {
        e.stopPropagation();

        const $wrapper = $(this);
        const $cycleNode = $wrapper.closest('.folder-icon'); // This span holds data-expanded etc.

        // Skip if it's actually the release node (handled separately)
        if ($cycleNode.hasClass("releaseNode")) return;

        const isExpanded = $cycleNode.attr("data-expanded") === "true";
        const $childUl = $cycleNode.siblings("ul.child-tree");

        if (isExpanded) {
            collapseAll($childUl);
            $cycleNode.attr("data-expanded", "false");
            $childUl.css("display", "none");
            rotateToggle($cycleNode, false);
        } else {
            $cycleNode.attr("data-expanded", "true");
            $childUl.css("display", "block");
            rotateToggle($cycleNode, true);
        }
    });



    // Rotate the toggle icon
    function rotateToggle($element, expanded) {
        const $icon = $element.find('.toggle-icon');
        $icon.css('transform', expanded ? 'rotate(90deg)' : 'rotate(0deg)');
    }



    // Recursively collapse all nested nodes
    function collapseAll($root) {
        $root.find('.folder-icon[data-expanded="true"]').each(function () {
            $(this).attr("data-expanded", "false");
            rotateToggle($(this), false);
            $(this).siblings("ul").css("display", "none");
        });
    }



    //// Highlight selected
    //$(document).on("click", ".folder-icon, .testSuiteItem", function () {
    //    $(".folder-icon, .testSuiteItem").removeClass("active");
    //    $(this).addClass("active");
    //});

    // Tree height sync
    function updateTreeHeight() {
        const sidebarHeight = $("#sidebar").height();
        $("#sidebar-tree").height(sidebarHeight - 110);
    }

    updateTreeHeight();
    $(window).resize(updateTreeHeight);
});
