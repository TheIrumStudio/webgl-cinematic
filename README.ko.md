# WebGL Cinematic

[**8초 시연 영상 내려받기 · 1280×720, 30fps**](https://github.com/TheIrumStudio/webgl-cinematic/raw/refs/heads/main/docs/Meridian.mp4) · [ZIP](https://github.com/TheIrumStudio/webgl-cinematic/archive/refs/heads/main.zip)

WebGL 장면을 한 프레임씩 렌더링해 무음 MP4로 저장합니다. 예제 **Meridian**은 바다 위 일식을 세 가지 카메라 구도로 보여 줍니다.

[English](README.md) · [장면 연결 가이드](skills/webgl-cinematic/references/adapter.md) · [비영리 라이선스](LICENSE)

![WebGL로 그린 일식과 바다에 비친 금빛 고리](docs/preview.jpg)

## 첫 영상 만들기

Node.js 20 이상과 WebGL 2 브라우저를 준비합니다. 터미널에서 libx264를 지원하는 FFmpeg와 ffprobe를 실행할 수 있어야 합니다. 예제는 별도 npm 패키지 없이 동작합니다.

```sh
git clone https://github.com/TheIrumStudio/webgl-cinematic.git
cd webgl-cinematic
npm start
```

터미널에 표시된 로컬 주소를 5분 안에 한 번 엽니다. 저장 경로가 출력될 때까지 탭을 켜 두세요. 실행마다 `out/` 안에 새 폴더가 생기고 `film.mp4`와 첫 장면, 중간 장면, 마지막 장면의 JPEG가 저장됩니다. 기본값은 1280×720, 30fps, 8초(240프레임)입니다.

```sh
# 저해상도 검토 후 풀 HD로 출력
npm start -- --width 640 --height 360 --fps 12 --seconds 8
npm start -- --width 1920 --height 1080 --fps 60 --seconds 8
```

## 내 장면 연결하기

신뢰할 수 있는 독립 ES 모듈에서 `createScene(canvas)`를 내보내세요. 이 함수는 프레임 시각을 받아 그리는 함수를 반환합니다. [Three.js 예제](skills/webgl-cinematic/references/adapter.md)와 [Meridian 소스](skills/webgl-cinematic/assets/scene.mjs)를 참고하세요.

```sh
npm start -- --scene ./bundle.mjs --seconds 12 --fps 24 --out ./out
```

서버는 127.0.0.1에서 캡처 페이지와 지정한 모듈, 카메라 보조 모듈만 제공합니다. 외부 자료는 모듈에 포함해야 합니다. 프레임을 인코더에 전달한 뒤에만 시간이 진행되므로 실제 작업 시간은 영상보다 길 수 있습니다. 캔버스에 그린 픽셀만 저장되며 JPEG와 H.264 압축 과정에서 손실이 발생합니다.

가로와 세로는 각각 16~4096의 짝수, fps는 1~120의 정수입니다. 총 프레임 수는 1~100,000 사이의 정수여야 합니다. 실제 출력 범위는 GPU와 FFmpeg 환경에 따라 달라집니다. `npm test`는 카메라 시각과 프레임 전송, 합성 이미지의 짧은 인코딩을 확인합니다. WebGL은 브라우저에서 별도로 확인하세요.

## Codex로 작업하기

[스킬 폴더](skills/webgl-cinematic/)를 라이선스와 함께 프로젝트의 `.agents/skills/` 아래에 통째로 복사합니다.

> $webgl-cinematic 내 Three.js 장면을 3초와 5초에서 전환하는 세 컷으로 구성해 줘. 1080p 30fps로 8초를 출력하고 총 240프레임인지 확인해 줘.

## 이용 조건

© 2026 The Irum Studio Co., Ltd. [비영리 목적](LICENSE)은 무료입니다. 영리 이용은 사전에 [별도 유료 서면 계약](COMMERCIAL.md)이 필요합니다. [스튜디오에 문의하기](mailto:support@theirumstudio.com)
