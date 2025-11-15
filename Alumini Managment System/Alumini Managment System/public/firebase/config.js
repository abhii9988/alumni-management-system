import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

const firebaseConfig = {
    apiKey: "AIzaSyBFozuidgTovWmHzf-Rly07vH1v95D5SPY",
    authDomain: "alumini-6b87a.firebaseapp.com",
    projectId: "alumini-6b87a",
    storageBucket: "alumini-6b87a.firebasestorage.app",
    messagingSenderId: "324855660682",
    appId: "1:324855660682:web:bc9fa0754ec1135f8d6d73",
    measurementId: "G-T2F1NBNMLK"
};

const app = initializeApp(firebaseConfig);

export { app };