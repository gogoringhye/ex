EXPERIENCE / 실제 작업 화면 등록 안내

현재 ZIP에는 별도 제작한 샘플 데모의 캡처 3개(demo-program.webp, demo-registration.webp, demo-newsletter.webp)만 포함되어 있습니다. 실제 작업 화면은 없습니다.
실제 자료는 공개 가능한 범위에서, 개인정보·회원정보·관리자 주소·계정·결제 데이터 등을 가린 캡처로 준비해 주세요.

권장 파일명 (PNG 기준, jpg/webp도 가능)
KAO 2026: kao-desktop-ko.png, kao-desktop-en.png, kao-mobile-ko.png, kao-mobile-en.png
KSBB: ksbb-program-overview.png, ksbb-program-detail.png, ksbb-program-modal.png
KSID: ksid-registration.png, ksid-qa-before.png, ksid-qa-after.png
리뉴얼: renewal-kao-before.png, renewal-kao-after.png, renewal-kos-before.png, renewal-kos-after.png
뉴스레터: newsletter-01.png, newsletter-02.png, newsletter-03.png

1. 승인된 캡처를 img/experience/ 폴더에 추가합니다.
2. experience-bento.js 마지막 블록의 evidenceFiles 객체에 실제 파일명만 등록합니다.
   예: const evidenceFiles={'kao-desktop-ko':'kao-desktop-ko.png','kao-mobile-ko':'kao-mobile-ko.png'};
3. 일치하는 사진이 로드되면 CASE STUDY에 이미지가 보입니다. 대표 이미지용 키(국문 PC, 프로그램 개요, 등록 화면, KAO 리뉴얼 후, 뉴스레터 01)는 카드 이미지도 실제 사진으로 교체합니다. 제공되지 않은 이미지는 표시하지 않습니다.
4. 실제 작업 화면과 샘플 데모는 다른 콘텐츠입니다. VIEW DEMO는 그대로 유지됩니다.
