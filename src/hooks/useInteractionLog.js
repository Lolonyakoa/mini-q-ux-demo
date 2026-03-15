import { useCallback, useState } from "react";

const timeFormatter = new Intl.DateTimeFormat("ja-JP", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

function createEntry(message) {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    time: timeFormatter.format(new Date()),
    message,
  };
}

export default function useInteractionLog(initialMessages = []) {
  const [entries, setEntries] = useState(() => initialMessages.map((message) => createEntry(message)).reverse());

  const log = useCallback((message) => {
    setEntries((current) => [createEntry(message), ...current].slice(0, 14));
  }, []);

  const clear = useCallback(() => setEntries([]), []);

  return {
    entries,
    log,
    clear,
  };
}
