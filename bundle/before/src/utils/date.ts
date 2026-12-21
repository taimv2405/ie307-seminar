import moment from "moment";
import "moment/locale/vi";

moment.locale("vi");

// "3 ngày trước"
export function fromNow(iso: string): string {
  return moment(iso).fromNow();
}

// "01/12/2026"
export function shortDate(iso: string): string {
  return moment(iso).format("DD/MM/YYYY");
}
