# Bảng thành tích + Game từ vựng (pixel)

Một app web tĩnh, mở được bằng trình duyệt hoặc GitHub Pages, gồm hai mục:

- **Quá trình học:** thanh tiến độ của hai học sinh, các mốc phần thưởng, đăng nhập Google để đồng bộ.
- **Game:** 7 trò chơi từ vựng tiếng Anh cho hai đội thi đấu trên một tablet: Lật thẻ ghép cặp, Đảo chữ cái, Đua nghe và chọn, Ô chữ bí mật, Đấu trường từ vựng, Ghép chữ hai đầu, Đại Chiến Vương Quyền.

## Chạy

- Mở `index.html` bằng trình duyệt (một số tính năng như đăng nhập Google, service worker cần chạy qua http/https).
- Xem thử cục bộ: `powershell -ExecutionPolicy Bypass -File serve.ps1` rồi mở http://localhost:8080.
- Trên tablet: dùng link GitHub Pages, chọn "Thêm vào màn hình chính".

## Thêm từ vựng

Đặt file `data/vocab.txt` cạnh `index.html` (định dạng: tiêu đề `## 1. Tên chủ đề`, rồi một khối ``` chứa các dòng `từ /phiên âm/ :: nghĩa`), hoặc vào **Game → Từ vựng** và dán nội dung. Chưa có file thì app dùng bộ từ mẫu.

## Soạn câu hỏi / ô chữ / bộ thẻ

**Game → Soạn câu hỏi**: dán văn bản theo cú pháp (xem `tests/fixtures/questions.sample.txt` để có đủ ví dụ). Nút "Kiểm tra" báo lỗi kèm số dòng; chỉ các khối hợp lệ được nhập. Ô chữ tự tạo có thể xuất ra văn bản (nút "Chép văn bản") và nhập lại.

## Tạo ô chữ

Chọn game **Ô chữ bí mật**, nhập từ khóa (ví dụ `SKIPPING ROPE`). Bộ tạo chọn từ đơn trong kho, không số nhiều, không tên riêng, không chứa `in/on/at/the`, không lặp lại từ đã dùng. Có nút xem đáp án và xuất ảnh PNG.

## Giọng đọc

Game Nghe dùng giọng máy (`speechSynthesis`). Dùng nút **Thử giọng đọc** ở menu để kiểm tra. Có thể đặt file `audio/<id-từ>.mp3` rồi bật tùy chọn trong Cài đặt.

## Kiểm thử

Mở `tests/run.html` qua http (ví dụ chạy `serve.ps1`) — trang sẽ in kết quả và đặt tiêu đề `PASS n` hoặc `FAIL n`.

Xem thêm `DECISIONS.md` cho các quyết định thiết kế.

## Chia đôi màn hình (2 bạn ngồi hai đầu tablet)

Bật trong **Game → Cài đặt chung** (mặc định bật). Với các game đua (Đảo chữ, Nghe, đua nhanh trong Đấu trường) mỗi bạn có một nửa màn hình, nửa trên xoay ngược 180°. Game theo lượt (Ô chữ, Đấu trường) xoay hộp nhập/câu hỏi về phía đội đang chơi.

## Chia mức dễ / vừa / khó khi nhập câu hỏi

- Dòng chia mức, áp dụng cho các câu bên dưới đến khi gặp dòng chia mức khác hoặc `@hết`: `== DỄ ==`, `## Vừa`, `[KHÓ]`, `--- Khó ---`, `@dễ`.
- Ghi mức ngay ở câu: `Câu D3:` (D/V/K), `Câu 3 [khó]:`, `Câu 3 (dễ):`.
- Hoặc dòng `Độ khó: Dễ/Vừa/Khó` trong từng câu (ưu tiên cao nhất).

## Đấu trường

Bản đồ có ngã rẽ (đường trên an toàn, đường giữa ngắn nhiều bẫy, đường dưới nhiều hộp kỹ năng), cầu nối giữa các đường và cổng dịch chuyển 🌀. Ô ❓ cho thẻ kỹ năng; thẻ được **giữ lại**, dùng ngay đầu lượt (Đóng băng, Xúc xắc đôi, Giày bay, Nam châm) hoặc lúc trả lời (50/50, Đổi câu) hoặc khi bị tấn công (Khiên).

## Đấu trường: 6 bản đồ, ô và luật mới

Chọn bản đồ trước khi chơi (hoặc "Ngẫu nhiên"): 🏰 Vương quốc ba ngả, 🏝️ Đảo Kho Báu (điểm thưởng cộng thêm), 🌋 Núi Lửa (dung nham dâng mỗi 2 vòng, nhiều cột mốc), ❄️ Băng Địa (băng làm trượt thêm 1 ô, đường xoắn ốc với lối tắt), 🪞 Mê Cung Gương (nhiều ngã rẽ, 3 cổng gương, sự kiện mỗi 2 vòng), 🏙️ Thành Phố Tốc Độ (điểm x2, thời gian 60%).
Ô mới: 🚀 tên lửa, ⚔️ đấu tay đôi, 🛒 cửa hàng, 🚩 cột mốc (không bị lùi qua), 🎡 vòng quay, 🌋 dung nham.
Bảng giải thích đầy đủ ở nút **📖 Hướng dẫn ký hiệu** (menu Game, hộp chọn game, nút "📖 Ký hiệu" trên bản đồ, menu tạm dừng).

## Ba mức câu hỏi trong Đấu trường

- 🟢 **Dễ:** nhìn nghĩa tiếng Việt, GÕ từ tiếng Anh bằng bàn phím trong game (có thể dùng câu `dien-tu` soạn tay).
- 🟡 **Vừa:** NGHE phát âm, chọn nghĩa tiếng Việt.
- 🔴 **Khó:** ĐỌC mô tả bằng tiếng Anh, chọn từ đúng. Định nghĩa nằm ở vế thứ ba của dòng từ vựng: `từ /phiên âm/ :: nghĩa :: định nghĩa tiếng Anh`.

## Nhạc nền

Chép mp3 vào `music/`, ghi tên vào `music/list.txt` (xem ví dụ trong file), đẩy lên GitHub. Bật/tắt và chỉnh âm lượng ở **🎵 Nhạc nền** trong menu Game hoặc menu tạm dừng. Nhạc tự nhỏ đi khi máy đọc từ.

## Lật thẻ: thẻ đặc biệt

Tùy chọn "Thẻ đặc biệt": *Cổ điển* (⭐ cặp sao +3, 💣 bom) hoặc *Nhiều thẻ*: ⚡ lượt thêm, 🧊 đóng băng đối thủ, 👁 soi bài, 🎁 quà +2, 🔀 xáo bài, 💣 bom.

## Thanh tiến độ theo tháng và ngày

Tab Quá trình học có thêm thanh 12 tháng của năm, dải từng ngày trong tháng đang chọn (ngày có buổi học được tô và ghi điểm từng bạn, ngày hôm nay có viền vàng) và thanh điểm của tháng với vạch "hôm nay".


## Ô chữ bí mật: hiện toàn bộ câu

Tùy chọn "Hiện TOÀN BỘ các câu trên một màn hình" (mặc định bật): ô chữ, chữ và khoảng cách tự thu nhỏ cho vừa chiều cao màn hình, học sinh không phải cuộn lên xuống.

## Game "Ghép chữ hai đầu" 🔗

1. **Chuẩn bị:** nhập tên hai bạn, chọn ai **đi trước** (chọn chữ cái ĐẦU) và ai **đi sau** (chọn chữ cái CUỐI). Số câu chọn trước khi vào (5 đến 20).
2. **Chọn kín (chia đôi màn hình):** mỗi bạn chọn chữ cái của mình cho từng câu, bấm Chốt; cả hai chốt xong thì tự chuyển sang câu kế tiếp, cứ thế đến hết số câu. Chữ vừa chọn chỉ hiện một chấm rất nhỏ (không đổi màu) để bạn kia không nhìn được.
3. **Bảng chung (không chia đôi nữa):** hiện các cặp chữ của tất cả câu kèm hình người đã chọn. Bấm vào BẤT KỲ ô nào để giải câu đó (không cần theo thứ tự), giải xong quay lại bảng; ví dụ N … N thì gõ NOON. Ô của câu ghi tên người ghi điểm. Khi giải một câu chỉ có MỘT bàn phím chung: gõ phần giữa rồi bấm "Gửi để duyệt"; app tự đối chiếu với các từ đã dùng (lặp thì bị từ chối, nói rõ lặp ở câu nào), nếu chưa lặp thì giáo viên bấm ✔ cho bạn A hoặc bạn B ghi điểm, hoặc ✘ không hợp lệ. Bảng hiện to, chỉnh cỡ bằng tùy chọn trước khi chơi hoặc nút 🔍− / 🔍+ trên bảng; nút "Kết thúc game" để dừng sớm.
4. Mặc định **giáo viên quyết định từ hợp lệ** (hộp ✔ / ✘, từ không cần có trong kho từ vựng); có thể chuyển sang tự động chỉ nhận từ trong kho. Từ đã dùng không được lặp lại ở các câu sau. Tùy chọn khác: thời gian chọn chữ cái, thời gian nhập từ, cách tính điểm, đổi vai sau mỗi câu, cụm từ, trừ điểm khi sai.

## Ô chữ bí mật: không đổi lượt

Bấm một hàng → tick tên người trả lời → nhập đáp án. Đúng thì tự cộng điểm cho người đó; sai thì không đổi lượt, bấm lại câu để thử tiếp (có thể chọn người khác, tùy chọn trừ điểm khi sai). Đoán từ khóa cũng chọn người trả lời trước. Giải hết các hàng KHÔNG tự hiện từ khóa và không tự kết thúc: mỗi hàng giải xong, chữ ở ô cam rơi LỘN XỘN vào các ô của khu "Xếp từ khóa" phía trên; người chơi bấm 2 ô để đổi chỗ, tự xếp rồi bấm "✔ Kiểm tra thứ tự đã xếp" (hoặc "🔑 Đoán từ khóa" để gõ) (đúng được +5 điểm, cộng thêm 3 điểm cho mỗi hàng chưa giải). Nút "Kết thúc, hiện từ khóa" để dừng sớm.

## Nút Quay lại xuyên suốt app

Nút Back của tablet / điện thoại / trình duyệt và nút "◀ Quay lại" trên màn hình đều lùi một bước: đóng hộp thoại đang mở, từ Game về bảng thành tích, và trong lúc chơi game thì mở menu tạm dừng (Back lần nữa thì chơi tiếp, chọn "Về menu" để thoát). Màn hình kết quả: Back về menu. Mã nằm ở `js/nav.js`.

## Nhập nhiều bài, nhiều dạng, nhiều game trong một lần dán

Trong **Game → 📝 Soạn câu hỏi** có thể dán một văn bản dài chứa nhiều bài; mỗi bài gồm nhiều câu và nhiều dạng game (câu hỏi, bộ thẻ, ô chữ). Chia bài bằng dòng `@bài: Tên bài`, chia mức bằng `== DỄ ==` / `== VỪA ==` / `== KHÓ ==`. Chế độ **NỐI THÊM** cho dán nhiều lần mà giữ nội dung cũ. Ở menu Game, chọn "📖 Dùng bài soạn tay" để chỉ dùng một bài (nội dung chưa gán bài luôn được dùng). Từ chưa có trong kho từ vựng chỉ bị cảnh báo (W030), câu hỏi vẫn được nhận, giáo viên tự duyệt.

## Soạn nội dung riêng cho từng game (mới)

**Game → 📝 Soạn nội dung từng game**: mỗi game một tab, có cú pháp riêng, ví dụ mẫu, nút **📋 Chép prompt** riêng cho game đó, kiểm tra ĐỊNH DẠNG (không đối chiếu kho từ vựng: từ nào bạn nhập app cũng nhận) và lưu. Lưu xong, game đó tự dùng nội dung này (có công tắc bật/tắt và nút soạn nhanh ngay trong hộp chọn game).

- 🃏 Lật thẻ: `Bộ thẻ: Tên` rồi `từ :: nghĩa`.
- 🔤 Đảo chữ: `từ | gợi ý`, chia mức bằng `== DỄ ==` / `== VỪA ==` / `== KHÓ ==` (tùy chọn).
- 🎧 Đua nghe: `từ đọc | nghĩa đúng | sai | sai | sai`.
- 🧩 Ô chữ: `Ô chữ: TỪ KHÓA` rồi `Hàng: từ | gợi ý` (app tự ghép cột cam), hoặc kiểu thủ công 4 ô.
- 🎲 Đấu trường: DỄ `đáp án | đề bài`, VỪA `từ nghe | đúng | sai | sai`, KHÓ `mô tả tiếng Anh | từ đúng | sai | sai`.
- 🔗 Ghép chữ hai đầu: không cần nhập (giáo viên duyệt khi chơi).

Cú pháp chung cũ (`Câu 1:`, `@bài:`...) vẫn còn ở nút "🧰 Cú pháp chung (cũ)".

## Đồng bộ giữa các thiết bị

Đăng nhập Google (nút góc trên) trên cả hai thiết bị. Ngoài thành tích học sinh, giờ còn đồng bộ: nội dung soạn riêng của từng game, bộ từ vựng dán tay, câu hỏi cú pháp cũ, cài đặt chung và tùy chọn từng game. Gộp theo TỪNG mục (mỗi ô nội dung có thời điểm sửa riêng): mục nào sửa sau cùng thì thắng, máy nào chỉ có thêm mục mới thì mục đó được đưa lên và không làm mất nội dung của máy kia. Nút "🔄 Đồng bộ ngay" trong menu Game ép đồng bộ và báo kết quả; nút "💾 Sao lưu nội dung (file)" / "📂 Nhập sao lưu" chuyển nội dung sang máy khác bằng file khi cần; dòng trạng thái trong menu có ghi số bản để kiểm tra hai máy đã dùng cùng bản mới chưa. Không đồng bộ: nhạc bật/tắt, tab đang xem, thống kê từ hay sai, file `data/vocab.txt` (file này đi theo GitHub).

## Đại Chiến Vương Quyền

Bàn 6×6, 2 bạn, chọn trận **3 hiệp hoặc 5 hiệp** (mỗi hiệp mặc định 4 phút, mỗi bạn 10 lượt đặt quân, tự nhập từ 3 đến 30; dùng lá không tốn lượt đặt). Đầu trận (và trước khi đấu hiệp 5) **tung xu Mặt Trời / Mặt Trăng**: hai bạn thay phiên nhau được chọn mặt, đoán trúng thì đi trước. Chọn ô, trả lời đúng thì đặt quân; nối 4 quân liền nhau là thắng hiệp. **Thang điểm 10:** 6 điểm thắng hiệp (3 hiệp: mỗi hiệp 2; 5 hiệp: hiệp 1–4 mỗi hiệp 1, hiệp 5 được 2) + 4 điểm theo tỉ lệ trả lời đúng (≥90%: 4, ≥75%: 3, ≥60%: 2, ≥40%: 1). Hết giờ hoặc kín bàn mà bằng quân, bằng chuỗi thì **hiệp hòa**, điểm của hiệp đó chia đôi cho hai bạn. Hết trận bằng điểm thì **đấu nhanh** 10 câu chung: ai đúng trước được điểm, bằng nữa thì hỏi tiếp. Mỗi bạn chọn 4 trong 14 lá (xếp theo nhóm); trong một hiệp mỗi lá chỉ dùng 1 lần, cả trận 2 lần (Tịch thu 3 lần). Quân cờ và khung cảnh cố định theo hiệp. Trước hiệp 2 đổi được 1 lá; trước hiệp 3 có 2 suất đổi hoặc hồi (lá đổi vào chỉ có 1 lượt); trước hiệp 4 chỉ hồi tối đa 2 lá đã hết lượt. **Hiệp 4 (Ô bí mật):** mỗi bạn đặt 2 ô "?", đặt quân vào thì trả lời câu khó rồi quay hiệu ứng tốt hoặc xấu. **Hiệp 5 (Cấm – chọn):** chọn lại 3 lá bằng cấm chọn công khai, mỗi lá 1 lượt, 1 lá "át" 2 lượt, thêm lá tặng Ô bí mật. Tịch thu: đối thủ tự đưa ra 2 lá, bên tịch thu lấy 1 trong 2. Chạm lá rồi bấm "Kích hoạt" mới dùng; lá có đặt quân thì đặt quân trước, hiệu ứng sau. Số giây chọn ô và trả lời tự nhập trong hộp bắt đầu; "Mỗi lượt một bạn cầm máy" để chuyền máy, chữ không xoay.

- `js/tactics_rules.js`: luật, không dính giao diện. Đổi thời gian, số hiệp, số lần dùng lá ở `RULE` đầu file.
- `js/tactics_art.js`: toàn bộ hình pixel vẽ bằng mã (15 lá, ô cờ, quân cờ, hố, 5 khung cảnh). Không có file ảnh ngoài.
- `js/g_tactics.js`, `css/tactics.css`: giao diện và hiệu ứng.
- Soạn câu riêng ở **Game → Soạn câu hỏi → Đại Chiến Vương Quyền** (mức VỪA = câu thường, KHÓ = câu khó). Chưa soạn thì lấy từ kho từ vựng.

**Bài úp đánh số:** trong hộp bắt đầu của Đại Chiến Vương Quyền, chọn "Cách giữ bài → Bài úp đánh số". Lá nằm úp mang số 1–4, mỗi bạn tự nhớ số nào là lá gì, có 1–3 lần xem lại cả 4 lá trong 10 giây.

Game này mặc định **trộn hai nguồn câu hỏi**: **ngữ pháp HK1** (`js/bank_e5.js`, hơn 1600 câu soạn theo đề cương lớp 5) và **kho từ vựng**. Muốn chỉ hỏi một bên thì chọn ở mục "Bộ câu hỏi"; câu giáo viên tự soạn cho Chiếm Ô vẫn được ưu tiên.

Hộp cài đặt trước trận có ba kiểu chọn nhanh (Làm quen, Chuẩn, Cao thủ) và các thẻ: người chơi, câu hỏi, trận đấu, quay đi (những lúc nào bạn kia phải quay đi), lá bài (bật hoặc tắt từng lá).
