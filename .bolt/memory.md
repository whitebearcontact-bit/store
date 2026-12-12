# Project memory

## Product intent & audience

- Mobile-first web app quản lý kho "fill hàng" cho chủ hàng bán lẻ (tiêu dùng nhanh, ví dụ mì gói), dùng một tay trên điện thoại.
- 5 tab: Kho, Fill (nút nổi bật giữa), Order, Thống kê, Thêm. Mọi số liệu doanh thu/lợi nhuận ghi rõ "ước tính" từ lịch sử fill.
- Hoàn tác fill (5 giây) phải hủy bản ghi lịch sử và loại khỏi thống kê; bản ghi fill (sản phẩm, số carton, thời điểm) là nguồn dữ liệu duy nhất cho Thống kê.

## Brand personality & voice

- Giao diện tiếng Việt, thân thiện, số liệu rõ ràng và đáng tin (luôn nhãn "ước tính").
- Thao tác nhanh, ít rủi ro: nút lớn, xác nhận qua ConfirmSheet, hoàn tác khi nhầm.

## Visual design & UX direction

- React + Vite + Tailwind + lucide-react; mobile-first, max-width ~480px căn giữa.
- Màu chủ đạo xanh lá; nhãn trạng thái màu (Đủ hàng / Sắp hết / Cần order / Chỉ kệ).
- BottomTabBar 5 tab; components tái sử dụng: ProductCard, StatusBadge, CompanyChips, QuantityStepper, Toast, ConfirmSheet, PeriodChips, StatCard (so sánh kỳ trước ▲ xanh / ▼ đỏ), BarChart (bấm cột xem số), RankedList, ShareBar.
- Thống kê: chips thời gian (mặc định 7 ngày), lưới 2×2 thẻ số, biểu đồ theo ngày, Top 5 bán chạy, bán chậm (vốn nằm kho đỏ, mặc định 30 ngày, chỉnh trong Cài đặt thống kê), theo công ty, lãi cao nhất. Skeleton khi loading, trạng thái rộng kèm nút "Đi tới Fill", toast lỗi + Thử lại.
- Đơn vị chính: carton; tiền VND.

## Decisions, constraints & rationale

- Dữ liệu mock: ~12 sản phẩm / 4 công ty, ~170 bản ghi lịch sử fill rải 90 ngày (có bán chạy, bán ít, 2–3 món không fill trong 45+ ngày). Mock lưu trong bộ nhớ trình duyệt.
- Tách hàm dữ liệu (getProducts, fillProduct, getStats, getSlowProducts…) để sau này thay bằng API.
- Chỉ tính fill có type="fill" và is_undone=false vào doanh thu/lợi nhuận; lợi nhuận = giá bán − giá nhập, không tính chi phí khác.
- Không đăng nhập, không AI nhận diện ảnh thật (giả lập 1–2s), không POS, chưa xuất Excel/PDF thống kê.
- Product/company mock theo cấu trúc JSON đã định (product: unit_cost, unit_price, units_per_carton, storage_type stock|shelf_only, stock_cartons, min_cartons, target_cartons, status ok|low|need_order; record: type fill|import|adjust, is_undone).

## Open questions & assumptions

- Backend/thống kê cấu trúc getStats (period, summary, daily, top_products, slow_products, by_company) được giả định và sẽ cần khớp với Doc 2.
- Xuất Excel đơn hàng đã có; xuất báo cáo thống kê để sau.
- Chưa rõ nhu cầu phân quyền/đăng nhập khi lên production.