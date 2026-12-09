/*
Name: Ethan Moreta
Date: November 16, 2026
Description: Watch Progress Tracker for the MultiWatch dashboard.
This script uses helper functions to validate episode counts and calculate progress.
Each show in the table gets a progress bar showing what percent of the season is watched.

Updated: the tracker now lives inside the table instead of its own box.
  - getEpisodeValidationMessage() checks the episode counts in the Add a Show form (add-show-form.js)
  - showProgress() replaces checkProgress() and fills in the progress bar for one table row
*/

// Checks whether the episode counts entered by the user are valid.
// Parameters: episodesWatched and totalEpisodes - the episode counts entered by the user.
// Returns an error message if the inputs are invalid, otherwise returns an empty string.

function getEpisodeValidationMessage(episodesWatched, totalEpisodes) {

    // Make sure both fields have values
    if (episodesWatched.trim() === "" || totalEpisodes.trim() === "") {
        return "Please enter both episode counts.";
    }

    // Convert the inputs into numbers
    var watched = Number(episodesWatched);
    var total = Number(totalEpisodes);

    // Check that both inputs are valid numbers
    if (!Number.isFinite(watched) || !Number.isFinite(total) || watched < 0 || total <= 0) {
        return "Please enter valid episode counts. The total number of episodes must be greater than zero.";
    }

    // Watched episodes cannot be higher than the total
    if (watched > total) {
        return "Episodes watched cannot be more than the total number of episodes.";
    }

    return "";
}

// Calculates the percentage of episodes watched.
// Parameters: episodesWatched and totalEpisodes - the episode counts.
// Returns the rounded percentage completed.
function calculateProgress(episodesWatched, totalEpisodes) {
    var progress = (episodesWatched / totalEpisodes) * 100;
    return Math.round(progress);
}

// Updates the progress text and progress bar for one show in the table.
// Parameter: row - the table row (<tr>) of the show.
// The row stores its numbers in data-season, data-watched, and data-total.
function showProgress(row) {

    // Get the episode counts saved on the row
    var season = row.dataset.season;
    var episodesWatched = Number(row.dataset.watched);
    var totalEpisodes = Number(row.dataset.total);

    var progressText = row.querySelector(".progress-text");
    var progressBar = row.querySelector(".progress-bar");

    // Calculate the percentage of the season completed
    var progress = calculateProgress(episodesWatched, totalEpisodes);

    // Display the progress result
    if (episodesWatched === totalEpisodes) {
        progressText.textContent = "Season " + season + ": Completed (" + episodesWatched + " of " + totalEpisodes + " episodes)";
    } else {
        progressText.textContent = "Season " + season + ": " + episodesWatched + " of " + totalEpisodes + " episodes (" + progress + "%)";
    }

    // Fill the bar to match the percentage
    progressBar.style.width = progress + "%";
}
