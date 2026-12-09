/*
Name: Ethan Moreta
Date: November 23, 2026
Description: Filters the My Shows table on the Dashboard by streaming service.
The filter runs when the user clicks one of the service filter buttons.

Updated: the dropdown was replaced with a row of buttons, so this now uses
the click event instead of the change event.
*/

// Step 1: Select the elements
var filterButtons = document.querySelectorAll("#filters button");
// .rows updates automatically when a show is added to or removed from the table
var showRows = document.querySelector(".shows-table tbody").rows;
var filterMessage = document.getElementById("filter-message");
var emptyMessage = document.getElementById("empty");

// The service currently picked ("All" shows every row)
var chosenService = "All";

// Step 2: Define the code that runs when the event occurs
// Shows the rows that match the chosen service and hides the rest.
function onServiceChange() {
    var visibleCount = 0;

    for (var i = 0; i < showRows.length; i++) {
        // The second cell in each row holds the streaming service
        var rowService = showRows[i].cells[1].textContent.trim();

        if (chosenService === "All" || rowService === chosenService) {
            showRows[i].style.display = "";
            visibleCount++;
        } else {
            showRows[i].style.display = "none";
        }
    }

    // The table is completely empty: show the "No shows here yet" message instead
    if (showRows.length === 0) {
        emptyMessage.hidden = false;
        filterMessage.textContent = "";
        return;
    }
    emptyMessage.hidden = true;

    if (visibleCount > 0) {
        filterMessage.className = "hint-message";
        filterMessage.textContent = "Shows displayed: " + visibleCount;
    } else {
        filterMessage.className = "error-message";
        filterMessage.textContent = "No shows found for this service. Try another one.";
    }
}

// Marks one filter button as selected and filters the table.
// Parameter: button - the filter button that was picked.
function selectFilter(button) {
    chosenService = button.textContent;

    // Only the picked button is pressed (styled white in the CSS)
    for (var i = 0; i < filterButtons.length; i++) {
        filterButtons[i].setAttribute("aria-pressed", "false");
    }
    button.setAttribute("aria-pressed", "true");

    onServiceChange();
}

// Click: filter by the button that was clicked
function onFilterClick(event) {
    selectFilter(event.target);
}

// Step 3: Assign the function as an event listener on every button
for (var i = 0; i < filterButtons.length; i++) {
    filterButtons[i].addEventListener("click", onFilterClick);
}
