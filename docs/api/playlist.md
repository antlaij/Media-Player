# API Documentation

## 1. API Overview

| Property | Description |
|----------|-------------|
| API Name | Get daily playlist |
| Endpoint | `/media/podcast/dailyPlaylist` |
| Method | GET |
| Content-Type | application/json |
| Description | Get daily playlist for the player |

---

## 2. Request

### Headers

| Header | Required | Description |
|--------|----------|-------------|
| Content-Type | Yes | application/json |

---

## 3. Response

### Success Response

**HTTP Status:** `200`

```json
[
  {
    "name": "2024.12.21_Radio_ep743.mp3",
    "artist": "",
    "url": "http://127.0.0.1:1234/tempMedia/2024.12.21_Radio_ep743.mp3",
    "state": {
      "playing": true,
      "readableCurrentTime": "00:45:16",
      "readableDuration": "00:47:44",
      "readableTimeLeft": "00:02:28",
      "duration": 2864.992653,
      "currentTime": 2716.901056,
      "canplay": true,
      "error": false
    }
  }
]
```

### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| name | string | Name of the file |
| artist | string | Artist's name |
| url | string | URL to the mp3 file |
| state.playing | boolean | Is now playing or not |
| state.readableCurrentTime | string | current playing timestamp |
| state.readableDuration | string | length of the media |
| state.readableTimeLeft | string | time left to play |
| state.duration | number | length of the media in number |
| state.currentTime | number | current playing timestamp in number |
| state.canplay | boolean | Is the file playable? |
| state.error | string | Any error |

[Sample Data](https://github.com/antlaij/Entertainment-Data-Store/blob/main/Radio/dailyPlaylist.json)
---

