/*
Name: Ethan Moreta
Date: December 8, 2026
Description: The Show object for MultiWatch. Every show on the Dashboard is a
Show object. It stores the show's data (properties) and has methods that
get or update that data. The other scripts use these objects to build the
My Shows table, update progress, and save the list.

Uses calculateProgress() from watch-progress.js, so this file is loaded after it.
*/

// Display names for each streaming service, looked up by the service's short name
var serviceNames = {
    netflix: "Netflix",
    hulu: "Hulu",
    disney: "Disney+",
    max: "Max",
    prime: "Prime Video",
    apple: "Apple TV+",
    youtube: "YouTube"
};

// Search pages for each service, used when a show has no link of its own.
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

// A show the user is watching
class Show {

    // Creates a new show.
    // Parameters: title, service (short name like "hulu"), season,
    // watched (episodes watched), total (episodes in the season),
    // and link (web address of the show, or "" to use a search link).
    constructor(title, service, season, watched, total, link) {
        this.title = title;
        this.service = service;
        this.season = season;
        this.watched = watched;
        this.total = total;
        this.link = link;
    }

    // Returns the service's display name, like "Disney+"
    getServiceName() {
        return serviceNames[this.service];
    }

    // Returns the link for the "Watch on ..." button.
    // If the user did not give a link, it searches for the title on the service.
    getWatchLink() {
        if (this.link !== "") {
            return this.link;
        }
        return searchLinks[this.service] + encodeURIComponent(this.title);
    }

    // Returns the percent of the season watched (uses watch-progress.js)
    getProgress() {
        return calculateProgress(this.watched, this.total);
    }

    // Returns true when every episode in the season has been watched
    isCompleted() {
        return this.watched >= this.total;
    }

    // Returns the progress text shown in the table
    getProgressText() {
        if (this.isCompleted()) {
            return "Season " + this.season + ": Completed (" + this.watched + " of " + this.total + " episodes)";
        }
        return "Season " + this.season + ": " + this.watched + " of " + this.total + " episodes (" + this.getProgress() + "%)";
    }

    // Marks the next episode as watched (updates the watched property).
    // Does nothing if the season is already completed.
    watchNextEpisode() {
        if (!this.isCompleted()) {
            this.watched = this.watched + 1;
        }
    }
}

// Every show on the Dashboard, in the same order as the rows in the table
var myShows = [];

// Example shows, created with the Show constructor.
// They fill the table the first time the Dashboard is opened.
var sampleShows = [
    new Show("The Bear", "hulu", 3, 4, 10, ""),
    new Show("Andor", "disney", 1, 9, 12, ""),
    new Show("Stranger Things", "netflix", 4, 2, 9, "")
];
