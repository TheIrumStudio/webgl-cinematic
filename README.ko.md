# WebGL Cinematic

[AI에게 작업 맡기기](#ai에게-작업-맡기기) · [스킬과 플러그인](https://github.com/TheIrumStudio/creative-plugins) · [작품과 요청 예시](https://theirumstudio.github.io/creative-plugins/) · [MCP Registry](https://registry.modelcontextprotocol.io/?q=irum-creative-mcp)

[**8초 시연 영상 내려받기 · 1280×720, 30fps**](https://github.com/TheIrumStudio/webgl-cinematic/raw/refs/heads/main/docs/Meridian.mp4) · [ZIP](https://github.com/TheIrumStudio/webgl-cinematic/archive/refs/heads/main.zip)

WebGL 장면을 한 프레임씩 렌더링해 무음 MP4로 저장합니다. 예제 **Meridian**은 바다 위 일식을 세 가지 카메라 구도로 보여 줍니다.

[English](README.md) · [장면 연결 가이드](skills/webgl-cinematic/references/adapter.md) · [비영리 라이선스](LICENSE)

<img src="docs/preview.gif" alt="WebGL로 그린 일식과 바다에 비친 금빛 고리, 세 개의 카메라 장면" width="100%">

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

## AI에게 작업 맡기기

사용하는 AI에 맞춰 **한 가지** 방식으로 설치하세요. 터미널에서 명령을 실행하고 AI를 다시 연 뒤 아래 요청을 붙여 넣으세요. 예제 스크립트 자체에는 유료 모델 API가 필요 없습니다.

**실행 환경**  Node.js 20 이상, WebGL 2, libx264 지원 FFmpeg와 ffprobe. 사용자 장면은 createScene 모듈로 묶어야 합니다.

### 플러그인 또는 스킬 설치

**Claude Code**

```sh
claude plugin marketplace add TheIrumStudio/creative-plugins
claude plugin install webgl-cinematic@theirumstudio
```

**Codex CLI**

```sh
codex plugin marketplace add TheIrumStudio/creative-plugins
codex plugin add webgl-cinematic@theirumstudio
```

[스튜디오 마켓플레이스](https://github.com/TheIrumStudio/creative-plugins)는 클라이언트마다 처음 한 번만 추가하세요. 아래 명령은 사용하는 도구에 맞는 부분만 실행하세요.

```sh
# Google Antigravity
agy plugin install https://github.com/TheIrumStudio/webgl-cinematic

# Gemini CLI
gemini extensions install https://github.com/TheIrumStudio/webgl-cinematic --ref=v1.1.0

# GitHub Copilot CLI
copilot plugin marketplace add TheIrumStudio/creative-plugins
copilot plugin install webgl-cinematic@theirumstudio

# Cursor / Agent Skills
npx skills add TheIrumStudio/webgl-cinematic --skill webgl-cinematic -a cursor
```

다른 AI나 스킬을 선택하려면 다음 명령으로 설치 목록을 여세요. `npx skills add TheIrumStudio/webgl-cinematic` 또는 [skills/](skills/)에서 필요한 폴더 전체를 라이선스와 에셋까지 프로젝트의 `.agents/skills/` 또는 `.claude/skills/`에 복사하세요.

### 복사해서 쓸 요청문

Claude Code에서는 플러그인 명령을, Codex에서는 달러 기호가 붙은 스킬 이름을 아래 요청문 앞에 붙이세요. Gemini, Antigravity, Copilot, Cursor에서는 스킬 이름과 요청을 함께 적으세요.

**[webgl-cinematic](skills/webgl-cinematic/SKILL.md)** · Claude Code `/webgl-cinematic:webgl-cinematic` · Codex `$webgl-cinematic`

> 기본 Meridian을 1280×720, 30fps로 8초간 렌더링해 줘. ffprobe로 240프레임인지 확인하고 무음 MP4와 검수 이미지 3장을 전달해 줘.

**직접 변경하기**

> 내 로컬 Three.js 장면을 createScene(canvas)에 연결해 줘. 전체 렌더링 전에 24fps로 1초 분량을 먼저 검수해 줘.

로컬 실행 기능이 없는 채팅에서는 해당 SKILL.md를 첨부하거나 링크를 주고 “수정할 파일, 실행 명령, 검증 방법을 적고 미실행 단계는 구분해 줘”라고 요청하세요. 링크만으로 내 컴퓨터의 도구가 실행되지는 않습니다.

[다섯 스킬과 선택형 읽기 전용 MCP 안내](https://github.com/TheIrumStudio/creative-plugins) · [비영리 무료](LICENSE) · [영리 이용 전 유료 서면 계약](COMMERCIAL.md)

## 이용 조건

© 2026 The Irum Studio Co., Ltd. [비영리 목적](LICENSE)은 무료입니다. 영리 이용은 사전에 [별도 유료 서면 계약](COMMERCIAL.md)이 필요합니다. [스튜디오에 문의하기](mailto:support@theirumstudio.com)

상업 이용 문의와 이용 등록(선택): [theirumstudio.com/license](https://theirumstudio.com/license/)
