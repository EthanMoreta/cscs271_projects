/*
Name: Ethan Moreta
Date: November 23, 2026
Description: Gives real-time feedback on the Add a Show form using
the focus, blur, and submit events. A valid submit adds the show to My Shows.

Updated for the new dashboard: the form now also asks for the season, episode
counts, and an optional link, and each new row gets a progress bar and buttons.
Uses functions from the other scripts:
  - getEpisodeValidationMessage() and showProgress() from watch-progress.js
  - isAlreadyTracked() and getDecisionMessage() from watch-decision.js
  - selectFilter() and filterButtons from show-filter.js
  - saveShows() from save-shows.js
*/

// Select the form elements
// (showsTableBody, the table body, is selected in watch-decision.js)
var addShowForm = document.getElementById("add-show-form");
var showTitle = document.getElementById("show-title");
var showService = document.getElementById("service");
var showSeason = document.getElementById("show-season");
var episodesWatched = document.getElementById("episodes-watched");
var totalEpisodes = document.getElementById("total-episodes");
var showLink = document.getElementById("show-link");
var titleMessage = document.getElementById("title-message");
var formMessage = document.getElementById("form-message");

// Search pages for each service, used when the user does not give a link.
// The show title is added to the end of the link.
var searchLinks = {
    netflix: "https://www.netflix.com/search?q=",
    hulu: "https://www.hulu.com/search?q=",
    disney: "https://www.disneyplus.com/search?q=",
    max: "https://www.max.com/search?q=",
    prime: "https://www.primevideo.com/search?phrase=",
    apple: "https://tv.apple.com/search?term=",
    youtube: "https://www.youtube.com/results?search_query="
};

// Displays a message in an element.
// Parameters: element, text, and className (which sets the color).
function showMessage(element, text, className) {
    element.textContent = text;
    element.className = className;
}

// Checks the show title.
// Returns an error message, or an empty string if the title is valid.
function getTitleError(title) {
    var length = title.trim().length;

    if (length === 0) {
        return "The show title cannot be blank.";
    }
    if (length < 2 || length > 50) {
        return "The title must be 2 to 50 characters.";
    }
    return "";
}

// Checks the season, episode counts, and link.
// Returns an error message, or an empty string if everything is valid.
function getDetailsError() {
    var season = Number(showSeason.value);
    if (showSeason.value.trim() === "" || !Number.isInteger(season) || season < 1) {
        return "The season must be a whole number of 1 or more.";
    }

    // Episode counts are checked by watch-progress.js
    var episodeError = getEpisodeValidationMessage(episodesWatched.value, totalEpisodes.value);
    if (episodeError !== "") {
        return episodeError;
    }

    // The link is optional, but if there is one it has to be a web address
    var link = showLink.value.trim();
    if (link !== "" && link.indexOf("https://") !== 0 && link.indexOf("http://") !== 0) {
        return "The link must start with https:// or http://";
    }
    return "";
}

// Focus: tell the user how to enter correct input
function onTitleFocus() {
    showMessage(formMessage, "", "");
    showMessage(titleMessage, "Enter 2 to 50 characters. Cannot be blank.", "hint-message");
}

// Blur: check the input. Returns true if the title is valid.
function checkTitle() {
    var error = getTitleError(showTitle.value);

    if (error !== "") {
        showMessage(titleMessage, error, "error-message");
        return false;
    }

    showMessage(titleMessage, "Looks good!", "success-message");
    return true;
}

// Makes one button for the Actions cell.
// Parameters: text (button label), className, and label (read by screen readers).
// Returns the new button.
function makeButton(text, className, label) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "btn sm " + className;
    button.textContent = text;
    button.setAttribute("aria-label", label);
    return button;
}

// Adds a new row to the My Shows table.
// Parameters: title, service (like "hulu"), serviceName (like "Hulu"),
// season, watched, total, and link - the details of the show.
function addShowRow(title, service, serviceName, season, watched, total, link) {
    var row = showsTableBody.insertRow();

    // Save the details on the row so the other scripts can read them
    row.dataset.service = service;
    row.dataset.season = season;
    row.dataset.watched = watched;
    row.dataset.total = total;

    // Cell 1: show title
    var titleText = document.createElement("span");
    titleText.className = "title";
    titleText.textContent = title;
    row.insertCell().appendChild(titleText);

    // Cell 2: colored service tag
    var chip = document.createElement("span");
    chip.className = "chip s-" + service;
    chip.textContent = serviceName;
    row.insertCell().appendChild(chip);

    // Cell 3: progress text and bar (filled in by showProgress below)
    var progressCell = row.insertCell();
    var progressText = document.createElement("span");
    progressText.className = "progress-text";
    var progressBarWrap = document.createElement("div");
    progressBarWrap.className = "progress-bar-wrap";
    var progressBar = document.createElement("div");
    progressBar.className = "progress-bar";
    progressBarWrap.appendChild(progressBar);
    progressCell.appendChild(progressText);
    progressCell.appendChild(progressBarWrap);

    // Cell 4: Watch link, +1 episode, and Remove
    var actions = document.createElement("div");
    actions.className = "actions";

    var watchLink = document.createElement("a");
    watchLink.className = "btn primary sm";
    watchLink.href = link;
    watchLink.target = "_blank";
    watchLink.rel = "noopener";
    watchLink.textContent = "Watch on " + serviceName + " ↗";
    actions.appendChild(watchLink);

    var episodeButton = makeButton("+1 episode", "episode-button", "Add one episode to " + title);
    actions.appendChild(episodeButton);
    actions.appendChild(makeButton("Remove", "remove-button", "Remove " + title));
    row.insertCell().appendChild(actions);

    // Draw the progress bar (watch-progress.js)
    showProgress(row);

    // A show that is already finished starts out completed
    if (watched === total) {
        row.classList.add("completed");
        episodeButton.disabled = true;
    }
}

// Submit: stop the page from reloading and confirm the response
function onFormSubmit(event) {
    event.preventDefault();

    if (!checkTitle()) {
        showMessage(formMessage, "Please fix the error above and try again.", "error-message");
        return;
    }

    var title = showTitle.value.trim();

    // Decision Node 1 (watch-decision.js): is the show already being tracked?
    if (isAlreadyTracked(title)) {
        showMessage(formMessage, title + " is already on your Dashboard.", "error-message");
        return;
    }

    var detailsError = getDetailsError();
    if (detailsError !== "") {
        showMessage(formMessage, detailsError, "error-message");
        return;
    }

    // Use the option's text (like "Disney+") so it matches the filter buttons
    var service = showService.value;
    var serviceName = showService.options[showService.selectedIndex].text;

    // No link given: search for the title on that service instead
    var link = showLink.value.trim();
    if (link === "") {
        link = searchLinks[service] + encodeURIComponent(title);
    }

    addShowRow(title, service, serviceName, Number(showSeason.value),
        Number(episodesWatched.value), Number(totalEpisodes.value), link);

    // Show all services so the new show is visible (uses show-filter.js)
    selectFilter(filterButtons[0]);

    // Leave the field before resetting so blur does not check an empty title
    showTitle.blur();
    addShowForm.reset();
    showMessage(titleMessage, "", "");
    showMessage(formMessage, getDecisionMessage(title, "no", "", ""), "success-message");

    // Remember the new show after a refresh (save-shows.js)
    saveShows();
}

// Assign the functions as event listeners
showTitle.addEventListener("focus", onTitleFocus);
showTitle.addEventListener("blur", checkTitle);
addShowForm.addEventListener("submit", onFormSubmit);
