"use client";

import { useState, useEffect } from "react";
import { formatTimestamp } from "@/lib/utils"; // Assuming the function from before is here

interface TimeAgoProps {
  date: string | Date;
  className?: string;
}

export function TimeAgo({ date, className }: TimeAgoProps) {
  // We use a state just to trigger a re-render
  const [displayTime, setDisplayTime] = useState(formatTimestamp(date));

  useEffect(() => {
    // 1. Update the time immediately on mount
    setDisplayTime(formatTimestamp(date));

    // 2. Set up an interval to update every 60 seconds
    const interval = setInterval(() => {
      setDisplayTime(formatTimestamp(date));
    }, 60000);

    // 3. Clean up the interval when the component is unmounted
    return () => clearInterval(interval);
  }, [date]);

  return (
    <span
      className={className}
      title={new Date(date).toLocaleString()}
    >
      {displayTime}
    </span>
  );
}
