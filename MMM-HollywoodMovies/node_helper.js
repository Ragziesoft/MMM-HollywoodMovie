/* node_helper.js — MMM-HollywoodMovies
 * Server-side helper: fetches upcoming movies + cast from TMDB API.
 */

"use strict";

const NodeHelper = require("node_helper");
const https      = require("https");

// ── HTTPS fetch with timeout + retry ──────────────────────────────────────

const TIMEOUT_MS  = 15000;   // 15 s per request
const MAX_RETRIES = 3;
const RETRY_DELAY = 3000;    // 3 s between retries

// Fresh agent per request — disables keep-alive which causes ECONNRESET
// on Raspberry Pi when TMDB closes idle connections mid-reuse.
function makeAgent() {
    return new https.Agent({
        keepAlive:           false,   // do NOT reuse sockets
        rejectUnauthorized:  true,    // keep SSL verification on
    });
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function fetchJSON(url, attempt) {
    attempt = attempt || 1;
    return new Promise((resolve, reject) => {
        const options = {
            agent:   makeAgent(),
            headers: {
                "User-Agent":  "MMM-HollywoodMovies/1.0",
                "Connection":  "close",          // explicitly close after response
                "Accept":      "application/json",
            },
            timeout: TIMEOUT_MS,
        };

        const req = https.get(url, options, (res) => {
            let data = "";
            res.on("data", chunk => { data += chunk; });
            res.on("end", () => {
                try {
                    resolve(JSON.parse(data));
                } catch (e) {
                    reject(new Error("JSON parse error: " + e.message));
                }
            });
            res.on("error", reject);
        });

        req.on("timeout", () => {
            req.destroy(new Error("Request timed out after " + TIMEOUT_MS + "ms"));
        });

        req.on("error", reject);
    }).catch(async (err) => {
        if (attempt < MAX_RETRIES) {
            console.warn(`[MMM-HollywoodMovies] Attempt ${attempt} failed (${err.message}). Retrying in ${RETRY_DELAY}ms…`);
            await sleep(RETRY_DELAY);
            return fetchJSON(url, attempt + 1);
        }
        throw err;
    });
}

// ── Helper functions ───────────────────────────────────────────────────────

function addMonths(date, months) {
    const d = new Date(date);
    d.setMonth(d.getMonth() + months);
    return d;
}

function formatDate(date) {
    return date.toISOString().split("T")[0];   // YYYY-MM-DD
}

// ── NodeHelper ─────────────────────────────────────────────────────────────

module.exports = NodeHelper.create({

    start: function () {
        console.log("[MMM-HollywoodMovies] Node helper started.");
    },

    socketNotificationReceived: function (notification, payload) {
        if (notification === "FETCH_MOVIES") {
            this.fetchMovies(payload);
        }
    },

    fetchMovies: async function (config) {
        const { apiKey, language, region, maxMovies, monthsAhead } = config;

        if (!apiKey || apiKey === "YOUR_TMDB_API_KEY_HERE") {
            this.sendSocketNotification("MOVIES_ERROR",
                "No TMDB API key set. Please add your apiKey in config.js.");
            return;
        }

        try {
            const today          = new Date();
            const cutoffDate     = addMonths(today, monthsAhead || 6);
            const todayStr       = formatDate(today);
            const cutoffStr      = formatDate(cutoffDate);

            // Collect movies across pages until we have enough within our window
            let allMovies = [];
            let page      = 1;
            let totalPages = 1;

            while (allMovies.length < maxMovies && page <= totalPages && page <= 5) {
                const url = [
                    `https://api.themoviedb.org/3/movie/upcoming`,
                    `?api_key=${apiKey}`,
                    `&language=${language || "en-US"}`,
                    `&region=${region || "US"}`,
                    `&page=${page}`,
                ].join("");

                const data = await fetchJSON(url);

                if (data.status_code) {
                    // TMDB error response (e.g. invalid API key)
                    throw new Error(`TMDB error ${data.status_code}: ${data.status_message}`);
                }

                totalPages = data.total_pages || 1;

                const inWindow = (data.results || []).filter(movie => {
                    if (!movie.release_date) return false;
                    return movie.release_date >= todayStr && movie.release_date <= cutoffStr;
                });

                allMovies = allMovies.concat(inWindow);
                page++;
            }

            // Sort by release date ascending, cap at maxMovies
            allMovies.sort((a, b) => a.release_date.localeCompare(b.release_date));
            const topMovies = allMovies.slice(0, maxMovies);

            // Fetch cast for each movie in parallel
            const moviesWithCast = await Promise.all(
                topMovies.map(async (movie) => {
                    try {
                        const creditsUrl = [
                            `https://api.themoviedb.org/3/movie/${movie.id}/credits`,
                            `?api_key=${apiKey}`,
                            `&language=${language || "en-US"}`,
                        ].join("");

                        const credits = await fetchJSON(creditsUrl);
                        return {
                            id:           movie.id,
                            title:        movie.title,
                            release_date: movie.release_date,
                            poster_path:  movie.poster_path || null,
                            overview:     movie.overview || "",
                            cast: (credits.cast || []).slice(0, 3).map(a => ({
                                id:   a.id,
                                name: a.name,
                                character: a.character,
                            })),
                        };
                    } catch (castErr) {
                        console.warn(`[MMM-HollywoodMovies] Could not fetch cast for "${movie.title}":`, castErr.message);
                        return {
                            id:           movie.id,
                            title:        movie.title,
                            release_date: movie.release_date,
                            poster_path:  movie.poster_path || null,
                            cast:         [],
                        };
                    }
                })
            );

            console.log(`[MMM-HollywoodMovies] Sending ${moviesWithCast.length} movies.`);
            this.sendSocketNotification("MOVIES_DATA", moviesWithCast);

        } catch (err) {
            console.error("[MMM-HollywoodMovies] Fetch error:", err.message);
            this.sendSocketNotification("MOVIES_ERROR", err.message);
        }
    },
});
