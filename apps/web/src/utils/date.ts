import dayjs from "dayjs";

export const DATE_TIME_FORMAT = "MMM D, YYYY h:mm A";
export const TIME_FORMAT = "h:mm A";

export const formatDate = (iso: string, format = DATE_TIME_FORMAT) =>
  dayjs(iso).format(format);
