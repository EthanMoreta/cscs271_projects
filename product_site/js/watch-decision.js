/*
Name: Ethan Moreta
Date: November 16, 2026
Description: Decision process for updating watch progress on the Dashboard.
This script uses helper functions to check the decision tree and generate a decision message.

Updated: the decision tree now runs from the buttons in the My Shows table.
  - Decision Node 1 (already tracked?) is checked by the Add a Show form (add-show-form.js)
  - Clicking "+1 episode" answers Node 2 with "yes" and checks Node 3 (more episodes left?)
  - The "Remove" button takes a show off the Dashboard
*/

// Select the table body and the message under the table
var showsTableBody = document.querySelector(".shows-table tbody");
var decisionMessage = document.getElementById("decision-message");

// Checks whether a show is already in the table.
// Parameter: showName - the name to look for.
// Returns true if the show is already being tracked, otherwise false.
function isAlreadyTracked(showName) {
    var rows = showsTableBody.rows;

    for (var i = 0; i < rows.length; i++) {
        // The first cell in each row holds the show title
        var rowTitle = rows[i].cells[0].textContent.trim();

        if (rowTitle.toLowerCase() === showName.trim().toLowerCase()) {
            return true;
        }
    }
    return false;
}

// Checks the user's answers and returns the correct decision message.
// Parameters: showName, alreadyTracked, newEpisode, and moreEpisodes.
// Returns a message explaining what should happen to the show.
function getDecisionMessage(showName, alreadyTracked, newEpisode, moreEpisodes) {

    // Decision Node 1: Is the show already being tracked?
    if (alreadyTracked === "no") {
        return showName + " is not on the Dashboard yet, so it was added.";
    }

    // Decision Node 2: Has the user marked a new episode as watched?
    if (newEpisode === "no") {
        return "No new episode was marked, so the current progress for " + showName + " stays the same.";
    }

    // Decision Node 3: Are there more episodes available?
    if (moreEpisodes === "yes") {
        return showName + " still has episodes left, so progress was updated to the next episode.";
    }

    return showName + " has no episodes left, so the show was marked as completed.";
}

// Runs when "+1 episode" is clicked. Moves the show forward one episode.
// Parameter: row - the table row of the show.
function markNewEpisode(row) {
    var showName = row.cells[0].textContent.trim();
    var episodesWatched = Number(row.dataset.watched);
    var totalEpisodes = Number(row.dataset.total);

    // Decision Node 3: will there still be episodes left after this one?
    var moreEpisodes = "no";
    if (episodesWatched + 1 < totalEpisodes) {
        moreEpisodes = "yes";
    }

    // The show is in the table (Node 1 = yes) and a new episode was marked (Node 2 = yes)
    var message = getDecisionMessage(showName, "yes", "yes", moreEpisodes);

    // Save the new episode count and redraw the progress bar (watch-progress.js)
    row.dataset.watched = episodesWatched + 1;
    showProgress(row);

    // No episodes left: mark the show as completed so the button can't go past the end
    if (moreEpisodes === "no") {
        row.classList.add("completed");
        row.querySelector(".episode-button").disabled = true;
    }

    decisionMessage.className = "success-message";
    decisionMessage.textContent = message;

    // Remember the new progress after a refresh (save-shows.js)
    saveShows();
}

// Runs when "Remove" is clicked. Takes the show off the Dashboard.
// Parameter: row - the table row of the show.
function removeShow(row) {
    var showName = row.cells[0].textContent.trim();
    row.remove();

    decisionMessage.className = "hint-message";
    decisionMessage.textContent = showName + " was removed from your Dashboard.";

    // Update the show count and the empty message (show-filter.js)
    onServiceChange();

    // Remember the removal after a refresh (save-shows.js)
    saveShows();
}

// Runs when anything in the table is clicked.
// One listener on the table works for every row, even rows added later by the form.
function onTableClick(event) {
    var button = event.target;
    var row = button.closest("tr");

    if (button.classList.contains("episode-button")) {
        markNewEpisode(row);
    } else if (button.classList.contains("remove-button")) {
        removeShow(row);
    }
}

// Assign the function as an event listener
showsTableBody.addEventListener("click", onTableClick);
