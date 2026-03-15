/* ================================================================
   MMM-HollywoodMovies — config.js Snippet
   ================================================================
   1. Copy the MMM-HollywoodMovies folder into:
        ~/MagicMirror/modules/MMM-HollywoodMovies/

   2. Get a FREE TMDB API key at:
        https://www.themoviedb.org/settings/api
      (Sign up is free; key is issued instantly)

   3. Paste the block below into the `modules: [ ]` array
      inside your ~/MagicMirror/config/config.js

   ================================================================ */

{
    module: "MMM-HollywoodMovies",
    position: "top_right",           // Any MagicMirror position works
    config: {
        apiKey:         "YOUR_TMDB_API_KEY_HERE",   // ← Replace this!

        // ── Optional overrides (defaults shown) ──────────────
        maxMovies:      5,           // Max movies to display (up to ~20)
        monthsAhead:    6,           // Look-ahead window in months
        updateInterval: 21600000,    // Refresh interval in ms (6 hours)
        language:       "en-US",     // TMDB language code
        region:         "US",        // TMDB region for release dates
        posterSize:     "w154",      // Poster width: w92 | w154 | w185 | w342
        leadActorCount: 3,           // How many lead actors to list
        animationSpeed: 1000,        // DOM update fade (ms)
    }
},
