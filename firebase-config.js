// Firebase の設定（Firebase コンソール →「プロジェクトの設定」→「マイアプリ」に表示される firebaseConfig）
//
// このファイルは <script> で直接読み込むので、import 文は書かず、値だけを window.FIREBASE_CONFIG に入れます。
// （これらの値はページに埋め込まれる前提の公開情報なので、公開リポジトリに置いて問題ありません）
// null にすると「デモモード」で動きます（同じブラウザの複数タブの間だけで通信。動作確認用）。
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyBiq4RbDhDN5jVqvmPHPrICbhkQVqbLahA",
  authDomain: "nazotoki-atoz.firebaseapp.com",
  databaseURL: "https://nazotoki-atoz-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "nazotoki-atoz",
  storageBucket: "nazotoki-atoz.firebasestorage.app",
  messagingSenderId: "479188909621",
  appId: "1:479188909621:web:c75b557cce43d30c673b7c"
};
