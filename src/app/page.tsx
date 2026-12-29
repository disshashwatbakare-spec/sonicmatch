"use client";

import { useMemo, useState } from "react";

import {
  ArrowUpRight,
  AudioLines,
  Compass,
  Heart,
  Headphones,
  Library,
  Mic2,
  Moon,
  Music2,
  Search,
  Waves,
} from "lucide-react";

type Track = {
  id: string;
  title: string;
  artist: string;
  album: string;
  description: string;
  coverClass: string;
  coverMark: string;
  tags: string[];
};

const tracks: Track[] = [
  {
    id: "1",
    title: "Pink + White",
    artist: "Frank Ocean",
    album: "Blonde",
    description: "Warm and atmospheric R&B",
    coverClass: "cover-peach",
    coverMark: "P+W",
    tags: ["Dreamy", "Alternative R&B"],
  },
  {
    id: "2",
    title: "Japanese Denim",
    artist: "Daniel Caesar",
    album: "Freudian",
    description: "Soulful and intimate",
    coverClass: "cover-blue",
    coverMark: "JD",
    tags: ["Soulful", "Smooth"],
  },
  {
    id: "3",
    title: "Show Me How",
    artist: "Men I Trust",
    album: "Show Me How",
    description: "Soft and nostalgic indie",
    coverClass: "cover-olive",
    coverMark: "SMH",
    tags: ["Dream pop", "Laid-back"],
  },
  {
    id: "4",
    title: "Good Days",
    artist: "SZA",
    album: "SOS",
    description: "Dreamy alternative R&B",
    coverClass: "cover-lilac",
    coverMark: "GD",
    tags: ["Dreamy", "Soul"],
  },
  {
    id: "5",
    title: "Bags",
    artist: "Clairo",
    album: "Immunity",
    description: "Indie pop with warm guitars",
    coverClass: "cover-orange",
    coverMark: "B",
    tags: ["Indie", "Soft rock"],
  },
  {
    id: "6",
    title: "Tadow",
    artist: "Masego, FKJ",
    album: "Lady Lady",
    description: "Groovy and jazz influenced",
    coverClass: "cover-sand",
    coverMark: "T",
    tags: ["Jazz", "Groove"],
  },
];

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

