"use client";

import { useEffect, useState } from "react";

function getCairoGMTTime() {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Cairo",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
}

function getGMTTime() {
  const cairoParts = getCairoGMTTime();

  const hours = Number(cairoParts.find((part) => part.type === "hour")?.value);

  const minutes = Number(
    cairoParts.find((part) => part.type === "minute")?.value,
  );

  const cairoDate = new Date();
  cairoDate.setHours(hours, minutes, 0, 0);

  // Cairo's current UTC offset in minutes.
  const cairoOffset = -new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Cairo",
    timeZoneName: "longOffset",
  })
    .formatToParts(new Date())
    .find((part) => part.type === "timeZoneName")!
    .value.replace("GMT", "")
    .split(":")
    .reduce((total, value, index) => {
      const number = Number(value);
      return total + number * (index === 0 ? 60 : 1);
    }, 0);

  const gmtHours = (hours - cairoOffset / 60 + 24) % 24;

  return `${String(gmtHours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function LocalTime() {
  const [time, setTime] = useState("--:--");

  useEffect(() => {
    const updateTime = () => setTime(getGMTTime());

    updateTime();

    const interval = window.setInterval(updateTime, 15_000);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-1">
      <span>Cairo</span>
      <time className="tabular-nums">{time}</time>
      <span className="ms-1 text-[8px] sm:text-[10px]">(GMT +2)</span>
    </div>
  );
}

export default LocalTime;
