"""Export the published competition results from Hwalbin's CTFtime profile."""

import json
import math
import re
import sys
from datetime import datetime
from html.parser import HTMLParser
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo


TEAM_ID = 304129
FIRST_AUTOMATIC_YEAR = 2027
TEAM_PROFILE = f"https://ctftime.org/team/{TEAM_ID}"


class TeamResultsParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.events = {}
        self.year = None
        self.pane_depth = 0
        self.row = None
        self.cell = None
        self.event_id = None

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "div":
            pane = re.fullmatch(r"rating_(\d{4})", attributes.get("id") or "")
            if self.year is None and pane:
                self.year = int(pane[1])
            if self.year is not None:
                self.pane_depth += 1
        if self.year is None:
            return
        if tag == "tr":
            self.row = []
            self.event_id = None
        elif tag == "td" and self.row is not None:
            self.cell = []
        elif tag == "a" and self.cell is not None:
            link = re.fullmatch(r"/event/(\d+)/?", attributes.get("href") or "")
            if link:
                self.event_id = int(link[1])

    def handle_data(self, data):
        if self.cell is not None:
            self.cell.append(data)

    def handle_endtag(self, tag):
        if self.year is None:
            return
        if tag == "td" and self.cell is not None:
            self.row.append(" ".join("".join(self.cell).split()))
            self.cell = None
        elif tag == "tr":
            if self.event_id is not None:
                self.add_result()
            self.row = None
            self.event_id = None
        elif tag == "div":
            self.pane_depth -= 1
            if self.pane_depth == 0:
                self.year = None

    def add_result(self):
        if len(self.row) != 5:
            raise ValueError(f"Unexpected result columns for event {self.event_id}")
        _, place, name, score, _ = self.row
        if not place.isdecimal() or int(place) < 1:
            return
        if not name:
            raise ValueError(f"Missing name for event {self.event_id}")
        points = float(score)
        if not math.isfinite(points) or points < 0:
            raise ValueError(f"Invalid score for event {self.event_id}")
        self.events.setdefault(self.event_id, {
            "id": self.event_id,
            "year": self.year,
            "name": name,
            "rank": int(place),
            "points": points,
        })


def parse_events(page, first_year=FIRST_AUTOMATIC_YEAR):
    parser = TeamResultsParser()
    parser.feed(page)
    parser.close()
    if not parser.events:
        raise ValueError("CTFtime's team competition results could not be read")
    return [event for event in parser.events.values() if event["year"] >= first_year]


def fetch_events(first_year=FIRST_AUTOMATIC_YEAR):
    events = []
    if datetime.now(ZoneInfo("Asia/Seoul")).year >= first_year:
        request = Request(TEAM_PROFILE, headers={
            "User-Agent": "Hwalbin competition records (+https://hwalbin.team/)",
        })
        with urlopen(request, timeout=12) as response:
            events = parse_events(response.read().decode("utf-8"), first_year)
    return {"teamId": TEAM_ID, "events": events}


if __name__ == "__main__":
    try:
        print(json.dumps(fetch_events(), ensure_ascii=False, indent=2))
    except (OSError, ValueError) as error:
        sys.exit(f"CTFtime competition update failed: {error}")
