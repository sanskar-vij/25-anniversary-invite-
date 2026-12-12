import couple1 from "./assets/couple-1.webp";
import couple2 from "./assets/couple-2.webp";
import couple3 from "./assets/couple-3.webp";
import couple4 from "./assets/couple-4.webp";

export const PHOTOS = [couple1, couple2, couple3, couple4];

export const EVENT = {
  title: "25th Anniversary Celebration",
  date: "Sat, 15 Nov 2025",
  time: "7:00 PM",
  venue: "The Grand Ballroom",
  location: "Agra",
  start: "20251115T190000",
  end: "20251115T230000",
};

export const PAGE_LABELS = [
  "PAGE 1: TAP TO ENTER",
  "PAGE 2 – ANNIVERSARY COVER",
  "PAGE 3 : INVITATION",
  "PAGE 4 : OUR JOURNEY",
  "PAGE 5 – RSVP",
];

export const PAGE_NAMES = ["Tap to Enter", "Anniversary Cover", "Invitation", "Our Journey", "RSVP"];

export type Stop = {
  no: string;
  title: string;
  sub: string;
  img: string;
  year: string;
  story: string;
};

export const STOPS: Stop[] = [
  {
    no: "01",
    title: "The Beginning",
    sub: "Where Our Beautiful Journey Began",
    img: couple1,
    year: "2000",
    story: "Two hearts, one promise — the day our forever began.",
  },
  {
    no: "02",
    title: "The Adventure",
    sub: "Discovering Life Together",
    img: couple2,
    year: "2004",
    story: "Misty mountains, winding roads and a lifetime of firsts.",
  },
  {
    no: "03",
    title: "The Memories",
    sub: "Countless Moments, Endless Smiles",
    img: couple3,
    year: "2013",
    story: "Laughter-filled days that turned a house into a home.",
  },
  {
    no: "04",
    title: "Forever",
    sub: "Still Travelling Together",
    img: couple4,
    year: "2025",
    story: "Twenty-five years later — still holding hands, still exploring.",
  },
];

export const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${EVENT.venue}, ${EVENT.location}`
)}`;

export function downloadCalendar() {
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Travel Together//25th Anniversary//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:25th-anniversary-20251115@travel-together",
    "DTSTAMP:20250901T000000Z",
    `DTSTART:${EVENT.start}`,
    `DTEND:${EVENT.end}`,
    `SUMMARY:${EVENT.title}`,
    `LOCATION:${EVENT.venue}\\, ${EVENT.location}`,
    "DESCRIPTION:Join us as we travel down memory lane once more!",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "25th-anniversary.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function openMaps() {
  window.open(MAPS_URL, "_blank", "noopener,noreferrer");
}
