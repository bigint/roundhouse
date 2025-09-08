import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

export const formatTimeAgo = (iso: string) => {
  const d = dayjs(iso);
  return d.isValid() ? d.fromNow() : "";
};
