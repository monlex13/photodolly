[English](../../README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Português](README.pt-BR.md) | [Français](README.fr.md) | [Italiano](README.it.md) | [Deutsch](README.de.md) | [Nederlands](README.nl.md) | [Polski](README.pl.md) | [Türkçe](README.tr.md) | [Русский](README.ru.md) | [Українська](README.uk.md) | [Bahasa Indonesia](README.id.md) | Tiếng Việt | [हिन्दी](README.hi.md) | [العربية](README.ar.md) | [فارسی](README.fa.md) | [ไทย](README.th.md)

# photodolly

Biến một tấm ảnh thành video có chuyển động máy quay.

![Ảnh một quảng trường có tượng, được biến thành cú máy xoay quanh bức tượng](../../docs/demo.gif)

**[Mở photodolly](https://monlex13.github.io/photodolly/)**, chọn ảnh và kiểu chuyển động, rồi tải MP4 hoặc GIF về. Miễn phí, không cần tài khoản, và ảnh không rời khỏi thiết bị của bạn.

Đây không phải là phóng to một bức ảnh phẳng. Trang web ước tính mọi thứ trong ảnh ở xa bao nhiêu, đưa máy quay đi trong khung cảnh và vẽ thêm phần bị chủ thể che khuất. Nó chỉ vẽ những gì tấm ảnh cần và không tự bịa ra chuyển động: người không bước đi và nước không chảy.

## Các kiểu chuyển động

| Chuyển động | Máy quay làm gì | Hợp với |
|---|---|---|
| Đẩy vào | tiến lại gần | chân dung, sản phẩm |
| Kéo ra | lùi ra xa | cho thấy toàn cảnh một nơi |
| Xoay quanh | đi vòng quanh chủ thể | tượng, xe, món ăn |
| Nâng máy | đi lên và tiến tới | đường phố, phong cảnh |
| Dolly zoom | tiến lại gần trong khi góc ống kính mở rộng, nên hậu cảnh bị kéo giãn | một chủ thể đứng trước hậu cảnh sâu |
| Crash zoom | chờ một chút rồi lao vào | cảnh hài, chi tiết bất ngờ |

**MP4** · Thanh cường độ chỉnh mức chuyển động từ 40% đến 160%. Video dài 4 giây ở 30 fps, theo tỉ lệ 9:16, 1:1, 4:5 hoặc 16:9.

**GIF** · GIF lặp lại sau bốn giây. Máy quay di chuyển rồi quay về điểm đầu. Cạnh dài có 480 điểm ảnh. Chỉ MP4 cần WebCodecs.

## Ảnh nào cho kết quả đẹp

Ảnh có chủ thể rõ ràng và có khoảng cách phía sau. Tóc, lông, cành cây mảnh và kính là những thứ khó xử lý: ở cường độ cao, viền của chúng có thể trông như bị cắt dán. Hãy giảm cường độ hoặc dùng Đẩy vào, kiểu làm lộ ra ít phần bị che nhất.

## Lần chạy đầu tiên

Ở tấm ảnh đầu tiên, trang sẽ tải về hai mô hình, 47 hoặc 55 MB tùy card đồ họa của bạn. Trình duyệt giữ lại chúng, nên lần sau chạy được ngay. Trên Mac mini, sau đó mỗi ảnh mất khoảng 6 giây, còn bản xem trước và các kiểu chuyển động khác hiện ra tức thì.

**MP4** · Bạn cần trình duyệt có WebGL 2 và WebCodecs, chẳng hạn Chrome, Edge hoặc Safari bản mới. Đã thử trên Chrome ở máy Mac. Trên điện thoại chắc cũng chạy được, nhưng chưa thử.

## Cách hoạt động

1. [Depth Anything V2 Small](https://huggingface.co/onnx-community/depth-anything-v2-small) (Apache-2.0) ước tính độ sâu của từng điểm.
2. Ảnh được tách thành lớp trước và hậu cảnh. [MI-GAN](https://github.com/Picsart-AI-Research/MI-GAN) (MIT) vẽ phần hậu cảnh bị chủ thể che.
3. WebGL dựng cả hai lớp thành hình nổi và di chuyển máy quay.
4. Bộ mã hóa video có sẵn trong trình duyệt ghi ra MP4, được đóng gói bằng [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) (MIT).

Các mô hình chạy ngay trong trang bằng [ONNX Runtime Web](https://github.com/microsoft/onnxruntime). Không có máy chủ, nên không có gì bị tải lên và cũng không có gì phải trả tiền.

## Tự chạy trên máy

Máy chủ tệp tĩnh nào cũng được:

```sh
git clone https://github.com/monlex13/photodolly
cd photodolly
python3 -m http.server
```

Chạy kiểm thử bằng `node --test`. [CONTRACT.md](../../CONTRACT.md) mô tả từng mô-đun.

## Giấy phép

MIT. Các ảnh mẫu thuộc phạm vi công cộng hoặc CC0, xem [docs/samples](../../docs/samples/README.md). Được làm cùng Claude.
