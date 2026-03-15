/* MagicMirror Module: MMM-HollywoodMovies
 * Displays upcoming Hollywood movie releases using The Movie Database (TMDB) API.
 * https://www.themoviedb.org/documentation/api
 *
 * SETUP: Get a free API key at https://www.themoviedb.org/settings/api
 * Add to your MagicMirror config.js:
 *
 *   {
 *     module: "MMM-HollywoodMovies",
 *     position: "top_right",
 *     config: {
 *       apiKey: "YOUR_TMDB_API_KEY_HERE",
 *     }
 *   }
 */

Module.register("MMM-HollywoodMovies", {

    defaults: {
        apiKey:         "",
        maxMovies:      5,
        monthsAhead:    6,
        updateInterval: 6 * 60 * 60 * 1000,  // Refresh every 6 hours
        language:       "en-US",
        region:         "US",
        posterSize:     "w154",              // TMDB poster sizes: w92, w154, w185, w342
        leadActorCount: 3,                   // Number of lead actors to show
        animationSpeed: 1000,
    },

    start: function () {
        Log.info("Starting module: " + this.name);
        this.movies = [];
        this.loaded = false;
        this.error  = null;

        this.fetchMovies();
        this.scheduleUpdate();
    },

    fetchMovies: function () {
        this.sendSocketNotification("FETCH_MOVIES", this.config);
    },

    scheduleUpdate: function () {
        setInterval(() => {
            this.fetchMovies();
        }, this.config.updateInterval);
    },

    // ── DOM builder ────────────────────────────────────────────────────────────

    getDom: function () {
        const wrapper = document.createElement("div");
        wrapper.className = "MMM-HollywoodMovies";

        // Loading state
        if (!this.loaded && !this.error) {
            const loading = document.createElement("div");
            loading.className = "mmhm-loading dimmed light small";
            loading.innerHTML = "⏳ Loading upcoming movies…";
            wrapper.appendChild(loading);
            return wrapper;
        }

        // Error state
        if (this.error) {
            const errEl = document.createElement("div");
            errEl.className = "mmhm-error dimmed light small";
            errEl.innerHTML = "⚠️ " + this.error;
            wrapper.appendChild(errEl);
            return wrapper;
        }

        // Empty state
        if (this.movies.length === 0) {
            const empty = document.createElement("div");
            empty.className = "dimmed light small";
            empty.innerHTML = "No upcoming Hollywood movies found.";
            wrapper.appendChild(empty);
            return wrapper;
        }

        // Movie list
        this.movies.forEach((movie, index) => {
            const item = document.createElement("div");
            item.className = "mmhm-movie-item";
            if (index === this.movies.length - 1) {
                item.classList.add("last");
            }

            // ── Poster ──────────────────────────────────────────
            const posterWrap = document.createElement("div");
            posterWrap.className = "mmhm-poster";

            if (movie.poster_path) {
                const img = document.createElement("img");
                img.src = `https://image.tmdb.org/t/p/${this.config.posterSize}${movie.poster_path}`;
                img.alt = movie.title;
                img.title = movie.title;
                posterWrap.appendChild(img);
            } else {
                const noPoster = document.createElement("div");
                noPoster.className = "mmhm-no-poster";
                noPoster.innerHTML = "🎬";
                posterWrap.appendChild(noPoster);
            }

            // ── Info block ──────────────────────────────────────
            const info = document.createElement("div");
            info.className = "mmhm-info";

            // Title
            const title = document.createElement("div");
            title.className = "mmhm-title";
            title.innerText = movie.title;

            // Release date
            const dateEl = document.createElement("div");
            dateEl.className = "mmhm-date";
            const releaseDate  = new Date(movie.release_date + "T00:00:00");
            const dateOptions  = { year: "numeric", month: "long", day: "numeric" };
            dateEl.innerHTML   = `📅 ${releaseDate.toLocaleDateString("en-US", dateOptions)}`;

            // Lead actors
            const castEl = document.createElement("div");
            castEl.className = "mmhm-cast";
            if (movie.cast && movie.cast.length > 0) {
                const names = movie.cast
                    .slice(0, this.config.leadActorCount)
                    .map(a => a.name)
                    .join(",  ");
                castEl.innerHTML = `🎭 ${names}`;
            } else {
                castEl.innerHTML = "🎭 Cast unavailable";
            }

            info.appendChild(title);
            info.appendChild(dateEl);
            info.appendChild(castEl);

            // Assemble card
            item.appendChild(posterWrap);
            item.appendChild(info);
            wrapper.appendChild(item);
        });

        return wrapper;
    },

    getHeader: function () {
        return "🎬 Upcoming Hollywood Movies";
    },

    getStyles: function () {
        return ["MMM-HollywoodMovies.css"];
    },

    // ── Socket notifications ────────────────────────────────────────────────

    socketNotificationReceived: function (notification, payload) {
        if (notification === "MOVIES_DATA") {
            this.movies = payload;
            this.loaded = true;
            this.error  = null;
            this.updateDom(this.config.animationSpeed);
        }
        if (notification === "MOVIES_ERROR") {
            this.error  = payload;
            this.loaded = true;
            this.updateDom(this.config.animationSpeed);
        }
    },
});
