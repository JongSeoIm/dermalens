# Android WebView 클라이언트

`android/`는 원본 프로젝트에서 사진 선택을 지원하도록 만든 Android WebView 클라이언트입니다. 웹 앱 URL은 원본 Firebase 호스팅 주소를 공개하지 않도록 제거했습니다.

## 실행

Android Studio에서 이 폴더를 열고, 실행 전 `webAppUrl` Gradle 속성에 배포한 웹 앱의 HTTPS 주소를 지정합니다.

```text
webAppUrl=https://your-web-app.example
```

설정하지 않으면 앱은 외부 페이지를 열지 않고 안내 화면을 표시합니다. 카메라와 이미지 선택 권한은 웹 페이지의 파일 입력 기능을 지원하기 위해 사용합니다.

