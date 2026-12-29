
import asyncio
import re
import time
import unicodedata

from difflib import SequenceMatcher
from typing import Any

import httpx


# ==================================================
# CONFIGURATION
# ==================================================

MUSICBRAINZ_URL = (
    "https://musicbrainz.org/ws/2/recording/"
)

# Replace YOUR_GITHUB_USERNAME with your actual username.
USER_AGENT = (
    "SonicMatch/1.0 "
    "(https://github.com/disshashwatbakare-spec/sonicmatch)"
)

CACHE_TTL = 900          # 15 minutes
MAX_CACHE_SIZE = 1000
MAX_RESULTS = 5
REQUEST_INTERVAL = 1.05  # MusicBrainz rate limit


# ==================================================
# CACHE AND RATE LIMITING
# ==================================================

_cache: dict[str, tuple[float, dict]] = {}

_cache_lock = asyncio.Lock()
_request_lock = asyncio.Lock()

_last_request_time = 0.0


async def get_cached_result(key: str):
    """Retrieve a valid cached response."""

    async with _cache_lock:

        cached = _cache.get(key)

        if cached is None:
            return None

        timestamp, result = cached

        if time.monotonic() - timestamp > CACHE_TTL:
            _cache.pop(key, None)
            return None

        return result


async def save_cached_result(
    key: str,
    result: dict
):
    """Store a response in the cache."""

    async with _cache_lock:

        # Remove expired entries.
        now = time.monotonic()

        expired = [
            cache_key
            for cache_key, (timestamp, _) in _cache.items()
            if now - timestamp > CACHE_TTL
        ]

        for cache_key in expired:
            _cache.pop(cache_key, None)

        # Keep the cache bounded.
        if (
            key not in _cache
            and len(_cache) >= MAX_CACHE_SIZE
        ):
            oldest_key = next(iter(_cache))
            _cache.pop(oldest_key, None)

        _cache[key] = (now, result)


async def respect_rate_limit():
    """
    Ensure requests from this application process
    are at least 1.05 seconds apart.
    """

    global _last_request_time

    async with _request_lock:

        now = time.monotonic()

        elapsed = now - _last_request_time

        wait_time = REQUEST_INTERVAL - elapsed

        if wait_time > 0:
            await asyncio.sleep(wait_time)

        _last_request_time = time.monotonic()


# ==================================================
# TEXT NORMALISATION
# ==================================================

def normalize_text(value: str) -> str:
    """
    Normalize text before comparing track names
    and artist names.
    """

    value = unicodedata.normalize(
        "NFKD",
        value
    )

    value = value.encode(
        "ascii",
        "ignore"
    ).decode("ascii")

    value = value.lower()

    value = re.sub(
        r"[^a-z0-9]+",
        " ",
        value
    )

    return " ".join(value.split())


def escape_lucene_phrase(value: str) -> str:
    """
    Escape quotes and backslashes inside a
    Lucene quoted phrase.
    """

    value = value.replace("\\", "\\\\")
    value = value.replace('"', '\\"')

    return value


# ==================================================
# SIMILARITY SCORING
# ==================================================

def calculate_similarity(
    requested_title: str,
    requested_artist: str,
    candidate_title: str,
    candidate_artist: str
) -> float:
    """
    Calculate a heuristic similarity score.

    Title weight  = 65%
    Artist weight = 35%

    This is a ranking score, not a probability.
    """

    title_score = SequenceMatcher(
        None,
        normalize_text(requested_title),
        normalize_text(candidate_title)
    ).ratio()

    artist_score = SequenceMatcher(
        None,
        normalize_text(requested_artist),
        normalize_text(candidate_artist)
    ).ratio()

    final_score = (
        0.65 * title_score
        + 0.35 * artist_score
    )

    return round(final_score * 100, 2)


def get_match_quality(score: float) -> str:
    """Classify the heuristic matching score."""

    if score >= 85:
        return "high"

    elif score >= 65:
        return "possible"

    return "low"


# ==================================================
# ARTIST CREDIT EXTRACTION
# ==================================================

def extract_artist(artist_credit: list) -> str:
    """
    Extract artist names from MusicBrainz
    artist-credit information.

    Handles collaborations and featured artists.
    """

    parts = []

    for credit in artist_credit:

        name = credit.get("name")

        if not name:
            artist = credit.get("artist", {})
            name = artist.get("name", "")

        join_phrase = credit.get(
            "joinphrase",
            ""
        )

        if name:
            parts.append(name + join_phrase)
        elif join_phrase:
            parts.append(join_phrase)

    return "".join(parts).strip()


