from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from app.services.musicbrainz import identify_recording
import httpx

app = FastAPI(
    title="SonicMatch API",
    description="Backend for the SonicMatch music discovery platform",
    version="1.0.0"
)

# Allow our Next.js frontend to communicate with FastAPI.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["*"]
)


@app.get("/")
async def home():
    return {
        "message": "Welcome to SonicMatch API",
        "status": "running"
    }


@app.get("/api/search")
async def search_tracks(
    q: str = Query(..., min_length=2, max_length=100)
):
    url = "https://itunes.apple.com/search"

    params = {
        "term": q,
        "country": "IN",
        "media": "music",
        "entity": "song",
        "limit": 20
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(
                url,
                params=params
            )

            response.raise_for_status()
            data = response.json()

    except httpx.HTTPError as error:
        raise HTTPException(
            status_code=502,
            detail="Music search provider is unavailable."
        ) from error

    results = []

    for track in data.get("results", []):

        track_id = track.get("trackId")
        title = track.get("trackName")
        artist = track.get("artistName")

        if track_id is None or not title or not artist:
            continue

        results.append({
            "id": str(track_id),
            "title": title,
            "artist": artist,
            "album": track.get("collectionName"),
            "artworkUrl": track.get("artworkUrl100"),
            "storeUrl": track.get("trackViewUrl"),
            "genre": track.get("primaryGenreName"),
            "releaseDate": track.get("releaseDate")
        })

    return {
        "results": results,
        "count": len(results)
    }

# --------------------------------------------------
# MUSICBRAINZ TRACK IDENTIFICATION
# --------------------------------------------------

@app.get("/api/metadata/identify")
async def identify_track(
    title: str = Query(
        ...,
        min_length=1,
        max_length=200
    ),
    artist: str = Query(
        ...,
        min_length=1,
        max_length=200
    )
):

    try:

        result = await identify_recording(
            title=title,
            artist=artist
        )

        return result

    except RuntimeError as error:

        raise HTTPException(
            status_code=502,
            detail=str(error)
        ) from error