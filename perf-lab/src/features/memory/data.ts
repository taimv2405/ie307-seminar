export type PhotoPost = {
  id: string;
  title: string;
  location: string;
  author: string;
  summary: string;
  fullImageUrl: string;
  thumbImageUrl: string;
};

// Chiều cao cố định mỗi dòng = 104 (card) + 10 (marginBottom) = 114px
export const MEMORY_ITEM_HEIGHT = 114;

// Số bài nạp mỗi trang khi áp dụng Lazy Loading (Pagination)
export const PAGE_SIZE = 15;

const LOCATIONS = [
  "Đà Lạt",
  "Phú Quốc",
  "Hội An",
  "Sa Pa",
  "Nha Trang",
  "Huế",
  "Hà Giang",
  "Quy Nhơn",
];

const AUTHORS = [
  "Minh Anh",
  "Quốc Bảo",
  "Gia Huy",
  "Thảo Vy",
  "Tuấn Kiệt",
  "Khánh Linh",
];

export const PHOTO_POSTS: PhotoPost[] = Array.from(
  { length: 60 },
  (_, index) => {
    const num = index + 1;
    const location = LOCATIONS[index % LOCATIONS.length];
    const author = AUTHORS[index % AUTHORS.length];
    const seed = `ie307-photo-${num}`;

    return {
      id: `post-${num}`,
      title: `Nhật ký hành trình ${location} #${num}`,
      location,
      author,
      summary: `Ghi chép lịch trình tham quan, địa điểm ăn uống và kinh nghiệm chụp ảnh tại ${location} cùng nhóm bạn.`,
      // Cùng 1 ảnh (seed giống nhau), khác kích thước yêu cầu từ server:
      fullImageUrl: `https://picsum.photos/seed/${seed}/1600/1200`,
      thumbImageUrl: `https://picsum.photos/seed/${seed}/360/270`,
    };
  }
);
