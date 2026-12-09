/*
Name: Ethan Moreta
Date: December 8, 2026
Description: Saves the list of Show objects in the browser (localStorage) so shows,
episode progress, and removed shows are still the same after a refresh.

  - saveShows() is called by add-show-form.js and watch-decision.js after every change
  - loadShows() runs once when the page opens. It turns the saved list back into
    Show objects (show.js) and builds a table row for each one.

Uses Show, myShows, and sampleShows from show.js, addShowRow() from add-show-form.js,
and onServiceChange() from show-filter.js, so this file is loaded last.
*/

// The name the list is saved under in the browser
var storageKey = "multiwatchShows";

// Saves every Show object in myShows.
// JSON.stringify turns the objects' properties into text the browser can store.
function saveShows() {
    try {
        localStorage.setItem(storageKey, JSON.stringify(myShows));
    } catch (error) {
        // Some browsers block saving (for example in private mode). The page still works.
    }
}

// Gets the saved shows and turns them back into Show objects.
// Returns the list of Show objects, or the sample shows if nothing is saved yet.
function getSavedShows() {
    var savedList;
    try {
        var savedText = localStorage.getItem(storageKey);
        if (savedText === null) {
            return sampleShows;    // first visit
        }
        savedList = JSON.parse(savedText);
    } catch (error) {
        return sampleShows;    // saving is blocked or the saved data is broken
    }

    // Saved data is plain text, so use the constructor to make real Show objects again
    var shows = [];
    for (var i = 0; i < savedList.length; i++) {
        var saved = savedList[i];
        shows.push(new Show(
            saved.title,
            saved.service,
            Number(saved.season),
            Number(saved.watched),
            Number(saved.total),
            saved.link || ""
        ));
    }
    return shows;
}

// Fills the table with the saved shows when the page opens
function loadShows() {
    myShows = getSavedShows();

    // Add a row for each Show object (add-show-form.js)
    for (var i = 0; i < myShows.length; i++) {
        addShowRow(myShows[i]);
    }

    // Shows the "No shows here yet" message if the list is empty (show-filter.js)
    if (myShows.length === 0) {
        onServiceChange();
    }
}

// Load the shows when the page opens
loadShows();