# ==================================================
# MUSICBRAINZ API REQUEST
# ==================================================

async def search_musicbrainz(
    title: str,
    artist: str
) -> dict[str, Any]:
    """
    Search MusicBrainz for recordings matching
    the requested title and artist.
    """

    escaped_title = escape_lucene_phrase(title)
    escaped_artist = escape_lucene_phrase(artist)

    query = (
        f'recording:"{escaped_title}" '
        f'AND artist:"{escaped_artist}"'
    )

    params = {
        "query": query,
        "fmt": "json",
        "limit": MAX_RESULTS
    }

    headers = {
        "User-Agent": USER_AGENT,
        "Accept": "application/json"
    }

    # Respect MusicBrainz rate limiting.
    await respect_rate_limit()

    try:

        async with httpx.AsyncClient(
            timeout=20.0,
            follow_redirects=True
        ) as client:

            response = await client.get(
                MUSICBRAINZ_URL,
                params=params,
                headers=headers
            )

            response.raise_for_status()

            data = response.json()

            if not isinstance(data, dict):
                raise RuntimeError(
                    "MusicBrainz returned an invalid response."
                )

            return data

    # HTTP status errors such as 400, 403 and 503.
    except httpx.HTTPStatusError as error:

        status_code = error.response.status_code

        response_body = error.response.text[:500]

        print("\nMusicBrainz HTTP error")
        print("Status code:", status_code)
        print("Response:", response_body)

        raise RuntimeError(
            f"MusicBrainz returned HTTP {status_code}."
        ) from error

    # Connection failures and timeouts.
    except httpx.RequestError as error:

        print("\nMusicBrainz connection error:")
        print(repr(error))

        raise RuntimeError(
            "Could not connect to MusicBrainz. "
            "Check your internet connection."
        ) from error

    # Invalid JSON response.
    except ValueError as error:

        print("\nMusicBrainz returned invalid JSON:")
        print(repr(error))

        raise RuntimeError(
            "MusicBrainz returned an invalid JSON response."
        ) from error


# ==================================================
# RECORDING IDENTIFICATION
# ==================================================

async def identify_recording(
    title: str,
    artist: str
) -> dict[str, Any]:
    """
    Identify a recording using its title and artist.

    Returns:
        Matching MusicBrainz recordings,
        their identifiers and matching scores.
    """

    # Clean input.
    title = title.strip()
    artist = artist.strip()

    if not title or not artist:
        raise ValueError(
            "Track title and artist cannot be empty."
        )

    # Generate a cache key.
    cache_key = (
        normalize_text(title)
        + "|"
        + normalize_text(artist)
    )

    # Check cache first.
    cached = await get_cached_result(cache_key)

    if cached is not None:
        print("MusicBrainz cache hit:", cache_key)
        return cached

    print("\nSearching MusicBrainz...")
    print("Title:", title)
    print("Artist:", artist)

    # Request recordings.
    data = await search_musicbrainz(
        title=title,
        artist=artist
    )

    recordings = data.get(
        "recordings",
        []
    )

    matches = []

    # Process every returned recording.
    for recording in recordings:

        mbid = recording.get("id")

        candidate_title = recording.get(
            "title",
            ""
        )

        candidate_artist = extract_artist(
            recording.get(
                "artist-credit",
                []
            )
        )

        if not mbid or not candidate_title:
            continue

        # Calculate local similarity score.
        match_score = calculate_similarity(
            requested_title=title,
            requested_artist=artist,
            candidate_title=candidate_title,
            candidate_artist=candidate_artist
        )

        match_quality = get_match_quality(
            match_score
        )

        matches.append({

            "musicbrainz_id": mbid,

            "title": candidate_title,

            "artist": candidate_artist,

            "match_score": match_score,

            "match_quality": match_quality,

            "provider_score": recording.get(
                "score"
            ),

            "duration_ms": recording.get(
                "length"
            ),

            "first_release_date": recording.get(
                "first-release-date"
            ),

            "musicbrainz_url": (
                f"https://musicbrainz.org/recording/{mbid}"
            )

        })

    # Rank results by our own matching score.
    matches.sort(
        key=lambda item: item["match_score"],
        reverse=True
    )

    result = {

        "query": {
            "title": title,
            "artist": artist
        },

        "provider": "MusicBrainz",

        "count": len(matches),

        "matches": matches

    }

    # Cache successful responses, including empty results.
    await save_cached_result(
        cache_key,
        result
    )

    print("MusicBrainz matches:", len(matches))

    return result
