import dayjs from "dayjs";
import "dayjs/locale/vi";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);
dayjs.locale("vi");

// "3 ngày trước"
export function fromNow(iso: string): string {
  return dayjs(iso).fromNow();
}

// "01/12/2026"
export function shortDate(iso: string): string {
  return dayjs(iso).format("DD/MM/YYYY");
}
