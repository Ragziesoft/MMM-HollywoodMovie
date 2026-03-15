MMM-HollywoodMovies
A MagicMirror² module that displays upcoming Hollywood movie releases — complete with poster thumbnails, release dates, and lead cast — powered by the free TMDB API.

Features

🎬 Displays up to 5 upcoming Hollywood movies releasing in the next 6 months
🖼️ Movie poster thumbnails via TMDB image CDN
📅 Formatted release dates
🎭 Top 3 lead actors per film
🔄 Auto-refreshes every 6 hours
⚡ Retry logic with timeout handling for reliable operation on Raspberry Pi


Preview
┌─────────────────────────────────────────┐
│  🎬 Upcoming Hollywood Movies           │
├─────────────────────────────────────────┤
│  [img]  Mission: Impossible 8           │
│         📅 May 23, 2026                 │
│         🎭 Tom Cruise, Hayley Atwell    │
├─────────────────────────────────────────┤
│  [img]  The Fantastic Four              │
│         📅 July 25, 2026               │
│         🎭 Pedro Pascal, Vanessa Kirby  │
└─────────────────────────────────────────┘

Installation
1. Clone the module into your MagicMirror modules folder:
bashcd ~/MagicMirror/modules
git clone https://github.com/Ragziesoft/MMM-HollywoodMovies.git
2. Get a free TMDB API key:

Sign up at themoviedb.org (free)
Go to Settings → API and request a key
Copy the API Read Access Token (v3 auth)

3. Add the module to your MagicMirror config/config.js:
js{
    module: "MMM-HollywoodMovies",
    position: "middle_center",
    config: {
        apiKey: "YOUR_TMDB_API_KEY_HERE",
    }
}
4. Restart MagicMirror.

Configuration
OptionDefaultDescriptionapiKey""Required. 
Your TMDB API key
maxMovies5 Maximum number of movies to display
monthsAhead6Look-ahead window in monthsupdateInterval21600000
Refresh interval in milliseconds (6 hours)
language"en-US"TMDB language code
region"US"TMDB region for release dates
posterSize"w154"Poster width: w92, w154, w185, w342
leadActorCount:3
Number of lead actors to display
animationSpeed1 000DOM update fade speed in ms
Full config example
js{
    module: "MMM-HollywoodMovies",
    position: "top_right",
    config: {
        apiKey:         "YOUR_TMDB_API_KEY_HERE", // free API key
        maxMovies:      5,
        monthsAhead:    6,
        updateInterval: 21600000,   //6 Hours
        language:       "en-US",
        region:         "US",
        posterSize:     "w185",    //w92, w154, w185, w342
        leadActorCount: 3,
        animationSpeed: 1000,
    }
},

File Structure
MMM-HollywoodMovies/
├── MMM-HollywoodMovies.js   # Frontend module (DOM rendering)
├── node_helper.js           # Backend helper (TMDB API calls)
├── MMM-HollywoodMovies.css  # Styles
├── package.json
└── README.md

Dependencies
No npm install required. The module uses only Node.js built-in modules (https).

Data Source
Movie data is provided by The Movie Database (TMDB).

This product uses the TMDB API but is not endorsed or certified by TMDB.


License
MIT
