/*
Name: Ethan Moreta
Description: Saves the My Shows table in the browser (localStorage) so shows,
episode progress, and removed shows are still the same after a refresh.

  - saveShows() is called by add-show-form.js and watch-decision.js after every change
  - loadShows() runs once when the page opens and rebuilds the table from the saved list

Uses addShowRow() from add-show-form.js and onServiceChange() from show-filter.js,
so this file is loaded last.
*/

// The name the list is saved under in the browser
var storageKey = "multiwatchShows";

// Saves every show in the table.
// Each show becomes an object, and the list is stored as JSON text.
function saveShows() {
    var rows = showsTableBody.rows;
    var shows = [];

    for (var i = 0; i < rows.length; i++) {
        shows.push({
            title: rows[i].cells[0].textContent.trim(),
            service: rows[i].dataset.service,
            serviceName: rows[i].cells[1].textContent.trim(),
            season: Number(rows[i].dataset.season),
            watched: Number(rows[i].dataset.watched),
            total: Number(rows[i].dataset.total),
            link: rows[i].querySelector("a").href
        });
    }

    localStorage.setItem(storageKey, JSON.stringify(shows));
}

// Rebuilds the table from the saved list.
// On the first visit nothing is saved yet, so the sample shows stay.
function loadShows() {
    var savedText = localStorage.getItem(storageKey);
    if (savedText === null) {
        return;
    }

    var shows;
    try {
        shows = JSON.parse(savedText);
    } catch (error) {
        return;    // saved data is broken, so keep the sample shows
    }

    // Clear out the sample shows
    while (showsTableBody.rows.length > 0) {
        showsTableBody.deleteRow(0);
    }

    // Add each saved show back to the table (add-show-form.js)
    for (var i = 0; i < shows.length; i++) {
        var show = shows[i];
        addShowRow(show.title, show.service, show.serviceName, show.season,
            show.watched, show.total, show.link);
    }

    // Shows the "No shows here yet" message if the saved list is empty (show-filter.js)
    if (shows.length === 0) {
        onServiceChange();
    }
}

// Load the saved shows when the page opens
loadShows();