export default function Home() {
  const [query, setQuery] = useState("");
  const [activeMode, setActiveMode] = useState("sound");
  const [selectedTrack, setSelectedTrack] = useState("1");
  const [savedTracks, setSavedTracks] = useState<string[]>([]);

  const filteredTracks = useMemo(() => {
    const search = query.toLowerCase().trim();

    if (!search) return tracks;

    return tracks.filter((track) =>
      `${track.title} ${track.artist} ${track.album}`
        .toLowerCase()
        .includes(search)
    );
  }, [query]);

  const selected = tracks.find(
    (track) => track.id === selectedTrack
  );

  function toggleSaved(id: string) {
    setSavedTracks((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a href="#home" className="brand">
          <span className="brand-icon">
            <AudioLines size={21} />
          </span>

          <span>
            sonic<span className="brand-light">match</span>
          </span>
        </a>

        <div className="sidebar-label">YOUR SPACE</div>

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

      <div className="main-panel">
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
              Start with the one you are listening to
              and discover music that belongs beside it.
            </p>

            <div className="search-box">
              <Search size={21} />

              <input
                type="text"
                placeholder="Search a song or artist..."
                value={query}
                onChange={(event) =>
                  setQuery(event.target.value)
                }
              />

              <span className="search-shortcut">SEARCH</span>
            </div>

            <div className="search-caption">
              TRY SEARCHING FOR PINK + WHITE, FRANK OCEAN OR SZA
            </div>

            {selected && (
              <div className="selected-track">
                <span className="selected-indicator" />

                <span className="selected-label">
                  YOUR STARTING POINT
                </span>

                <strong>{selected.title}</strong>

                <span className="selected-artist">
                  by {selected.artist}
                </span>
              </div>
            )}
          </section>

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

              <span className="step-label">01 / 02</span>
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
                    onClick={() => setActiveMode(mode.id)}
                  >
                    <div className="mode-top">
                      <Icon size={20} />

                      {activeMode === mode.id && (
                        <span className="mode-check">✓</span>
                      )}
                    </div>

                    <strong>{mode.label}</strong>

                    <span>{mode.description}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="discover-section" id="discover">
            <div className="section-heading">
              <div>
                <div className="eyebrow small-eyebrow">
                  THE DISCOVERY SHELF
                </div>

                <h2>
                  {query
                    ? "Search results"
                    : "A few places to start."}
                </h2>
              </div>

              <span className="result-count">
                {filteredTracks.length} TRACKS
              </span>
            </div>

            <div className="track-grid">
              {filteredTracks.map((track, index) => {
                const isSaved = savedTracks.includes(track.id);

                const isSelected =
                  selectedTrack === track.id;

                return (
                  <article
                    className={`track-card ${
                      isSelected ? "track-selected" : ""
                    }`}
                    key={track.id}
                  >
                    <div className={`cover ${track.coverClass}`}>
                      <div className="cover-top">
                        <span>{track.album.toUpperCase()}</span>
                        <span>SM / 0{index + 1}</span>
                      </div>

                      <div className="cover-mark">
                        {track.coverMark}
                      </div>

                      <div className="cover-bottom">
                        SONICMATCH
                      </div>

                      <button
                        className={`save-button ${
                          isSaved ? "saved" : ""
                        }`}
                        onClick={() => toggleSaved(track.id)}
                        aria-label={
                          isSaved
                            ? "Remove from saved tracks"
                            : "Save track"
                        }
                      >
                        <Heart
                          size={17}
                          fill={isSaved ? "currentColor" : "none"}
                        />
                      </button>

                      <button
                        className="cover-arrow"
                        onClick={() =>
                          setSelectedTrack(track.id)
                        }
                        aria-label="Select as starting track"
                      >
                        <ArrowUpRight size={19} />
                      </button>
                    </div>

                    <div className="track-details">
                      <div className="track-title-row">
                        <div>
                          <h3>{track.title}</h3>
                          <p>{track.artist}</p>
                        </div>

                        {isSelected && (
                          <span className="selected-tag">
                            SELECTED
                          </span>
                        )}
                      </div>

                      <p className="track-description">
                        {track.description}
                      </p>

                      <div className="track-tags">
                        {track.tags.map((tag) => (
                          <span key={tag}>{tag}</span>
                        ))}
                      </div>

                      <button
                        className="reference-button"
                        onClick={() =>
                          setSelectedTrack(track.id)
                        }
                      >
                        {isSelected
                          ? "Starting track selected"
                          : "Use as starting track"}

                        <ArrowUpRight size={15} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {filteredTracks.length === 0 && (
              <div className="empty-state">
                <Search size={30} />

                <h3>No matching sample tracks</h3>

                <p>
                  This is the initial demo catalogue.
                  We will connect real music search in the next stage.
                </p>

                <button onClick={() => setQuery("")}>
                  Clear search
                </button>
              </div>
            )}

            <p className="demo-note">
              PREVIEW CATALOGUE · SAMPLE TRACK INFORMATION ·
              RECOMMENDATIONS NOT YET CONNECTED
            </p>
          </section>

          {savedTracks.length > 0 && (
            <section className="saved-section" id="saved">
              <div className="section-heading">
                <div>
                  <div className="eyebrow small-eyebrow">
                    YOUR COLLECTION
                  </div>

                  <h2>Saved for later.</h2>
                </div>

                <span className="result-count">
                  {savedTracks.length} SAVED
                </span>
              </div>

              <div className="saved-list">
                {tracks
                  .filter((track) =>
                    savedTracks.includes(track.id)
                  )
                  .map((track) => (
                    <div className="saved-row" key={track.id}>
                      <div>
                        <strong>{track.title}</strong>
                        <span>{track.artist}</span>
                      </div>

                      <button
                        onClick={() => toggleSaved(track.id)}
                      >
                        <Heart size={16} fill="currentColor" />
                      </button>
                    </div>
                  ))}
              </div>
            </section>
          )}

          <footer className="page-footer">
            <span>SONICMATCH</span>
            <span>MADE FOR THE LOVE OF MUSIC.</span>
          </footer>
        </div>
      </div>
    </main>
  );
}