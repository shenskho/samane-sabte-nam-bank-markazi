import React, { useEffect, useState } from "react";

const FiveMinuteCountdown = () => {
  const [secondsLeft, setSecondsLeft] = useState(5 * 60); // 5 minutes in seconds

  useEffect(() => {
    if (secondsLeft <= 0) return; // stop countdown at zero

    const intervalId = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(intervalId); // cleanup on unmount or re-render
  }, [secondsLeft]);

  // Format secondsLeft into mm:ss format
  const formatTime = (sec) => {
    const minutes = Math.floor(sec / 60);
    const seconds = sec % 60;
    return `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  };

  return (
    <div>
      <h3>زمان باقی‌مانده: {formatTime(secondsLeft)}</h3>
    </div>
  );
};

export default FiveMinuteCountdown;
