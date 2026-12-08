"""Read Hwalbin's current-season ranking from CTFtime's public API."""

import json
import math
import sys
from datetime import datetime, timezone
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo


TEAM_ID = 304129
TEAM_API = f"https://ctftime.org/api/v1/teams/{TEAM_ID}/"


def fetch_ranking():
    request = Request(TEAM_API, headers={
        "Accept": "application/json",
        "User-Agent": "Hwalbin ranking (+https://hwalbin.team/)",
    })
    with urlopen(request, timeout=12) as response:
        team = json.load(response)

    if not isinstance(team, dict) or team.get("id") != TEAM_ID or team.get("country") != "KR":
        raise ValueError("CTFtime returned an unexpected team")

    checked_at = datetime.now(timezone.utc)
    year = checked_at.astimezone(ZoneInfo("Asia/Seoul")).year
    ratings = team.get("rating")
    rating = ratings.get(str(year)) if isinstance(ratings, dict) else None
    if not isinstance(rating, dict):
        raise ValueError(f"CTFtime has not published a rating for {year}")

    world_rank = rating.get("rating_place")
    korea_rank = rating.get("country_place")
    points = rating.get("rating_points")
    if any(type(rank) is not int or rank <= 0 for rank in (world_rank, korea_rank)):
        raise ValueError(f"CTFtime has not published both ranks for {year}")
    if type(points) not in (int, float) or not math.isfinite(points) or points < 0:
        raise ValueError(f"CTFtime returned invalid rating points for {year}")

    return {
        "teamId": TEAM_ID,
        "year": year,
        "worldRank": world_rank,
        "koreaRank": korea_rank,
        "points": points,
        "checkedAt": checked_at.isoformat(timespec="seconds"),
    }


if __name__ == "__main__":
    try:
        print(json.dumps(fetch_ranking(), indent=2))
    except (OSError, ValueError) as error:
        sys.exit(f"CTFtime ranking update failed: {error}")
