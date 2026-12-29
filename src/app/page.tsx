
"use client";

import { useEffect, useState } from "react";

import {
  ArrowUpRight,
  AudioLines,
  Compass,
  Heart,
  Headphones,
  Library,
  LoaderCircle,
  Mic2,
  Moon,
  Music2,
  Search,
  Waves,
} from "lucide-react";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type Track = {
  id: string;
  title: string;
  artist: string;
  album: string;
  artworkUrl: string | null;
  storeUrl: string | null;
  genre: string | null;
  releaseDate: string | null;
};

type SearchResponse = {
  results?: Track[];
  count?: number;
  error?: string;
  detail?: string;
};

// --------------------------------------------------
// SIMILARITY MODES
// --------------------------------------------------

const modes = [
  {
    id: "sound",
    label: "Similar sound",
    description: "Texture and production",
    Icon: AudioLines,
  },
  {
    id: "mood",
    label: "Same mood",
    description: "Emotional atmosphere",
    Icon: Moon,
  },
  {
    id: "rhythm",
    label: "Similar rhythm",
    description: "Tempo and groove",
    Icon: Waves,
  },
  {
    id: "vocals",
    label: "Similar vocals",
    description: "Voice and singing",
    Icon: Mic2,
  },
];

const suggestions = [
  "Frank Ocean",
  "SZA",
  "Men I Trust",
  "Pink + White",
];

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function Home() {
  const [query, setQuery] = useState("");

  const [results, setResults] = useState<Track[]>([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const [activeMode, setActiveMode] = useState("sound");

  const [selectedTrack, setSelectedTrack] =
    useState<Track | null>(null);

  const [savedTracks, setSavedTracks] = useState<Track[]>([]);

  // --------------------------------------------------
  // MUSIC SEARCH
  // --------------------------------------------------

  useEffect(() => {
    const term = query.trim();

    if (term.length < 2) {
      setResults([]);
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();

    const timeout = setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        // Connect to Python FastAPI backend

        const apiBaseUrl = (
          process.env.NEXT_PUBLIC_API_URL ||
          "http://127.0.0.1:8000"
        ).replace(/\/+$/, "");

        const searchUrl = new URL(
          `${apiBaseUrl}/api/search`
        );

        searchUrl.searchParams.set("q", term);

        const response = await fetch(
          searchUrl.toString(),
          {
            signal: controller.signal,
          }
        );

        const data: SearchResponse =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail ||
            data.error ||
            "Music search failed."
          );
        }

        setResults(data.results ?? []);

      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );

        setResults([]);

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 500);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };

  }, [query]);

  // --------------------------------------------------
  // SAVE / REMOVE TRACKS
  // --------------------------------------------------

  function toggleSaved(track: Track) {
    setSavedTracks((current) => {
      const exists = current.some(
        (item) => item.id === track.id
      );

      if (exists) {
        return current.filter(
          (item) => item.id !== track.id
        );
      }

      return [...current, track];
    });
  }

  // --------------------------------------------------
  // CHECK TRACK SELECTION
  // --------------------------------------------------

  function isSaved(trackId: string) {
    return savedTracks.some(
      (track) => track.id === trackId
    );
  }

  const hasQuery = query.trim().length >= 2;

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <main className="app-shell">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <a href="#home" className="brand">

          <span className="brand-icon">
            <AudioLines size={21} />
          </span>

          <span>
            sonic<span className="brand-light">match</span>
          </span>

        </a>

        <div className="sidebar-label">
          YOUR SPACE
        </div>

        <nav className="sidebar-nav">

          <a href="#home" className="nav-link active">
            <Compass size={18} />
            Discover
          </a>

          <a href="#discover" className="nav-link">
            <Headphones size={18} />
            Explore songs
          </a>

          <a href="#saved" className="nav-link">
            <Library size={18} />
            Saved tracks
          </a>

        </nav>

        <div className="sidebar-bottom">

          <div className="sidebar-note-icon">
            <Music2 size={19} />
          </div>

          <p className="sidebar-note-title">
            Music is better when discovered.
          </p>

          <p className="sidebar-note-text">
            Start with a song. See where it takes you.
          </p>

        </div>

        <div className="sidebar-footer">
          SONICMATCH · EARLY ACCESS
        </div>

      </aside>

      {/* MAIN CONTENT */}

      <div className="main-panel">

        {/* TOPBAR */}

        <header className="topbar">

          <span className="topbar-location">
            YOUR PERSONAL MUSIC EXPLORER
          </span>

          <div className="topbar-status">
            <span className="status-dot" />
            DISCOVERY MODE
          </div>

        </header>

        <div className="content" id="home">

          {/* HERO SECTION */}

          <section className="hero">

            <div className="eyebrow">
              <span className="eyebrow-line" />
              MUSIC DISCOVERY, RECONSIDERED
            </div>

            <h1>
              Stay with the sound.
              <br />
              <em>Find what comes next.</em>
            </h1>

            <p className="hero-description">
              Every great song leads somewhere.
              Start with the one you're listening to
              and discover music that belongs beside it.
            </p>

            {/* SEARCH BAR */}

            <div className="search-box">

              <Search size={21} />

              <input
                type="text"
                placeholder="Search a song or artist..."
                value={query}
                onChange={(event) =>
                  setQuery(event.target.value)
                }
                aria-label="Search songs and artists"
              />

              {loading && (
                <LoaderCircle
                  size={18}
                  className="loading-icon"
                />
              )}

            </div>

            {/* SUGGESTIONS */}

            <div className="search-caption">
              TRY SEARCHING FOR
            </div>

            <div className="suggestion-row">

              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => setQuery(suggestion)}
                >
                  {suggestion}
                </button>
              ))}

            </div>

            {/* SELECTED TRACK */}

            {selectedTrack && (
              <div className="selected-track">

                <span className="selected-indicator" />

                <span className="selected-label">
                  YOUR STARTING POINT
                </span>

                <strong>
                  {selectedTrack.title}
                </strong>

                <span className="selected-artist">
                  by {selectedTrack.artist}
                </span>

              </div>
            )}

          </section>

          {/* SIMILARITY MODES */}

          <section className="mode-section">

            <div className="section-intro">

              <div>

                <div className="eyebrow small-eyebrow">
                  CHOOSE YOUR DIRECTION
                </div>

                <h2>
                  What are you looking for?
                </h2>

              </div>

              <span className="step-label">
                01 / 02
              </span>

            </div>

            <div className="mode-grid">

              {modes.map((mode) => {

                const Icon = mode.Icon;

                return (
                  <button
                    key={mode.id}
                    className={`mode-card ${
                      activeMode === mode.id
                        ? "mode-active"
                        : ""
                    }`}
                    onClick={() =>
                      setActiveMode(mode.id)
                    }
                  >

                    <div className="mode-top">

                      <Icon size={20} />

                      {activeMode === mode.id && (
                        <span className="mode-check">
                          ✓
                        </span>
                      )}

                    </div>

                    <strong>
                      {mode.label}
                    </strong>

                    <span>
                      {mode.description}
                    </span>

                  </button>
                );

              })}

            </div>

            <p className="mode-note">
              Your similarity preferences will guide
              the recommendation engine.
            </p>

          </section>

          {/* DISCOVERY / SEARCH RESULTS */}

          <section
            className="discover-section"
            id="discover"
          >

            <div className="section-heading">

              <div>

                <div className="eyebrow small-eyebrow">
                  THE DISCOVERY SHELF
                </div>

                <h2>
                  {hasQuery
                    ? `Results for "${query.trim()}"`
                    : "Find your starting point."}
                </h2>

              </div>

              {hasQuery && (
                <span className="result-count">
                  {results.length} TRACKS
                </span>
              )}

            </div>

            {/* INITIAL STATE */}

            {!hasQuery && (
              <div className="empty-state">

                <Music2 size={30} />

                <h3>
                  Every discovery starts somewhere.
                </h3>

                <p>
                  Search for a song or artist above
                  to explore the music catalogue.
                </p>

              </div>
            )}

            {/* SHORT SEARCH QUERY */}

            {query.trim().length === 1 && (
              <div className="empty-state">
                <Search size={28} />

                <h3>
                  Keep typing.
                </h3>

                <p>
                  Enter at least two characters
                  to search the music catalogue.
                </p>
              </div>
            )}

            {/* LOADING STATE */}

            {hasQuery && loading && (
              <div className="search-state">

                <LoaderCircle
                  size={27}
                  className="loading-icon"
                />

                <p>
                  Finding your music...
                </p>

              </div>
            )}

            {/* ERROR STATE */}

            {hasQuery && !loading && error && (
              <div className="empty-state">

                <Search size={28} />

                <h3>
                  We couldn't load your results.
                </h3>

                <p>{error}</p>

                <button onClick={() => setQuery("")}>
                  Try another search
                </button>

              </div>
            )}

            {/* NO RESULTS */}

            {hasQuery &&
              !loading &&
              !error &&
              results.length === 0 && (
                <div className="empty-state">

                  <Search size={28} />

                  <h3>
                    No songs found.
                  </h3>

                  <p>
                    Try another song title
                    or artist name.
                  </p>

                </div>
              )}

            {/* ACTUAL SEARCH RESULTS */}

            {hasQuery &&
              !loading &&
              !error &&
              results.length > 0 && (

                <div className="track-grid">

                  {results.map((track) => {

                    const saved = isSaved(track.id);

                    const selected =
                      selectedTrack?.id === track.id;

                    return (

                      <article
                        className={`track-card ${
                          selected ? "track-selected" : ""
                        }`}
                        key={track.id}
                      >

                        {/* ALBUM ARTWORK */}

                        <div className="cover artwork-cover">

                          {track.artworkUrl ? (
                            <img
                              className="artwork-image"
                              src={track.artworkUrl}
                              alt={`Album artwork for ${track.album}`}
                            />
                          ) : (

                            <div className="artwork-fallback">
                              {track.title.charAt(0)}
                            </div>

                          )}

                          <div className="cover-shade" />

                          <div className="cover-top">

                            <span>
                              {track.album.toUpperCase()}
                            </span>

                            <span>
                              {track.releaseDate
                                ? track.releaseDate.slice(0, 4)
                                : "SONG"}
                            </span>

                          </div>

                          <div className="cover-bottom">
                            SONICMATCH
                          </div>

                          {/* SAVE TRACK */}

                          <button
                            className={`save-button ${
                              saved ? "saved" : ""
                            }`}
                            onClick={() =>
                              toggleSaved(track)
                            }
                            aria-label={
                              saved
                                ? "Remove saved track"
                                : "Save track"
                            }
                          >

                            <Heart
                              size={17}
                              fill={
                                saved
                                  ? "currentColor"
                                  : "none"
                              }
                            />

                          </button>

                          {/* OPEN TRACK */}

                          {track.storeUrl && (
                            <a
                              className="cover-arrow"
                              href={track.storeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="Open track in Apple Music or iTunes"
                            >
                              <ArrowUpRight size={19} />
                            </a>
                          )}

                        </div>

                        {/* TRACK INFORMATION */}

                        <div className="track-details">

                          <div className="track-title-row">

                            <div>

                              <h3>
                                {track.title}
                              </h3>

                              <p>
                                {track.artist}
                              </p>

                            </div>

                            {selected && (
                              <span className="selected-tag">
                                SELECTED
                              </span>
                            )}

                          </div>

                          <p className="track-description">
                            {track.album}
                          </p>

                          <div className="track-tags">

                            <span>
                              {track.genre || "Music"}
                            </span>

                            <span>
                              Apple Music catalogue
                            </span>

                          </div>

                          <div className="track-actions">

                            <button
                              className="reference-button"
                              onClick={() =>
                                setSelectedTrack(track)
                              }
                            >

                              {selected
                                ? "Starting track selected"
                                : "Use as starting track"}

                              <ArrowUpRight size={15} />

                            </button>

                            {track.storeUrl && (
                              <a
                                href={track.storeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="store-link"
                              >
                                Open in Apple Music / iTunes
                              </a>
                            )}

                          </div>

                        </div>

                      </article>

                    );

                  })}

                </div>

              )}

          </section>

          {/* SAVED TRACKS */}

          <section
            className="saved-section"
            id="saved"
          >

            <div className="section-heading">

              <div>

                <div className="eyebrow small-eyebrow">
                  YOUR COLLECTION
                </div>

                <h2>
                  Saved for later.
                </h2>

              </div>

              <span className="result-count">
                {savedTracks.length} SAVED
              </span>

            </div>

            {savedTracks.length === 0 ? (

              <div className="empty-state saved-empty">

                <Heart size={25} />

                <h3>
                  Your collection starts here.
                </h3>

                <p>
                  Save songs you discover
                  and they'll appear here.
                </p>

              </div>

            ) : (

              <div className="saved-list">

                {savedTracks.map((track) => (

                  <div
                    className="saved-row"
                    key={track.id}
                  >

                    <div>

                      <strong>
                        {track.title}
                      </strong>

                      <span>
                        {track.artist}
                      </span>

                    </div>

                    <button
                      onClick={() => toggleSaved(track)}
                      aria-label="Remove saved track"
                    >

                      <Heart
                        size={16}
                        fill="currentColor"
                      />

                    </button>

                  </div>

                ))}

              </div>

            )}

          </section>

          {/* FOOTER */}

          <footer className="page-footer">

            <span>SONICMATCH</span>

            <span>
              MADE FOR THE LOVE OF MUSIC.
            </span>

          </footer>

        </div>

      </div>

    </main>
  );
}
