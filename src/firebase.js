import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// 필수 설정 값이 누락되었거나 플레이스홀더 그대로인지 확인
const isConfigValid = 
  firebaseConfig.apiKey && 
  firebaseConfig.apiKey !== 'YOUR_API_KEY';

if (!isConfigValid) {
  console.warn(
    "⚠️ Firebase 설정이 완료되지 않았습니다. 루트 디렉토리의 .env.local 파일에 Firebase SDK 설정값을 입력해 주세요. " +
    "지금 상태에서는 Firebase 기능이 제대로 동작하지 않을 수 있습니다."
  );
}

// 초기화 (누락 시 런타임 에러 방지를 위해 Dummy Config로 초기화)
const app = initializeApp(
  isConfigValid 
    ? firebaseConfig 
    : { apiKey: "dummy-key-for-preventing-app-crash", projectId: "dummy-project-id" }
);

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
