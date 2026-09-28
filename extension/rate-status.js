/* Shared by the popup and timestamp-format tests. */
(() => {
  function formatRateTimestamp(timestamp, timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone) {
    if (!Number.isFinite(timestamp)) return null;
    try {
      const dateParts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      }).formatToParts(timestamp).map(part => [part.type, part.value]));
      const timeParts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23",
        timeZoneName: "short"
      }).formatToParts(timestamp).map(part => [part.type, part.value]));
      return {
        date: `${dateParts.year}-${dateParts.month}-${dateParts.day}`,
        time: `${timeParts.hour}:${timeParts.minute}:${timeParts.second} ${timeParts.timeZoneName}`
      };
    } catch {
      return null;
    }
  }

  const api = { formatRateTimestamp };
  if (typeof globalThis !== "undefined") globalThis.SideRateStatus = api;
  if (typeof module !== "undefined") module.exports = api;
})();
