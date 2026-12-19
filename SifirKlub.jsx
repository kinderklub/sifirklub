import React, { useState, useEffect, useRef, useCallback, useMemo, Component } from 'react';
import * as THREE from 'three';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, updateDoc, deleteField, onSnapshot } from 'firebase/firestore';

/* =========================================================================
   SIFIR KLUB — CLEAN COMPLETE SINGLE-FILE 3D UNIVERSE
   Zero placeholders • Zero nested backticks • Zero readonly mutations
   Zero emojis • All 7 Endless 3D Worlds • ErrorBoundary Protected
   Firebase Cloud Sync (Anonymous Auth + Cloud Firestore by Family Code)
   ========================================================================= */

const FOOTER_TEXT = 'Kinder Klub | All Rights Reserved';
const ADMIN_PIN = '2026';
const FAVICON_URL = 'https://imglink.cc/cdn/X35ZpOqmuE.png';

/* ---------- Firebase Configuration (Project: sifir-klub) ---------- */
const USER_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDnPw3g0kUHL4XAV0AsytkDGBJoyJLDdyM',
  authDomain: 'sifir-klub.firebaseapp.com',
  projectId: 'sifir-klub',
  storageBucket: 'sifir-klub.firebasestorage.app',
  messagingSenderId: '911284811144',
  appId: '1:911284811144:web:9362aa442e0d530e3c363d'
};

let firebaseApp = null;
let auth = null;
let db = null;
try {
  firebaseApp = initializeApp(USER_FIREBASE_CONFIG);
  auth = getAuth(firebaseApp);
  db = getFirestore(firebaseApp);
} catch (err) {
  console.error('Firebase init error:', err);
}

const appId = typeof __app_id !== 'undefined' && __app_id ? String(__app_id) : 'sifir-klub';

function sanitizeFamilyId(code) {
  return String(code || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64) || 'DEFAULT_FAMILY';
}
/* ---------- Global Styles (3D Glossy Game UI Kit + ThickGameTitle + Feedback Badges + Action Orbs) ---------- */
const GLOBAL_STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Quicksand:wght@600;700&display=swap');

:root {
  color-scheme: dark;
}

* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }

html, body, #root {
  margin: 0; padding: 0; width: 100%; min-height: 100%;
  font-family: 'Quicksand', -apple-system, BlinkMacSystemFont, sans-serif;
  background: linear-gradient(180deg, #0D224E 0%, #102B63 45%, #0A1B3F 100%);
  color: #FFFFFF;
}

.sk-game-font { font-family: 'Fredoka', 'Quicksand', sans-serif; }
.sk-touch-none { touch-action: none; user-select: none; -webkit-user-select: none; }

.sk-glass-dark {
  background: linear-gradient(180deg, rgba(16, 40, 88, 0.88) 0%, rgba(10, 26, 62, 0.9) 100%);
  border: 2px solid rgba(147, 197, 253, 0.35);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(8px);
}

.sk-gloss-card {
  background: linear-gradient(180deg, #FFFDF5 0%, #FEF3D1 100%);
  border: 4px solid #F59E0B;
  border-radius: 26px;
  box-shadow:
    0 8px 0 #B45309,
    0 18px 36px rgba(0, 0, 0, 0.42),
    inset 0 3px 0 rgba(255, 255, 255, 0.95);
  color: #3D2508;
}

.sk-gloss-inset {
  background: linear-gradient(180deg, #F7E8C3 0%, #FFF7E2 100%);
  border: 2px solid #E2B866;
  border-radius: 18px;
  box-shadow: inset 0 3px 6px rgba(120, 68, 12, 0.14);
}

.sk-candy-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-radius: 9999px;
  font-family: 'Fredoka', sans-serif;
  font-weight: 700;
  color: #FFFFFF;
  border: 2.5px solid #FFFFFF;
  cursor: pointer;
  overflow: hidden;
  transition: transform 0.1s ease, filter 0.12s ease;
  text-shadow: 0 1.5px 1px rgba(0, 0, 0, 0.25);
  -webkit-mask-image: -webkit-radial-gradient(white, black);
}
.sk-candy-btn::before {
  content: '';
  position: absolute;
  top: 2px; left: 6%; right: 6%; height: 48%;
  border-radius: 9999px 9999px 60% 60%;
  background: linear-gradient(180deg, rgba(255,255,255,0.58) 0%, rgba(255,255,255,0.22) 55%, rgba(255,255,255,0) 100%);
  pointer-events: none;
}
.sk-candy-btn:active { transform: translateY(3px) scale(0.97); }
.sk-candy-btn:disabled { opacity: 0.55; cursor: not-allowed; }

.sk-candy-green {
  background: linear-gradient(180deg, #5CE136 0%, #22C55E 58%, #16A34A 100%);
  box-shadow: 0 4px 0 #14532D, 0 5px 8px rgba(0, 0, 0, 0.16), inset 0 -3px 0 rgba(0, 0, 0, 0.16);
}
.sk-candy-blue {
  background: linear-gradient(180deg, #60A5FA 0%, #2563EB 58%, #1D4ED8 100%);
  box-shadow: 0 4px 0 #1E3A8A, 0 5px 8px rgba(0, 0, 0, 0.16), inset 0 -3px 0 rgba(0, 0, 0, 0.16);
}
.sk-candy-gold {
  background: linear-gradient(180deg, #FEF08A 0%, #F59E0B 60%, #D97706 100%);
  box-shadow: 0 4px 0 #92400E, 0 5px 8px rgba(0, 0, 0, 0.16), inset 0 -3px 0 rgba(120, 53, 15, 0.18);
  color: #451A03;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.65);
}
.sk-candy-red {
  background: linear-gradient(180deg, #FB7185 0%, #EF4444 58%, #DC2626 100%);
  box-shadow: 0 4px 0 #7F1D1D, 0 5px 8px rgba(0, 0, 0, 0.16), inset 0 -3px 0 rgba(0, 0, 0, 0.16);
}
.sk-candy-purple {
  background: linear-gradient(180deg, #C084FC 0%, #9333EA 58%, #7E22CE 100%);
  box-shadow: 0 4px 0 #4C1D95, 0 5px 8px rgba(0, 0, 0, 0.16), inset 0 -3px 0 rgba(0, 0, 0, 0.16);
}
.sk-candy-navy {
  background: linear-gradient(180deg, #334E88 0%, #1E3A8A 58%, #142A63 100%);
  box-shadow: 0 4px 0 #091638, 0 5px 8px rgba(0, 0, 0, 0.16), inset 0 -3px 0 rgba(0, 0, 0, 0.2);
}

.sk-ribbon {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px 26px;
  border-radius: 9999px;
  font-family: 'Fredoka', sans-serif;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #FFFFFF;
  border: 3px solid #FFFFFF;
  overflow: hidden;
  text-shadow: 0 2px 2px rgba(0, 0, 0, 0.32);
  box-shadow: 0 5px 0 rgba(0, 0, 0, 0.28), 0 10px 20px rgba(0, 0, 0, 0.32), inset 0 -3px 0 rgba(0, 0, 0, 0.16);
}
.sk-ribbon::before {
  content: '';
  position: absolute;
  top: 2px; left: 6%; right: 6%; height: 46%;
  border-radius: 9999px 9999px 60% 60%;
  background: linear-gradient(180deg, rgba(255,255,255,0.62) 0%, rgba(255,255,255,0.14) 70%, rgba(255,255,255,0) 100%);
  pointer-events: none;
}
.sk-ribbon-gold { background: linear-gradient(180deg, #FEF08A 0%, #F59E0B 58%, #D97706 100%); color: #451A03; text-shadow: 0 1px 0 rgba(255,255,255,0.7); }
.sk-ribbon-blue { background: linear-gradient(180deg, #60A5FA 0%, #2563EB 58%, #1D4ED8 100%); }
.sk-ribbon-red { background: linear-gradient(180deg, #FB7185 0%, #EF4444 58%, #B91C1C 100%); }
.sk-ribbon-purple { background: linear-gradient(180deg, #D8B4FE 0%, #9333EA 58%, #6B21A8 100%); }
.sk-ribbon-green { background: linear-gradient(180deg, #86EFAC 0%, #22C55E 56%, #15803D 100%); }

@keyframes skBadgePop {
  0% { transform: scale(0.7) translateY(8px); opacity: 0; }
  60% { transform: scale(1.06) translateY(-2px); opacity: 1; }
  100% { transform: scale(1) translateY(0); opacity: 1; }
}
.sk-feedback-3d {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 8px 20px 8px 10px;
  border-radius: 9999px;
  border: 3.5px solid #FFFFFF;
  font-family: 'Fredoka', sans-serif;
  font-weight: 700;
  color: #FFFFFF;
  overflow: visible;
  animation: skBadgePop 0.28s cubic-bezier(0.22, 1.4, 0.36, 1) both;
}
.sk-feedback-sheen {
  position: absolute;
  top: 2px; left: 5%; right: 5%; height: 46%;
  border-radius: 9999px 9999px 60% 60%;
  background: linear-gradient(180deg, rgba(255,255,255,0.68) 0%, rgba(255,255,255,0.16) 65%, rgba(255,255,255,0) 100%);
  pointer-events: none;
}
.sk-feedback-ok {
  background: linear-gradient(180deg, #86EFAC 0%, #22C55E 48%, #15803D 100%);
  box-shadow:
    0 5px 0 #14532D,
    0 10px 24px rgba(34, 197, 94, 0.48),
    0 0 0 2px rgba(250, 204, 21, 0.85),
    inset 0 2px 2px rgba(255, 255, 255, 0.8),
    inset 0 -4px 4px rgba(5, 46, 22, 0.32);
  text-shadow: 0 2px 1px rgba(5, 46, 22, 0.55);
}
.sk-feedback-err {
  background: linear-gradient(180deg, #FDA4AF 0%, #EF4444 50%, #B91C1C 100%);
  box-shadow:
    0 5px 0 #7F1D1D,
    0 10px 22px rgba(239, 68, 68, 0.42),
    0 0 0 2px rgba(254, 202, 202, 0.72),
    inset 0 2px 2px rgba(255, 255, 255, 0.75),
    inset 0 -4px 4px rgba(69, 10, 10, 0.32);
  text-shadow: 0 2px 1px rgba(69, 10, 10, 0.55);
}
.sk-feedback-medal {
  position: relative;
  z-index: 2;
  width: 34px; height: 34px;
  border-radius: 9999px;
  border: 2.5px solid #FFFFFF;
  background: linear-gradient(180deg, #FFF7B2 0%, #FACC15 55%, #D97706 100%);
  box-shadow: 0 3px 0 #92400E, inset 0 2px 2px rgba(255,255,255,0.9);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.sk-action-orb {
  position: relative;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  border: 3px solid #FFFFFF;
  color: #FFFFFF;
  font-family: 'Fredoka', sans-serif;
  font-weight: 700;
  overflow: hidden;
  cursor: pointer;
  text-shadow: 0 2px 2px rgba(0,0,0,0.45);
  transition: transform 0.08s ease;
}
.sk-action-orb::before {
  content: '';
  position: absolute;
  top: 4px; left: 16%; right: 16%; height: 42%;
  border-radius: 9999px;
  background: linear-gradient(180deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.06) 100%);
  pointer-events: none;
}
.sk-action-orb:active { transform: translateY(3px) scale(0.95); }

.sk-close-orb {
  width: 36px; height: 36px; border-radius: 9999px;
  border: 3px solid #FFFFFF;
  background: linear-gradient(180deg, #FB7185 0%, #EF4444 55%, #B91C1C 100%);
  box-shadow: 0 4px 0 #7F1D1D, 0 6px 12px rgba(0,0,0,0.35);
  color: #FFFFFF; font-family: 'Fredoka', sans-serif; font-weight: 700; font-size: 18px;
  display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
}
.sk-close-orb:active { transform: translateY(2px); }

@keyframes skHeartPulse {
  0%, 100% { transform: scale(1); filter: drop-shadow(0 0 6px rgba(255, 23, 68, 0.72)); }
  50% { transform: scale(1.12); filter: drop-shadow(0 0 12px rgba(255, 77, 125, 0.96)); }
}
.sk-heart-pulse { animation: skHeartPulse 1.35s ease-in-out infinite; }
.sk-heart-low { animation: skHeartPulse 0.65s ease-in-out infinite; }

@keyframes skPopIn {
  0% { transform: scale(0.84) translateY(12px); opacity: 0; }
  100% { transform: scale(1) translateY(0); opacity: 1; }
}
.sk-pop-in { animation: skPopIn 0.24s cubic-bezier(0.22, 1.35, 0.36, 1) both; }

@keyframes skTwinkle {
  0%, 100% { opacity: 0.25; transform: scale(0.75) rotate(0deg); }
  50% { opacity: 1; transform: scale(1.2) rotate(18deg); }
}
.sk-twinkle { animation: skTwinkle 1.8s ease-in-out infinite; }

@keyframes skEqBounce {
  0%, 100% { height: 5px; }
  50% { height: 14px; }
}
.sk-eq-bar { width: 3px; border-radius: 2px; background: #FFFFFF; animation: skEqBounce 0.7s ease-in-out infinite; }

@keyframes skConfettiFall {
  0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
  100% { transform: translateY(180px) rotate(360deg); opacity: 0; }
}
.sk-confetti { animation: skConfettiFall 2.2s linear infinite; }

.sk-3d-stage-frame {
  background: linear-gradient(145deg, #FEF08A 0%, #F59E0B 38%, #B45309 75%, #FDE047 100%);
  padding: 5px;
  border-radius: 24px;
  box-shadow:
    0 8px 0 #78350F,
    0 18px 34px rgba(0, 0, 0, 0.45),
    inset 0 2px 2px rgba(255, 255, 255, 0.9);
}
.sk-3d-stage-inner {
  border-radius: 19px;
  overflow: hidden;
  background: radial-gradient(circle at 50% 25%, #1D4ED8 0%, #0F2353 58%, #07122B 100%);
  box-shadow: inset 0 6px 20px rgba(0, 0, 0, 0.55);
}
.sk-3d-tile {
  position: relative;
  border-radius: 20px;
  border: 2.5px solid #FFFFFF;
  background: linear-gradient(180deg, #FFFFFF 0%, #FFF7E0 62%, #FDE68A 100%);
  box-shadow:
    0 5px 0 #D97706,
    0 9px 16px rgba(69, 26, 3, 0.22),
    inset 0 2px 0 rgba(255, 255, 255, 0.95);
  color: #3D2508;
  overflow: hidden;
  transition: transform 0.12s ease, box-shadow 0.12s ease;
  cursor: pointer;
}
.sk-3d-tile::before {
  content: '';
  position: absolute;
  top: 2px; left: 5%; right: 5%; height: 42%;
  border-radius: 14px 14px 60% 60%;
  background: linear-gradient(180deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.08) 100%);
  pointer-events: none;
}
.sk-3d-tile:active {
  transform: translateY(3px) scale(0.98);
  box-shadow: 0 2px 0 #D97706, 0 4px 8px rgba(69, 26, 3, 0.22);
}
.sk-3d-tile-gold {
  background: linear-gradient(180deg, #FEF9C3 0%, #FACC15 55%, #F59E0B 100%);
  box-shadow:
    0 5px 0 #92400E,
    0 0 18px rgba(250, 204, 21, 0.55),
    inset 0 2px 0 rgba(255, 255, 255, 0.95);
  color: #451A03;
}
.sk-3d-tile-blue {
  background: linear-gradient(180deg, #60A5FA 0%, #2563EB 58%, #1D4ED8 100%);
  box-shadow:
    0 5px 0 #1E3A8A,
    0 9px 16px rgba(30, 58, 138, 0.35),
    inset 0 2px 0 rgba(255, 255, 255, 0.55);
  color: #FFFFFF;
}
.sk-3d-tile-green {
  background: linear-gradient(180deg, #86EFAC 0%, #22C55E 56%, #15803D 100%);
  box-shadow:
    0 5px 0 #14532D,
    0 9px 16px rgba(20, 83, 45, 0.35),
    inset 0 2px 0 rgba(255, 255, 255, 0.55);
  color: #FFFFFF;
}
.sk-3d-tile-red {
  background: linear-gradient(180deg, #FDA4AF 0%, #EF4444 56%, #B91C1C 100%);
  box-shadow:
    0 5px 0 #7F1D1D,
    0 9px 16px rgba(185, 28, 28, 0.35),
    inset 0 2px 0 rgba(255, 255, 255, 0.55);
  color: #FFFFFF;
}
.sk-3d-tile-navy {
  background: linear-gradient(180deg, #334E88 0%, #1E3A8A 58%, #0F2353 100%);
  box-shadow:
    0 5px 0 #091638,
    0 9px 16px rgba(0, 0, 0, 0.3),
    inset 0 2px 0 rgba(255, 255, 255, 0.28);
  color: #FEF9C3;
}
.sk-3d-matrix-cell {
  border-radius: 9px;
  font-family: 'Fredoka', sans-serif;
  font-weight: 700;
  border: 1.5px solid rgba(255, 255, 255, 0.85);
  box-shadow: 0 2.5px 0 rgba(120, 53, 15, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.8);
  transition: transform 0.08s ease;
  cursor: pointer;
}
.sk-3d-matrix-cell:active { transform: translateY(2px); }
.sk-gloss-pill-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  border: 2px solid #FFFFFF;
  font-family: 'Fredoka', sans-serif;
  font-weight: 700;
  box-shadow: 0 3px 0 rgba(15, 23, 42, 0.22), inset 0 1.5px 0 rgba(255, 255, 255, 0.75);
}

@keyframes skFloatOrb {
  0%, 100% { transform: translateY(0px) translateX(0px) scale(1); }
  50% { transform: translateY(-9px) translateX(3px) scale(1.03); }
}
.sk-float-orb { animation: skFloatOrb 2.8s ease-in-out infinite; }

@keyframes skShakeX {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-7px); }
  40% { transform: translateX(7px); }
  60% { transform: translateX(-5px); }
  80% { transform: translateX(5px); }
}
.sk-shake-x { animation: skShakeX 0.38s ease-in-out; }

@keyframes skStampSlam {
  0% { transform: scale(2.1) rotate(-18deg); opacity: 0; }
  65% { transform: scale(0.94) rotate(-8deg); opacity: 1; }
  100% { transform: scale(1) rotate(-10deg); opacity: 1; }
}
.sk-stamp-slam { animation: skStampSlam 0.22s cubic-bezier(0.2, 1.3, 0.4, 1) both; }

@keyframes skFeverGlow {
  0%, 100% { box-shadow: 0 0 0 3px rgba(250, 204, 21, 0.55), 0 0 22px rgba(249, 115, 22, 0.45); }
  50% { box-shadow: 0 0 0 5px rgba(254, 240, 138, 0.9), 0 0 34px rgba(239, 68, 68, 0.75); }
}
.sk-fever-glow { animation: skFeverGlow 0.9s ease-in-out infinite; }

.sk-orb-bubble {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  border: 3px solid rgba(255, 255, 255, 0.92);
  font-family: 'Fredoka', sans-serif;
  font-weight: 700;
  color: #FFFFFF;
  text-shadow: 0 2px 3px rgba(15, 23, 42, 0.45);
  box-shadow: 0 7px 0 rgba(15, 23, 42, 0.28), 0 12px 22px rgba(0, 0, 0, 0.35), inset 0 -5px 8px rgba(0, 0, 0, 0.24);
  transition: transform 0.14s ease, opacity 0.2s ease;
  cursor: pointer;
}
.sk-orb-bubble::before {
  content: '';
  position: absolute;
  top: 10%; left: 18%; width: 42%; height: 24%;
  border-radius: 9999px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0) 100%);
  transform: rotate(-18deg);
  pointer-events: none;
}
.sk-orb-bubble:active { transform: scale(0.92); }
`;

/* ---------- Core Data Catalogs ---------- */
const WORLDS = [
  {
    id: 'dash',
    name: 'Dash World',
    genreEn: 'Endless Sky Obby Adventure',
    genreBm: 'Pengembaraan Langit Tanpa Had',
    descEn: 'Floating sky islands, moving lifts, hurdles, sweepers, spring pads, diamond rings & Tier Gate rewards!',
    descBm: 'Pulau langit terapung, lif bergerak, halangan, pemutar, pad spring, berlian & ganjaran Tier Gerbang!',
    accent: '#2563EB', dot: '#60A5FA',
    islandPos: [-7.4, 0.2, 1.4], landPos: [-7.4, 0.85, 2.7], music: 'upbeat'
  },
  {
    id: 'build',
    name: 'Build City',
    genreEn: 'Endless Cozy Village Tycoon',
    genreBm: 'Kampung Cozy Tanpa Had',
    descEn: 'Split village avenue, windmill, Ferris wheel, koi ponds & endless buildable plots!',
    descBm: 'Jalan kampung kemas, kincir angin, roda Ferris, kolam koi & tapak binaan tanpa had!',
    accent: '#F59E0B', dot: '#FBBF24',
    islandPos: [0, 0.35, 3.6], landPos: [0, 0.98, 4.9], music: 'cozy'
  },
  {
    id: 'treasure',
    name: 'Treasure Quest',
    genreEn: 'Endless Island Archipelago',
    genreBm: 'Kepulauan Harta Tanpa Had',
    descEn: 'Infinite themed islands, arched bridges, solid chests, coin trails & Tier vault rewards every 4 chests!',
    descBm: 'Pulau bertema tanpa had, jambatan kayu, peti pepejal, syiling & ganjaran Tier setiap 4 peti!',
    accent: '#EAB308', dot: '#FACC15',
    islandPos: [7.4, 0.2, 1.4], landPos: [7.4, 0.85, 2.7], music: 'cozy'
  },
  {
    id: 'speed',
    name: 'Speed Circuit',
    genreEn: 'Straight & Curved Sky Racing',
    genreBm: 'Lumba Langit Lurus & Selekoh',
    descEn: '6 vehicles x 9 colors, 4 AI rivals, rainbow neon tunnels, Free Play & 2:00 Time Race!',
    descBm: '6 kenderaan x 9 warna, 4 pencabar AI, terowong pelangi, Free Play & Time Race 2:00!',
    accent: '#8B5CF6', dot: '#A78BFA',
    islandPos: [5.6, 0.8, -5.8], landPos: [5.6, 1.45, -4.45], music: 'upbeat'
  },
  {
    id: 'pet',
    name: 'Pet Paradise',
    genreEn: 'Endless Park, Playground & Pet Houses',
    genreBm: 'Taman, Playground & Rumah Haiwan Tanpa Had',
    descEn: 'Endless gardens, bouncy playground, koi ponds, wild pets & cozy Pet Houses to store rescued squads!',
    descBm: 'Taman tanpa had, playground trampolin, kolam koi & Pet House untuk simpan haiwan yang diselamatkan!',
    accent: '#10B981', dot: '#34D399',
    islandPos: [-5.6, 0.8, -5.8], landPos: [-5.6, 1.45, -4.45], music: 'cozy'
  },
  {
    id: 'academy',
    name: 'Number Academy',
    genreEn: 'Endless Ninjago Dojo & Boss',
    genreBm: 'Dojo (Dewan Pagoda) Ninjago & Boss',
    descEn: 'Follow the golden arrow to 5 Pagoda Dojos (training halls), defeat Master Axiom & explore endless shrines!',
    descBm: 'Ikut anak panah emas ke 5 Dojo (Dewan Pagoda Latihan), kalahkan Master Axiom & teroka kuil tanpa had!',
    accent: '#EF4444', dot: '#F87171',
    islandPos: [0, 1.35, -7.8], landPos: [0, 1.95, -6.0], music: 'upbeat'
  },
  {
    id: 'shadow',
    name: 'Shadow Realm',
    genreEn: 'Endless Fantasy Magic World',
    genreBm: 'Dunia Sihir & Pertarungan Tanpa Had',
    descEn: '9 evil villains & Boss waves, glowing 3D Love hearts, Minecraft sword, CAST/+MAGIC, cages & Armory!',
    descBm: '9 penjahat & Wave Boss, nyawa hati 3D bercahaya, pedang Minecraft, CAST/+MAGIC, sangkar & Armory!',
    accent: '#9333EA', dot: '#C084FC',
    islandPos: [0, 2.3, -13.0], landPos: [0, 2.9, -11.4], music: 'shadow'
  }
];

const HOW_TO_PLAY = {
  dash: {
    goalEn: 'Cross endless sky islands, ride lifts, dodge obstacles, and unlock Math Gates every 5 gates for Tier Bonuses!',
    goalBm: 'Lintasi pulau langit tanpa had, naiki lif, elak halangan & buka Gerbang Sifir setiap 5 gerbang untuk Bonus Tier!',
    stepsEn: ['Use the joystick (or WASD / Arrows) to move and JUMP to clear gaps & red-white hurdles.', 'Hop onto moving blue bridges and vertical yellow lifts to ride across sky chasms.', 'Step on green spring pads to soar through arcs of glowing star coins & diamond rings.', 'Solve Math Gates to earn Coins & XP — every 5 gates triggers a huge Tier Bonus!'],
    stepsBm: ['Guna joystick (atau WASD / anak panah) untuk bergerak dan JUMP melompat jurang serta halangan.', 'Naik jambatan biru bergerak & lif kuning menegak untuk merentas ruang langit.', 'Pijak pad spring hijau untuk melambung ke arka syiling bintang & gelang berlian.', 'Selesaikan Gerbang Sifir untuk Syiling & XP — setiap 5 gerbang beri Bonus Tier besar!'],
    tipEn: 'Wrong answers keep you moving forward smoothly with 0 XP penalty — no getting stuck!',
    tipBm: 'Jawapan salah tetap membolehkan anda terus berjalan dengan 0 XP — tiada sekatan!'
  },
  build: {
    goalEn: 'Gather materials by solving multiplication quests and construct iconic village buildings across endless lands!',
    goalBm: 'Kumpul bahan binaan melalui soalan sifir dan bina bangunan kampung ikonik di tanah tanpa had!',
    stepsEn: ['Explore the cozy valley around the split road, windmill, ponds, and Ferris wheel.', 'Tap +Materials anytime to answer a quick multiplication challenge for Wood, Bricks, Glass & Metal.', 'Walk to a glowing golden beacon plot and tap Build, or tap Build Here anywhere!', 'Open Blueprints to pick from 16 unique 3D building styles!'],
    stepsBm: ['Teroka lembah kampung di sekitar jalan utama, kincir angin, kolam & roda Ferris.', 'Tekan +Materials bila-bila masa untuk jawab soalan sifir bagi mendapatkan Kayu, Bata, Kaca & Logam.', 'Pergi ke tapak pancaran emas dan tekan Build, atau tekan Bina Sini di mana-mana sahaja!', 'Buka Blueprints untuk pilih daripada 16 reka bentuk bangunan 3D unik!'],
    tipEn: 'There is no hill blocking the starter road — roam freely beyond town into endless greenery!',
    tipBm: 'Tiada lagi bukit menghalang jalan — bebas meneroka jauh ke luar kampung!'
  },
  treasure: {
    goalEn: 'Sail onward forever across infinite islands, collect coins & diamond rings, and unlock Tier Vault bonuses every 4 chests!',
    goalBm: 'Jelajah kepulauan tanpa had, kumpul syiling & berlian, serta buka bonus Tier setiap 4 peti!',
    stepsEn: ['Follow the floating golden arrow and light beam to the next solid Treasure Chest.', 'Cross wooden lantern bridges to reach infinite biomes (Beach, Jungle, Ruins, Sanctum, Coral & Temple).', 'Tap the golden Unlock button near each chest to solve a riddle and claim loot.', 'Every 4 chests completes a Treasure Tier for huge bonus Coins, XP & Diamonds!'],
    stepsBm: ['Ikut anak panah emas terapung & pancaran cahaya ke Peti Harta pepejal seterusnya.', 'Lintasi jambatan kayu berlampu ke biom tanpa had (Pantai, Hutan, Runtuhan, Sanctum, Karang & Kuil).', 'Tekan butang emas Unlock dekat peti untuk jawab teka-teki & ambil ganjaran.', 'Setiap 4 peti melengkapkan 1 Tier Harta dengan bonus besar Syiling, XP & Berlian!'],
    tipEn: 'No dead end at 4/4 — keep crossing bridges for Tier 2, Tier 3 and beyond!',
    tipBm: 'Tiada jalan mati pada 4/4 — teruskan perjalanan untuk Tier 2, Tier 3 dan seterusnya!'
  },
  speed: {
    goalEn: 'Customize your dream ride, outrace 4 AI rivals, hit Math Gates, and dominate Free Play or 2:00 Time Race!',
    goalBm: 'Ubah suai kenderaan idaman, pintas 4 pencabar AI, melepasi Gerbang Sifir & menang Time Race 2:00!',
    stepsEn: ['Tap Garage to pick F1 Racer, Car, Motor, Lorry, Truck, or Tank in 9 glossy colors.', 'Choose Free Play (endless) or Time Race (exact 2:00 countdown to Game Over rank podium).', 'Steer with Left/Right arrows, hold GAS, tap BRAKE, and unleash TURBO when Nitro charges.', 'Correct Math Gates grant +12 Coins & +25% Nitro so you overtake all 4 rivals!'],
    stepsBm: ['Tekan Garage untuk pilih F1 Racer, Car, Motor, Lorry, Truck, atau Tank dengan 9 warna berkilat.', 'Pilih Free Play (tanpa had) atau Time Race (tepat 2:00 ke papan penamat Game Over).', 'Kawal kiri/kanan, tekan GAS, BRAKE, dan pecut dengan TURBO apabila Nitro penuh.', 'Jawapan betul di Gerbang Sifir beri +12 Syiling & +25% Nitro untuk memintas 4 pencabar!'],
    tipEn: 'In Time Race the clock strictly counts down from 2:00 to 0:00 — stay in #1!',
    tipBm: 'Dalam Time Race masa turun tepat dari 2:00 ke 0:00 — kejar kedudukan #1!'
  },
  pet: {
    goalEn: 'Rescue wild pets across endless parks and tuck them safely inside ANY Pet House for Sanctuary Tier rewards!',
    goalBm: 'Selamatkan haiwan liar di taman tanpa had dan simpan di mana-mana Pet House untuk ganjaran Tier!',
    stepsEn: ['Explore endless Gardens, bouncy Playgrounds (step on green trampolines!), and animated Koi Fish Ponds.', 'Walk near glowing wild pets and tap Rescue to add them to your following squad.', 'Walk to ANY glowing green ring in front of a Pet House to store pets (or bring them back out).', 'Earn +20C & +15 XP per pet housed first time, plus big Tier bonuses every 3 housed!'],
    stepsBm: ['Teroka Taman Bunga, Playground trampolin & Kolam Ikan Koi berenang tanpa had.', 'Dekati haiwan liar bercahaya dan tekan Rescue untuk tambah ke kumpulan anda.', 'Pergi ke mana-mana gelang hijau depan Pet House untuk simpan haiwan (atau bawa keluar semula).', 'Terima +20C & +15 XP bagi rumah pertama setiap haiwan serta bonus Tier setiap 3 haiwan disimpan!'],
    tipEn: 'Stored pets stay visibly outside their Pet House yard whenever you pass by!',
    tipBm: 'Haiwan yang disimpan akan kelihatan bermain di halaman Pet House tersebut!'
  },
  academy: {
    goalEn: 'Conquer all 5 Pagoda Dojos (Ninjago-style Training Halls), defeat Master Axiom, and explore endless bamboo shrines!',
    goalBm: 'Takluki kesemua 5 Dojo (Dewan Pagoda Latihan ala Ninjago), kalahkan Master Axiom & teroka kuil buluh!',
    stepsEn: ['Dojos are the 5 colorful Pagoda Training Halls surrounding the red Torii courtyard.', 'Follow the golden arrow above your head (or tap Map / Guide -> Go to teleport!).', 'Clear 5/5 Dojos so your arrow turns red pointing to Master Axiom for the 3-round Boss duel.', 'Collect Golden Energy Rings along the Torii avenue and outer bamboo shrines!'],
    stepsBm: ['Dojo ialah 5 Dewan Pagoda Latihan berwarna-warni di sekeliling halaman Gerbang Torii merah.', 'Ikut anak panah emas di atas kepala (atau tekan Peta / Panduan -> Pergi untuk teleport!).', 'Siapkan 5/5 Dojo supaya anak panah bertukar merah ke Master Axiom untuk pertarungan 3 pusingan.', 'Kumpul Cincin Tenaga Emas di laluan Torii dan kuil buluh luar!'],
    tipEn: 'Use Map / Guide anytime if you want to jump straight to any Dojo!',
    tipBm: 'Guna Peta / Panduan bila-bila masa jika mahu terus ke mana-mana Dojo!'
  },
  shadow: {
    goalEn: 'Defeat 9 types of evil villains & Boss waves, guard your glowing 3D Love hearts, rescue caged pets & upgrade at Armory!',
    goalBm: 'Kalahkan 9 jenis penjahat & Wave Boss, jaga hati 3D bercahaya, selamatkan haiwan & naik taraf di Armory!',
    stepsEn: ['Tap SLASH to swing your glowing Minecraft voxel sword with crescent energy arcs.', 'Tap CAST to fire dual cyan auto-aimed magic beams (costs 20 MP).', 'Tap +MAGIC whenever your hearts/MP drop — a correct answer refills MP & restores +2 hearts!', 'Grab dropped glowing 3D hearts after defeating villains and visit Armory for stronger gear!'],
    stepsBm: ['Tekan SLASH untuk melibas pedang voxel Minecraft bercahaya dengan gelombang tenaga.', 'Tekan CAST untuk menembak pancaran sihir biru berganda ke arah penjahat (guna 20 MP).', 'Tekan +MAGIC bila hati/MP rendah — jawapan betul isi penuh MP & pulih +2 hati!', 'Kutip hati 3D bercahaya yang jatuh daripada penjahat & buka Armory untuk kelengkapan lebih kuat!'],
    tipEn: 'Every 3rd wave spawns the towering Dark Overlord Boss with 5 Royal Hearts!',
    tipBm: 'Setiap Wave ke-3 memunculkan Raja Kegelapan (Dark Overlord Boss) dengan 5 Hati Emas-Delima!'
  }
};

const PRACTICE_MODES = [
  {
    id: 'quick', name: 'Quick Match', nameBm: 'Padanan Kilat',
    tagEn: 'PAIR LINK BOARD', tagBm: 'PAPAN PADANAN',
    descEn: 'Link 5 equations to golden answers per round across 2 cosmic boards!',
    descBm: 'Padankan 5 soalan dengan jawapan emas sepusingan dalam 2 papan kosmik!',
    type: 'standard', count: 10, accent: '#2563EB', icon: 'link',
    panelBg: 'linear-gradient(160deg, #1E3A8A 0%, #0F2353 60%, #172554 100%)',
    ribbon: 'sk-ribbon-blue'
  },
  {
    id: 'hunt', name: 'Number Hunt', nameBm: 'Buru Nombor',
    tagEn: 'FLOATING ORB FIELD', tagBm: 'MEDAN BUIH TERAPUNG',
    descEn: 'Spot and pop the floating glossy target orb among drifting decoys!',
    descBm: 'Cari dan pecahkan buih jawapan yang betul di kalangan umpan terapung!',
    type: 'standard', count: 10, accent: '#10B981', icon: 'star',
    panelBg: 'linear-gradient(160deg, #065F46 0%, #064E3B 55%, #0F766E 100%)',
    ribbon: 'sk-ribbon-green'
  },
  {
    id: 'missing', name: 'Missing Factor', nameBm: 'Faktor Hilang',
    tagEn: 'BALANCE SCALE VAULT', tagBm: 'PENIMBANG KUBU EMAS',
    descEn: 'Dial 1–12 onto the brass balance scale to level it and crack 10 vaults!',
    descBm: 'Pilih 1–12 pada penimbang emas untuk seimbangkan dan buka 10 kubu!',
    type: 'missing', count: 10, accent: '#F59E0B', icon: 'shield',
    panelBg: 'linear-gradient(160deg, #92400E 0%, #78350F 55%, #451A03 100%)',
    ribbon: 'sk-ribbon-gold'
  },
  {
    id: 'tf', name: 'True or False', nameBm: 'Betul atau Salah',
    tagEn: 'SWIPE JUDGE DECK', tagBm: 'LERET KAD HAKIM',
    descEn: 'Swipe cards LEFT for False or RIGHT for True — build huge stamp streaks!',
    descBm: 'Leret kad ke KIRI (Salah) atau KANAN (Betul) untuk bina streak!',
    type: 'tf', count: 12, accent: '#8B5CF6', icon: 'practice',
    panelBg: 'linear-gradient(160deg, #581C87 0%, #3B0764 60%, #1E1B4B 100%)',
    ribbon: 'sk-ribbon-purple'
  },
  {
    id: 'speed', name: 'Speed Challenge', nameBm: 'Cabaran Laju',
    tagEn: '60s TURBO BLITZ', tagBm: 'BLITZ TURBO 60s',
    descEn: 'Beat the 60s speedometer ring with rapid-fire neon pads & 2× fever bonuses!',
    descBm: 'Pecut lawan jam 60 saat dengan pad neon pantas & bonus fever 2×!',
    type: 'standard', count: 15, accent: '#EF4444', icon: 'bolt',
    panelBg: 'linear-gradient(160deg, #991B1B 0%, #450A0A 60%, #1E1B4B 100%)',
    ribbon: 'sk-ribbon-red'
  },
  {
    id: 'mixed', name: 'Mixed Mastery', nameBm: 'Penguasaan Campuran',
    tagEn: 'ISLAND TRAIL MAP', tagBm: 'PETA LALUAN PULAU',
    descEn: 'Hop across 12 island stones: quizzes, missing keys, T/F & story keypads!',
    descBm: 'Lompat 12 batu pulau: kuiz, kunci hilang, betul/salah & keypad cerita!',
    type: 'mixed', count: 12, accent: '#06B6D4', icon: 'table',
    panelBg: 'linear-gradient(160deg, #155E75 0%, #0E7490 55%, #0F2353 100%)',
    ribbon: 'sk-ribbon-blue'
  }
];

const AVATAR_CHARACTERS = [
  { id: 'boy', label: 'Boy', color: '#60A5FA' },
  { id: 'girl', label: 'Girl', color: '#F472B6' },
  { id: 'lion', label: 'Lion', color: '#F59E0B' },
  { id: 'cat', label: 'Cat', color: '#F8FAFC' },
  { id: 'tiger', label: 'Tiger', color: '#FB923C' },
  { id: 'elephant', label: 'Elephant', color: '#94A3B8' },
  { id: 'mouse', label: 'Mouse', color: '#CBD5E1' },
  { id: 'dog', label: 'Dog', color: '#D97706' },
  { id: 'rabbit', label: 'Rabbit', color: '#FDA4AF' }
];

const SKIN_TONES = [
  { id: 'fair', label: 'Fair', hex: 0xfad7c0, dot: '#FAD7C0' },
  { id: 'peach', label: 'Peach', hex: 0xf1c27d, dot: '#F1C27D' },
  { id: 'warm', label: 'Warm', hex: 0xe0ac69, dot: '#E0AC69' },
  { id: 'honey', label: 'Honey', hex: 0xc68642, dot: '#C68642' },
  { id: 'bronze', label: 'Bronze', hex: 0x9c6239, dot: '#9C6239' },
  { id: 'deep', label: 'Deep', hex: 0x6b4226, dot: '#6B4226' }
];

const SHIRT_COLORS = [
  { id: 'hero', label: 'Hero Blue', hex: 0x2563eb, dot: '#2563EB', cost: 0 },
  { id: 'emerald', label: 'Emerald', hex: 0x10b981, dot: '#10B981', cost: 0 },
  { id: 'coral', label: 'Coral Fire', hex: 0xf43f5e, dot: '#F43F5E', cost: 25 },
  { id: 'gold', label: 'Royal Gold', hex: 0xf59e0b, dot: '#F59E0B', cost: 35 },
  { id: 'pink', label: 'Bubble Pink', hex: 0xec4899, dot: '#EC4899', cost: 0 },
  { id: 'purple', label: 'Galaxy Purple', hex: 0x8b5cf6, dot: '#8B5CF6', cost: 20 },
  { id: 'orange', label: 'Sunset Orange', hex: 0xf97316, dot: '#F97316', cost: 0 },
  { id: 'cyan', label: 'Ocean Cyan', hex: 0x06b6d4, dot: '#06B6D4', cost: 20 },
  { id: 'white', label: 'Cloud White', hex: 0xf8fafc, dot: '#F8FAFC', cost: 0 },
  { id: 'black', label: 'Shadow Black', hex: 0x1e293b, dot: '#1E293B', cost: 30 }
];

const HAIR_COLORS = [
  { id: 'navy', label: 'Navy', hex: 0x0f172a, dot: '#0F172A' },
  { id: 'chestnut', label: 'Chestnut', hex: 0x6b3e26, dot: '#6B3E26' },
  { id: 'sky', label: 'Sky Dye', hex: 0x38bdf8, dot: '#38BDF8' },
  { id: 'amethyst', label: 'Amethyst', hex: 0x9333ea, dot: '#9333EA' }
];

const SHOE_COLORS = [
  { id: 'orange', label: 'Orange', hex: 0xea580c, dot: '#EA580C', cost: 0 },
  { id: 'gold', label: 'Gold', hex: 0xfacc15, dot: '#FACC15', cost: 15 },
  { id: 'aqua', label: 'Aqua', hex: 0x06b6d4, dot: '#06B6D4', cost: 20 }
];

const COMPANIONS = [
  {
    id: 'sunny_cub',
    label: 'Sunny Cub',
    color: 0xfacc15,
    dot: '#FACC15',
    cost: 0,
    descEn: 'Glowing golden cub with cute wings',
    descBm: 'Anak emas bercahaya bersayap comel'
  },
  {
    id: 'mint_bot',
    label: 'Mint Bot',
    color: 0x34d399,
    dot: '#34D399',
    cost: 40,
    descEn: 'Floating LED robot with glowing visor',
    descBm: 'Robot LED terapung dengan visor bercahaya'
  },
  {
    id: 'star_orb',
    label: 'Star Orb',
    color: 0xa78bfa,
    dot: '#A78BFA',
    cost: 80,
    descEn: 'Cosmic sphere with gold star wings',
    descBm: 'Sfera kosmik bersayap bintang emas'
  },
  {
    id: 'frost_fox',
    label: 'Frost Fox',
    color: 0x38bdf8,
    dot: '#38BDF8',
    cost: 130,
    descEn: 'Crystal ice fox with fluffy tail',
    descBm: 'Musang ais kristal berekor gebu'
  },
  {
    id: 'nova_phoenix',
    label: 'Nova Phoenix',
    color: 0xfb7185,
    dot: '#FB7185',
    cost: 200,
    descEn: 'Radiant firebird with glowing crest',
    descBm: 'Burung phoenix bercahaya gemilang'
  }
];

const COMPANION_UPGRADE_COSTS = { 1: 50, 2: 120 };

const VEHICLE_TYPES = [
  { id: 'f1', label: 'F1 Racer' },
  { id: 'car', label: 'Car' },
  { id: 'motor', label: 'Motor' },
  { id: 'lorry', label: 'Lorry' },
  { id: 'truck', label: 'Truck' },
  { id: 'tank', label: 'Tank' }
];

const VEHICLE_COLORS = [
  { id: 'blue', label: 'Hero Blue', hex: 0x2563eb, dot: '#2563EB' },
  { id: 'red', label: 'Blaze Red', hex: 0xef4444, dot: '#EF4444' },
  { id: 'pink', label: 'Neon Pink', hex: 0xec4899, dot: '#EC4899' },
  { id: 'orange', label: 'Sunset Gold', hex: 0xf59e0b, dot: '#F59E0B' },
  { id: 'green', label: 'Emerald', hex: 0x10b981, dot: '#10B981' },
  { id: 'purple', label: 'Galaxy Purple', hex: 0x8b5cf6, dot: '#8B5CF6' },
  { id: 'cyan', label: 'Ocean Cyan', hex: 0x06b6d4, dot: '#06B6D4' },
  { id: 'white', label: 'Pearl White', hex: 0xf8fafc, dot: '#F8FAFC' },
  { id: 'black', label: 'Shadow Black', hex: 0x1e293b, dot: '#1E293B' }
];

const SHADOW_ARMORY = [
  { id: 'sky_blade', name: 'Sky Diamond Blade', slot: 'weapon', color: 0x38bdf8, dmg: 24, coins: 0, xp: 0 },
  { id: 'emerald_edge', name: 'Emerald Pixel Sword', slot: 'weapon', color: 0x10b981, dmg: 34, coins: 60, xp: 40 },
  { id: 'solar_claymore', name: 'Solar Gold Blade', slot: 'weapon', color: 0xfacc15, dmg: 46, coins: 120, xp: 100 },
  { id: 'void_katana', name: 'Void Amethyst Blade', slot: 'weapon', color: 0xc084fc, dmg: 60, coins: 200, xp: 180 },
  { id: 'rune_shield', name: 'Cyan Rune Shield', slot: 'shield', color: 0x38bdf8, def: 10, coins: 0, xp: 0 },
  { id: 'aegis_shield', name: 'Golden Aegis Shield', slot: 'shield', color: 0xfacc15, def: 24, coins: 90, xp: 60 },
  { id: 'mage_robe', name: 'Arcane Blue Robe', slot: 'robe', color: 0x2563eb, def: 8, coins: 0, xp: 0 },
  { id: 'star_robe', name: 'Celestial Star Robe', slot: 'robe', color: 0x9333ea, def: 22, coins: 140, xp: 100 }
];

// 16 distinct 3D building blueprints placed safely clear of the main avenue, lamps & starter landmarks
const BUILD_BLUEPRINTS = [
  { id: 'bp_cottage', name: 'Cozy Cottage', style: 'cottage', color: 0xdc2626, wood: 2, brick: 1, glass: 1, metal: 0, x: -10.5, z: -9 },
  { id: 'bp_bakery', name: 'Sunrise Bakery', style: 'bakery', color: 0xf59e0b, wood: 2, brick: 2, glass: 1, metal: 0, x: 10.5, z: -11 },
  { id: 'bp_cafe', name: 'Corner Cafe', style: 'cafe', color: 0x0ea5e9, wood: 2, brick: 1, glass: 2, metal: 0, x: -10.5, z: -19 },
  { id: 'bp_market', name: 'Town Market', style: 'market', color: 0x10b981, wood: 3, brick: 1, glass: 1, metal: 1, x: 10.5, z: -21 },
  { id: 'bp_library', name: 'Grand Library', style: 'library', color: 0x1d4ed8, wood: 2, brick: 3, glass: 2, metal: 1, x: -10.5, z: -29 },
  { id: 'bp_windmill', name: 'Old Windmill', style: 'windmill', color: 0xef4444, wood: 4, brick: 1, glass: 1, metal: 1, x: 10.5, z: -31 },
  { id: 'bp_shrine', name: 'Sakura Shrine', style: 'shrine', color: 0xec4899, wood: 4, brick: 2, glass: 0, metal: 2, x: -10.5, z: -39 },
  { id: 'bp_observatory', name: 'Star Observatory', style: 'observatory', color: 0x6366f1, wood: 1, brick: 2, glass: 4, metal: 3, x: 10.5, z: -41 },
  { id: 'bp_tower', name: 'Clock Tower', style: 'tower', color: 0xb91c1c, wood: 1, brick: 4, glass: 1, metal: 3, x: -10.5, z: -49 },
  { id: 'bp_apartment', name: 'City Apartment', style: 'apartment', color: 0x0284c7, wood: 2, brick: 3, glass: 3, metal: 2, x: 10.5, z: -51 },
  { id: 'bp_skyscraper', name: 'Sky Tower', style: 'skyscraper', color: 0x38bdf8, wood: 1, brick: 2, glass: 5, metal: 4, x: -10.5, z: -59 },
  { id: 'bp_castle', name: 'Royal Castle', style: 'castle', color: 0x7e22ce, wood: 2, brick: 6, glass: 2, metal: 3, x: 10.5, z: -61 },
  { id: 'bp_fire_station', name: 'Fire Station', style: 'bakery', color: 0xdc2626, wood: 1, brick: 4, glass: 2, metal: 2, x: -20.5, z: -14 },
  { id: 'bp_arcade', name: 'Pixel Arcade', style: 'market', color: 0x9333ea, wood: 2, brick: 2, glass: 3, metal: 2, x: 20.5, z: -16 },
  { id: 'bp_ice_cream', name: 'Ice Cream Shop', style: 'cafe', color: 0xf472b6, wood: 2, brick: 1, glass: 3, metal: 1, x: -20.5, z: -26 },
  { id: 'bp_schoolhouse', name: 'Schoolhouse', style: 'library', color: 0xd97706, wood: 3, brick: 3, glass: 2, metal: 1, x: 20.5, z: -28 }
];

const DEFAULT_EQUIPPED = {
  character: 'boy',
  skin: 'peach',
  shirt: 'hero',
  hair: 'navy',
  shoes: 'orange',
  companion: 'sunny_cub',
  vehicleType: 'f1',
  vehicleColor: 'blue',
  shadowWeapon: 'sky_blade',
  shadowShield: 'rune_shield',
  shadowRobe: 'mage_robe'
};

const CORE_TABLES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const DEFAULT_OWNED_SHIRTS = ['hero', 'emerald', 'pink', 'orange', 'white'];
const DEFAULT_OWNED_SHOES = ['orange'];
const DEFAULT_OWNED_COMPANIONS = ['sunny_cub'];
const DEFAULT_OWNED_SHADOW_GEAR = ['sky_blade', 'rune_shield', 'mage_robe'];

// Creates a fresh child or Guest profile with safe default starter resources
function createEmptyChild(name, year, difficulty) {
  const cleanName = String(name || 'Player').trim().slice(0, 32) || 'Player';
  const safeYear = Math.max(1, Math.min(6, Number(year) || 2));
  const safeDiff = difficulty === 'hard' || difficulty === 'medium' ? difficulty : 'easy';
  const id = cleanName.toLowerCase() === 'guest'
    ? 'guest'
    : 'child_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);

  return {
    id,
    name: cleanName,
    year: safeYear,
    difficulty: safeDiff,
    tables: [...CORE_TABLES],
    xp: 0,
    coins: 60,
    gems: 2,
    lessonsDone: [],
    worldStats: {},
    recentActivity: [],
    dailyDone: {},
    ownedShirts: [...DEFAULT_OWNED_SHIRTS],
    ownedShoes: [...DEFAULT_OWNED_SHOES],
    ownedCompanions: [...DEFAULT_OWNED_COMPANIONS],
    companionLevels: { sunny_cub: 1 },
    ownedShadowGear: [...DEFAULT_OWNED_SHADOW_GEAR],
    equipped: { ...DEFAULT_EQUIPPED }
  };
}

// Guarantees every profile loaded from Firestore or updated in memory has valid fields
function normalizeChild(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const validTables = Array.isArray(src.tables)
    ? Array.from(new Set(src.tables.map(Number).filter((n) => n >= 1 && n <= 12))).sort((a, b) => a - b)
    : [];
  const rawLevels = src.companionLevels && typeof src.companionLevels === 'object' ? src.companionLevels : {};
  const mergedLevels = { sunny_cub: 1, ...rawLevels };
  Object.keys(mergedLevels).forEach((k) => {
    mergedLevels[k] = Math.max(1, Math.min(3, Number(mergedLevels[k]) || 1));
  });
  const mergeUnique = (arr, defaults) => Array.from(new Set([...(defaults || []), ...(Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : [])]));

  return {
    id: typeof src.id === 'string' && src.id.trim() ? src.id.trim() : 'child_' + Date.now().toString(36),
    name: String(src.name || 'Player').trim().slice(0, 32) || 'Player',
    year: Math.max(1, Math.min(6, Number(src.year) || 2)),
    difficulty: src.difficulty === 'hard' || src.difficulty === 'medium' ? src.difficulty : 'easy',
    tables: validTables.length > 0 ? validTables : [...CORE_TABLES],
    xp: Math.max(0, Math.round(Number(src.xp) || 0)),
    coins: Math.max(0, Math.round(Number(src.coins) || 0)),
    gems: Math.max(0, Math.round(Number(src.gems) || 0)),
    lessonsDone: Array.isArray(src.lessonsDone) ? Array.from(new Set(src.lessonsDone.map(Number).filter((n) => n >= 1 && n <= 12))) : [],
    worldStats: src.worldStats && typeof src.worldStats === 'object' ? { ...src.worldStats } : {},
    recentActivity: Array.isArray(src.recentActivity) ? src.recentActivity.slice(0, 8).map(String) : [],
    dailyDone: src.dailyDone && typeof src.dailyDone === 'object' ? { ...src.dailyDone } : {},
    ownedShirts: mergeUnique(src.ownedShirts, DEFAULT_OWNED_SHIRTS),
    ownedShoes: mergeUnique(src.ownedShoes, DEFAULT_OWNED_SHOES),
    ownedCompanions: mergeUnique(src.ownedCompanions, DEFAULT_OWNED_COMPANIONS),
    companionLevels: mergedLevels,
    ownedShadowGear: mergeUnique(src.ownedShadowGear, DEFAULT_OWNED_SHADOW_GEAR),
    equipped: { ...DEFAULT_EQUIPPED, ...(src.equipped && typeof src.equipped === 'object' ? src.equipped : {}) }
  };
}

// Computes player level and percentage progress into current 100-XP level bar
function getLevelInfo(xp) {
  const safeXp = Math.max(0, Number(xp) || 0);
  const level = Math.floor(safeXp / 100) + 1;
  const into = safeXp % 100;
  return { level, into, nextXp: level * 100 };
}

// Procedural multiplication question generator shared by all 7 worlds, Learn & Practice Arena
const DynamicQuestionEngine = {
  generateQuestion(opts) {
    const cfg = opts || {};
    const lang = cfg.language === 'bm' ? 'bm' : 'en';
    const rawTables = Array.isArray(cfg.tables) ? cfg.tables.map(Number).filter((n) => n >= 1 && n <= 12) : [];
    const pool = rawTables.length > 0 ? rawTables : CORE_TABLES;
    const maxB = cfg.difficulty === 'hard' ? 12 : cfg.difficulty === 'medium' ? 10 : 8;
    const usedKeys = cfg.usedKeys instanceof Set ? cfg.usedKeys : null;

    let qType = cfg.type || 'standard';
    if (qType === 'mixed') {
      const mix = ['standard', 'missing', 'tf', 'word'];
      qType = mix[Math.floor(Math.random() * mix.length)];
    }

    let a = pool[0];
    let b = 1;
    let key = '';
    for (let attempt = 0; attempt < 40; attempt++) {
      a = pool[Math.floor(Math.random() * pool.length)];
      const limitB = attempt > 24 ? 12 : (qType === 'word' ? Math.min(6, maxB) : maxB);
      b = 1 + Math.floor(Math.random() * limitB);
      key = qType + '_' + a + 'x' + b;
      if (!usedKeys || !usedKeys.has(key)) break;
    }

    const prod = a * b;
    const makeNumOptions = (target, spreadStep, maxCap) => {
      const set = new Set([target]);
      const step = Math.max(1, spreadStep || 1);
      let guard = 0;
      while (set.size < 4 && guard < 80) {
        guard++;
        const delta = (1 + Math.floor(Math.random() * 3)) * step * (Math.random() > 0.5 ? 1 : -1);
        const cand = target + delta;
        if (cand >= 1 && (!maxCap || cand <= maxCap)) set.add(cand);
      }
      let extra = 1;
      while (set.size < 4) {
        const up = target + extra;
        if (!maxCap || up <= maxCap) set.add(up);
        else if (target - extra >= 1) set.add(target - extra);
        extra++;
      }
      return Array.from(set).sort(() => Math.random() - 0.5);
    };

    if (qType === 'missing') {
      const hideFirst = Math.random() > 0.5;
      const missingVal = hideFirst ? a : b;
      return {
        key,
        a,
        b,
        type: 'missing',
        prompt: hideFirst ? ('? × ' + b + ' = ' + prod) : (a + ' × ? = ' + prod),
        answer: missingVal,
        displayAnswer: a + ' × ' + b + ' = ' + prod,
        options: makeNumOptions(missingVal, 1, 12)
      };
    }

    if (qType === 'tf') {
      const isTrue = Math.random() > 0.45;
      const falseShift = (Math.random() > 0.5 ? 1 : -1) * Math.max(1, Math.random() > 0.45 ? a : Math.ceil(Math.random() * 4));
      const shown = isTrue ? prod : Math.max(1, prod + falseShift === prod ? prod + 2 : prod + falseShift);
      const tLabel = lang === 'bm' ? 'Betul' : 'True';
      const fLabel = lang === 'bm' ? 'Salah' : 'False';
      return {
        key,
        a,
        b,
        type: 'tf',
        prompt: a + ' × ' + b + ' = ' + shown,
        answer: isTrue ? tLabel : fLabel,
        displayAnswer: a + ' × ' + b + ' = ' + prod,
        options: [tLabel, fLabel]
      };
    }

    if (qType === 'word') {
      const prompt = lang === 'bm'
        ? ('Ada ' + a + ' kotak bintang. Setiap kotak ada ' + b + ' bintang. Berapa jumlah semua bintang?')
        : ('There are ' + a + ' star boxes with ' + b + ' stars in each box. How many stars in total?');
      return {
        key,
        a,
        b,
        type: 'word',
        prompt,
        answer: prod,
        displayAnswer: String(prod),
        options: makeNumOptions(prod, Math.max(1, Math.min(a, b)), 144)
      };
    }

    return {
      key,
      a,
      b,
      type: 'standard',
      prompt: a + ' × ' + b + ' = ?',
      answer: prod,
      displayAnswer: String(prod),
      options: makeNumOptions(prod, Math.max(1, a), 144)
    };
  }
};

/* ---------- Audible WAV Loop Music Engine (Lush Cozy Piano, Upbeat Adventure & Enchanted Harp) ---------- */
function generateWavBlobUrl(mood) {
  const sr = 22050;
  const dur = mood === 'upbeat' ? 16.0 : 12.8;
  const samples = Math.floor(sr * dur);
  const mix = new Float32Array(samples);
  const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // Tulis not dengan balutan modulo supaya hujung gema & kord bersambung lancar tanpa bunyi "click"
  const addTone = (startSec, durSec, midi, amp, timbre, attackSec) => {
    if (!midi || amp <= 0) return;
    const freq = midiToHz(midi);
    const w = 2 * Math.PI * freq;
    const startIdx = Math.floor(startSec * sr);
    const total = Math.max(1, Math.floor(durSec * sr));
    const atk = Math.max(1, Math.floor((attackSec || 0.015) * sr));
    for (let k = 0; k < total; k++) {
      const t = k / sr;
      const p = k / total;
      let env = 1;
      let val = 0;
      if (timbre === 'pad') {
        env = Math.pow(Math.sin(Math.PI * p), 1.35);
        val = (Math.sin(w * t) + Math.sin(w * 1.004 * t)) * 0.44 + Math.sin(2 * w * t) * 0.14;
      } else if (timbre === 'kalimba') {
        env = Math.min(1, k / atk) * Math.exp(-t * 3.4) * (1 - p * p);
        val = Math.sin(w * t) + 0.28 * Math.sin(2 * w * t) * Math.exp(-t * 5.2) + 0.14 * Math.sin(3 * w * t) * Math.exp(-t * 10);
      } else if (timbre === 'celesta') {
        env = Math.min(1, k / atk) * Math.exp(-t * 2.4) * (1 - p * p);
        val = Math.sin(w * t) + 0.25 * Math.sin(2 * w * t) * Math.exp(-t * 3.6) + 0.16 * Math.sin(4 * w * t) * Math.exp(-t * 7.5);
      } else if (timbre === 'marimba') {
        env = Math.min(1, k / atk) * Math.exp(-t * 5.8) * (1 - p * p);
        val = Math.sin(w * t) + 0.34 * Math.sin(2 * w * t) * Math.exp(-t * 9.5) + 0.11 * Math.sin(4 * w * t) * Math.exp(-t * 16);
      } else if (timbre === 'harp') {
        env = Math.min(1, k / atk) * Math.exp(-t * 2.8) * (1 - p * p);
        val = Math.sin(w * t) + 0.36 * Math.sin(2 * w * t) * Math.exp(-t * 3.2) + 0.17 * Math.sin(3 * w * t) * Math.exp(-t * 6.5) + 0.08 * Math.sin(4 * w * t) * Math.exp(-t * 11);
      } else if (timbre === 'bass') {
        env = Math.min(1, k / atk) * Math.exp(-t * 1.9) * (1 - p * p);
        val = Math.sin(w * t) + 0.22 * Math.sin(2 * w * t) * Math.exp(-t * 3.0);
      } else {
        env = Math.min(1, k / atk) * Math.exp(-t * 3.0) * (1 - p * p);
        val = Math.sin(w * t);
      }
      mix[(startIdx + k) % samples] += val * env * amp;
    }
  };

  // Gentaman kick lembut untuk rentak pengembaraan upbeat / timpani lembut untuk shadow
  const addKick = (startSec, amp, startHz, endHz, lenSec) => {
    const startIdx = Math.floor(startSec * sr);
    const total = Math.max(1, Math.floor((lenSec || 0.16) * sr));
    let phase = 0;
    for (let k = 0; k < total; k++) {
      const p = k / total;
      const f = endHz + (startHz - endHz) * Math.exp(-p * 7.5);
      phase += (2 * Math.PI * f) / sr;
      const env = Math.min(1, k / 40) * Math.exp(-p * 5.6);
      mix[(startIdx + k) % samples] += Math.sin(phase) * env * amp;
    }
  };

  // Shaker lembut deterministik (tanpa bunyi kasar) untuk rasa lagu permainan moden
  let seed = 133791;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed / 4294967296) * 2 - 1;
  };
  const addShaker = (startSec, amp) => {
    const startIdx = Math.floor(startSec * sr);
    const total = Math.floor(0.045 * sr);
    let prev = 0;
    for (let k = 0; k < total; k++) {
      const p = k / total;
      const n = nextRand();
      const hp = n - prev * 0.72;
      prev = n;
      const env = Math.sin(Math.PI * p) * Math.exp(-p * 3.8);
      mix[(startIdx + k) % samples] += hp * env * amp;
    }
  };

  if (mood === 'upbeat') {
    // G Major — ceria, rancak & penuh semangat pengembaraan (120 BPM, 8 bar = 16.0s)
    const chords = [
      { bass: 43, fifth: 50, notes: [55, 59, 62, 67] }, // G
      { bass: 42, fifth: 49, notes: [54, 57, 62, 69] }, // D/F#
      { bass: 40, fifth: 47, notes: [55, 59, 62, 64] }, // Em7
      { bass: 48, fifth: 55, notes: [55, 60, 62, 64] }, // Cadd9
      { bass: 43, fifth: 50, notes: [59, 62, 67, 71] }, // G
      { bass: 47, fifth: 54, notes: [54, 57, 62, 66] }, // Bm7
      { bass: 48, fifth: 55, notes: [55, 60, 64, 67] }, // C
      { bass: 50, fifth: 57, notes: [54, 57, 60, 66] }  // D7
    ];
    const melody = [
      79, 0, 74, 79, 83, 0, 79, 0,
      81, 0, 78, 74, 78, 0, 81, 0,
      79, 78, 76, 0, 74, 76, 79, 0,
      76, 0, 74, 72, 74, 0, 0, 0,
      79, 0, 83, 79, 86, 0, 83, 0,
      81, 0, 78, 81, 79, 0, 74, 0,
      76, 79, 84, 0, 83, 0, 79, 0,
      81, 0, 78, 74, 76, 78, 0, 0
    ];
    chords.forEach((ch, bi) => {
      const bT = bi * 2.0;
      // Pad lembut menyokong harmoni
      ch.notes.forEach((mn) => addTone(bT, 2.15, mn, 0.058, 'pad', 0.14));
      // Bass memantul riang (root - fifth - root - octave)
      addTone(bT + 0.0, 0.44, ch.bass, 0.23, 'bass', 0.015);
      addTone(bT + 0.5, 0.42, ch.fifth, 0.18, 'bass', 0.015);
      addTone(bT + 1.0, 0.44, ch.bass, 0.21, 'bass', 0.015);
      addTone(bT + 1.5, 0.42, ch.bass + 12, 0.16, 'bass', 0.015);
      // Petikan marimba syncopated di antara detik beat
      [0.25, 0.75, 1.25, 1.75].forEach((off, oi) => {
        const mn = ch.notes[oi % ch.notes.length];
        addTone(bT + off, 0.36, mn + 12, 0.088, 'marimba', 0.008);
      });
      // Kick & shaker ringan
      addKick(bT + 0.0, 0.2, 138, 48, 0.16);
      addKick(bT + 1.0, 0.17, 132, 48, 0.15);
      [0.25, 0.5, 0.75, 1.25, 1.5, 1.75].forEach((off, si) => {
        addShaker(bT + off, si % 2 === 1 ? 0.052 : 0.032);
      });
    });
    melody.forEach((mn, idx) => {
      if (!mn) return;
      const isLong = melody[idx + 1] === 0;
      addTone(idx * 0.25, isLong ? 0.56 : 0.34, mn, 0.14, 'celesta', 0.01);
    });
  } else if (mood === 'shadow') {
    // D Minor — istana sihir berkilauan ala fantasi (misteri & indah, 8 kord = 12.8s)
    const chords = [
      { bass: 38, notes: [53, 57, 62, 65] }, // Dm
      { bass: 46, notes: [53, 58, 62, 69] }, // Bbmaj7
      { bass: 43, notes: [55, 58, 62, 65] }, // Gm7
      { bass: 45, notes: [55, 61, 64, 69] }, // A7
      { bass: 38, notes: [57, 62, 65, 69] }, // Dm
      { bass: 48, notes: [55, 60, 64, 67] }, // C
      { bass: 46, notes: [53, 58, 62, 65] }, // Bbmaj7
      { bass: 45, notes: [55, 61, 64, 67] }  // A7
    ];
    const melody = [
      74, 0, 77, 76,
      74, 0, 69, 0,
      70, 0, 74, 72,
      73, 0, 76, 0,
      77, 0, 79, 77,
      76, 0, 72, 74,
      74, 0, 69, 70,
      73, 0, 69, 0
    ];
    const arpOrder = [0, 1, 2, 3, 2, 1, 3, 2];
    chords.forEach((ch, bi) => {
      const bT = bi * 1.6;
      // Pad kord mendalam ala orkestra fantasi
      ch.notes.forEach((mn) => addTone(bT, 1.85, mn, 0.088, 'pad', 0.24));
      addTone(bT, 1.55, ch.bass, 0.22, 'bass', 0.04);
      addKick(bT, 0.14, 92, 40, 0.26);
      // Arpeggio harp kristal naik & turun
      arpOrder.forEach((ni, step) => {
        const mn = ch.notes[ni] + (step === 6 ? 12 : 0);
        addTone(bT + step * 0.2, 0.78, mn, 0.095, 'harp', 0.01);
      });
    });
    melody.forEach((mn, idx) => {
      if (!mn) return;
      addTone(idx * 0.4, 0.96, mn, 0.145, 'celesta', 0.018);
    });
  } else {
    // Cozy (C Major — hangat & tenang ala piano/kalimba Stardew & Minecraft, 8 kord = 12.8s)
    const chords = [
      { bass: 48, notes: [60, 64, 67, 71] }, // Cmaj7
      { bass: 45, notes: [57, 60, 64, 67] }, // Am7
      { bass: 41, notes: [53, 57, 60, 64] }, // Fmaj7
      { bass: 43, notes: [55, 59, 62, 64] }, // G6
      { bass: 40, notes: [55, 59, 62, 67] }, // Em7
      { bass: 45, notes: [57, 60, 64, 72] }, // Am7
      { bass: 50, notes: [53, 57, 60, 64] }, // Dm9
      { bass: 43, notes: [55, 60, 62, 65] }  // G7sus4
    ];
    const melody = [
      76, 0, 79, 76,
      72, 0, 76, 74,
      72, 0, 69, 72,
      74, 0, 71, 67,
      71, 0, 74, 79,
      76, 74, 72, 0,
      77, 0, 76, 74,
      74, 72, 71, 0
    ];
    const arpOrder = [0, 2, 1, 3, 2, 3, 1, 2];
    chords.forEach((ch, bi) => {
      const bT = bi * 1.6;
      ch.notes.forEach((mn) => addTone(bT, 1.9, mn, 0.082, 'pad', 0.22));
      addTone(bT, 1.45, ch.bass, 0.2, 'bass', 0.035);
      addTone(bT + 0.8, 0.72, ch.bass + 7, 0.11, 'bass', 0.03);
      arpOrder.forEach((ni, step) => {
        addTone(bT + step * 0.2, 0.65, ch.notes[ni] + (step % 4 === 3 ? 12 : 0), 0.072, 'kalimba', 0.008);
      });
    });
    melody.forEach((mn, idx) => {
      if (!mn) return;
      const isLong = melody[idx + 1] === 0;
      addTone(idx * 0.4, isLong ? 0.98 : 0.56, mn, 0.15, 'kalimba', 0.012);
    });
  }

  // Tambah gema reverb ruang halus (balutan modulo supaya tiada putus pada sambungan gelung)
  const wet = new Float32Array(samples);
  const d1 = Math.floor(0.28 * sr);
  const d2 = Math.floor(0.51 * sr);
  const g1 = mood === 'upbeat' ? 0.16 : 0.27;
  const g2 = mood === 'upbeat' ? 0.09 : 0.16;
  for (let i = 0; i < samples; i++) {
    wet[i] = mix[i] + mix[(i - d1 + samples) % samples] * g1 + mix[(i - d2 + samples) % samples] * g2;
  }

  // Penapis low-pass lembut untuk rasa akustik hangat + cari puncak untuk normalisasi bersih
  const lpAlpha = mood === 'upbeat' ? 0.48 : mood === 'shadow' ? 0.38 : 0.34;
  let lp = wet[samples - 1];
  let maxAbs = 0.001;
  for (let i = 0; i < samples; i++) {
    lp += lpAlpha * (wet[i] - lp);
    wet[i] = Math.tanh(lp * 1.15);
    const a = Math.abs(wet[i]);
    if (a > maxAbs) maxAbs = a;
  }
  const normGain = 0.82 / maxAbs;

  const buffer = new ArrayBuffer(44 + samples * 2);
  const view = new DataView(buffer);
  const writeStr = (off, str) => { for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i)); };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + samples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sr, true);
  view.setUint32(28, sr * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, samples * 2, true);

  for (let i = 0; i < samples; i++) {
    const sample = Math.max(-1, Math.min(1, wet[i] * normGain));
    view.setInt16(44 + i * 2, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
  }
  return URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
}

const AmbientMusicEngine = {
  audioEl: null,
  urls: {},
  currentMood: null,
  enabled: true,
  unlocked: false,
  getUrl(mood) {
    if (!this.urls[mood]) {
      try { this.urls[mood] = generateWavBlobUrl(mood); } catch (e) { return null; }
    }
    return this.urls[mood];
  },
  unlockAndPlay(mood) {
    try {
      if (typeof navigator !== 'undefined' && navigator.audioSession) {
        navigator.audioSession.type = 'playback';
      }
    } catch (e) {}
    if (mood) this.currentMood = mood;
    if (!this.enabled) return false;
    const m = this.currentMood || 'cozy';
    try {
      if (!this.audioEl) {
        this.audioEl = new Audio();
        this.audioEl.loop = true;
        this.audioEl.volume = 0.42;
      }
      const u = this.getUrl(m);
      if (u && this.audioEl.src !== u) {
        this.audioEl.src = u;
      }
      const p = this.audioEl.play();
      if (p && typeof p.then === 'function') {
        p.then(() => { this.unlocked = true; }).catch(() => {});
      } else {
        this.unlocked = true;
      }
      return true;
    } catch (e) {
      return false;
    }
  },
  setMood(mood) {
    this.currentMood = mood || 'cozy';
    if (this.enabled && this.unlocked) this.unlockAndPlay(this.currentMood);
  },
  setEnabled(on) {
    this.enabled = !!on;
    if (!this.enabled && this.audioEl) {
      try { this.audioEl.pause(); } catch (e) {}
    } else if (this.enabled) {
      this.unlockAndPlay(this.currentMood || 'cozy');
    }
  }
};

const SoundFX = {
  ctx: null,
  getCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { try { this.ctx = new AC(); } catch (e) {} }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      try { this.ctx.resume(); } catch (e) {}
    }
    return this.ctx;
  },
  tone(freq, dur, vol, type, freqEnd) {
    const c = this.getCtx();
    if (!c) return;
    try {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type || 'triangle';
      o.frequency.setValueAtTime(freq, c.currentTime);
      if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, c.currentTime + dur);
      g.gain.setValueAtTime(vol || 0.16, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
      o.connect(g); g.connect(c.destination);
      o.start(); o.stop(c.currentTime + dur);
    } catch (e) {}
  },
  click(on) { if (on) this.tone(520, 0.08, 0.11, 'sine', 680); },
  jump(on) { if (on) this.tone(240, 0.16, 0.14, 'triangle', 540); },
  coin(on) { if (!on) return; this.tone(880, 0.09, 0.14, 'sine', 1175); setTimeout(() => this.tone(1320, 0.14, 0.12, 'sine'), 65); },
  heart(on) { if (!on) return; this.tone(660, 0.11, 0.14, 'sine', 880); setTimeout(() => this.tone(990, 0.16, 0.13, 'triangle', 1320), 80); },
  good(on) { if (!on) return; [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.16, 0.13, 'triangle'), i * 70)); },
  wrong(on) { if (on) this.tone(220, 0.22, 0.14, 'sawtooth', 140); },
  slash(on) { if (on) this.tone(620, 0.12, 0.13, 'sawtooth', 180); },
  cast(on) { if (!on) return; this.tone(420, 0.22, 0.14, 'sine', 980); setTimeout(() => this.tone(760, 0.18, 0.1, 'triangle', 1240), 70); }
};

/* ---------- Real-Time Device Sky Cycle ---------- */
const SKY_PRESETS = ['auto', 'day', 'golden', 'maghrib', 'night'];

function getSkyMood(overrideMode) {
  let key = overrideMode || 'auto';
  if (key === 'auto') {
    const now = new Date();
    const hm = now.getHours() * 60 + now.getMinutes();
    if (hm >= 18 * 60 + 30 && hm <= 19 * 60 + 30) key = 'maghrib';
    else if (hm >= 17 * 60 && hm < 18 * 60 + 30) key = 'golden';
    else if (hm >= 7 * 60 + 30 && hm < 17 * 60) key = 'day';
    else if (hm >= 5 * 60 + 30 && hm < 7 * 60 + 30) key = 'golden';
    else key = 'night';
  }
  if (key === 'day') {
    return { key: 'day', label: 'Day', top: '#38BDF8', mid: '#7DD3FC', bot: '#E0F2FE', fog: 0xbbe8ff, sunY: 26, sunCol: 0xfff59d, sunVis: true, moonVis: false, starOp: 0, amb: 0.92, dir: 1.05, dirCol: 0xffffff, cloudCol: 0xffffff };
  }
  if (key === 'golden') {
    return { key: 'golden', label: 'Golden', top: '#38BDF8', mid: '#FDBA74', bot: '#FEF3C7', fog: 0xfde2b8, sunY: 16, sunCol: 0xfde047, sunVis: true, moonVis: false, starOp: 0, amb: 0.85, dir: 1.0, dirCol: 0xffedd5, cloudCol: 0xfff7ed };
  }
  if (key === 'maghrib') {
    return { key: 'maghrib', label: 'Maghrib', top: '#6D28D9', mid: '#F97316', bot: '#FDBA74', fog: 0xfb923c, sunY: 7, sunCol: 0xffedd5, sunVis: true, moonVis: false, starOp: 0.25, amb: 0.72, dir: 0.88, dirCol: 0xfdba74, cloudCol: 0xfecaca };
  }
  if (key === 'shadow') {
    return { key: 'shadow', label: 'Shadow', top: '#1A0B36', mid: '#2D1458', bot: '#461C78', fog: 0x231040, sunY: 20, sunCol: 0xc084fc, sunVis: false, moonVis: true, starOp: 0.88, amb: 0.78, dir: 0.96, dirCol: 0xf3e8ff, cloudCol: 0x4c1d95 };
  }
  return { key: 'night', label: 'Night', top: '#0B1437', mid: '#172759', bot: '#2A417B', fog: 0x172759, sunY: 22, sunCol: 0xfef9c3, sunVis: false, moonVis: true, starOp: 0.95, amb: 0.66, dir: 0.82, dirCol: 0xdbeafe, cloudCol: 0x64748b };
}

function makeSkyDomeTexture(topHex, midHex, botHex) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, topHex); g.addColorStop(0.56, midHex); g.addColorStop(1, botHex);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 256);
  return new THREE.CanvasTexture(c);
}

/* ---------- Shared Radial Glow Halo Helper ---------- */
function makeGlowHalo(colorHex, size) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const col = new THREE.Color(colorHex);
  const r = Math.round(col.r * 255); const g = Math.round(col.g * 255); const b = Math.round(col.b * 255);
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255,255,255,0.95)');
  grad.addColorStop(0.28, 'rgba(' + r + ',' + g + ',' + b + ',0.68)');
  grad.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 128, 128);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  sp.scale.set(size || 2.0, size || 2.0, 1);
  return sp;
}

function createSkyRig(scene, mood, opts) {
  const skyDist = (opts && opts.skyDist) || 88;
  const fogDensity = (opts && opts.fogDensity) || 0.008;
  const boostLight = (opts && opts.boostLight) || 0;
  scene.background = new THREE.Color(mood.fog);
  scene.fog = new THREE.FogExp2(mood.fog, fogDensity);

  const hemi = new THREE.HemisphereLight(mood.dirCol, 0x334155, mood.amb + boostLight);
  const sunL = new THREE.DirectionalLight(mood.dirCol, mood.dir + boostLight * 0.6);
  sunL.position.set(18, 28, 22);
  sunL.castShadow = true;
  sunL.shadow.mapSize.set(1024, 1024);
  const amb = new THREE.AmbientLight(0xffffff, (mood.key === 'night' || mood.key === 'shadow' ? 0.3 : 0.26) + boostLight * 0.5);
  scene.add(hemi, sunL, amb);

  const skyRoot = new THREE.Group();
  const domeMat = new THREE.MeshBasicMaterial({ map: makeSkyDomeTexture(mood.top, mood.mid, mood.bot), side: THREE.BackSide, depthWrite: false, fog: false });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(145, 20, 14), domeMat);
  skyRoot.add(dome);

  const sunGroup = new THREE.Group();
  sunGroup.position.set(12, mood.sunY, -skyDist);
  sunGroup.visible = mood.sunVis;
  const sunOrb = new THREE.Mesh(new THREE.SphereGeometry(6.2, 20, 20), new THREE.MeshBasicMaterial({ color: mood.sunCol, fog: false }));
  const sunHalo = makeGlowHalo(mood.sunCol, 28);
  sunGroup.add(sunOrb, sunHalo);
  skyRoot.add(sunGroup);

  const moonGroup = new THREE.Group();
  moonGroup.position.set(-16, 24, -skyDist);
  moonGroup.visible = mood.moonVis;
  const moonOrb = new THREE.Mesh(new THREE.SphereGeometry(4.2, 20, 20), new THREE.MeshBasicMaterial({ color: 0xfef9c3, fog: false }));
  const moonHalo = makeGlowHalo(0xbae6fd, 18);
  moonGroup.add(moonOrb, moonHalo);
  skyRoot.add(moonGroup);

  const starGeo = new THREE.BufferGeometry();
  const starPos = [];
  for (let i = 0; i < 140; i++) {
    starPos.push((Math.random() - 0.5) * 145, 8 + Math.random() * 44, -22 - Math.random() * 82);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.15, transparent: true, opacity: mood.starOp, fog: false }));
  skyRoot.add(stars);

  const clouds = [];
  const cloudMat = new THREE.MeshBasicMaterial({ color: mood.cloudCol, transparent: true, opacity: mood.key === 'night' ? 0.36 : 0.88, fog: false });
  for (let ci = 0; ci < 10; ci++) {
    const cg = new THREE.Group();
    const w = 7 + (ci % 3) * 2.2;
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(w, 1.9, 3.6), cloudMat);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.62, 1.9, 3.0), cloudMat);
    b2.position.set(-w * 0.14, 1.25, 0);
    const b3 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.44, 1.4, 2.6), cloudMat);
    b3.position.set(w * 0.24, 0.95, 0.25);
    cg.add(b1, b2, b3);
    cg.position.set(-60 + ci * 13.5, 20 + (ci % 3) * 5.2, -skyDist + 16 + (ci % 4) * 6);
    skyRoot.add(cg);
    clouds.push({ g: cg, speed: 1.1 + (ci % 3) * 0.5 });
  }
  scene.add(skyRoot);

  return {
    update(dt, t, px, pz) {
      skyRoot.position.set(px || 0, 0, pz || 0);
      clouds.forEach((c) => {
        c.g.position.x += c.speed * dt;
        if (c.g.position.x > 76) c.g.position.x = -76;
      });
      if (stars.visible && mood.starOp > 0) {
        stars.material.opacity = mood.starOp * (0.72 + Math.sin(t * 2.2) * 0.24);
      }
    }
  };
}

/* ---------- Pinch & Mouse Wheel Zoom Helper ---------- */
function attachPinchWheelZoom(el, zoomRef, minZ, maxZ) {
  let lastDist = null;
  let lastTap = 0;
  const onWheel = (e) => {
    e.preventDefault();
    const next = zoomRef.current * (e.deltaY > 0 ? 0.92 : 1.08);
    zoomRef.current = Math.max(minZ, Math.min(maxZ, next));
  };
  const onTouchStart = (e) => {
    if (e.touches.length === 2) {
      lastDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    } else if (e.touches.length === 1) {
      const now = Date.now();
      if (now - lastTap < 280) zoomRef.current = 1.0;
      lastTap = now;
    }
  };
  const onTouchMove = (e) => {
    if (e.touches.length === 2 && lastDist) {
      e.preventDefault();
      const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      if (lastDist > 10) {
        zoomRef.current = Math.max(minZ, Math.min(maxZ, zoomRef.current * (d / lastDist)));
      }
      lastDist = d;
    }
  };
  const onTouchEnd = (e) => { if (e.touches.length < 2) lastDist = null; };
  el.addEventListener('wheel', onWheel, { passive: false });
  el.addEventListener('touchstart', onTouchStart, { passive: true });
  el.addEventListener('touchmove', onTouchMove, { passive: false });
  el.addEventListener('touchend', onTouchEnd, { passive: true });
  el.addEventListener('touchcancel', onTouchEnd, { passive: true });
  return () => {
    el.removeEventListener('wheel', onWheel);
    el.removeEventListener('touchstart', onTouchStart);
    el.removeEventListener('touchmove', onTouchMove);
    el.removeEventListener('touchend', onTouchEnd);
    el.removeEventListener('touchcancel', onTouchEnd);
  };
}

/* ---------- Procedural Canvas Textures ---------- */
const _texCache = {};
function makePatternTex(kind) {
  if (_texCache[kind]) return _texCache[kind].clone();
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  if (kind === 'grass') {
    ctx.fillStyle = '#47A455'; ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(104, 198, 99, 0.36)' : i % 3 === 1 ? 'rgba(52, 138, 69, 0.32)' : 'rgba(134, 214, 118, 0.26)';
      ctx.beginPath(); ctx.ellipse((i * 37) % 128, (i * 53) % 128, 14 + (i % 10), 10 + (i % 8), 0.3, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = 0; i < 55; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(163, 230, 122, 0.4)' : 'rgba(34, 102, 52, 0.35)';
      ctx.fillRect((i * 29) % 124, (i * 47) % 124, 3, 5);
    }
  } else if (kind === 'sand') {
    ctx.fillStyle = '#E8CC94'; ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(246, 224, 174, 0.5)' : 'rgba(208, 174, 114, 0.38)';
      ctx.beginPath(); ctx.ellipse((i * 31) % 128, (i * 43) % 128, 14, 8, 0.1, 0, Math.PI * 2); ctx.fill();
    }
  } else if (kind === 'cobble') {
    ctx.fillStyle = '#B89E82'; ctx.fillRect(0, 0, 128, 128);
    for (let r = 0; r < 6; r++) {
      const off = (r % 2) * 12;
      for (let col = -1; col < 6; col++) {
        ctx.fillStyle = (r * 3 + col) % 3 === 0 ? '#CCB496' : (r + col) % 2 === 0 ? '#A88E73' : '#9B8064';
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(col * 24 + off + 2, r * 22 + 2, 20, 17, 5) : ctx.rect(col * 24 + off + 2, r * 22 + 2, 20, 17);
        ctx.fill();
      }
    }
  } else if (kind === 'parkPath') {
    ctx.fillStyle = '#94A3B8'; ctx.fillRect(0, 0, 128, 128);
    for (let r = 0; r < 8; r++) {
      for (let col = 0; col < 8; col++) {
        ctx.fillStyle = (r + col) % 2 === 0 ? '#CBD5E1' : '#AAB8C8';
        ctx.fillRect(col * 16 + 1, r * 16 + 1, 14, 14);
      }
    }
  } else if (kind === 'water') {
    ctx.fillStyle = '#0284C7'; ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = 'rgba(125, 211, 252, 0.55)'; ctx.fillRect((i * 27) % 110, (i * 19) % 120, 26, 4);
    }
  } else if (kind === 'marble') {
    ctx.fillStyle = '#E2E8F0'; ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, 60, 60); ctx.strokeRect(66, 2, 60, 60);
    ctx.strokeRect(2, 66, 60, 60); ctx.strokeRect(66, 66, 60, 60);
  } else if (kind === 'shadowGrass') {
    ctx.fillStyle = '#1B3B2D'; ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 64; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(38, 86, 62, 0.45)' : i % 3 === 1 ? 'rgba(18, 44, 34, 0.5)' : 'rgba(52, 108, 72, 0.34)';
      ctx.beginPath(); ctx.ellipse((i * 31) % 128, (i * 47) % 128, 10 + (i % 7), 9 + (i % 6), 0.6, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = i % 5 === 0 ? 'rgba(116, 178, 118, 0.32)' : 'rgba(22, 62, 44, 0.45)';
      ctx.fillRect((i * 37) % 124, (i * 59) % 124, 2, 4);
    }
  } else if (kind === 'castleBrick') {
    ctx.fillStyle = '#1A1625'; ctx.fillRect(0, 0, 128, 128);
    for (let r = 0; r < 8; r++) {
      const off = (r % 2) * 16;
      for (let col = -1; col < 5; col++) {
        ctx.fillStyle = (r * 3 + col) % 4 === 0 ? '#362E4A' : (r + col) % 2 === 0 ? '#272236' : '#3E3554';
        ctx.fillRect(col * 32 + off + 2, r * 16 + 2, 28, 13);
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(col * 32 + off + 2, r * 16 + 2, 28, 2);
      }
    }
  } else if (kind === 'road') {
    ctx.fillStyle = '#1E293B'; ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#26344A' : '#172030';
      ctx.fillRect((i * 37) % 124, (i * 53) % 124, 5, 5);
    }
  } else if (kind === 'checker') {
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 8; col++) {
        ctx.fillStyle = (r + col) % 2 === 0 ? '#FFFFFF' : '#0F172A';
        ctx.fillRect(col * 16, r * 32, 16, 32);
      }
    }
  } else if (kind === 'dashBlueDeck') {
    ctx.fillStyle = '#1D4ED8'; ctx.fillRect(0, 0, 128, 128);
    for (let r = 0; r < 8; r++) {
      ctx.fillStyle = r % 2 === 0 ? '#2563EB' : '#1E40AF';
      ctx.fillRect(0, r * 16 + 1, 128, 13);
      ctx.fillStyle = 'rgba(147, 197, 253, 0.35)';
      ctx.fillRect(0, r * 16 + 1, 128, 2);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.fillRect(8, r * 16 + 6, 4, 4);
      ctx.fillRect(116, r * 16 + 6, 4, 4);
    }
    ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 120, 120);
  } else if (kind === 'dashHazard') {
    ctx.fillStyle = '#FACC15'; ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#1E293B';
    for (let x = -128; x < 256; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0); ctx.lineTo(x + 16, 0); ctx.lineTo(x - 112, 128); ctx.lineTo(x - 128, 128);
      ctx.closePath(); ctx.fill();
    }
  } else if (kind === 'dashGrate') {
    ctx.fillStyle = '#B45309'; ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 16) {
      for (let x = 0; x < 128; x += 16) {
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(x + 1, y + 1, 14, 14);
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(x + 2, y + 2, 12, 2);
        ctx.fillStyle = '#78350F';
        ctx.fillRect(x + 5, y + 5, 6, 6);
      }
    }
  } else if (kind === 'dashPlank') {
    ctx.fillStyle = '#0E7490'; ctx.fillRect(0, 0, 128, 128);
    for (let r = 0; r < 8; r++) {
      ctx.fillStyle = r % 2 === 0 ? '#06B6D4' : '#0891B2';
      ctx.fillRect(2, r * 16 + 1, 124, 13);
      ctx.fillStyle = 'rgba(207, 250, 254, 0.45)';
      ctx.fillRect(2, r * 16 + 1, 124, 2);
    }
  } else {
    ctx.fillStyle = '#475569'; ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  _texCache[kind] = tex;
  return tex.clone();
}

/* ---------- Collision Helpers ---------- */
function resolveSolidBoxes(nx, nz, py, radius, boxes) {
  let x = nx; let z = nz;
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    if (py >= b.maxY - 0.15) continue;
    const minX = b.minX - radius; const maxX = b.maxX + radius;
    const minZ = b.minZ - radius; const maxZ = b.maxZ + radius;
    if (x > minX && x < maxX && z > minZ && z < maxZ) {
      const dxL = x - minX; const dxR = maxX - x;
      const dzF = z - minZ; const dzB = maxZ - z;
      const m = Math.min(dxL, dxR, dzF, dzB);
      if (m === dxL) x = minX;
      else if (m === dxR) x = maxX;
      else if (m === dzF) z = minZ;
      else z = maxZ;
    }
  }
  return { x, z };
}

function getSolidSupportY(px, pz, py, radius, boxes, baseFloorY) {
  let sup = baseFloorY;
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    if (px > b.minX - radius * 0.7 && px < b.maxX + radius * 0.7 && pz > b.minZ - radius * 0.7 && pz < b.maxZ + radius * 0.7) {
      if (py >= b.maxY - 0.45 && b.maxY > sup) sup = b.maxY;
    }
  }
  return sup;
}

/* ---------- Ultra-Realistic Sculpted Glowing 3D Love Heart System ---------- */
let _sharedHeartGeo = null;
let _sharedHeartSpecGeo = null;
let _sharedHeartGlowTex = null;

function getSharedHeartGeometry() {
  if (!_sharedHeartGeo) {
    const s = new THREE.Shape();
    s.moveTo(0, -0.35);
    s.bezierCurveTo(-0.08, -0.27, -0.45, 0.0, -0.45, 0.23);
    s.bezierCurveTo(-0.45, 0.43, -0.23, 0.52, -0.09, 0.39);
    s.bezierCurveTo(-0.03, 0.33, 0.0, 0.27, 0.0, 0.24);
    s.bezierCurveTo(0.0, 0.27, 0.03, 0.33, 0.09, 0.39);
    s.bezierCurveTo(0.23, 0.52, 0.45, 0.43, 0.45, 0.23);
    s.bezierCurveTo(0.45, 0.0, 0.08, -0.27, 0.0, -0.35);
    _sharedHeartGeo = new THREE.ExtrudeGeometry(s, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.11,
      bevelSize: 0.075,
      bevelSegments: 5,
      curveSegments: 20
    });
    _sharedHeartGeo.center();
  }
  return _sharedHeartGeo;
}

function getSharedHeartSpecGeo() {
  if (!_sharedHeartSpecGeo) {
    _sharedHeartSpecGeo = new THREE.SphereGeometry(0.115, 10, 8);
  }
  return _sharedHeartSpecGeo;
}

function makeHeartGlowSprite(colorHex, size) {
  if (!_sharedHeartGlowTex) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    grad.addColorStop(0, 'rgba(255,255,255,0.96)');
    grad.addColorStop(0.28, 'rgba(255,60,120,0.72)');
    grad.addColorStop(0.65, 'rgba(225,29,72,0.28)');
    grad.addColorStop(1, 'rgba(225,29,72,0)');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 128, 128);
    _sharedHeartGlowTex = new THREE.CanvasTexture(c);
  }
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({
    map: _sharedHeartGlowTex,
    color: colorHex || 0xffffff,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
  sp.scale.set(size || 1.0, size || 1.0, 1);
  return sp;
}

function makeHeartRow3D(count, isBoss) {
  const grp = new THREE.Group();
  const geo = getSharedHeartGeometry();
  const specGeo = getSharedHeartSpecGeo();
  const spacing = isBoss ? 0.68 : 0.48;
  const hScale = isBoss ? 0.56 : 0.4;
  const hearts = [];

  for (let i = 0; i < count; i++) {
    const hg = new THREE.Group();
    hg.position.set((i - (count - 1) * 0.5) * spacing, 0, 0);

    const mat = new THREE.MeshPhysicalMaterial({
      color: isBoss ? 0xff2a5f : 0xff1744,
      emissive: isBoss ? 0xf97316 : 0xe11d48,
      emissiveIntensity: isBoss ? 1.0 : 0.85,
      roughness: 0.08,
      metalness: 0.28,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 1.0
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.scale.setScalar(hScale);

    const spec = new THREE.Mesh(specGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92 }));
    spec.scale.set(1.18 * hScale, 0.72 * hScale, 0.55 * hScale);
    spec.position.set(-0.2 * hScale, 0.18 * hScale, 0.21 * hScale);
    spec.rotation.z = 0.48;

    const halo = makeHeartGlowSprite(isBoss ? 0xfde047 : 0xff4d7d, isBoss ? 1.25 : 0.9);
    halo.position.z = -0.06;

    hg.add(halo, mesh, spec);
    grp.add(hg);
    hearts.push({ mesh, mat, spec, halo, baseScale: hScale, phase: i * 0.6 });
  }
  return { group: grp, hearts, count, isBoss: !!isBoss };
}

function updateHeartRow3D(row, hp, maxHp, t, camPos) {
  if (!row || !row.group) return;
  row.group.lookAt(camPos);
  const ratio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
  const exactHearts = ratio * row.count;
  for (let i = 0; i < row.hearts.length; i++) {
    const h = row.hearts[i];
    const fill = Math.max(0, Math.min(1, exactHearts - i));
    if (fill >= 0.62) {
      const beat = 1.0 + Math.pow(Math.max(0, Math.sin(t * 4.5 - h.phase)), 6) * 0.15;
      h.mesh.scale.setScalar(h.baseScale * beat);
      h.mat.color.setHex(row.isBoss ? 0xff2a5f : 0xff1744);
      h.mat.emissive.setHex(row.isBoss ? 0xf59e0b : 0xe11d48);
      h.mat.emissiveIntensity = (row.isBoss ? 1.08 : 0.85) + (beat - 1) * 1.4;
      h.mat.opacity = 1.0;
      h.spec.visible = true;
      h.halo.visible = true;
      const hs = (row.isBoss ? 1.28 : 0.92) * beat;
      h.halo.scale.set(hs, hs, 1);
    } else if (fill >= 0.18) {
      const beat = 1.0 + Math.sin(t * 10) * 0.13;
      h.mesh.scale.setScalar(h.baseScale * 0.85 * beat);
      h.mat.color.setHex(0xfb7185);
      h.mat.emissive.setHex(0xbe123c);
      h.mat.emissiveIntensity = 0.58;
      h.mat.opacity = 0.92;
      h.spec.visible = true;
      h.halo.visible = true;
      h.halo.scale.set(0.62, 0.62, 1);
    } else {
      h.mesh.scale.setScalar(h.baseScale * 0.65);
      h.mat.color.setHex(0x211834);
      h.mat.emissive.setHex(0x090512);
      h.mat.emissiveIntensity = 0.08;
      h.mat.opacity = 0.44;
      h.spec.visible = false;
      h.halo.visible = false;
    }
  }
}

function makeFloatingHeartPickup() {
  const g = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xff1744,
    emissive: 0xe11d48,
    emissiveIntensity: 0.95,
    roughness: 0.07,
    metalness: 0.28,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05
  });
  const mesh = new THREE.Mesh(getSharedHeartGeometry(), mat);
  mesh.scale.setScalar(0.95);
  const spec = new THREE.Mesh(getSharedHeartSpecGeo(), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  spec.scale.set(1.1, 0.7, 0.55); spec.position.set(-0.2, 0.18, 0.2); spec.rotation.z = 0.45;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.05, 8, 22), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
  ring.rotation.x = Math.PI / 2; ring.position.y = -0.4;
  const halo = makeHeartGlowSprite(0xff4d7d, 2.2);
  g.add(halo, mesh, spec, ring);
  return g;
}

/* ---------- Shared 3D Visual Props ---------- */
function makeFivePointStarShape(outerR, innerR) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return s;
}

function makeGlossyCoin(scale) {
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.25, metalness: 0.72, roughness: 0.2 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.3, metalness: 0.85, roughness: 0.16 });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.14, 24), goldMat);
  disc.rotation.x = Math.PI / 2;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.06, 8, 24), rimMat);
  const starGeo = new THREE.ExtrudeGeometry(makeFivePointStarShape(0.32, 0.14), { depth: 0.05, bevelEnabled: false });
  const starF = new THREE.Mesh(starGeo, rimMat); starF.position.z = 0.06;
  const starB = new THREE.Mesh(starGeo, rimMat); starB.rotation.y = Math.PI; starB.position.z = -0.06;
  const halo = makeGlowHalo(0xfde047, 1.8);
  g.add(disc, rim, starF, starB, halo);
  g.scale.setScalar(scale || 1);
  return g;
}

function makeGlossyCrystal(colorHex, scale) {
  const g = new THREE.Group();
  const col = colorHex || 0x38bdf8;
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.55, 8), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.65, roughness: 0.1, metalness: 0.4, transparent: true, opacity: 0.92 }));
  top.position.y = 0.27;
  const bot = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.7, 8), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.55, roughness: 0.12, metalness: 0.45, transparent: true, opacity: 0.92 }));
  bot.rotation.x = Math.PI; bot.position.y = -0.35;
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.2), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const halo = makeGlowHalo(col, 2.35);
  g.add(top, bot, core, halo);
  g.scale.setScalar(scale || 1);
  return g;
}

function makeDiamondRing(colorHex, scale) {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.09, 10, 28), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.4, metalness: 0.75, roughness: 0.2 }));
  const dia = makeGlossyCrystal(colorHex || 0x38bdf8, 0.78);
  g.add(ring, dia);
  g.scale.setScalar(scale || 1);
  return g;
}

function makeTextBanner(text, bgHex, borderHex) {
  const c = document.createElement('canvas'); c.width = 360; c.height = 78;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgHex || '#1E3A8A';
  ctx.strokeStyle = borderHex || '#FBBF24';
  ctx.lineWidth = 6;
  ctx.fillRect(6, 6, 348, 66);
  ctx.strokeRect(6, 6, 348, 66);
  ctx.font = 'bold 26px Fredoka, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(text || ''), 180, 39);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true }));
  sp.scale.set(4.1, 0.9, 1);
  return sp;
}

function makeBeaconArrow(colorHex, scale) {
  const g = new THREE.Group();
  const col = colorHex || 0xfacc15;
  const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.72, roughness: 0.2, metalness: 0.45 });
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.78), mat);
  shaft.position.set(0, 0, -0.18);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.62, 6), mat);
  tip.rotation.x = Math.PI / 2;
  tip.position.set(0, 0, 0.46);
  const halo = makeGlowHalo(col, 1.55);
  halo.position.set(0, 0, 0.18);
  g.add(shaft, tip, halo);
  g.scale.setScalar(scale || 1);
  return g;
}

function makeLantern(colorHex, scale, height) {
  const g = new THREE.Group();
  const h = height || 2.8;
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, h, 0.16), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 }));
  post.position.y = h * 0.5;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.14, 0.14), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
  arm.position.set(0.26, h, 0);
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), new THREE.MeshBasicMaterial({ color: colorHex || 0xfde047 }));
  bulb.position.set(0.45, h - 0.18, 0);
  const halo = makeGlowHalo(colorHex || 0xfde047, 1.7);
  halo.position.copy(bulb.position);
  g.add(post, arm, bulb, halo);
  g.scale.setScalar(scale || 1);
  return g;
}

function makeArcaneRuneCircle(colorHex, size) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const col = new THREE.Color(colorHex || 0xf97316);
  const stroke = 'rgba(' + Math.round(col.r * 255) + ',' + Math.round(col.g * 255) + ',' + Math.round(col.b * 255) + ',0.95)';
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(128, 128, 108, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(128, 128, 86, 0, Math.PI * 2); ctx.stroke();
  for (let tri = 0; tri < 2; tri++) {
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + (tri * Math.PI / 3) - Math.PI / 2;
      const x = 128 + Math.cos(a) * 86; const y = 128 + Math.sin(a) * 86;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.stroke();
  }
  ctx.lineWidth = 4;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * 88, 128 + Math.sin(a) * 88);
    ctx.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  return new THREE.Mesh(
    new THREE.PlaneGeometry(size || 2.1, size || 2.1),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
  );
}

/* ---------- Animated Glowing Exhaust Flame Plume ---------- */
function makeExhaustFlamePlume(scale) {
  const g = new THREE.Group();
  const outerMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false });
  const outer = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.25, 10), outerMat);
  outer.rotation.x = Math.PI / 2; outer.position.z = 0.6;

  const midMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false });
  const mid = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.88, 10), midMat);
  mid.rotation.x = Math.PI / 2; mid.position.z = 0.42;

  const coreMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb, transparent: true, opacity: 0.98, blending: THREE.AdditiveBlending, depthWrite: false });
  const core = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.48, 8), coreMat);
  core.rotation.x = Math.PI / 2; core.position.z = 0.22;

  const halo = makeGlowHalo(0xfb923c, 1.5); halo.position.z = 0.16;
  g.add(outer, mid, core, halo);
  g.userData = { outer, mid, core, outerMat, midMat, coreMat, halo };
  g.scale.setScalar(scale || 1);
  return g;
}

function animateExhaustFlames(flames, t, intensity, isTurbo) {
  if (!flames || !flames.length) return;
  const baseCol = isTurbo ? 0x06b6d4 : 0xf97316;
  const midCol = isTurbo ? 0x38bdf8 : 0xfacc15;
  const coreCol = isTurbo ? 0xe0f2fe : 0xfffbeb;
  flames.forEach((f, idx) => {
    const u = f.userData;
    const flick = 0.78 + Math.sin(t * 36 + idx * 1.9) * 0.2 + Math.cos(t * 53 + idx) * 0.12;
    const lenScale = Math.max(0.45, intensity * (isTurbo ? 1.95 : 1.15)) * flick;
    const radScale = (0.9 + (isTurbo ? 0.3 : 0) + Math.sin(t * 44 + idx) * 0.12) * (u.baseScale || 1);
    f.scale.set(radScale, radScale, lenScale * (u.baseScale || 1));
    if (u.outerMat) u.outerMat.color.setHex(baseCol);
    if (u.midMat) u.midMat.color.setHex(midCol);
    if (u.coreMat) u.coreMat.color.setHex(coreCol);
    if (u.halo) {
      u.halo.material.color.setHex(midCol);
      const hs = (isTurbo ? 1.95 : 1.4) * (0.9 + Math.sin(t * 32 + idx) * 0.16);
      u.halo.scale.set(hs, hs, 1);
    }
  });
}

/* ---------- High-End Realistic Architectural Textures & Buildings (Build City Only) ---------- */
const _cityTexCache = {};
function makeCityArchTex(kind, repX, repY) {
  if (!_cityTexCache[kind]) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    if (kind === 'cityBrick') {
      ctx.fillStyle = '#C8B9A6'; ctx.fillRect(0, 0, 256, 256);
      for (let r = 0; r < 16; r++) {
        const off = (r % 2) * 16;
        for (let col = -1; col < 9; col++) {
          const shade = (r * 7 + col * 3) % 4;
          ctx.fillStyle = shade === 0 ? '#9E3E2F' : shade === 1 ? '#B04A38' : shade === 2 ? '#8D3628' : '#BC5642';
          ctx.fillRect(col * 32 + off + 2, r * 16 + 2, 28, 12);
          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          ctx.fillRect(col * 32 + off + 2, r * 16 + 2, 28, 2);
          ctx.fillStyle = 'rgba(0,0,0,0.14)';
          ctx.fillRect(col * 32 + off + 2, r * 16 + 12, 28, 2);
        }
      }
    } else if (kind === 'cityStone') {
      ctx.fillStyle = '#94A3B8'; ctx.fillRect(0, 0, 256, 256);
      for (let r = 0; r < 8; r++) {
        const off = (r % 2) * 32;
        for (let col = -1; col < 5; col++) {
          const s = (r * 5 + col * 2) % 3;
          ctx.fillStyle = s === 0 ? '#CBD5E1' : s === 1 ? '#DCE3EC' : '#B8C4D4';
          ctx.fillRect(col * 64 + off + 2, r * 32 + 2, 60, 28);
          ctx.fillStyle = 'rgba(255,255,255,0.22)';
          ctx.fillRect(col * 64 + off + 2, r * 32 + 2, 60, 3);
          ctx.fillStyle = 'rgba(15,23,42,0.15)';
          ctx.fillRect(col * 64 + off + 2, r * 32 + 27, 60, 3);
        }
      }
    } else if (kind === 'cityStucco') {
      ctx.fillStyle = '#F7EFE1'; ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 650; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(168,140,104,0.11)';
        ctx.fillRect((i * 41) % 254, (i * 73) % 254, 4 + (i % 6), 4 + (i % 5));
      }
    } else if (kind === 'cityRoofTile') {
      ctx.fillStyle = '#1F2937'; ctx.fillRect(0, 0, 256, 256);
      for (let r = 0; r < 16; r++) {
        const off = (r % 2) * 12;
        for (let col = -1; col < 12; col++) {
          ctx.fillStyle = (r + col) % 2 === 0 ? '#FFFFFF' : '#E2E8F0';
          ctx.beginPath();
          ctx.arc(col * 24 + off + 12, r * 16 + 8, 12, 0, Math.PI, false);
          ctx.lineTo(col * 24 + off, r * 16);
          ctx.lineTo(col * 24 + off + 24, r * 16);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,0.24)'; ctx.lineWidth = 1.5; ctx.stroke();
        }
      }
    } else if (kind === 'cityCurtainGlass') {
      ctx.fillStyle = '#0F2942'; ctx.fillRect(0, 0, 256, 256);
      for (let r = 0; r < 8; r++) {
        for (let col = 0; col < 4; col++) {
          const lit = (r * 7 + col * 3) % 5 === 0 || (r * 3 + col) % 7 === 0;
          const g = ctx.createLinearGradient(0, r * 32, 0, r * 32 + 28);
          if (lit) { g.addColorStop(0, '#FEF08A'); g.addColorStop(0.6, '#38BDF8'); g.addColorStop(1, '#0284C7'); }
          else { g.addColorStop(0, '#7DD3FC'); g.addColorStop(0.45, '#0284C7'); g.addColorStop(1, '#0F2942'); }
          ctx.fillStyle = g;
          ctx.fillRect(col * 64 + 4, r * 32 + 4, 56, 24);
          ctx.fillStyle = 'rgba(255,255,255,0.22)';
          ctx.fillRect(col * 64 + 4, r * 32 + 4, 14, 24);
        }
        ctx.fillStyle = '#CBD5E1';
        ctx.fillRect(0, r * 32, 256, 4);
      }
      for (let col = 0; col < 4; col++) {
        ctx.fillStyle = '#94A3B8';
        ctx.fillRect(col * 64, 0, 4, 256);
      }
    } else if (kind === 'cityAwning') {
      for (let col = 0; col < 8; col++) {
        ctx.fillStyle = col % 2 === 0 ? '#FFFFFF' : '#CBD5E1';
        ctx.fillRect(col * 32, 0, 32, 256);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.fillRect(0, 210, 256, 46);
    } else if (kind === 'cityWoodSiding') {
      ctx.fillStyle = '#8B5A2B'; ctx.fillRect(0, 0, 256, 256);
      for (let r = 0; r < 16; r++) {
        ctx.fillStyle = r % 2 === 0 ? '#A06935' : '#855223';
        ctx.fillRect(0, r * 16 + 1, 256, 14);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(0, r * 16 + 1, 256, 2);
      }
    } else if (kind === 'cityClock') {
      ctx.fillStyle = '#B45309'; ctx.beginPath(); ctx.arc(128, 128, 124, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFBEB'; ctx.beginPath(); ctx.arc(128, 128, 106, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1E293B';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.lineWidth = i % 3 === 0 ? 8 : 4;
        ctx.beginPath();
        ctx.moveTo(128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80);
        ctx.lineTo(128 + Math.cos(a) * 98, 128 + Math.sin(a) * 98);
        ctx.stroke();
      }
      ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(86, 86); ctx.stroke();
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(182, 78); ctx.stroke();
      ctx.fillStyle = '#92400E'; ctx.beginPath(); ctx.arc(128, 128, 10, 0, Math.PI * 2); ctx.fill();
    }
    const baseTex = new THREE.CanvasTexture(c);
    baseTex.wrapS = THREE.RepeatWrapping; baseTex.wrapT = THREE.RepeatWrapping;
    baseTex.needsUpdate = true;
    _cityTexCache[kind] = baseTex;
  }
  const tex = _cityTexCache[kind].clone();
  tex.repeat.set(repX || 1, repY || 1);
  tex.needsUpdate = true;
  return tex;
}

function addFramedWindow(parent, x, y, z, w, h, lit, ry) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  if (ry) grp.rotation.y = ry;
  const frameM = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.3 });
  const sillM = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 });
  const glassM = lit
    ? new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.72, roughness: 0.14 })
    : new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, roughness: 0.08, metalness: 0.25, clearcoat: 1.0, clearcoatRoughness: 0.06 });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.12), frameM);
  const pane = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.14), glassM);
  const mullV = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.16), frameM);
  const mullH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.16), frameM);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.09, 0.24), sillM);
  sill.position.set(0, -h * 0.5 - 0.06, 0.06);
  grp.add(frame, pane, mullV, mullH, sill);
  parent.add(grp);
}

function addCityPlanter(parent, x, z) {
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.36, 0.5), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 }));
  box.position.set(x, 0.18, z);
  const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 }));
  bush.position.set(x, 0.48, z); bush.scale.set(1.25, 0.85, 0.8);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), new THREE.MeshBasicMaterial({ color: 0xf472b6 }));
  fl.position.set(x - 0.18, 0.62, z + 0.15);
  const fl2 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
  fl2.position.set(x + 0.18, 0.6, z + 0.14);
  parent.add(box, bush, fl, fl2);
}

function makeDetailedCityBuilding(style, roofHex, wallHex, scale) {
  const g = new THREE.Group();
  const rCol = roofHex || 0xdc2626;
  const wCol = wallHex || 0xfef3c7;

  const stoneMat = new THREE.MeshStandardMaterial({ map: makeCityArchTex('cityStone', 2, 1), roughness: 0.82 });
  const stuccoMat = new THREE.MeshStandardMaterial({ map: makeCityArchTex('cityStucco', 2, 2), color: wCol, roughness: 0.78 });
  const brickMat = new THREE.MeshStandardMaterial({ map: makeCityArchTex('cityBrick', 2, 2), roughness: 0.8 });
  const roofMat = new THREE.MeshStandardMaterial({ map: makeCityArchTex('cityRoofTile', 3, 2), color: rCol, roughness: 0.56, metalness: 0.08 });
  const woodMat = new THREE.MeshStandardMaterial({ map: makeCityArchTex('cityWoodSiding', 2, 2), roughness: 0.84 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.3 });
  const goldTrim = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.78, roughness: 0.24 });
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x5c2d0e, roughness: 0.78 });
  const lampGlow = new THREE.MeshBasicMaterial({ color: 0xfde047 });

  const addPlinth = (w, d, h) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stoneMat);
    p.position.y = h * 0.5; p.receiveShadow = true; p.castShadow = true;
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.5, h * 0.55, 0.55), stoneMat);
    step.position.set(0, h * 0.28, d * 0.5 + 0.26);
    g.add(p, step);
  };

  if (style === 'windmill') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.85, 1.6, 12), stoneMat); base.position.y = 0.8; base.castShadow = true;
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.45, 3.6, 12), stuccoMat); tower.position.y = 3.2; tower.castShadow = true;
    const gallery = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 0.22, 12), woodMat); gallery.position.y = 3.55;
    const rail = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.06, 6, 16), woodMat); rail.rotation.x = Math.PI / 2; rail.position.y = 4.02;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.35, 1.45, 12), roofMat); cap.position.y = 5.65;
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.35, 0.24), doorMat); door.position.set(0, 0.75, 1.6);
    const blades = new THREE.Group(); blades.position.set(0, 4.75, 1.18);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.42, 10), darkMetal); hub.rotation.x = Math.PI / 2; blades.add(hub);
    for (let i = 0; i < 4; i++) {
      const bg = new THREE.Group();
      const spar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.7, 0.1), woodMat); spar.position.y = 1.35;
      const sail = new THREE.Mesh(new THREE.BoxGeometry(0.72, 2.05, 0.05), new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.72 })); sail.position.set(0.36, 1.48, 0.04);
      bg.add(spar, sail); bg.rotation.z = (i * Math.PI) / 2; blades.add(bg);
    }
    addFramedWindow(g, 0, 2.8, 1.3, 0.56, 0.65, true);
    addCityPlanter(g, -1.25, 1.55); addCityPlanter(g, 1.25, 1.55);
    g.add(base, tower, gallery, rail, cap, door, blades);
    g.userData.blades = blades;
  } else if (style === 'shrine') {
    addPlinth(4.4, 4.4, 0.5);
    const pg = makePagodaTower(2, rCol, 0xfacc15, 0.92); pg.position.y = 0.5; g.add(pg);
    [-1.6, 1.6].forEach((lx) => {
      const sl = makeLantern(0xfde047, 0.62, 1.8); sl.position.set(lx, 0.5, 1.9); g.add(sl);
    });
  } else if (style === 'tower') {
    addPlinth(2.9, 2.9, 0.6);
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(2.35, 5.4, 2.35), brickMat); shaft.position.y = 3.3; shaft.castShadow = true;
    const belt1 = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.28, 2.65), stoneMat); belt1.position.y = 3.2;
    const belt2 = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.34, 2.75), stoneMat); belt2.position.y = 5.95;
    const belfry = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.4, 2.15), stoneMat); belfry.position.y = 6.75;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(1.78, 2.8, 4), roofMat); spire.position.y = 8.8; spire.rotation.y = Math.PI / 4;
    const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.24), goldTrim); finial.position.y = 10.32;
    const clockMat = new THREE.MeshBasicMaterial({ map: makeCityArchTex('cityClock', 1, 1) });
    [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((ry) => {
      const cf = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.14, 20), clockMat);
      cf.rotation.x = Math.PI / 2;
      const cg = new THREE.Group(); cg.position.set(0, 4.9, 0); cg.rotation.y = ry;
      cf.position.z = 1.2; cg.add(cf); g.add(cg);
    });
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.45, 0.2), doorMat); door.position.set(0, 1.32, 1.2);
    const doorArch = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.1, 6, 16, Math.PI), stoneMat); doorArch.position.set(0, 1.98, 1.24);
    addFramedWindow(g, 0, 2.85, 1.22, 0.6, 0.85, true);
    addCityPlanter(g, -1.1, 1.55); addCityPlanter(g, 1.1, 1.55);
    g.add(shaft, belt1, belt2, belfry, spire, finial, door, doorArch);
  } else if (style === 'skyscraper') {
    addPlinth(3.8, 3.8, 0.55);
    const lobby = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.35, 3.4), stoneMat); lobby.position.y = 1.22; lobby.castShadow = true;
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.9), darkMetal); canopy.position.set(0, 1.78, 2.05);
    const glassCurtain = new THREE.MeshPhysicalMaterial({ map: makeCityArchTex('cityCurtainGlass', 1, 2), roughness: 0.12, metalness: 0.58, clearcoat: 1.0, clearcoatRoughness: 0.08 });
    const midTower = new THREE.Mesh(new THREE.BoxGeometry(2.9, 5.2, 2.9), glassCurtain); midTower.position.y = 4.45; midTower.castShadow = true;
    const setback = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.5, 2.15), glassCurtain); setback.position.y = 8.3; setback.castShadow = true;
    const bandMat = new THREE.MeshStandardMaterial({ color: rCol, metalness: 0.52, roughness: 0.28 });
    [1.92, 4.45, 7.05].forEach((by, bi) => {
      const bw = bi === 2 ? 3.12 : 3.16;
      const b = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.24, bw), bandMat); b.position.y = by; g.add(b);
    });
    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.34, 2.35), darkMetal); cap.position.y = 9.65;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 1.9, 8), darkMetal); mast.position.y = 10.65;
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a })); beacon.position.y = 11.65;
    addFramedWindow(g, 0, 1.2, 1.72, 1.6, 1.0, true);
    addCityPlanter(g, -1.45, 1.95); addCityPlanter(g, 1.45, 1.95);
    g.add(lobby, canopy, midTower, setback, cap, mast, beacon);
  } else if (style === 'apartment') {
    addPlinth(3.8, 3.2, 0.45);
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.5, 5.1, 2.8), stuccoMat); body.position.y = 3.0; body.castShadow = true;
    const groundBand = new THREE.Mesh(new THREE.BoxGeometry(3.58, 1.2, 2.88), brickMat); groundBand.position.y = 1.05;
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(3.78, 0.3, 3.08), trimMat); cornice.position.y = 5.65;
    const accentTrim = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.18, 2.95), roofMat); accentTrim.position.y = 5.88;
    const railM = new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, roughness: 0.1, transparent: true, opacity: 0.65 });
    for (let fl = 0; fl < 3; fl++) {
      const wy = 1.95 + fl * 1.42;
      [-1.02, 0, 1.02].forEach((wx, wi) => {
        addFramedWindow(g, wx, wy, 1.43, 0.66, 0.78, (fl + wi) % 2 === 0);
        if (fl > 0 && wi !== 1) {
          const slab = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.56), stoneMat); slab.position.set(wx, wy - 0.44, 1.7);
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.32, 0.06), railM); rail.position.set(wx, wy - 0.22, 1.96);
          g.add(slab, rail);
        }
      });
    }
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.18), doorMat); door.position.set(0, 1.0, 1.44);
    const awning = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 0.65), roofMat); awning.position.set(0, 1.62, 1.72);
    const roofShrub = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.38, 0.7), new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.85 })); roofShrub.position.set(0, 6.12, -0.6);
    addCityPlanter(g, -1.25, 1.65); addCityPlanter(g, 1.25, 1.65);
    g.add(body, groundBand, cornice, accentTrim, door, awning, roofShrub);
  } else if (style === 'observatory') {
    addPlinth(4.0, 4.0, 0.48);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.92, 3.1, 18), stoneMat); base.position.y = 2.02; base.castShadow = true;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.14, 8, 22), trimMat); ring.rotation.x = Math.PI / 2; ring.position.y = 3.56;
    const domeMat = new THREE.MeshPhysicalMaterial({ color: rCol, metalness: 0.62, roughness: 0.2, clearcoat: 1.0, clearcoatRoughness: 0.08 });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.78, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2), domeMat); dome.position.y = 3.56;
    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.75, 1.25), darkMetal); slit.position.set(0.68, 4.45, 0); slit.rotation.z = -0.32;
    const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 2.25, 12), darkMetal); scope.rotation.z = -0.68; scope.position.set(1.22, 4.78, 0);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 12), new THREE.MeshBasicMaterial({ color: 0x7dd3fc })); lens.rotation.z = -0.68; lens.position.set(1.98, 5.42, 0);
    const entry = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.75, 0.9), stoneMat); entry.position.set(0, 1.35, 1.8);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.3, 0.14), doorMat); door.position.set(0, 1.15, 2.26);
    addCityPlanter(g, -1.2, 2.2); addCityPlanter(g, 1.2, 2.2);
    g.add(base, ring, dome, slit, scope, lens, entry, door);
  } else if (style === 'castle') {
    addPlinth(4.6, 3.8, 0.45);
    const keep = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.4, 2.8), stoneMat); keep.position.y = 2.15; keep.castShadow = true;
    const upperKeep = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.45, 1.9), stoneMat); upperKeep.position.y = 4.55;
    const upperRoof = new THREE.Mesh(new THREE.ConeGeometry(1.85, 1.45, 4), roofMat); upperRoof.position.y = 6.0; upperRoof.rotation.y = Math.PI / 4;
    for (let bx = -1.6; bx <= 1.6; bx += 0.8) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.46, 0.36), stoneMat); m.position.set(bx, 4.06, 1.26); g.add(m);
    }
    [-2.0, 2.0].forEach((tx) => {
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.82, 4.5, 12), stoneMat); tw.position.set(tx, 2.7, 1.25); tw.castShadow = true;
      const rf = new THREE.Mesh(new THREE.ConeGeometry(1.06, 1.65, 12), roofMat); rf.position.set(tx, 5.75, 1.25);
      const fn = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), goldTrim); fn.position.set(tx, 6.62, 1.25);
      addFramedWindow(g, tx, 3.6, 1.98, 0.34, 0.56, true);
      g.add(tw, rf, fn);
    });
    const gate = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.6, 0.2), doorMat); gate.position.set(0, 1.25, 1.42);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.14, 6, 18, Math.PI), stoneMat); arch.position.set(0, 1.92, 1.45);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.35, 6), goldTrim); pole.position.set(0, 7.25, 0);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.4, 0.06), new THREE.MeshStandardMaterial({ color: 0xef4444 })); flag.position.set(0.42, 7.62, 0);
    [-0.95, 0.95].forEach((sx) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), lampGlow); s.position.set(sx, 2.2, 1.56); g.add(s); });
    addFramedWindow(g, 0, 3.1, 1.43, 0.56, 0.72, true);
    g.add(keep, upperKeep, upperRoof, gate, arch, pole, flag);
  } else if (style === 'bakery' || style === 'cafe' || style === 'market') {
    addPlinth(3.8, 3.2, 0.36);
    const wallMat = style === 'bakery' ? brickMat : stuccoMat;
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.45, 2.6), wallMat); body.position.y = 1.58; body.castShadow = true;
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(3.64, 0.38, 2.84), trimMat); parapet.position.y = 2.94;
    const topCap = new THREE.Mesh(new THREE.BoxGeometry(3.72, 0.16, 2.92), roofMat); topCap.position.y = 3.18;
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.44, 0.18), new THREE.MeshStandardMaterial({ color: rCol, roughness: 0.45 })); signBoard.position.set(0, 2.55, 1.36);
    const awningMat = new THREE.MeshStandardMaterial({ map: makeCityArchTex('cityAwning', 2, 1), color: rCol, roughness: 0.65 });
    const awning = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.12, 0.95), awningMat); awning.position.set(0, 1.98, 1.7); awning.rotation.x = 0.28;
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.45, 0.16), doorMat); door.position.set(0, 1.08, 1.32);
    addFramedWindow(g, -1.06, 1.25, 1.32, 0.85, 0.95, true);
    addFramedWindow(g, 1.06, 1.25, 1.32, 0.85, 0.95, true);
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.35, 0.56), brickMat); chimney.position.set(1.1, 3.6, -0.7);
    const sconceL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), lampGlow); sconceL.position.set(-0.54, 1.62, 1.42);
    const sconceR = sconceL.clone(); sconceR.position.x = 0.54;
    addCityPlanter(g, -1.35, 1.58); addCityPlanter(g, 1.35, 1.58);
    g.add(body, parapet, topCap, signBoard, awning, door, chimney, sconceL, sconceR);
  } else if (style === 'library') {
    addPlinth(4.2, 3.4, 0.52);
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.75, 2.7), stuccoMat); body.position.y = 1.9; body.castShadow = true;
    const frieze = new THREE.Mesh(new THREE.BoxGeometry(3.92, 0.34, 3.05), trimMat); frieze.position.y = 3.4;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.05, 1.6, 4), roofMat); roof.position.y = 4.35; roof.rotation.y = Math.PI / 4;
    const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.72, 10), trimMat); cupola.position.y = 5.15;
    const cDome = new THREE.Mesh(new THREE.SphereGeometry(0.48, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), goldTrim); cDome.position.y = 5.48;
    [-1.35, -0.58, 0.58, 1.35].forEach((px) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 2.6, 10), trimMat); col.position.set(px, 1.82, 1.55); g.add(col);
    });
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.6, 0.18), doorMat); door.position.set(0, 1.32, 1.36);
    addFramedWindow(g, -1.0, 2.0, 1.38, 0.62, 1.15, true);
    addFramedWindow(g, 1.0, 2.0, 1.38, 0.62, 1.15, true);
    addCityPlanter(g, -1.65, 1.62); addCityPlanter(g, 1.65, 1.62);
    g.add(body, frieze, roof, cupola, cDome, door);
  } else {
    addPlinth(3.6, 3.1, 0.36);
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.15, 2.15, 2.55), stuccoMat); base.position.y = 1.44; base.castShadow = true;
    const beamL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.2, 2.64), woodMat); beamL.position.set(-1.52, 1.44, 0);
    const beamR = beamL.clone(); beamR.position.x = 1.52;
    const roofL = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.24, 1.95), roofMat); roofL.position.set(0, 2.95, -0.78); roofL.rotation.x = 0.54;
    const roofR = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.24, 1.95), roofMat); roofR.position.set(0, 2.95, 0.78); roofR.rotation.x = -0.54;
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.22, 0.28), trimMat); ridge.position.y = 3.45;
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.55, 0.56), brickMat); chimney.position.set(1.0, 3.42, -0.65);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.25, 0.16), doorMat); door.position.set(0, 0.98, 1.3);
    addFramedWindow(g, -0.92, 1.4, 1.3, 0.6, 0.66, true);
    addFramedWindow(g, 0.92, 1.4, 1.3, 0.6, 0.66, true);
    addCityPlanter(g, -1.15, 1.52); addCityPlanter(g, 1.15, 1.52);
    g.add(base, beamL, beamR, roofL, roofR, ridge, chimney, door);
  }
  g.scale.setScalar(scale || 1);
  return g;
}

function CityBuildingPreview3D({ blueprint }) {
  const mountRef = useRef(null);
  const yawRef = useRef(0.52);

  useEffect(() => {
    const el = mountRef.current; if (!el || !blueprint) return;
    let renderer; try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    el.innerHTML = ''; el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
    const sizeUp = () => {
      const w = Math.max(180, el.clientWidth); const h = Math.max(150, el.clientHeight);
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
    };
    sizeUp(); const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sizeUp) : null; if (ro) ro.observe(el);

    scene.add(new THREE.HemisphereLight(0xfffbeb, 0x1e293b, 1.35));
    const kl = new THREE.DirectionalLight(0xffffff, 1.35); kl.position.set(6, 10, 8); kl.castShadow = true; scene.add(kl);
    const rl = new THREE.DirectionalLight(0x38bdf8, 0.65); rl.position.set(-6, 5, -5); scene.add(rl);

    const ped = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.4, 0.28, 32), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.35, roughness: 0.4 }));
    ped.position.y = -0.14; ped.receiveShadow = true;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.06, 8, 32), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.01;
    scene.add(ped, rim);

    const bMesh = makeDetailedCityBuilding(blueprint.style, blueprint.color, 0xfef3c7, 1.0);
    const box = new THREE.Box3().setFromObject(bMesh);
    const size = new THREE.Vector3(); box.getSize(size);
    const center = new THREE.Vector3(); box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z, 1);
    const normScale = 3.15 / maxDim;
    const holder = new THREE.Group();
    bMesh.scale.multiplyScalar(normScale);
    bMesh.position.set(-center.x * normScale, -box.min.y * normScale, -center.z * normScale);
    holder.add(bMesh);
    scene.add(holder);

    let dragging = false; let lastX = 0;
    const onDown = (e) => { dragging = true; lastX = e.clientX; };
    const onMove = (e) => { if (!dragging) return; yawRef.current += (e.clientX - lastX) * 0.015; lastX = e.clientX; };
    const onUp = () => { dragging = false; };
    const onTS = (e) => { if (e.touches.length === 1) { dragging = true; lastX = e.touches[0].clientX; } };
    const onTM = (e) => { if (dragging && e.touches.length === 1) { yawRef.current += (e.touches[0].clientX - lastX) * 0.015; lastX = e.touches[0].clientX; } };
    const onTE = () => { dragging = false; };
    el.addEventListener('mousedown', onDown); window.addEventListener('mousemove', onMove); window.addEventListener('mouseup', onUp);
    el.addEventListener('touchstart', onTS, { passive: true }); el.addEventListener('touchmove', onTM, { passive: true }); el.addEventListener('touchend', onTE, { passive: true });

    let raf = 0; const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta());
      if (!dragging) yawRef.current += dt * 0.45;
      holder.rotation.y = yawRef.current;
      if (bMesh.userData.blades) bMesh.userData.blades.rotation.z -= dt * 1.4;
      camera.position.set(0, 2.55, 6.4);
      camera.lookAt(0, 1.25, 0);
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf); if (ro) ro.disconnect();
      el.removeEventListener('mousedown', onDown); window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp);
      el.removeEventListener('touchstart', onTS); el.removeEventListener('touchmove', onTM); el.removeEventListener('touchend', onTE);
      renderer.dispose();
    };
  }, [blueprint]);

  return <div ref={mountRef} className="w-full h-full sk-touch-none cursor-grab active:cursor-grabbing" />;
}

function makeCrystalTree(colorHex, scale) {
  const g = new THREE.Group();
  const col = colorHex || 0xc084fc;
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x1f1933, roughness: 0.9 });
  const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.42, 2.2, 6), trunkMat); t1.position.y = 1.1;
  const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 1.1, 6), trunkMat); t2.position.set(0.35, 1.9, 0.15); t2.rotation.z = -0.5;
  g.add(t1, t2);
  const cryMat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.65, roughness: 0.14, metalness: 0.35, transparent: true, opacity: 0.92 });
  [[0, 2.8, 0, 0.95, 1.85, 0], [0.55, 2.35, 0.35, 0.62, 1.25, -0.4], [-0.5, 2.3, -0.2, 0.58, 1.15, 0.38], [0.1, 2.45, -0.48, 0.5, 1.1, -0.18]].forEach(([x, y, z, r, h, rz]) => {
    const c = new THREE.Mesh(new THREE.OctahedronGeometry(r, 0), cryMat);
    c.scale.set(0.65, h / (r * 1.4), 0.65); c.position.set(x, y, z); c.rotation.z = rz; g.add(c);
  });
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.35), new THREE.MeshBasicMaterial({ color: 0xffffff })); core.position.set(0, 2.75, 0);
  const halo = makeGlowHalo(col, 3.6); halo.position.set(0, 2.75, 0);
  g.add(core, halo);
  g.scale.setScalar(scale || 1);
  return g;
}

/* ---------- High-End Stylized 3D Shadow Realm Architectural Props ---------- */
function makeShadowBrazier(colorHex, scale) {
  const g = new THREE.Group();
  const fCol = colorHex || 0xf97316;
  const stoneM = new THREE.MeshStandardMaterial({ color: 0x3b324d, roughness: 0.85 });
  const ironM = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.4 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.36, 0.95), stoneM); base.position.y = 0.18;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 1.1, 6), stoneM); shaft.position.y = 0.9;
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.32, 0.34, 8), ironM); bowl.position.y = 1.56;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.06, 6, 12), ironM); rim.rotation.x = Math.PI / 2; rim.position.y = 1.72;
  const flameOuter = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.85, 6), new THREE.MeshBasicMaterial({ color: fCol })); flameOuter.position.y = 2.02;
  const flameCore = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.52, 6), new THREE.MeshBasicMaterial({ color: 0xfef08a })); flameCore.position.y = 1.9;
  const halo = makeGlowHalo(fCol, 2.75); halo.position.y = 2.1;
  g.add(base, shaft, bowl, rim, flameOuter, flameCore, halo);
  g.userData.flame = flameOuter; g.userData.flameCore = flameCore;
  g.scale.setScalar(scale || 1);
  return g;
}

function makeShadowBoulder(scale) {
  const g = new THREE.Group();
  const sMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92 });
  const mMat = new THREE.MeshStandardMaterial({ color: 0x1e5c3e, roughness: 0.9 });
  const r1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.9, 0), sMat); r1.position.set(0, 0.48, 0); r1.scale.set(1.25, 0.72, 1.0);
  const r2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), sMat); r2.position.set(0.85, 0.28, 0.32);
  const moss = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), mMat); moss.position.set(-0.25, 0.82, 0.15); moss.scale.set(1.3, 0.4, 1.1);
  g.add(r1, r2, moss); g.scale.setScalar(scale || 1);
  return g;
}

function makeShadowFence(len) {
  const g = new THREE.Group();
  const L = len || 6.0;
  const stoneM = new THREE.MeshStandardMaterial({ color: 0x312a42, roughness: 0.85 });
  const ironM = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.65, roughness: 0.4 });
  const curb = new THREE.Mesh(new THREE.BoxGeometry(L, 0.52, 0.44), stoneM); curb.position.y = 0.26; g.add(curb);
  [-L * 0.5, L * 0.5].forEach((px) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.85, 0.68), stoneM); p.position.set(px, 0.92, 0);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.42, 4), stoneM); cap.position.set(px, 2.04, 0); cap.rotation.y = Math.PI / 4;
    g.add(p, cap);
  });
  const rail = new THREE.Mesh(new THREE.BoxGeometry(L, 0.1, 0.12), ironM); rail.position.y = 1.48; g.add(rail);
  const bars = Math.max(4, Math.floor(L * 1.4));
  for (let i = 1; i < bars; i++) {
    const bx = -L * 0.5 + (i / bars) * L;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.28, 6), ironM); bar.position.set(bx, 1.04, 0);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.22, 4), ironM); tip.position.set(bx, 1.72, 0);
    g.add(bar, tip);
  }
  return g;
}

function makeShadowCrateCluster() {
  const g = new THREE.Group();
  const wM = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.86 });
  const dM = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
  const iM = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.55 });
  const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), wM); c1.position.set(0, 0.45, 0);
  const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.72, 0.72), dM); c2.position.set(0.88, 0.36, 0.18); c2.rotation.y = 0.28;
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.95, 10), wM); barrel.position.set(-0.78, 0.48, 0.22);
  const bRing = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.035, 6, 12), iM); bRing.rotation.x = Math.PI / 2; bRing.position.set(-0.78, 0.76, 0.22);
  const bRing2 = bRing.clone(); bRing2.position.y = 0.22;
  g.add(c1, c2, barrel, bRing, bRing2);
  return g;
}

function makeShadowRunicArch(colorHex) {
  const g = new THREE.Group();
  const col = colorHex || 0xc084fc;
  const stoneM = new THREE.MeshStandardMaterial({ color: 0x2e2640, roughness: 0.82 });
  const glowM = new THREE.MeshBasicMaterial({ color: col });
  const dais = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.32, 2.2), stoneM); dais.position.y = 0.16;
  const pL = new THREE.Mesh(new THREE.BoxGeometry(0.95, 4.4, 0.95), stoneM); pL.position.set(-2.0, 2.2, 0);
  const pR = pL.clone(); pR.position.x = 2.0;
  const capL = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.34, 1.28), stoneM); capL.position.set(-2.0, 4.48, 0);
  const capR = capL.clone(); capR.position.x = 2.0;
  const arch = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.34, 8, 24, Math.PI), stoneM); arch.position.set(0, 4.2, 0);
  const innerGlow = new THREE.Mesh(new THREE.TorusGeometry(1.68, 0.1, 8, 24, Math.PI), glowM); innerGlow.position.set(0, 4.2, 0.08);
  const rL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.8, 0.12), glowM); rL.position.set(-2.0, 2.3, 0.5);
  const rR = rL.clone(); rR.position.x = 2.0;
  const keystone = new THREE.Mesh(new THREE.OctahedronGeometry(0.42), glowM); keystone.position.set(0, 6.45, 0);
  const halo = makeGlowHalo(col, 3.0); halo.position.set(0, 6.45, 0);
  g.add(dais, pL, pR, capL, capR, arch, innerGlow, rL, rR, keystone, halo);
  return g;
}

function makeShadowCastleKeep(brickTex, towerBrickTex, scale) {
  const g = new THREE.Group();
  const castleM = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.78 });
  const towerM = new THREE.MeshStandardMaterial({ map: towerBrickTex || brickTex, roughness: 0.78 });
  const roofM = new THREE.MeshStandardMaterial({ color: 0x311457, roughness: 0.58, metalness: 0.2 });
  const trimM = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.65, roughness: 0.28 });
  const banM = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.68 });
  const winM = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
  const ironM = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.35 });

  const keep = new THREE.Mesh(new THREE.BoxGeometry(10.8, 7.6, 6.2), castleM); keep.position.set(0, 3.8, -0.4); keep.castShadow = true;
  const upperKeep = new THREE.Mesh(new THREE.BoxGeometry(6.6, 3.4, 4.4), castleM); upperKeep.position.set(0, 9.2, -0.9);
  const upperRoof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 3.1, 4), roofM); upperRoof.position.set(0, 12.4, -0.9); upperRoof.rotation.y = Math.PI / 4;
  const upperFinial = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 1.5, 6), trimM); upperFinial.position.set(0, 14.3, -0.9);
  g.add(keep, upperKeep, upperRoof, upperFinial);

  const ledge = new THREE.Mesh(new THREE.BoxGeometry(11.3, 0.36, 6.7), ironM); ledge.position.set(0, 7.6, -0.4); g.add(ledge);
  for (let bx = -4.2; bx <= 4.2; bx += 2.1) {
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 0.95), castleM); merlon.position.set(bx, 8.28, 2.38); g.add(merlon);
  }
  [-3.8, 3.8].forEach((bx) => {
    const bt = new THREE.Mesh(new THREE.BoxGeometry(0.9, 6.8, 0.95), towerM); bt.position.set(bx, 3.4, 2.85); g.add(bt);
  });

  [-5.8, 5.8].forEach((tx) => {
    const tw = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 2.15, 9.8, 12), towerM); tw.position.set(tx, 4.9, 1.0); tw.castShadow = true;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.1, 0.72, 12), castleM); crown.position.set(tx, 9.9, 1.0);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.55, 3.9, 12), roofM); roof.position.set(tx, 12.1, 1.0);
    const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.28), trimM); finial.position.set(tx, 14.15, 1.0);
    const wFrame = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.72, 0.24), ironM); wFrame.position.set(tx, 6.4, 2.96);
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.45, 0.26), winM); win.position.set(tx, 6.4, 2.98);
    const wBar = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 0.3), ironM); wBar.position.set(tx, 6.4, 3.0);
    const wLo = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.95, 0.24), new THREE.MeshBasicMaterial({ color: 0xf97316 })); wLo.position.set(tx, 3.2, 3.04);
    g.add(tw, crown, roof, finial, wFrame, win, wBar, wLo);
  });

  [-2.85, 2.85].forEach((bx) => {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 6), trimM); rod.rotation.z = Math.PI / 2; rod.position.set(bx, 6.18, 2.82);
    const ban = new THREE.Mesh(new THREE.BoxGeometry(1.28, 2.95, 0.14), banM); ban.position.set(bx, 4.65, 2.8);
    const bTrim = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.2, 0.16), trimM); bTrim.position.set(bx, 3.25, 2.82);
    g.add(rod, ban, bTrim);
  });

  const door = new THREE.Mesh(new THREE.BoxGeometry(3.5, 3.25, 0.45), new THREE.MeshBasicMaterial({ color: 0x05050a })); door.position.set(0, 1.62, 2.66);
  const archFrame = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.32, 8, 28, Math.PI), castleM); archFrame.position.set(0, 2.1, 2.74);
  const gateArch = new THREE.Mesh(new THREE.TorusGeometry(1.88, 0.16, 8, 28, Math.PI), winM); gateArch.position.set(0, 2.1, 2.84);
  for (let gx = -1.2; gx <= 1.2; gx += 0.6) {
    const spear = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.25, 5), ironM); spear.position.set(gx, 3.05, 2.74); g.add(spear);
  }
  const sL = makeShadowBrazier(0xf97316, 0.92); sL.position.set(-2.95, 0, 3.85);
  const sR = makeShadowBrazier(0xf97316, 0.92); sR.position.set(2.95, 0, 3.85);
  const topWin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 0.2), new THREE.MeshBasicMaterial({ color: 0xc084fc })); topWin.position.set(0, 9.2, 1.32);
  const topWinFrame = new THREE.Mesh(new THREE.BoxGeometry(1.68, 1.68, 0.18), ironM); topWinFrame.position.set(0, 9.2, 1.3);
  g.add(door, archFrame, gateArch, sL, sR, topWinFrame, topWin);

  g.userData.braziers = [sL, sR];
  g.scale.setScalar(scale || 1);
  return g;
}

function makeShadowAbandonedManor(brickTex) {
  const g = new THREE.Group();
  const stoneM = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.85 });
  const timberM = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
  const wallM = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.82 });
  const roofM = new THREE.MeshStandardMaterial({ color: 0x2e1065, roughness: 0.72 });
  const winGlow = new THREE.MeshBasicMaterial({ color: 0xfb923c });
  const winDark = new THREE.MeshBasicMaterial({ color: 0x0f172a });

  const base = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.8, 4.8), stoneM); base.position.y = 1.4; base.castShadow = true;
  const upper = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.4, 5.2), wallM); upper.position.y = 4.0;
  [-3.2, 0, 3.2].forEach((tx) => { const bm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.5, 5.36), timberM); bm.position.set(tx, 4.0, 0); g.add(bm); });
  const rL = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.36, 3.65), roofM); rL.position.set(0, 6.05, -1.35); rL.rotation.x = 0.56;
  const rR = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.36, 3.65), roofM); rR.position.set(0, 6.05, 1.35); rR.rotation.x = -0.56;
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(7.7, 0.35, 0.45), timberM); ridge.position.y = 7.05;
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.0, 3.4, 1.0), stoneM); chimney.position.set(2.2, 6.5, -1.1);
  const porch = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.35, 1.6), stoneM); porch.position.set(0, 0.18, 3.1);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.0, 0.2), timberM); door.position.set(0, 1.2, 2.42);
  const pRoof = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.2, 1.8), roofM); pRoof.position.set(0, 2.5, 3.1); pRoof.rotation.x = 0.2;
  [-2.1, 2.1].forEach((wx, i) => {
    const w1 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.0, 0.18), i === 0 ? winGlow : winDark); w1.position.set(wx, 1.6, 2.42);
    const w2 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.0, 0.18), i === 1 ? winGlow : winDark); w2.position.set(wx, 4.0, 2.62);
    g.add(w1, w2);
  });
  const brazier = makeShadowBrazier(0xf97316, 0.72); brazier.position.set(2.1, 0, 3.6);
  const crates = makeShadowCrateCluster(); crates.position.set(-2.6, 0, 3.3);
  g.add(base, upper, rL, rR, ridge, chimney, porch, door, pRoof, brazier, crates);
  g.userData.braziers = [brazier];
  return g;
}

function makeShadowWatchtower(brickTex) {
  const g = new THREE.Group();
  const stoneM = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.8 });
  const timberM = new THREE.MeshStandardMaterial({ color: 0x5c2d0e, roughness: 0.88 });
  const roofM = new THREE.MeshStandardMaterial({ color: 0x3b0764, roughness: 0.62 });
  const banM = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.7 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.6, 4.4), stoneM); base.position.y = 0.8;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.15, 6.2, 8), stoneM); shaft.position.y = 4.2; shaft.castShadow = true;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.45, 5.1), timberM); deck.position.y = 7.45;
  [[0, 2.35, 5.1, 0.28], [0, -2.35, 5.1, 0.28], [-2.35, 0, 0.28, 5.1], [2.35, 0, 0.28, 5.1]].forEach(([rx, rz, rw, rd]) => {
    const r = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.85, rd), timberM); r.position.set(rx, 8.0, rz); g.add(r);
  });
  [[-2.1, -2.1], [2.1, -2.1], [-2.1, 2.1], [2.1, 2.1]].forEach(([px, pz]) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.8, 0.28), timberM); p.position.set(px, 8.85, pz); g.add(p);
  });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 2.9, 4), roofM); roof.position.y = 11.45; roof.rotation.y = Math.PI / 4;
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.9, 0.24), timberM); door.position.set(0, 0.95, 2.22);
  const ban = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.4, 0.14), banM); ban.position.set(0, 5.1, 2.02);
  const topFire = makeShadowBrazier(0xf97316, 0.9); topFire.position.set(0, 7.65, 0);
  const gFire = makeShadowBrazier(0xf97316, 0.78); gFire.position.set(2.8, 0, 2.8);
  const crates = makeShadowCrateCluster(); crates.position.set(-3.0, 0, 2.3);
  g.add(base, shaft, deck, roof, door, ban, topFire, gFire, crates);
  g.userData.braziers = [topFire, gFire];
  return g;
}

function makeAnimalCage(species, scale) {
  const g = new THREE.Group();
  const baseM = new THREE.MeshStandardMaterial({ color: 0x312a42, roughness: 0.85 });
  const ironM = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.3 });
  const goldM = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.78, roughness: 0.2 });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.26, 2.65), baseM); plinth.position.y = 0.13; g.add(plinth);
  const pet = buildSharedBlockyAvatarRig({ character: species || 'rabbit' }, { hideCompanion: true });
  pet.scale.setScalar(0.88); pet.position.y = 0.26; g.add(pet);

  const barsGroup = new THREE.Group();
  [[-1.18, -1.18], [1.18, -1.18], [-1.18, 1.18], [1.18, 1.18]].forEach(([px, pz]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.45, 8), ironM); p.position.set(px, 1.48, pz); barsGroup.add(p);
  });
  [-0.58, 0, 0.58].forEach((off) => {
    [[off, -1.18], [off, 1.18], [-1.18, off], [1.18, off]].forEach(([bx, bz]) => {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.35, 6), ironM); b.position.set(bx, 1.44, bz); barsGroup.add(b);
    });
  });
  const topFrame = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.22, 2.58), ironM); topFrame.position.y = 2.65;
  const capRoof = new THREE.Mesh(new THREE.ConeGeometry(2.05, 0.9, 4), new THREE.MeshStandardMaterial({ color: 0x3b0764, roughness: 0.6 })); capRoof.position.y = 3.16; capRoof.rotation.y = Math.PI / 4;
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.16), goldM); lock.position.set(0, 1.25, 1.24);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.08, 8, 24), new THREE.MeshBasicMaterial({ color: 0xfacc15 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.08;
  const halo = makeGlowHalo(0xfde047, 2.6); halo.position.set(0, 2.1, 0);
  barsGroup.add(topFrame, capRoof, lock, ring, halo);
  g.add(barsGroup);

  g.scale.setScalar(scale || 1);
  return { group: g, bars: barsGroup, pet };
}

function makeVoxelTree(kind, scale) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, 2.0, 6), new THREE.MeshStandardMaterial({ color: 0x6b3e26, roughness: 0.9 }));
  trunk.position.y = 1.0; trunk.castShadow = true;
  g.add(trunk);
  if (kind === 'pine') {
    [[0, 2.2, 1.4, 1.6, 0x15803d], [0, 3.1, 1.1, 1.4, 0x16a34a], [0, 3.85, 0.72, 1.1, 0x22c55e]].forEach(([x, y, r, h, c]) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 }));
      cone.position.set(x, y, 0); cone.castShadow = true; g.add(cone);
    });
  } else if (kind === 'palm') {
    trunk.rotation.z = 0.14;
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.75 });
    for (let i = 0; i < 6; i++) {
      const lf = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.16, 0.48), leafMat);
      const a = (i / 6) * Math.PI * 2;
      lf.position.set(Math.cos(a) * 0.75 - 0.1, 2.05, Math.sin(a) * 0.75);
      lf.rotation.set(0, -a, -0.32); g.add(lf);
    }
  } else if (kind === 'sakura') {
    [[0, 2.55, 0, 1.05, 0xf472b6], [0.72, 2.25, 0.35, 0.72, 0xf9a8d4], [-0.68, 2.32, -0.3, 0.76, 0xfbcfe8], [0.15, 3.05, -0.2, 0.65, 0xf9a8d4]].forEach(([x, y, z, r, c]) => {
      const b = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), new THREE.MeshStandardMaterial({ color: c, roughness: 0.72 }));
      b.position.set(x, y, z); g.add(b);
    });
  } else if (kind === 'autumn') {
    [[0, 2.5, 0, 0.95, 0xf97316], [0.55, 2.25, 0.3, 0.65, 0xfb923c], [-0.5, 2.3, -0.25, 0.68, 0xea580c]].forEach(([x, y, z, r, c]) => {
      const b = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }));
      b.position.set(x, y, z); g.add(b);
    });
  } else {
    const cap = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 0), new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.8 }));
    cap.position.y = 2.45; g.add(cap);
  }
  g.scale.setScalar(scale || 1);
  return g;
}

function makeHouse(roofHex, wallHex, scale) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.8, 2.2), new THREE.MeshStandardMaterial({ color: wallHex || 0xfef3c7, roughness: 0.8 }));
  base.position.y = 0.9; base.castShadow = true;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.35, 4), new THREE.MeshStandardMaterial({ color: roofHex || 0xdc2626, roughness: 0.65 }));
  roof.position.y = 2.42; roof.rotation.y = Math.PI / 4;
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.95, 0.12), new THREE.MeshStandardMaterial({ color: 0x78350f }));
  door.position.set(0, 0.48, 1.1);
  const wMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  const w1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.12), wMat); w1.position.set(-0.75, 1.05, 1.1);
  const w2 = w1.clone(); w2.position.x = 0.75;
  g.add(base, roof, door, w1, w2);
  g.scale.setScalar(scale || 1);
  return g;
}

function makeWindmill(scale) {
  const g = new THREE.Group();
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.05, 4.2, 8), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.8 }));
  tower.position.y = 2.1;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.0, 8), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
  cap.position.y = 4.65;
  const blades = new THREE.Group(); blades.position.set(0, 3.65, 0.85);
  const bMat = new THREE.MeshStandardMaterial({ color: 0x92400e });
  const sMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc });
  for (let i = 0; i < 4; i++) {
    const bg = new THREE.Group();
    const spar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 0.08), bMat); spar.position.y = 1.1;
    const sail = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.55, 0.05), sMat); sail.position.set(0.26, 1.25, 0.03);
    bg.add(spar, sail); bg.rotation.z = (i * Math.PI) / 2;
    blades.add(bg);
  }
  g.add(tower, cap, blades);
  g.userData.blades = blades;
  g.scale.setScalar(scale || 1);
  return g;
}

function makeFerrisWheel(scale) {
  const g = new THREE.Group();
  const legMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.4 });
  const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.6, 0.24), legMat); l1.position.set(-0.9, 2.1, 0); l1.rotation.z = -0.25;
  const l2 = l1.clone(); l2.position.x = 0.9; l2.rotation.z = 0.25;
  const wheel = new THREE.Group(); wheel.position.set(0, 4.0, 0);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.14, 8, 28), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.25 }));
  wheel.add(rim);
  const colors = [0xef4444, 0x3b82f6, 0x22c55e, 0xf97316, 0xa855f7, 0x06b6d4, 0xec4899, 0xfacc15];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 5.0, 0.08), legMat); sp.rotation.z = a;
    const car = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), new THREE.MeshStandardMaterial({ color: colors[i] }));
    car.position.set(Math.cos(a) * 2.5, Math.sin(a) * 2.5, 0);
    wheel.add(sp, car);
  }
  g.add(l1, l2, wheel);
  g.userData.wheel = wheel;
  g.scale.setScalar(scale || 1);
  return g;
}

function makePond(radius) {
  const g = new THREE.Group();
  const r = radius || 2.4;
  const water = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.14, 18), new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.25, roughness: 0.15 }));
  water.position.y = 0.04; g.add(water);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32 + (i % 2) * 0.14), rockMat);
    rk.position.set(Math.cos(a) * r, 0.18, Math.sin(a) * r); g.add(rk);
  }
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.04, 10), new THREE.MeshStandardMaterial({ color: 0x22c55e }));
  pad.position.set(r * 0.35, 0.13, -r * 0.2); g.add(pad);
  return g;
}

function makeFishPond(radius, withDock) {
  const g = makePond(radius || 3.6);
  const fish = [];
  const fCols = [0xf97316, 0xfef3c7, 0xef4444, 0xfacc15, 0xfb7185];
  for (let i = 0; i < 5; i++) {
    const fg = new THREE.Group();
    const bm = new THREE.MeshStandardMaterial({ color: fCols[i], emissive: fCols[i], emissiveIntensity: 0.22 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.56), bm);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.3, 4), bm);
    tail.rotation.x = Math.PI / 2; tail.position.z = -0.36;
    fg.add(body, tail); g.add(fg);
    fish.push({ group: fg, tail, r: (radius || 3.6) * (0.35 + (i % 3) * 0.16), speed: 0.75 + i * 0.18, phase: i * 1.25 });
  }
  if (withDock) {
    const dock = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 1.8), new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 }));
    dock.position.set(0, 0.16, (radius || 3.6) - 0.1); g.add(dock);
  }
  g.userData.fish = fish;
  return g;
}

function makeFlowerBed(w, d, seed) {
  const g = new THREE.Group();
  const soil = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, d), new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.95 }));
  soil.position.y = 0.08; g.add(soil);
  const cols = [0xf472b6, 0xfacc15, 0x38bdf8, 0xf87171, 0xc084fc];
  const count = Math.max(6, Math.floor(w * d * 0.9));
  for (let i = 0; i < count; i++) {
    const fl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), new THREE.MeshBasicMaterial({ color: cols[(i + (seed || 0)) % cols.length] }));
    fl.position.set(-w * 0.42 + ((i * 1.13) % (w * 0.84)), 0.28, -d * 0.36 + (((i * 0.77) % (d * 0.72))));
    g.add(fl);
  }
  return g;
}

function makeParkBench(scale) {
  const g = new THREE.Group();
  const wm = new THREE.MeshStandardMaterial({ color: 0x92400e });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.14, 0.55), wm); seat.position.y = 0.46;
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.46, 0.12), wm); back.position.set(0, 0.78, -0.22);
  const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.46, 0.5), new THREE.MeshStandardMaterial({ color: 0x1e293b })); l1.position.set(-0.72, 0.23, 0);
  const l2 = l1.clone(); l2.position.x = 0.72;
  g.add(seat, back, l1, l2); g.scale.setScalar(scale || 1);
  return g;
}

function makePetHouse(roofHex, wallHex, scale) {
  const g = new THREE.Group();
  const h = makeHouse(roofHex, wallHex, 1.0);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.14, 12), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
  bowl.position.set(1.15, 0.08, 1.6);
  const tag = makeTextBanner('PET HOUSE', '#065F46', '#4ADE80');
  tag.position.set(0, 3.6, 0); tag.scale.set(2.4, 0.55, 1);
  g.add(h, bowl, tag); g.scale.setScalar(scale || 1);
  return g;
}

function makePlaygroundSet() {
  const g = new THREE.Group();
  const pad = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.12, 6.5), new THREE.MeshStandardMaterial({ color: 0xe7c98f, roughness: 0.9 }));
  pad.position.y = 0.06; g.add(pad);

  const postM = new THREE.MeshStandardMaterial({ color: 0x2563eb });
  [[-4.2, -1.8], [-2.6, -1.8], [-4.2, -0.4], [-2.6, -0.4]].forEach(([x, z]) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.2, 0.22), postM); p.position.set(x, 1.1, z); g.add(p);
  });
  const plat = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.2, 1.65), new THREE.MeshStandardMaterial({ color: 0xfacc15 })); plat.position.set(-3.4, 1.5, -1.1);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.45, 0.95, 4), new THREE.MeshStandardMaterial({ color: 0xef4444 })); roof.position.set(-3.4, 2.65, -1.1); roof.rotation.y = Math.PI / 4;
  const chute = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 2.6), new THREE.MeshStandardMaterial({ color: 0xf97316 })); chute.position.set(-3.4, 0.85, 0.7); chute.rotation.x = 0.52;
  g.add(plat, roof, chute);

  const base = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.65, 6), new THREE.MeshStandardMaterial({ color: 0x2563eb })); base.position.set(-0.6, 0.35, 1.2);
  const plank = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 0.45), new THREE.MeshStandardMaterial({ color: 0x10b981 })); plank.position.set(-0.6, 0.68, 1.2);
  g.add(base, plank);

  const barM = new THREE.MeshStandardMaterial({ color: 0xb91c1c });
  const topB = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 0.22), barM); topB.position.set(1.6, 2.45, -1.4);
  const sL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.5, 0.22), barM); sL.position.set(0, 1.25, -1.4);
  const sR = sL.clone(); sR.position.x = 3.2;
  const makeSwing = (sx) => {
    const sg = new THREE.Group(); sg.position.set(sx, 2.45, -1.4);
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.65, 0.06), new THREE.MeshStandardMaterial({ color: 0x94a3b8 })); ch.position.y = -0.82;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.1, 0.32), new THREE.MeshStandardMaterial({ color: 0xfacc15 })); seat.position.y = -1.65;
    sg.add(ch, seat); return sg;
  };
  const sw1 = makeSwing(1.0); const sw2 = makeSwing(2.2);
  g.add(topB, sL, sR, sw1, sw2);

  const trLocal = { x: 3.1, z: 1.5 };
  const tRim = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.18, 8, 24), new THREE.MeshStandardMaterial({ color: 0x2563eb }));
  tRim.rotation.x = Math.PI / 2; tRim.position.set(trLocal.x, 0.36, trLocal.z);
  const tMat = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 0.18, 20), new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 0.28 }));
  tMat.position.set(trLocal.x, 0.34, trLocal.z);
  g.add(tRim, tMat);

  return { group: g, sw1, sw2, plank, trampLocal: trLocal };
}

function makeToriiGate(scale) {
  const g = new THREE.Group();
  const rMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
  const bMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });
  const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 4.6, 10), rMat); pL.position.set(-2.3, 2.3, 0);
  const pR = pL.clone(); pR.position.x = 2.3;
  const top = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.42, 0.62), rMat); top.position.y = 4.6;
  const cap = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.24, 0.74), bMat); cap.position.y = 4.9;
  const mid = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.26, 0.42), rMat); mid.position.y = 3.6;
  const l1 = makeLantern(0xfef08a, 0.55, 0.6); l1.position.set(-1.3, 2.8, 0);
  const l2 = makeLantern(0xfef08a, 0.55, 0.6); l2.position.set(1.3, 2.8, 0);
  g.add(pL, pR, top, cap, mid, l1, l2);
  g.scale.setScalar(scale || 1);
  return g;
}

function makePagodaTower(tiers, roofHex, trimHex, scale) {
  const g = new THREE.Group();
  const wMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.72 });
  const rMat = new THREE.MeshStandardMaterial({ color: roofHex || 0xb91c1c, roughness: 0.45 });
  const tMat = new THREE.MeshStandardMaterial({ color: trimHex || 0xfacc15, metalness: 0.55, roughness: 0.22 });
  const colM = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.55 });
  let curY = 0;
  for (let i = 0; i < (tiers || 2); i++) {
    const w = 4.2 - i * 0.75;
    const h = 2.15 - i * 0.18;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), wMat); body.position.y = curY + h * 0.5;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, h + 0.08, 6), colM);
      col.position.set(sx * (w * 0.48), curY + h * 0.5, sz * (w * 0.48)); g.add(col);
    });
    const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 1.06, 1.18, 4), rMat); roof.position.y = curY + h + 0.52; roof.rotation.y = Math.PI / 4;
    const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.55, 0.18, w + 0.55), tMat); trim.position.y = curY + h;
    if (i === 0) {
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.35, 0.16), new THREE.MeshStandardMaterial({ color: 0x78350f }));
      door.position.set(0, 0.68, w * 0.5);
      const l1 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfde047 })); l1.position.set(-1.1, 1.55, w * 0.58);
      const l2 = l1.clone(); l2.position.x = 1.1;
      g.add(door, l1, l2);
    }
    g.add(body, roof, trim);
    curY += h + 0.72;
  }
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, 1.65, 8), tMat); spire.position.y = curY + 0.85;
  g.add(spire); g.scale.setScalar(scale || 1);
  return g;
}

function makeTrainingDummy(scale) {
  const g = new THREE.Group();
  const wm = new THREE.MeshStandardMaterial({ color: 0x92400e });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 2.2, 8), wm); post.position.y = 1.1;
  const spin = new THREE.Group(); spin.position.y = 1.5;
  const arms = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.2, 0.2), wm);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), new THREE.MeshStandardMaterial({ color: 0xfde68a })); head.position.y = 0.6;
  spin.add(arms, head); g.add(post, spin); g.userData.spin = spin; g.scale.setScalar(scale || 1);
  return g;
}

function makeDragon(colorHex, scale) {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: colorHex || 0xef4444, emissive: colorHex || 0x991b1b, emissiveIntensity: 0.35 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.65, 2.2), m);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.6, 0.9), m); head.position.set(0, 0.25, -1.4);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.4, 5), m); tail.rotation.x = Math.PI / 2; tail.position.set(0, 0, 1.75);
  const wL = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 1.0), new THREE.MeshStandardMaterial({ color: 0xfacc15 })); wL.position.set(-1.25, 0.25, -0.1);
  const wR = wL.clone(); wR.position.x = 1.25;
  g.add(body, head, tail, wL, wR); g.userData.wL = wL; g.userData.wR = wR; g.scale.setScalar(scale || 1);
  return g;
}

/* ---------- Minecraft Voxel Pixel Sword ---------- */
function buildMinecraftSword(colorHex) {
  const g = new THREE.Group();
  const col = colorHex || 0x38bdf8;
  const hiltMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });
  const guardMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.65, roughness: 0.25 });
  const bladeMat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.9, roughness: 0.12, metalness: 0.45 });

  for (let i = 0; i < 3; i++) {
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), hiltMat);
    h.position.set(0, i * 0.13, -i * 0.08); g.add(h);
  }
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.64), guardMat);
  guard.position.set(0, 0.38, -0.25); guard.rotation.x = 0.55; g.add(guard);
  for (let i = 0; i < 7; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.22), bladeMat);
    b.position.set(0, 0.5 + i * 0.15, -0.34 - i * 0.11); g.add(b);
  }
  const tipGlow = makeGlowHalo(col, 1.35); tipGlow.position.set(0, 1.28, -0.92); g.add(tipGlow);
  g.userData.bladeMat = bladeMat; g.userData.tipGlow = tipGlow;
  return g;
}

/* ---------- 5 Distinct Glowing Companions with Eyes & Upgrade Tiers ---------- */
function buildCompanionRig(compId, level) {
  const g = new THREE.Group();
  const lv = Math.max(1, Math.min(3, Number(level) || 1));
  const id = compId || 'sunny_cub';
  const def = COMPANIONS.find((c) => c.id === id) || COMPANIONS[0];
  const col = def.color;
  const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.58, roughness: 0.2 });
  const eyeW = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const eyeD = new THREE.MeshBasicMaterial({ color: 0x0f172a });

  const addEyes = (zPos, yPos, eyeCol) => {
    const eMat = eyeCol ? new THREE.MeshBasicMaterial({ color: eyeCol }) : eyeD;
    const eL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.05), eMat); eL.position.set(-0.13, yPos, zPos);
    const eR = eL.clone(); eR.position.x = 0.13;
    const sL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.06), eyeW); sL.position.set(-0.15, yPos + 0.03, zPos + 0.01);
    const sR = sL.clone(); sR.position.x = 0.11;
    g.add(eL, eR, sL, sR);
  };

  if (id === 'mint_bot') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.44, 0.42), mat);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.06), new THREE.MeshBasicMaterial({ color: 0x0f172a })); visor.position.set(0, 0.04, 0.2);
    const ant = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.06), new THREE.MeshStandardMaterial({ color: 0x94a3b8 })); ant.position.set(0, 0.32, 0);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshBasicMaterial({ color: 0x22d3ee })); orb.position.set(0, 0.45, 0);
    const jet = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.25, 8), new THREE.MeshBasicMaterial({ color: 0x22d3ee })); jet.rotation.x = Math.PI; jet.position.set(0, -0.32, 0);
    g.add(body, visor, ant, orb, jet);
    addEyes(0.24, 0.04, 0x22d3ee);
    g.userData.orb = orb;
  } else if (id === 'star_orb') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), mat);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.05, 8, 24), new THREE.MeshBasicMaterial({ color: 0xfde047 })); ring.rotation.x = 1.1;
    const wGeo = new THREE.ExtrudeGeometry(makeFivePointStarShape(0.22, 0.1), { depth: 0.05, bevelEnabled: false });
    const wMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const wL = new THREE.Mesh(wGeo, wMat); wL.position.set(-0.46, -0.04, -0.02);
    const wR = new THREE.Mesh(wGeo, wMat); wR.position.set(0.46, -0.04, -0.02);
    g.add(body, ring, wL, wR);
    addEyes(0.3, 0.04, 0xffffff);
    g.userData.spinRing = ring; g.userData.wL = wL; g.userData.wR = wR;
  } else if (id === 'frost_fox') {
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.46), mat);
    const e1 = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 4), mat); e1.position.set(-0.16, 0.32, 0);
    const e2 = e1.clone(); e2.position.x = 0.16;
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.18), new THREE.MeshBasicMaterial({ color: 0xe0f2fe })); snout.position.set(0, -0.08, 0.26);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.48), new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 0.5 })); tail.position.set(0, -0.06, -0.4);
    g.add(head, e1, e2, snout, tail);
    addEyes(0.24, 0.06, 0x0284c7);
    g.userData.tail = tail;
  } else if (id === 'nova_phoenix') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), mat);
    const crest = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.32, 5), new THREE.MeshBasicMaterial({ color: 0xfde047 })); crest.position.set(0, 0.36, -0.04);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 4), new THREE.MeshBasicMaterial({ color: 0xfacc15 })); beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.0, 0.34);
    const wMat = new THREE.MeshStandardMaterial({ color: 0xfb923c, emissive: 0xea580c, emissiveIntensity: 0.7 });
    const wL = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.1, 0.26), wMat); wL.position.set(-0.42, 0.08, 0);
    const wR = wL.clone(); wR.position.x = 0.42;
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.45), new THREE.MeshBasicMaterial({ color: 0xfef08a })); tail.position.set(0, -0.08, -0.42);
    g.add(body, crest, beak, wL, wR, tail);
    addEyes(0.25, 0.08, 0xffffff);
    g.userData.wL = wL; g.userData.wR = wR;
  } else {
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.44, 0.42), mat);
    const earL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.12), mat); earL.position.set(-0.2, 0.26, 0);
    const earR = earL.clone(); earR.position.x = 0.2;
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.1), new THREE.MeshBasicMaterial({ color: 0xfef9c3 })); snout.position.set(0, -0.08, 0.23);
    const wingMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const wL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.08), wingMat); wL.position.set(-0.36, 0.04, -0.08);
    const wR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.08), wingMat); wR.position.set(0.36, 0.04, -0.08);
    g.add(head, earL, earR, snout, wL, wR);
    addEyes(0.22, 0.05, 0x0f172a);
    g.userData.wL = wL; g.userData.wR = wR;
  }

  const halo = makeGlowHalo(col, 1.55 + (lv - 1) * 0.25); g.add(halo);

  if (lv >= 2) {
    const lvRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.045, 8, 24), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    lvRing.rotation.x = Math.PI / 2; g.add(lvRing);
    g.userData.lvRing = lvRing;
  }
  if (lv >= 3) {
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.24, 5), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.55, metalness: 0.7 }));
    crown.position.set(0, 0.48, 0); g.add(crown);
    const stars = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.09), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      const a = (i / 3) * Math.PI * 2;
      st.position.set(Math.cos(a) * 0.65, 0.18, Math.sin(a) * 0.65);
      stars.add(st);
    }
    g.add(stars); g.userData.orbitStars = stars;
  }
  g.scale.setScalar(1.0 + (lv - 1) * 0.12);
  return g;
}

/* ---------- Pixel Texture Generator for Minecraft-Style 4-Legged Animals ---------- */
function makeAnimalFurTex(species) {
  const c = document.createElement('canvas'); c.width = 16; c.height = 16;
  const ctx = c.getContext('2d');
  const fillNoise = (base, alt) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, 16, 16);
    for (let y = 0; y < 16; y += 2) {
      for (let x = 0; x < 16; x += 2) {
        if ((x * 7 + y * 13) % 5 === 0) { ctx.fillStyle = alt; ctx.fillRect(x, y, 2, 2); }
      }
    }
  };
  if (species === 'tiger') {
    fillNoise('#F97316', '#EA580C'); ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 3, 16, 2); ctx.fillRect(0, 9, 16, 2); ctx.fillRect(4, 13, 8, 2);
  } else if (species === 'lion') fillNoise('#D97706', '#B45309');
  else if (species === 'cat') fillNoise('#F8FAFC', '#E2E8F0');
  else if (species === 'elephant') fillNoise('#94A3B8', '#64748B');
  else if (species === 'mouse') fillNoise('#CBD5E1', '#94A3B8');
  else if (species === 'dog') fillNoise('#92400E', '#78350F');
  else if (species === 'rabbit') fillNoise('#FCE7F3', '#FBCFE8');
  else fillNoise('#94A3B8', '#64748B');
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter;
  return tex;
}

/* ---------- Shared Blocky Avatar Rig ---------- */
function buildSharedBlockyAvatarRig(equipped, options) {
  const eq = { ...DEFAULT_EQUIPPED, ...(equipped || {}) };
  const opts = options || {};
  const charId = eq.character || 'boy';
  const skinObj = SKIN_TONES.find((s) => s.id === eq.skin) || SKIN_TONES[1];
  const shirtObj = SHIRT_COLORS.find((s) => s.id === eq.shirt) || SHIRT_COLORS[0];
  const hairObj = HAIR_COLORS.find((h) => h.id === eq.hair) || HAIR_COLORS[0];
  const shoeObj = SHOE_COLORS.find((s) => s.id === eq.shoes) || SHOE_COLORS[0];

  const root = new THREE.Group();
  const isAnimal = charId !== 'boy' && charId !== 'girl';

  if (isAnimal) {
    const furTex = makeAnimalFurTex(charId);
    const furMat = new THREE.MeshStandardMaterial({ map: furTex, roughness: 0.8 });
    const collarMat = new THREE.MeshStandardMaterial({ color: shirtObj.hex, roughness: 0.4 });
    const isEle = charId === 'elephant';
    const bW = isEle ? 0.96 : charId === 'mouse' ? 0.48 : 0.68;
    const bH = isEle ? 0.72 : charId === 'mouse' ? 0.38 : 0.52;
    const bL = isEle ? 1.18 : charId === 'mouse' ? 0.66 : 0.94;
    const legH = isEle ? 0.52 : charId === 'mouse' ? 0.24 : 0.38;

    const body = new THREE.Mesh(new THREE.BoxGeometry(bW, bH, bL), furMat); body.position.set(0, legH + bH * 0.5, 0); body.castShadow = true;
    const collar = new THREE.Mesh(new THREE.BoxGeometry(bW + 0.05, 0.12, 0.16), collarMat); collar.position.set(0, legH + bH * 0.52, -bL * 0.45);
    root.add(body, collar);

    const headSize = isEle ? 0.72 : charId === 'mouse' ? 0.42 : 0.56;
    const head = new THREE.Group(); head.position.set(0, legH + bH * 0.76, -bL * 0.52 - headSize * 0.24);
    const headBox = new THREE.Mesh(new THREE.BoxGeometry(headSize, headSize * 0.88, headSize * 0.92), furMat); headBox.castShadow = true; head.add(headBox);

    const eyeMatL = new THREE.MeshBasicMaterial({ color: charId === 'cat' ? 0xfacc15 : 0x0f172a });
    const eyeMatR = new THREE.MeshBasicMaterial({ color: charId === 'cat' ? 0x38bdf8 : 0x0f172a });
    const eSz = headSize * 0.18;
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(eSz, eSz, 0.05), eyeMatL); eyeL.position.set(-headSize * 0.24, headSize * 0.08, -headSize * 0.46);
    const eyeR = new THREE.Mesh(new THREE.BoxGeometry(eSz, eSz, 0.05), eyeMatR); eyeR.position.set(headSize * 0.24, headSize * 0.08, -headSize * 0.46);
    head.add(eyeL, eyeR);

    if (charId === 'lion') {
      const mane = new THREE.Mesh(new THREE.BoxGeometry(headSize * 1.28, headSize * 1.24, headSize * 0.42), new THREE.MeshStandardMaterial({ color: 0x78350f }));
      mane.position.set(0, 0.02, 0.08); head.add(mane);
    } else if (charId === 'cat' || charId === 'tiger') {
      const ear1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.1), furMat); ear1.position.set(-0.18, headSize * 0.52, -0.05);
      const ear2 = ear1.clone(); ear2.position.x = 0.18;
      const nose = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.08), new THREE.MeshBasicMaterial({ color: charId === 'cat' ? 0xf472b6 : 0x0f172a }));
      nose.position.set(0, -0.08, -headSize * 0.49);
      head.add(ear1, ear2, nose);
    } else if (charId === 'rabbit') {
      const ear1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.12), furMat); ear1.position.set(-0.16, headSize * 0.65, 0);
      const ear2 = ear1.clone(); ear2.position.x = 0.16;
      const nose = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.08), new THREE.MeshBasicMaterial({ color: 0xf472b6 })); nose.position.set(0, -0.06, -headSize * 0.48);
      head.add(ear1, ear2, nose);
    } else if (charId === 'elephant') {
      const eL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.1), furMat); eL.position.set(-0.52, 0.04, 0.06);
      const eR = eL.clone(); eR.position.x = 0.52;
      const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.22), furMat); t1.position.set(0, -0.18, -0.44);
      const t2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.18), furMat); t2.position.set(0, -0.42, -0.5);
      const tuskL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.28), new THREE.MeshBasicMaterial({ color: 0xfefce8 })); tuskL.position.set(-0.22, -0.16, -0.48);
      const tuskR = tuskL.clone(); tuskR.position.x = 0.22;
      head.add(eL, eR, t1, t2, tuskL, tuskR);
    } else if (charId === 'mouse') {
      const eL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.08), new THREE.MeshStandardMaterial({ color: 0xf9a8d4 })); eL.position.set(-0.22, 0.24, 0);
      const eR = eL.clone(); eR.position.x = 0.22;
      const nose = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.12), new THREE.MeshBasicMaterial({ color: 0xf472b6 })); nose.position.set(0, -0.06, -0.26);
      head.add(eL, eR, nose);
    } else if (charId === 'dog') {
      const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.2), new THREE.MeshStandardMaterial({ color: 0x334155 })); muzzle.position.set(0, -0.1, -0.3);
      const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.14), new THREE.MeshBasicMaterial({ color: 0xf472b6 })); tongue.position.set(0, -0.2, -0.36);
      const eL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.14), new THREE.MeshStandardMaterial({ color: 0x451a03 })); eL.position.set(-0.32, 0.05, 0);
      const eR = eL.clone(); eR.position.x = 0.32;
      head.add(muzzle, tongue, eL, eR);
    }
    root.add(head);

    const legGeo = new THREE.BoxGeometry(isEle ? 0.24 : 0.16, legH, isEle ? 0.24 : 0.16);
    const lx = bW * 0.32; const lz = bL * 0.34;
    const makeLeg = (x, z) => { const m = new THREE.Mesh(legGeo, furMat); m.position.set(x, legH * 0.5, z); m.castShadow = true; return m; };
    const fl = makeLeg(-lx, -lz); const fr = makeLeg(lx, -lz);
    const bl = makeLeg(-lx, lz); const br = makeLeg(lx, lz);
    root.add(fl, fr, bl, br);

    const tail = new THREE.Mesh(
      charId === 'rabbit' ? new THREE.BoxGeometry(0.2, 0.2, 0.2) : new THREE.BoxGeometry(0.1, 0.1, charId === 'mouse' ? 0.56 : 0.42),
      charId === 'mouse' ? new THREE.MeshStandardMaterial({ color: 0xf9a8d4 }) : furMat
    );
    tail.position.set(0, legH + bH * 0.58, bL * 0.5 + 0.16); root.add(tail);
    root.userData = { isQuad: true, fl, fr, bl, br, tail, head };
  } else {
    const skinMat = new THREE.MeshStandardMaterial({ color: skinObj.hex, roughness: 0.72 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: shirtObj.hex, roughness: 0.55 });
    const hairMat = new THREE.MeshStandardMaterial({ color: hairObj.hex, roughness: 0.65 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.75 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: shoeObj.hex, roughness: 0.45 });

    const legGeo = new THREE.BoxGeometry(0.28, 0.5, 0.28);
    const legL = new THREE.Group(); legL.position.set(-0.16, 0.58, 0);
    const lM = new THREE.Mesh(legGeo, pantsMat); lM.position.y = -0.25; lM.castShadow = true;
    const sL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.36), shoeMat); sL.position.set(0, -0.52, -0.04);
    legL.add(lM, sL);

    const legR = new THREE.Group(); legR.position.set(0.16, 0.58, 0);
    const rM = new THREE.Mesh(legGeo, pantsMat); rM.position.y = -0.25; rM.castShadow = true;
    const sR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.36), shoeMat); sR.position.set(0, -0.52, -0.04);
    legR.add(rM, sR);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 0.36), shirtMat); torso.position.y = 0.94; torso.castShadow = true;
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.04), new THREE.MeshBasicMaterial({ color: 0xfacc15 })); badge.position.set(0, 1.04, -0.19);

    const armL = new THREE.Group(); armL.position.set(-0.46, 1.24, 0);
    const aLM = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.62, 0.22), shirtMat); aLM.position.y = -0.24; armL.add(aLM);

    const armR = new THREE.Group(); armR.position.set(0.46, 1.24, 0);
    const aRM = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.62, 0.22), shirtMat); aRM.position.y = -0.24;
    const handR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.2), skinMat); handR.position.y = -0.56;
    armR.add(aRM, handR);

    const head = new THREE.Group(); head.position.set(0, 1.62, 0);
    const headBox = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.62, 0.62), skinMat); headBox.castShadow = true;
    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.66), hairMat); hairTop.position.set(0, 0.28, 0.02);
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.18), hairMat); hairBack.position.set(0, 0.06, 0.28);
    const eyeM = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.04), eyeM); eyeL.position.set(-0.15, 0.04, -0.32);
    const eyeR = eyeL.clone(); eyeR.position.x = 0.15;
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.04), new THREE.MeshBasicMaterial({ color: 0x7c2d12 })); mouth.position.set(0, -0.14, -0.32);
    head.add(headBox, hairTop, hairBack, eyeL, eyeR, mouth);

    let ponytail = null;
    if (charId === 'girl') {
      const bangL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.12), hairMat); bangL.position.set(-0.32, 0.02, -0.22);
      const bangR = bangL.clone(); bangR.position.x = 0.32;
      const bM = new THREE.MeshBasicMaterial({ color: 0xf472b6 });
      const blL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.04), bM); blL.position.set(-0.2, -0.06, -0.32);
      const blR = blL.clone(); blR.position.x = 0.2;
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.05, 8, 16), new THREE.MeshStandardMaterial({ color: 0xec4899, emissive: 0xdb2777, emissiveIntensity: 0.25 }));
      tie.position.set(0, 0.24, 0.36); tie.rotation.x = 0.4;
      ponytail = new THREE.Group(); ponytail.position.set(0, 0.24, 0.38);
      const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.22), hairMat); p1.position.set(0, -0.04, 0.14);
      const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.36, 0.18), hairMat); p2.position.set(0, -0.28, 0.28);
      const p3 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.14), hairMat); p3.position.set(0, -0.5, 0.34);
      ponytail.add(p1, p2, p3);
      head.add(bangL, bangR, blL, blR, tie, ponytail);
    }

    root.add(legL, legR, torso, badge, armL, armR, head);
    root.userData = { isQuad: false, legL, legR, armL, armR, head, handR, ponytail };
  }

  if (!opts.hideCompanion) {
    const compLv = opts.companionLevel || (opts.companionLevels && opts.companionLevels[eq.companion]) || (eq.companionLevels && eq.companionLevels[eq.companion]) || 1;
    const comp = buildCompanionRig(eq.companion || 'sunny_cub', compLv);
    comp.position.set(0.95, 1.85, -0.2);
    comp.rotation.y = Math.PI;
    root.add(comp);
    root.userData.companion = comp;
  }

  return root;
}

function animateAvatarRig(root, speed, t) {
  if (!root || !root.userData) return;
  const u = root.userData;
  const moving = speed > 0.2;
  if (u.isQuad) {
    const amp = moving ? 0.55 : 0.04;
    const sw = Math.sin(t * 10) * amp;
    if (u.fl) u.fl.rotation.x = sw;
    if (u.br) u.br.rotation.x = sw;
    if (u.fr) u.fr.rotation.x = -sw;
    if (u.bl) u.bl.rotation.x = -sw;
    if (u.tail) u.tail.rotation.y = Math.sin(t * (moving ? 9 : 4)) * 0.35;
  } else {
    const amp = moving ? 0.65 : 0.03;
    const sw = Math.sin(t * 9.5) * amp;
    if (u.legL) u.legL.rotation.x = sw;
    if (u.legR) u.legR.rotation.x = -sw;
    if (u.armL) u.armL.rotation.x = -sw * 0.85;
    if (u.armR && !u.swordSwing) u.armR.rotation.x = sw * 0.85;
    if (u.ponytail) u.ponytail.rotation.x = moving ? 0.25 + Math.sin(t * 10) * 0.22 : Math.sin(t * 2.5) * 0.06;
  }
  const c = u.companion;
  if (c) {
    c.position.y = 1.85 + Math.sin(t * 3.4) * 0.14;
    if (c.userData.wL) c.userData.wL.rotation.z = Math.sin(t * 9) * 0.32;
    if (c.userData.wR) c.userData.wR.rotation.z = -Math.sin(t * 9) * 0.32;
    if (c.userData.spinRing) c.userData.spinRing.rotation.z += 0.05;
    if (c.userData.lvRing) c.userData.lvRing.rotation.z -= 0.03;
    if (c.userData.orbitStars) c.userData.orbitStars.rotation.y += 0.04;
    if (c.userData.tail) c.userData.tail.rotation.y = Math.sin(t * 6) * 0.28;
    if (c.userData.orb) c.userData.orb.visible = Math.sin(t * 6) > -0.25;
  }
}

/* ---------- High-End 3D Glossy SVG Icons (Including Ultra-Realistic Glowing Ruby Hearts!) ---------- */
function SvgIcon({ name, className = 'w-5 h-5' }) {
  if (name === 'heartFull' || name === 'heartHalf' || name === 'heartEmpty') {
    const isEmpty = name === 'heartEmpty';
    const isHalf = name === 'heartHalf';
    return (
      <svg viewBox="0 0 64 64" className={className} fill="none">
        <defs>
          <radialGradient id="htRuby" cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FFB3C6" />
            <stop offset="28%" stopColor="#FF2A5F" />
            <stop offset="72%" stopColor="#D90429" />
            <stop offset="100%" stopColor="#6D071A" />
          </radialGradient>
          <linearGradient id="htBevel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#FF8FA3" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#590D22" stopOpacity="0.8" />
          </linearGradient>
          <linearGradient id="htGlassEmpty" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B3154" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#140E24" stopOpacity="0.9" />
          </linearGradient>
          <clipPath id="htHalfClip">
            <rect x="0" y="0" width="32" height="64" />
          </clipPath>
        </defs>
        <path
          d="M32 56 C32 56 7 39 7 21 C7 11.5 14.5 5 22.8 5 C27.8 5 30.8 7.8 32 10.6 C33.2 7.8 36.2 5 41.2 5 C49.5 5 57 11.5 57 21 C57 39 32 56 32 56 Z"
          fill={isEmpty || isHalf ? 'url(#htGlassEmpty)' : 'url(#htRuby)'}
          stroke={isEmpty ? '#64748B' : '#FFF1F2'}
          strokeWidth={isEmpty ? '2.5' : '3'}
          strokeLinejoin="round"
        />
        {isHalf && (
          <path
            d="M32 56 C32 56 7 39 7 21 C7 11.5 14.5 5 22.8 5 C27.8 5 30.8 7.8 32 10.6 C33.2 7.8 36.2 5 41.2 5 C49.5 5 57 11.5 57 21 C57 39 32 56 32 56 Z"
            fill="url(#htRuby)"
            clipPath="url(#htHalfClip)"
          />
        )}
        {!isEmpty && (
          <>
            <path d="M16 17 C16 12.5 20 10.2 24 11.2" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" opacity="0.88" />
            <ellipse cx="18.5" cy="23.5" rx="2.6" ry="3.8" fill="#FFFFFF" opacity="0.65" transform="rotate(-18 18.5 23.5)" />
            <path
              d="M32 52.5 C32 52.5 10.5 37.5 10.5 21 C10.5 14.5 15.8 9.2 22.5 9.2"
              stroke="url(#htBevel)"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.55"
            />
          </>
        )}
      </svg>
    );
  }
  if (name === 'trophy') {
    return (
      <svg viewBox="0 0 64 64" className={className} fill="none">
        <defs>
          <linearGradient id="trGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF7B2" />
            <stop offset="35%" stopColor="#FACC15" />
            <stop offset="75%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <linearGradient id="trInner" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#92400E" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <linearGradient id="trBase" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </linearGradient>
        </defs>
        <path d="M16 14 H8 C8 28 14 34 22 34" stroke="url(#trGold)" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M48 14 H56 C56 28 50 34 42 34" stroke="url(#trGold)" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M16 10 H48 V26 C48 37 41 44 32 44 C23 44 16 37 16 26 Z" fill="url(#trGold)" stroke="#92400E" strokeWidth="2.5" />
        <ellipse cx="32" cy="11" rx="14.5" ry="3.5" fill="url(#trInner)" />
        <path d="M21 17 Q24 31 28 36" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
        <path d="M32 19 L34.6 25.2 L41.2 25.8 L36.1 30.1 L37.7 36.6 L32 33.1 L26.3 36.6 L27.9 30.1 L22.8 25.8 L29.4 25.2 Z" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.2" />
        <rect x="28" y="43" width="8" height="7" rx="1" fill="url(#trGold)" stroke="#92400E" strokeWidth="2" />
        <rect x="20" y="49" width="24" height="5" rx="2.5" fill="#FDE047" stroke="#92400E" strokeWidth="2" />
        <rect x="16" y="53" width="32" height="7" rx="3" fill="url(#trBase)" stroke="#0F172A" strokeWidth="2" />
      </svg>
    );
  }
  if (name === 'coin') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        <defs>
          <radialGradient id="cnG" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFF7B2" />
            <stop offset="45%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#B45309" />
          </radialGradient>
        </defs>
        <circle cx="24" cy="24" r="21" fill="url(#cnG)" stroke="#92400E" strokeWidth="2.5" />
        <circle cx="24" cy="24" r="15.5" fill="none" stroke="#FEF08A" strokeWidth="2.2" />
        <path d="M24 12 L27.4 19.6 L35.6 20.4 L29.4 25.9 L31.2 34 L24 29.7 L16.8 34 L18.6 25.9 L12.4 20.4 L20.6 19.6 Z" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.4" />
        <path d="M13 13 Q18 9 24 9" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
      </svg>
    );
  }
  if (name === 'gem') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        <defs>
          <linearGradient id="gmG" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="40%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#0369A1" />
          </linearGradient>
        </defs>
        <polygon points="14,7 34,7 44,19 24,42 4,19" fill="url(#gmG)" stroke="#075985" strokeWidth="2.5" strokeLinejoin="round" />
        <polygon points="14,7 34,7 29,19 19,19" fill="#BAE6FD" opacity="0.85" />
        <polygon points="19,19 29,19 24,42" fill="#0EA5E9" opacity="0.75" />
        <line x1="4" y1="19" x2="44" y2="19" stroke="#E0F2FE" strokeWidth="2" />
      </svg>
    );
  }
  if (name === 'star') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        <defs>
          <linearGradient id="stG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF7B2" />
            <stop offset="50%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>
        <path d="M24 4 L30 16.5 L44 18.2 L33.7 28 L36.3 42 L24 35.1 L11.7 42 L14.3 28 L4 18.2 L18 16.5 Z" fill="url(#stG)" stroke="#92400E" strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M18 17 L24 8 L28 15" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.75" />
      </svg>
    );
  }
  if (name === 'starEmpty') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        <path d="M24 4 L30 16.5 L44 18.2 L33.7 28 L36.3 42 L24 35.1 L11.7 42 L14.3 28 L4 18.2 L18 16.5 Z" fill="#CBD5E1" stroke="#64748B" strokeWidth="2.6" strokeLinejoin="round" />
      </svg>
    );
  }
  if (name === 'sword') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.5 17.5L3 6V3h3l11.5 11.5" /><path d="M13 19l6-6" /><path d="M16 16l4 4" /><path d="M19 21l2-2" />
      </svg>
    );
  }
  if (name === 'bolt') return <svg viewBox="0 0 24 24" className={className} fill="currentColor"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" /></svg>;
  if (name === 'magicOrb') return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.3"><circle cx="12" cy="12" r="8" fill="rgba(255,255,255,0.22)" /><path d="M12 7v10M7 12h10" strokeLinecap="round" /></svg>;
  if (name === 'jumpArrow') return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 14l7-7 7 7" /><path d="M8 19l4-4 4 4" /></svg>;
  if (name === 'play') return <svg viewBox="0 0 24 24" className={className} fill="currentColor"><path d="M6 4l15 8-15 8V4z" /></svg>;
  if (name === 'home') return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10.5L12 3l9 7.5" /><path d="M5 9.5V20h14V9.5" /></svg>;
  if (name === 'worlds') return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><line x1="3" y1="12" x2="21" y2="12" /></svg>;
  if (name === 'learn') return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M4 5a2 2 0 0 1 2-2h6v18H6a2 2 0 0 1-2-2V5z" /><path d="M20 5a2 2 0 0 0-2-2h-6v18h6a2 2 0 0 0 2-2V5z" /></svg>;
  if (name === 'practice') return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><line x1="6" y1="6" x2="18" y2="18" /><line x1="18" y1="6" x2="6" y2="18" /></svg>;
  if (name === 'profile') return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="12" cy="8" r="4" /><path d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6" /></svg>;
  if (name === 'shield') return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M12 2l8 4v6c0 5-3.5 9-8 10-4.5-1-8-5-8-10V6l8-4z" /></svg>;
  if (name === 'soundOn') return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.8 5.2a9 9 0 0 1 0 13.6" /></svg>;
  if (name === 'soundOff') return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><line x1="22" y1="9" x2="16" y2="15" /><line x1="16" y1="9" x2="22" y2="15" /></svg>;
  if (name === 'book') return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.8 2.1c-.9.5-1.3 1-1.3 2.1" /><circle cx="12" cy="17.2" r="1" fill="currentColor" /></svg>;
  if (name === 'check') return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12.5l5.2 5.2L20 6.8" /></svg>;
  if (name === 'reset') return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>;
  if (name === 'eye') return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="3" /></svg>;
  if (name === 'table') return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="3" y="4" width="18" height="16" rx="2" /><line x1="3" y1="9.5" x2="21" y2="9.5" /><line x1="3" y1="15" x2="21" y2="15" /><line x1="9" y1="4" x2="9" y2="20" /><line x1="15" y1="4" x2="15" y2="20" /></svg>;
  if (name === 'link') return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></svg>;
  if (name === 'keypad') return <svg viewBox="0 0 24 24" className={className} fill="currentColor"><rect x="4" y="4" width="4" height="4" rx="1" /><rect x="10" y="4" width="4" height="4" rx="1" /><rect x="16" y="4" width="4" height="4" rx="1" /><rect x="4" y="10" width="4" height="4" rx="1" /><rect x="10" y="10" width="4" height="4" rx="1" /><rect x="16" y="10" width="4" height="4" rx="1" /><rect x="10" y="16" width="4" height="4" rx="1" /></svg>;
  return <svg viewBox="0 0 24 24" className={className} fill="currentColor"><circle cx="12" cy="12" r="8" /></svg>;
}

/* ---------- Reusable High-End 3D Glossy UI Components ---------- */
function ThickGameTitle({ left, right, sizeClass = 'text-2xl sm:text-3xl', leftColor = '#1E3A8A', rightColor = '#2563EB' }) {
  const words = [];
  if (left) words.push({ text: left, color: leftColor });
  if (right) words.push({ text: right, color: rightColor });
  const outlineStyle = { WebkitTextStroke: '6px #FFFFFF', color: '#FFFFFF', filter: 'drop-shadow(0 3px 0 rgba(15, 23, 42, 0.24))' };
  return (
    <div className={'inline-flex items-center justify-center flex-nowrap whitespace-nowrap gap-2 sk-game-font font-bold leading-none select-none ' + sizeClass}>
      {words.map((w, idx) => (
        <span key={idx} className="relative inline-block whitespace-nowrap">
          <span className="absolute left-0 top-0 pointer-events-none select-none whitespace-nowrap" aria-hidden="true" style={outlineStyle}>{w.text}</span>
          <span className="relative whitespace-nowrap" style={{ color: w.color }}>{w.text}</span>
        </span>
      ))}
    </div>
  );
}

function GlossyGlitterSparkles({ count = 6 }) {
  const spots = [
    { top: '-10%', left: '12%', d: '0s', s: 12 }, { top: '-16%', right: '14%', d: '0.45s', s: 14 },
    { top: '22%', left: '-10%', d: '0.9s', s: 10 }, { top: '18%', right: '-10%', d: '1.2s', s: 11 },
    { bottom: '4%', left: '16%', d: '0.6s', s: 9 }, { bottom: '-6%', right: '18%', d: '1.4s', s: 10 }
  ].slice(0, count);
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {spots.map((sp, idx) => (
        <svg key={idx} viewBox="0 0 24 24" className="absolute sk-twinkle" style={{ top: sp.top, left: sp.left, right: sp.right, bottom: sp.bottom, width: sp.s, height: sp.s, animationDelay: sp.d }}>
          <path d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z" fill="#FFF7B2" />
        </svg>
      ))}
    </div>
  );
}

function GlossyFeedbackBadge({ ok, text, subText }) {
  return (
    <div className="flex justify-center pt-1 pb-1.5">
      <div className={'sk-feedback-3d ' + (ok ? 'sk-feedback-ok' : 'sk-feedback-err')}>
        <div className="sk-feedback-sheen" aria-hidden="true" />
        {ok && <GlossyGlitterSparkles count={4} />}
        <div className="sk-feedback-medal">
          {ok ? <SvgIcon name="star" className="w-5 h-5 drop-shadow" /> : <SvgIcon name="reset" className="w-4 h-4 text-[#7F1D1D]" />}
        </div>
        <div className="relative z-10 text-left leading-tight">
          <div className="sk-game-font text-sm sm:text-base font-bold tracking-wide text-white">{text}</div>
          {subText && <div className="text-[10px] font-bold text-[#FEF9C3]">{subText}</div>}
        </div>
      </div>
    </div>
  );
}

function GlossyLevelPlaque({ title, subtitle }) {
  return (
    <div className="relative flex flex-col items-center mb-4">
      <div className="flex items-end gap-1 -mb-3 z-20 pointer-events-none">
        <SvgIcon name="star" className="w-6 h-6 -rotate-12 drop-shadow" />
        <SvgIcon name="star" className="w-8 h-8 -translate-y-1 drop-shadow-md" />
        <SvgIcon name="star" className="w-6 h-6 rotate-12 drop-shadow" />
      </div>
      <div className="relative z-10 px-8 py-2.5 rounded-2xl border-4 border-[#FACC15] shadow-lg" style={{ background: 'linear-gradient(180deg,#334E88 0%,#1E3A8A 55%,#0F2353 100%)', boxShadow: '0 5px 0 #92400E, 0 10px 20px rgba(0,0,0,0.4)' }}>
        <span className="sk-game-font text-xl sm:text-2xl font-bold text-[#FEF9C3] tracking-wide drop-shadow">{title}</span>
      </div>
      {subtitle && (
        <div className="relative z-0 -mt-1.5 px-6 pt-3.5 pb-1.5 rounded-b-xl border-x-4 border-b-4 border-[#F59E0B] shadow-md" style={{ background: 'linear-gradient(180deg,#1E3A8A 0%,#172554 100%)' }}>
          <span className="sk-game-font text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#FDE68A]">{subtitle}</span>
        </div>
      )}
    </div>
  );
}

function GameModalShell({ ribbon, ribbonColor = 'sk-ribbon-gold', onClose, maxWidth = 'max-w-lg', children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#07122B]/75 backdrop-blur-sm">
      <div className={'relative w-full sk-pop-in ' + maxWidth}>
        {ribbon && (
          <div className="absolute -top-5 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap">
            <span className={'sk-ribbon text-sm sm:text-base ' + ribbonColor}>{ribbon}</span>
          </div>
        )}
        {onClose && <button type="button" onClick={onClose} className="sk-close-orb absolute -top-3.5 -right-2.5 z-30" aria-label="Close">×</button>}
        <div className="sk-gloss-card pt-8 pb-3 px-3.5 sm:px-5">
          <div className="max-h-[68vh] overflow-y-auto px-1 pt-1 pb-3.5">{children}</div>
        </div>
      </div>
    </div>
  );
}

function VirtualJoystick({ onChange }) {
  const padRef = useRef(null);
  const touchIdRef = useRef(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const maxR = 28;

  const updateFromClient = (cx, cy) => {
    const el = padRef.current; if (!el) return;
    const rect = el.getBoundingClientRect();
    const ox = cx - (rect.left + rect.width * 0.5);
    const oy = cy - (rect.top + rect.height * 0.5);
    const d = Math.hypot(ox, oy);
    const clamped = Math.min(maxR, d);
    const nx = d > 0.5 ? (ox / d) * (clamped / maxR) : 0;
    const ny = d > 0.5 ? (oy / d) * (clamped / maxR) : 0;
    setKnob({ x: nx * maxR, y: ny * maxR });
    if (onChange) onChange({ x: nx, y: ny });
  };

  const resetStick = () => {
    touchIdRef.current = null; setKnob({ x: 0, y: 0 });
    if (onChange) onChange({ x: 0, y: 0 });
  };

  return (
    <div
      ref={padRef}
      className="relative w-24 h-24 rounded-full border-2 border-white/60 sk-touch-none select-none flex items-center justify-center"
      style={{ background: 'radial-gradient(circle, rgba(30,58,138,0.58) 0%, rgba(15,23,42,0.72) 100%)', boxShadow: '0 6px 18px rgba(0,0,0,0.45), inset 0 2px 6px rgba(255,255,255,0.22)' }}
      onTouchStart={(e) => {
        if (touchIdRef.current !== null || e.changedTouches.length === 0) return;
        const tch = e.changedTouches[0]; touchIdRef.current = tch.identifier; updateFromClient(tch.clientX, tch.clientY);
      }}
      onTouchMove={(e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
          const tch = e.changedTouches[i];
          if (tch.identifier === touchIdRef.current) { e.preventDefault(); updateFromClient(tch.clientX, tch.clientY); break; }
        }
      }}
      onTouchEnd={(e) => { for (let i = 0; i < e.changedTouches.length; i++) { if (e.changedTouches[i].identifier === touchIdRef.current) { resetStick(); break; } } }}
      onTouchCancel={resetStick}
      onMouseDown={(e) => {
        e.preventDefault(); updateFromClient(e.clientX, e.clientY);
        const onMove = (ev) => updateFromClient(ev.clientX, ev.clientY);
        const onUp = () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); resetStick(); };
        window.addEventListener('mousemove', onMove); window.addEventListener('mouseup', onUp);
      }}
    >
      <div className="w-11 h-11 rounded-full border-2 border-white pointer-events-none transition-transform duration-75" style={{ transform: 'translate(' + knob.x + 'px, ' + knob.y + 'px)', background: 'linear-gradient(180deg, #93C5FD 0%, #2563EB 60%, #1D4ED8 100%)', boxShadow: '0 4px 0 #1E3A8A, inset 0 2px 3px rgba(255,255,255,0.75)' }} />
    </div>
  );
}

function GameQuestionPopup({ theme = 'blue', badge, title, question, language, soundEnabled, onAnswer }) {
  const [feedback, setFeedback] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    setFeedback(null);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [question && question.key]);

  if (!question) return null;
  const ribbonCls = theme === 'gold' ? 'sk-ribbon-gold' : theme === 'purple' ? 'sk-ribbon-purple' : theme === 'red' ? 'sk-ribbon-red' : theme === 'green' ? 'sk-ribbon-green' : 'sk-ribbon-blue';

  const pick = (opt) => {
    if (feedback) return;
    const ok = String(opt) === String(question.answer);
    if (ok) SoundFX.good(soundEnabled); else SoundFX.wrong(soundEnabled);
    setFeedback({
      ok,
      text: ok ? (language === 'bm' ? 'Hebat! Betul!' : 'Awesome! Correct!') : (language === 'bm' ? 'Cuba Lagi!' : 'Nice Try!'),
      subText: ok ? (language === 'bm' ? 'Kerja Bagus! Teruskan!' : 'Great Job! Keep going!') : ((language === 'bm' ? 'Jawapan: ' : 'Answer: ') + question.displayAnswer)
    });
    timerRef.current = setTimeout(() => { setFeedback(null); if (onAnswer) onAnswer(ok); }, ok ? 780 : 1150);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#07122B]/75 backdrop-blur-sm">
      <div className="relative w-full max-w-md sk-pop-in">
        {badge && <div className="absolute -top-5 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap"><span className={'sk-ribbon text-xs sm:text-sm ' + ribbonCls}>{badge}</span></div>}
        <div className="sk-gloss-card pt-9 pb-5 px-4 sm:px-5 space-y-3.5 text-center">
          {title && <div className="text-xs font-bold text-[#8F5B24]">{title}</div>}
          <div className="sk-gloss-inset p-4"><div className="sk-game-font text-3xl sm:text-4xl font-bold text-[#1E3A8A] leading-tight">{question.prompt}</div></div>
          <div className="grid grid-cols-2 gap-2.5">
            {(question.options || []).map((opt, idx) => (
              <button key={String(opt) + '_' + idx} type="button" disabled={!!feedback} onClick={() => pick(opt)} className={'sk-candy-btn py-3 text-lg sm:text-xl ' + ['sk-candy-red', 'sk-candy-blue', 'sk-candy-green', 'sk-candy-gold'][idx % 4]}>{String(opt)}</button>
            ))}
          </div>
          {feedback && <GlossyFeedbackBadge ok={feedback.ok} text={feedback.text} subText={feedback.subText} />}
        </div>
      </div>
    </div>
  );
}

function WorldSummaryModal({ headingLeft = 'Level', headingRight = 'Complete!', ribbonText = 'GREAT JOB!', ribbonColor = 'sk-ribbon-gold', title, language, starsEarned = 2, stats = [], onDone }) {
  const stars = Math.max(0, Math.min(3, Number(starsEarned) || 1));
  const confettiColors = ['#FACC15', '#38BDF8', '#4ADE80', '#F472B6', '#C084FC', '#FB923C'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#07122B]/80 backdrop-blur-sm overflow-hidden">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
          <div key={i} className="sk-confetti absolute w-2.5 h-4 rounded-sm" style={{ left: (6 + (i * 8.1) % 88) + '%', top: '-10px', background: confettiColors[i % confettiColors.length], animationDelay: (i * 0.21) + 's' }} />
        ))}
      </div>
      <div className="relative w-full max-w-sm sk-pop-in">
        <div className="relative z-20 mx-auto w-24 h-20 -mb-10 flex items-center justify-center">
          <GlossyGlitterSparkles count={6} />
          <SvgIcon name="trophy" className="w-20 h-20 drop-shadow-xl" />
        </div>
        <div className="sk-gloss-card pt-12 pb-5 px-5 text-center space-y-3">
          <div className="pt-1"><ThickGameTitle left={headingLeft} right={headingRight} sizeClass="text-2xl sm:text-3xl" leftColor="#1E3A8A" rightColor="#16A34A" /></div>
          <div><span className={'sk-ribbon text-xs px-5 py-1 ' + ribbonColor}>{ribbonText}</span></div>
          <div className="flex items-center justify-center gap-2 mt-3">
            {[1, 2, 3].map((n) => (
              <SvgIcon key={n} name={n <= stars ? 'star' : 'starEmpty'} className={(n === 2 ? 'w-11 h-11 -translate-y-1' : 'w-9 h-9') + ' drop-shadow'} />
            ))}
          </div>
          {title && <div className="text-xs font-bold text-[#7C4A12]">{title}</div>}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            {stats.map((st, idx) => (
              <div key={idx} className="sk-gloss-inset px-3 py-2 flex items-center gap-2 text-left">
                <SvgIcon name={st.icon || 'star'} className="w-7 h-7 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[9px] uppercase font-bold text-[#8F5B24] truncate">{st.label}</div>
                  <div className="sk-game-font text-base font-bold text-[#3D2508] leading-none">{st.value}</div>
                </div>
              </div>
            ))}
          </div>
          <button type="button" onClick={onDone} className="sk-candy-btn sk-candy-green w-full py-3 text-base mt-1">
            <SvgIcon name="play" className="w-4 h-4" /><span>{language === 'bm' ? 'TERUSKAN' : 'CONTINUE'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- 360° Avatar & Companion Preview Stage (Live Lv 1–3 Visuals!) ---------- */
function AvatarPreview3D({ equipped, companionLevels, previewCompId, previewCompLv }) {
  const mountRef = useRef(null);
  const yawRef = useRef(Math.PI);
  const zoomRef = useRef(1.0);
  const activeCompLv = previewCompId
    ? (previewCompLv || 1)
    : ((companionLevels && companionLevels[equipped.companion]) || 1);

  useEffect(() => {
    const el = mountRef.current; if (!el) return;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    el.innerHTML = ''; el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
    const sizeUp = () => {
      const w = Math.max(180, el.clientWidth); const h = Math.max(180, el.clientHeight);
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
    };
    sizeUp();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sizeUp) : null;
    if (ro) ro.observe(el);
    const detachZoom = attachPinchWheelZoom(el, zoomRef, 0.72, 1.55);

    scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 1.25));
    const keyL = new THREE.DirectionalLight(0xffffff, 1.15); keyL.position.set(4, 8, 6); scene.add(keyL);
    const rimL = new THREE.DirectionalLight(0x60a5fa, 0.7); rimL.position.set(-5, 4, -4); scene.add(rimL);

    const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.65, 0.34, 28), new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.45, roughness: 0.3 })); ped.position.y = -0.17;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.08, 10, 32), new THREE.MeshBasicMaterial({ color: 0x38bdf8 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.02;
    scene.add(ped, ring);

    const effEq = previewCompId ? { ...equipped, companion: previewCompId } : equipped;
    const rig = buildSharedBlockyAvatarRig(effEq, { companionLevel: activeCompLv });
    scene.add(rig);

    let dragging = false; let lastX = 0;
    const onDown = (e) => { dragging = true; lastX = e.clientX; };
    const onMove = (e) => { if (!dragging) return; yawRef.current += (e.clientX - lastX) * 0.015; lastX = e.clientX; };
    const onUp = () => { dragging = false; };
    const onTStart = (e) => { if (e.touches.length === 1) { dragging = true; lastX = e.touches[0].clientX; } };
    const onTMove = (e) => { if (dragging && e.touches.length === 1) { yawRef.current += (e.touches[0].clientX - lastX) * 0.015; lastX = e.touches[0].clientX; } };
    const onTEnd = () => { dragging = false; };

    el.addEventListener('mousedown', onDown); window.addEventListener('mousemove', onMove); window.addEventListener('mouseup', onUp);
    el.addEventListener('touchstart', onTStart, { passive: true }); el.addEventListener('touchmove', onTMove, { passive: true }); el.addEventListener('touchend', onTEnd, { passive: true });

    let raf = 0; const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      rig.rotation.y = yawRef.current;
      animateAvatarRig(rig, 0.4, t);
      camera.position.set(0, 1.85, 4.9 / zoomRef.current);
      camera.lookAt(0, 1.15, 0);
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf); if (ro) ro.disconnect(); detachZoom();
      el.removeEventListener('mousedown', onDown); window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp);
      el.removeEventListener('touchstart', onTStart); el.removeEventListener('touchmove', onTMove); el.removeEventListener('touchend', onTEnd);
      renderer.dispose();
    };
  }, [equipped, activeCompLv, previewCompId]);

  return <div ref={mountRef} className="w-full h-full sk-touch-none cursor-grab active:cursor-grabbing" />;
}

/* ---------- Home 3D Diorama (Orbit Rotate + Pan + Pinch/Wheel Zoom) ---------- */
function DioramaWorld3D({ equipped, companionLevels, selectedWorldId, timeOverride, onSelectWorld }) {
  const mountRef = useRef(null);
  const selRef = useRef(selectedWorldId);
  const onSelectRef = useRef(onSelectWorld);
  const orbitTargetRef = useRef({ yaw: 0, pitch: 0.45, dist: 23.5, panX: 0, panZ: -3.2, touched: false });
  const resetViewRef = useRef(null);
  const [viewMoved, setViewMoved] = useState(false);

  useEffect(() => { selRef.current = selectedWorldId; }, [selectedWorldId]);
  useEffect(() => { onSelectRef.current = onSelectWorld; }, [onSelectWorld]);

  useEffect(() => {
    const el = mountRef.current; if (!el) return;
    let renderer; try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = true;
    el.innerHTML = ''; el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const skyCtl = createSkyRig(scene, getSkyMood(timeOverride), { skyDist: 75, fogDensity: 0.006 });
    const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 220);

    const sizeUp = () => {
      const w = Math.max(200, el.clientWidth); const h = Math.max(200, el.clientHeight);
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
    };
    sizeUp(); const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sizeUp) : null; if (ro) ro.observe(el);

    const grassTex = makePatternTex('grass'); grassTex.repeat.set(2, 2);
    const sandTex = makePatternTex('sand'); sandTex.repeat.set(2, 2);
    const waterTex = makePatternTex('water'); waterTex.repeat.set(1, 2);
    const marbleTex = makePatternTex('marble'); marbleTex.repeat.set(2, 2);
    const shadowTex = makePatternTex('shadowGrass'); shadowTex.repeat.set(2, 2);

    const animated = { windmills: [], ferris: [], coins: [], dias: [] };
    const hitMeshes = [];

    WORLDS.forEach((w) => {
      const [ix, iy, iz] = w.islandPos;
      const g = new THREE.Group(); g.position.set(ix, iy, iz);
      const topTex = w.id === 'treasure' ? sandTex : w.id === 'academy' ? marbleTex : w.id === 'shadow' ? shadowTex : grassTex;
      const topCol = w.id === 'speed' ? 0x1e293b : 0xffffff;
      const top = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.6, 5.2), new THREE.MeshStandardMaterial({ color: topCol, map: w.id === 'speed' ? null : topTex, roughness: 0.85 }));
      top.position.y = 0.3; top.userData.worldId = w.id; hitMeshes.push(top);
      const base = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.8, 4.8), new THREE.MeshStandardMaterial({ color: w.id === 'shadow' ? 0x1f1933 : 0x6b4226, roughness: 0.92 }));
      base.position.y = -0.85; g.add(top, base);

      if (w.id === 'dash') {
        const g1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.2, 0.32), new THREE.MeshStandardMaterial({ color: 0x9333ea })); g1.position.set(-1.3, 1.5, -1.2);
        const g2 = g1.clone(); g2.position.x = 1.3;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.38, 0.4), new THREE.MeshStandardMaterial({ color: 0xfacc15 })); bar.position.set(0, 2.6, -1.2);
        const cn = makeGlossyCoin(0.6); cn.position.set(0, 1.5, -1.2); animated.coins.push(cn);
        const t1 = makeVoxelTree('pine', 0.85); t1.position.set(-1.95, 0.6, 1.4);
        const t2 = makeVoxelTree('pine', 0.8); t2.position.set(1.95, 0.6, -0.3);
        g.add(g1, g2, bar, cn, t1, t2);
      } else if (w.id === 'build') {
        const h1 = makeHouse(0xdc2626, 0xfef3c7, 0.72); h1.position.set(-1.15, 0.6, -0.75);
        const wm = makeWindmill(0.62); wm.position.set(1.45, 0.6, -0.65); animated.windmills.push(wm);
        const wf = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 0.3), new THREE.MeshStandardMaterial({ map: waterTex, emissive: 0x0284c7, emissiveIntensity: 0.35 })); wf.position.set(0, -0.4, 2.5);
        const road = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 2.4), new THREE.MeshStandardMaterial({ color: 0xb5a58e })); road.position.set(0, 0.62, 1.4);
        g.add(h1, wm, wf, road);
      } else if (w.id === 'treasure') {
        const p1 = makeVoxelTree('palm', 0.9); p1.position.set(-1.7, 0.6, -1.1);
        const ch = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.72, 0.8), new THREE.MeshStandardMaterial({ color: 0x92400e })); ch.position.set(0.3, 0.96, -0.9);
        const dia = makeGlossyCrystal(0x38bdf8, 0.75); dia.position.set(0.3, 1.9, -0.9); animated.dias.push(dia);
        g.add(p1, ch, dia);
      } else if (w.id === 'speed') {
        const arch = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.18, 8, 24, Math.PI), new THREE.MeshBasicMaterial({ color: 0x38bdf8 })); arch.position.set(0, 0.6, -0.6);
        const fw = makeFerrisWheel(0.45); fw.position.set(1.5, 0.6, 1.1); animated.ferris.push(fw);
        const kart = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.36, 1.45), new THREE.MeshStandardMaterial({ color: 0xec4899 })); kart.position.set(-0.5, 0.82, -0.2);
        g.add(arch, fw, kart);
      } else if (w.id === 'pet') {
        const ph = makeHouse(0xec4899, 0xfffbeb, 0.6); ph.position.set(-1.3, 0.6, -0.9);
        const pond = makePond(1.05); pond.position.set(1.2, 0.6, -0.4);
        const tr = makeVoxelTree('sakura', 0.75); tr.position.set(-1.8, 0.6, 1.1);
        g.add(ph, pond, tr);
      } else if (w.id === 'academy') {
        const pag = makePagodaTower(2, 0xdc2626, 0xfacc15, 0.56); pag.position.set(0, 0.6, -1.1);
        const tor = makeToriiGate(0.42); tor.position.set(0, 0.6, 1.3);
        const tr = makeVoxelTree('sakura', 0.7); tr.position.set(1.85, 0.6, -0.4);
        g.add(pag, tor, tr);
      } else if (w.id === 'shadow') {
        const brickTex = makePatternTex('castleBrick'); brickTex.repeat.set(2, 2);
        const castle = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.9, 1.6), new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.85 })); castle.position.set(0, 1.55, -0.9);
        const tL = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 2.4, 8), new THREE.MeshStandardMaterial({ map: brickTex })); tL.position.set(-1.5, 1.8, -0.8);
        const tR = tL.clone(); tR.position.x = 1.5;
        const arch = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.09, 8, 18, Math.PI), new THREE.MeshBasicMaterial({ color: 0x4ade80 })); arch.position.set(0, 0.85, -0.05);
        const ct = makeCrystalTree(0xc084fc, 0.72); ct.position.set(-1.85, 0.6, 0.25);
        const ct2 = makeCrystalTree(0x38bdf8, 0.68); ct2.position.set(1.85, 0.6, 0.25);
        g.add(castle, tL, tR, arch, ct, ct2);
      }
      scene.add(g);
    });

    [[-12, 8, -12, 0xef4444], [11.5, 9, -10, 0x3b82f6]].forEach(([x, y, z, col]) => {
      const bl = new THREE.Group();
      const env = new THREE.Mesh(new THREE.SphereGeometry(1.15, 12, 12), new THREE.MeshStandardMaterial({ color: col }));
      const bsk = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 0.5), new THREE.MeshStandardMaterial({ color: 0x92400e })); bsk.position.y = -1.65;
      bl.add(env, bsk); bl.position.set(x, y, z); scene.add(bl);
    });

    const dragon = makeDragon(0xef4444, 0.78); scene.add(dragon);
    const avatar = buildSharedBlockyAvatarRig(equipped, { companionLevels }); scene.add(avatar);
    const startW = WORLDS.find((w) => w.id === selRef.current) || WORLDS[0];
    avatar.position.set(startW.landPos[0], startW.landPos[1], startW.landPos[2]);

    const getDefaultDist = (asp) => (asp < 0.85 ? 36.0 : asp < 1.25 ? 29.5 : 23.0);
    const aspect0 = Math.max(200, el.clientWidth) / Math.max(200, el.clientHeight);
    const defaultDist = getDefaultDist(aspect0);
    const cur = { yaw: 0, pitch: 0.46, dist: defaultDist, panX: 0, panZ: -3.2 };
    orbitTargetRef.current = { yaw: 0, pitch: 0.46, dist: defaultDist, panX: 0, panZ: -3.2, touched: false };

    const markMoved = () => { if (!orbitTargetRef.current.touched) { orbitTargetRef.current.touched = true; setViewMoved(true); } };
    const resetOrbit = () => {
      const asp = Math.max(200, el.clientWidth) / Math.max(200, el.clientHeight);
      orbitTargetRef.current = { yaw: 0, pitch: 0.46, dist: getDefaultDist(asp), panX: 0, panZ: -3.2, touched: false };
      setViewMoved(false);
    };
    resetViewRef.current = resetOrbit;

    const panByScreen = (dx, dy) => {
      const scale = orbitTargetRef.current.dist * 0.0021;
      const yaw = orbitTargetRef.current.yaw;
      const rx = Math.cos(yaw); const rz = -Math.sin(yaw);
      const fx = Math.sin(yaw); const fz = Math.cos(yaw);
      orbitTargetRef.current.panX = Math.max(-13, Math.min(13, orbitTargetRef.current.panX - (dx * rx + dy * fx) * scale));
      orbitTargetRef.current.panZ = Math.max(-18, Math.min(9, orbitTargetRef.current.panZ - (dx * rz + dy * fz) * scale));
      markMoved();
    };

    const ray = new THREE.Raycaster(); const ptr = new THREE.Vector2();
    const pickIsland = (clientX, clientY) => {
      const r = el.getBoundingClientRect();
      ptr.x = ((clientX - r.left) / r.width) * 2 - 1; ptr.y = -((clientY - r.top) / r.height) * 2 + 1;
      ray.setFromCamera(ptr, camera);
      const hits = ray.intersectObjects(hitMeshes);
      if (hits.length > 0 && hits[0].object.userData.worldId && onSelectRef.current) onSelectRef.current(hits[0].object.userData.worldId);
    };

    let dragMode = null; let lastX = 0; let lastY = 0; let downX = 0; let downY = 0; let dragDist = 0;
    let lastPinchDist = 0; let lastMidX = 0; let lastMidY = 0; let lastTap = 0;

    const onContext = (e) => { e.preventDefault(); };
    const onMouseDown = (e) => { dragMode = (e.button === 2 || e.button === 1 || e.shiftKey) ? 'pan' : 'rotate'; lastX = e.clientX; lastY = e.clientY; downX = e.clientX; downY = e.clientY; dragDist = 0; };
    const onMouseMove = (e) => {
      if (!dragMode) return;
      const dx = e.clientX - lastX; const dy = e.clientY - lastY; dragDist += Math.hypot(dx, dy); lastX = e.clientX; lastY = e.clientY;
      if (dragMode === 'pan') panByScreen(dx, dy);
      else { orbitTargetRef.current.yaw -= dx * 0.0085; orbitTargetRef.current.pitch = Math.max(0.22, Math.min(1.18, orbitTargetRef.current.pitch + dy * 0.0068)); if (dragDist > 4) markMoved(); }
    };
    const onMouseUp = (e) => { if (dragMode === 'rotate' && dragDist < 8) pickIsland(e.clientX, e.clientY); dragMode = null; };
    const onDblClick = () => { resetOrbit(); };
    const onWheel = (e) => { e.preventDefault(); orbitTargetRef.current.dist = Math.max(11, Math.min(46, orbitTargetRef.current.dist * (e.deltaY > 0 ? 1.08 : 0.92))); markMoved(); };
    const onTouchStart = (e) => {
      if (e.touches.length === 1) { dragMode = 'rotate'; lastX = e.touches[0].clientX; lastY = e.touches[0].clientY; downX = lastX; downY = lastY; dragDist = 0; }
      else if (e.touches.length >= 2) {
        dragMode = 'pinch'; const t0 = e.touches[0]; const t1 = e.touches[1];
        lastPinchDist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
        lastMidX = (t0.clientX + t1.clientX) * 0.5; lastMidY = (t0.clientY + t1.clientY) * 0.5;
      }
    };
    const onTouchMove = (e) => {
      if (e.touches.length === 1 && dragMode === 'rotate') {
        e.preventDefault(); const cx = e.touches[0].clientX; const cy = e.touches[0].clientY;
        const dx = cx - lastX; const dy = cy - lastY; dragDist += Math.hypot(dx, dy); lastX = cx; lastY = cy;
        orbitTargetRef.current.yaw -= dx * 0.009; orbitTargetRef.current.pitch = Math.max(0.22, Math.min(1.18, orbitTargetRef.current.pitch + dy * 0.0072));
        if (dragDist > 6) markMoved();
      } else if (e.touches.length >= 2) {
        e.preventDefault(); dragMode = 'pinch'; const t0 = e.touches[0]; const t1 = e.touches[1];
        const d = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
        const midX = (t0.clientX + t1.clientX) * 0.5; const midY = (t0.clientY + t1.clientY) * 0.5;
        if (lastPinchDist > 12) orbitTargetRef.current.dist = Math.max(11, Math.min(46, orbitTargetRef.current.dist * (lastPinchDist / d)));
        panByScreen(midX - lastMidX, midY - lastMidY); lastPinchDist = d; lastMidX = midX; lastMidY = midY; markMoved();
      }
    };
    const onTouchEnd = (e) => {
      if (e.touches.length === 0) {
        if (dragMode === 'rotate' && dragDist < 10) {
          const now = Date.now(); if (now - lastTap < 290) resetOrbit(); else pickIsland(downX, downY); lastTap = now;
        }
        dragMode = null;
      } else if (e.touches.length === 1) { dragMode = 'rotate'; lastX = e.touches[0].clientX; lastY = e.touches[0].clientY; dragDist = 999; }
    };

    el.addEventListener('contextmenu', onContext); el.addEventListener('mousedown', onMouseDown); window.addEventListener('mousemove', onMouseMove); window.addEventListener('mouseup', onMouseUp);
    el.addEventListener('dblclick', onDblClick); el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', onTouchStart, { passive: true }); el.addEventListener('touchmove', onTouchMove, { passive: false }); el.addEventListener('touchend', onTouchEnd, { passive: true }); el.addEventListener('touchcancel', onTouchEnd, { passive: true });

    let raf = 0; const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta()); const t = clock.getElapsedTime();
      animated.windmills.forEach((w) => { if (w.userData.blades) w.userData.blades.rotation.z -= dt * 1.4; });
      animated.ferris.forEach((f) => { if (f.userData.wheel) f.userData.wheel.rotation.z += dt * 0.5; });
      animated.coins.forEach((c) => { c.rotation.y += dt * 2.2; });
      animated.dias.forEach((d) => { d.rotation.y += dt * 2.0; });

      const dx = Math.cos(t * 0.5) * 11.5; const dz = Math.sin(t * 0.5) * 6.5 - 3.5;
      dragon.position.set(dx, 6.2 + Math.sin(t * 2) * 0.45, dz);
      dragon.rotation.y = Math.atan2(-(-Math.sin(t * 0.5) * 11.5), -(Math.cos(t * 0.5) * 6.5));
      if (dragon.userData.wL) dragon.userData.wL.rotation.z = Math.sin(t * 7) * 0.42;
      if (dragon.userData.wR) dragon.userData.wR.rotation.z = -Math.sin(t * 7) * 0.42;

      const tw = WORLDS.find((w) => w.id === selRef.current) || WORLDS[0];
      avatar.position.lerp(new THREE.Vector3(tw.landPos[0], tw.landPos[1], tw.landPos[2]), 0.14);
      avatar.rotation.y = Math.PI + Math.sin(t * 0.8) * 0.12;
      animateAvatarRig(avatar, 0, t);

      const tgt = orbitTargetRef.current;
      cur.yaw += (tgt.yaw - cur.yaw) * 0.14; cur.pitch += (tgt.pitch - cur.pitch) * 0.14;
      cur.dist += (tgt.dist - cur.dist) * 0.14; cur.panX += (tgt.panX - cur.panX) * 0.14; cur.panZ += (tgt.panZ - cur.panZ) * 0.14;
      const effYaw = cur.yaw + (tgt.touched ? 0 : Math.sin(t * 0.18) * 0.06);
      const horizR = Math.cos(cur.pitch) * cur.dist;
      camera.position.set(cur.panX + Math.sin(effYaw) * horizR, 1.2 + Math.sin(cur.pitch) * cur.dist, cur.panZ + Math.cos(effYaw) * horizR);
      camera.lookAt(cur.panX, 1.2, cur.panZ);
      skyCtl.update(dt, t, 0, 0);
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf); if (ro) ro.disconnect();
      el.removeEventListener('contextmenu', onContext); el.removeEventListener('mousedown', onMouseDown); window.removeEventListener('mousemove', onMouseMove); window.removeEventListener('mouseup', onMouseUp);
      el.removeEventListener('dblclick', onDblClick); el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchstart', onTouchStart); el.removeEventListener('touchmove', onTouchMove); el.removeEventListener('touchend', onTouchEnd); el.removeEventListener('touchcancel', onTouchEnd);
      renderer.dispose();
    };
  }, [equipped, companionLevels, timeOverride]);

  return (
    <div className="relative w-full h-full">
      <div ref={mountRef} className="w-full h-full sk-touch-none cursor-grab active:cursor-grabbing" />
      {viewMoved && (
        <button type="button" onClick={(e) => { e.stopPropagation(); if (resetViewRef.current) resetViewRef.current(); }} className="absolute top-[4.5rem] sm:top-14 left-1/2 -translate-x-1/2 z-10 sk-candy-btn sk-candy-navy px-3 py-1 text-[10px] sm:text-xs shadow-lg">
          <SvgIcon name="reset" className="w-3.5 h-3.5" /><span>Reset View</span>
        </button>
      )}
    </div>
  );
}

/* ---------- High-End 3D Studio Learning Stage (Avatar Faces RIGHT Toward Pedestals & Camera!) ---------- */
function InteractiveLearnStage3D({ equipped, companionLevels, groups, perGroup, itemKind, pulseKey, highlightIdx, hideItems }) {
  const mountRef = useRef(null);
  useEffect(() => {
    const el = mountRef.current; if (!el) return;
    let renderer; try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
    el.innerHTML = ''; el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 80);
    const sizeUp = () => {
      const w = Math.max(200, el.clientWidth); const h = Math.max(180, el.clientHeight);
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
    };
    sizeUp(); const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sizeUp) : null; if (ro) ro.observe(el);

    scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 1.15));
    const keyL = new THREE.DirectionalLight(0xfffbeb, 1.4); keyL.position.set(7, 13, 9); keyL.castShadow = true; keyL.shadow.mapSize.set(1024, 1024);
    const rimL = new THREE.DirectionalLight(0x60a5fa, 0.85); rimL.position.set(-8, 6, -7);
    const accentL = new THREE.PointLight(0xfacc15, 1.15, 22); accentL.position.set(0, 4.5, 4.5);
    scene.add(keyL, rimL, accentL);

    const gCount = Math.max(1, Math.min(12, Number(groups) || 2));
    const pCount = Math.max(1, Math.min(12, Number(perGroup) || 3));
    const rows = gCount > 6 ? 2 : 1;
    const cols = Math.ceil(gCount / rows);
    const spacingX = cols > 5 ? 1.92 : 2.24;
    const deckW = Math.max(10.8, cols * spacingX + 4.1);
    const deckD = rows === 2 ? 6.8 : 4.6;

    const marbleTex = makePatternTex('marble'); marbleTex.repeat.set(Math.ceil(deckW / 4), 2);
    const deckTop = new THREE.Mesh(new THREE.BoxGeometry(deckW, 0.32, deckD), new THREE.MeshStandardMaterial({ map: marbleTex, color: 0xe0f2fe, roughness: 0.22, metalness: 0.15 })); deckTop.position.y = -0.16; deckTop.receiveShadow = true;
    const deckBase = new THREE.Mesh(new THREE.BoxGeometry(deckW - 0.35, 0.48, deckD - 0.35), new THREE.MeshStandardMaterial({ color: 0x0f2353, roughness: 0.35, metalness: 0.55 })); deckBase.position.y = -0.56;
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xb45309, emissiveIntensity: 0.18, metalness: 0.85, roughness: 0.18 });
    const trimF = new THREE.Mesh(new THREE.BoxGeometry(deckW + 0.18, 0.14, 0.18), goldMat); trimF.position.set(0, -0.02, deckD * 0.5);
    const trimB = trimF.clone(); trimB.position.z = -deckD * 0.5;
    const trimL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, deckD + 0.18), goldMat); trimL.position.set(-deckW * 0.5, -0.02, 0);
    const trimR = trimL.clone(); trimR.position.x = deckW * 0.5;
    const glowLip = new THREE.Mesh(new THREE.BoxGeometry(deckW - 0.1, 0.08, deckD - 0.1), new THREE.MeshBasicMaterial({ color: 0x38bdf8 })); glowLip.position.y = -0.34;
    scene.add(deckTop, deckBase, trimF, trimB, trimL, trimR, glowLip);

    const spGeo = new THREE.BufferGeometry(); const spPos = [];
    for (let i = 0; i < 42; i++) spPos.push((Math.random() - 0.5) * (deckW + 3), 0.6 + Math.random() * 4.5, (Math.random() - 0.5) * (deckD + 2));
    spGeo.setAttribute('position', new THREE.Float32BufferAttribute(spPos, 3));
    const sparkles = new THREE.Points(spGeo, new THREE.PointsMaterial({ color: 0xfef08a, size: 0.16, transparent: true, opacity: 0.78 }));
    scene.add(sparkles);

    const avatar = buildSharedBlockyAvatarRig(equipped, { companionLevels });
    avatar.position.set(-deckW * 0.37, 0, rows === 2 ? 0.55 : 0.35);
    avatar.rotation.y = Math.PI * 1.28;
    scene.add(avatar);

    const items = [];
    const padW = spacingX - 0.3; const padD = rows === 2 ? 2.18 : 2.3;
    const trayMatNormal = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.55 });
    const trayMatHi = new THREE.MeshStandardMaterial({ color: 0x78350f, emissive: 0xd97706, emissiveIntensity: 0.45, roughness: 0.22, metalness: 0.68 });
    const rimMatNormal = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.35, metalness: 0.6, roughness: 0.22 });

    for (let gi = 0; gi < gCount; gi++) {
      const r = rows === 2 ? Math.floor(gi / cols) : 0; const c = gi % cols;
      const px = -((cols - 1) * spacingX) * 0.5 + c * spacingX + 0.9;
      const pz = rows === 2 ? (r === 0 ? -1.48 : 1.48) : 0;
      const isHi = highlightIdx === gi; const pY = isHi ? 0.14 : 0.08;
      const padGroup = new THREE.Group(); padGroup.position.set(px, pY, pz);
      const pad = new THREE.Mesh(new THREE.BoxGeometry(padW, 0.2, padD), isHi ? trayMatHi : trayMatNormal); pad.castShadow = true; pad.receiveShadow = true;
      const rim = new THREE.Mesh(new THREE.BoxGeometry(padW + 0.1, 0.08, padD + 0.1), isHi ? goldMat : rimMatNormal); rim.position.y = 0.08;
      padGroup.add(pad, rim); scene.add(padGroup);

      if (!hideItems) {
        const ic = pCount > 6 ? 4 : 3; const ir = Math.ceil(pCount / ic);
        for (let pi = 0; pi < pCount; pi++) {
          const ix = px + ((pi % ic) - (ic - 1) * 0.5) * 0.36;
          const iz = pz + (Math.floor(pi / ic) - (ir - 1) * 0.5) * 0.4;
          const mesh = itemKind === 'coin' ? makeGlossyCoin(0.28) : makeGlossyCrystal(itemKind === 'emerald' ? 0x10b981 : itemKind === 'ruby' ? 0xf43f5e : 0x38bdf8, 0.31);
          mesh.position.set(ix, pY + 0.48, iz); scene.add(mesh);
          items.push({ mesh, idx: gi, baseY: pY + 0.48 });
        }
      }
    }

    const camDist = rows === 2 ? Math.max(11.0, cols * 1.62 + 3.4) : Math.max(9.0, cols * 1.5 + 3.1);
    const camY = rows === 2 ? 6.8 : 5.3;

    let raf = 0; const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      animateAvatarRig(avatar, 0, t); sparkles.rotation.y = t * 0.06;
      camera.position.set(0.4 + Math.sin(t * 0.25) * 0.55, camY, camDist); camera.lookAt(0.4, 0.25, 0);
      items.forEach((it, i) => {
        it.mesh.rotation.y += 0.025;
        it.mesh.position.y = it.baseY + (pulseKey > 0 ? Math.max(0, Math.sin(t * 7 - it.idx * 0.55)) * 0.42 : Math.sin(t * 2.5 + i * 0.3) * 0.06);
      });
      renderer.render(scene, camera);
    };
    tick();

    return () => { cancelAnimationFrame(raf); if (ro) ro.disconnect(); renderer.dispose(); };
  }, [equipped, companionLevels, groups, perGroup, itemKind, pulseKey, highlightIdx, hideItems]);

  return <div ref={mountRef} className="w-full h-full" />;
}

/* =========================================================================
   SIFIR TABLE & DIFFICULTY PICKER (Shared in Parents Hub, Edit Modal & Profile)
   ========================================================================= */
const ALL_TABLES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const DIFFICULTY_OPTIONS = [
  { id: 'easy', labelEn: 'Easy', labelBm: 'Mudah', range: '×1–×8' },
  { id: 'medium', labelEn: 'Medium', labelBm: 'Sederhana', range: '×2–×10' },
  { id: 'hard', labelEn: 'Hard', labelBm: 'Sukar', range: '×2–×12' }
];

function formatTablesLabel(tables) {
  const list = Array.isArray(tables) && tables.length > 0
    ? Array.from(new Set(tables.map(Number).filter((n) => n >= 1 && n <= 12))).sort((a, b) => a - b)
    : ALL_TABLES;
  if (list.length === 12) return '×1–×12 (All)';
  if (list.length <= 6) return list.map((n) => '×' + n).join(', ');
  return list.slice(0, 5).map((n) => '×' + n).join(', ') + ' +' + (list.length - 5);
}

function TablePickerGrid({ tables, difficulty, language, onChangeTables, onChangeDifficulty, compact }) {
  const safeTables = Array.isArray(tables) && tables.length > 0
    ? Array.from(new Set(tables.map(Number).filter((n) => n >= 1 && n <= 12))).sort((a, b) => a - b)
    : ALL_TABLES;

  const toggleTable = (num) => {
    const exists = safeTables.includes(num);
    if (exists && safeTables.length <= 1) return;
    const next = exists ? safeTables.filter((x) => x !== num) : [...safeTables, num].sort((a, b) => a - b);
    if (onChangeTables) onChangeTables(next);
  };

  const applyPreset = (arr) => {
    if (onChangeTables) onChangeTables([...arr]);
  };

  return (
    <div className={compact ? 'space-y-2' : 'space-y-2.5'}>
      {onChangeDifficulty && (
        <div>
          <div className="text-[10px] font-bold uppercase text-[#7C4A12] mb-1">
            {language === 'bm' ? 'Tahap Kesukaran' : 'Difficulty Level'}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {DIFFICULTY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeDifficulty(opt.id)}
                className={'sk-candy-btn py-1.5 px-2 text-[11px] ' + (difficulty === opt.id ? 'sk-candy-gold' : 'sk-candy-navy')}
              >
                <span>{(language === 'bm' ? opt.labelBm : opt.labelEn) + ' (' + opt.range + ')'}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <div>
        <div className="flex items-center justify-between flex-wrap gap-1.5 mb-1.5">
          <span className="text-[10px] font-bold uppercase text-[#7C4A12]">
            {language === 'bm' ? ('Pilih Sifir Aktif (' + safeTables.length + '/12)') : ('Allowed Multiplication Tables (' + safeTables.length + '/12)')}
          </span>
          <div className="flex items-center gap-1 flex-wrap">
            <button type="button" onClick={() => applyPreset(ALL_TABLES)} className="px-2 py-0.5 rounded-full bg-[#1E3A8A] text-white text-[9px] font-bold border border-white/60 cursor-pointer">All</button>
            <button type="button" onClick={() => applyPreset([2, 3, 4, 5])} className="px-2 py-0.5 rounded-full bg-[#15803D] text-white text-[9px] font-bold border border-white/60 cursor-pointer">×2–×5</button>
            <button type="button" onClick={() => applyPreset([6, 7, 8, 9])} className="px-2 py-0.5 rounded-full bg-[#7E22CE] text-white text-[9px] font-bold border border-white/60 cursor-pointer">×6–×9</button>
            <button type="button" onClick={() => applyPreset([7, 8, 9, 10, 11, 12])} className="px-2 py-0.5 rounded-full bg-[#B45309] text-white text-[9px] font-bold border border-white/60 cursor-pointer">×7–×12</button>
          </div>
        </div>
        <div className="grid grid-cols-6 gap-1.5">
          {ALL_TABLES.map((num) => {
            const active = safeTables.includes(num);
            return (
              <button
                key={num}
                type="button"
                onClick={() => toggleTable(num)}
                className={'sk-candy-btn py-1.5 text-xs ' + (active ? 'sk-candy-gold' : 'sk-candy-navy opacity-65')}
                aria-pressed={active}
              >
                ×{num}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   PRACTICE ARENA — 6 COMPLETELY DISTINCT MINI-GAMES & UNIQUE UIs
   ========================================================================= */
function buildQuickMatchRound(tables, difficulty, roundNum) {
  const pool = Array.isArray(tables) && tables.length > 0 ? tables : [2, 3, 4, 5];
  const maxB = difficulty === 'hard' ? 12 : difficulty === 'medium' ? 10 : 8;
  const pairs = [];
  const usedProds = new Set();
  const usedEqs = new Set();
  let guard = 0;
  while (pairs.length < 5 && guard < 140) {
    guard++;
    const a = pool[Math.floor(Math.random() * pool.length)];
    const bMax = guard > 45 ? 12 : maxB;
    const b = 1 + Math.floor(Math.random() * bMax);
    const prod = a * b;
    const eqKey = a + 'x' + b;
    if (!usedEqs.has(eqKey) && !usedProds.has(prod)) {
      usedEqs.add(eqKey);
      usedProds.add(prod);
      pairs.push({ id: roundNum + '_' + a + '_' + b + '_' + pairs.length, a, b, answer: prod });
    }
  }
  if (pairs.length < 5) {
    const a0 = pool[0] || 2;
    for (let b = 1; b <= 12 && pairs.length < 5; b++) {
      const prod = a0 * b;
      if (!usedProds.has(prod)) {
        usedProds.add(prod);
        pairs.push({ id: roundNum + '_fb_' + b, a: a0, b, answer: prod });
      }
    }
  }
  return { leftItems: pairs, rightItems: [...pairs].sort(() => Math.random() - 0.5) };
}

function QuickMatchGame({ child, language, soundEnabled, onComplete }) {
  const [round, setRound] = useState(1);
  const [board, setBoard] = useState(() => buildQuickMatchRound(child.tables, child.difficulty, 1));
  const [selLeft, setSelLeft] = useState(null);
  const [matched, setMatched] = useState({});
  const [wrongPair, setWrongPair] = useState(null);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [totalMatched, setTotalMatched] = useState(0);
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    const id = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const pickRight = (item) => {
    if (matched[item.id] || wrongPair) return;
    if (!selLeft) {
      setBanner({ ok: false, txt: language === 'bm' ? 'Pilih kad soalan di kiri dahulu!' : 'Tap an equation card on the left first!' });
      setTimeout(() => setBanner(null), 900);
      return;
    }
    if (selLeft.answer === item.answer) {
      SoundFX.good(soundEnabled);
      const nextMatched = { ...matched, [selLeft.id]: true, [item.id]: true };
      const nextCombo = combo + 1;
      const nextTotal = totalMatched + 1;
      setMatched(nextMatched);
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
      setTotalMatched(nextTotal);
      setSelLeft(null);
      setBanner({ ok: true, txt: selLeft.a + ' × ' + selLeft.b + ' = ' + item.answer + '  (×' + nextCombo + ')' });
      const roundDone = board.leftItems.every((x) => nextMatched[x.id]);
      setTimeout(() => {
        setBanner(null);
        if (roundDone) {
          if (round === 1) {
            setRound(2);
            setBoard(buildQuickMatchRound(child.tables, child.difficulty, 2));
            setMatched({});
          } else {
            const firstScore = Math.max(1, 10 - mistakes);
            onComplete({
              score: firstScore, total: 10,
              xp: 35 + nextTotal * 8 + bestCombo * 4,
              coins: 25 + nextTotal * 6,
              gems: mistakes <= 1 ? 2 : 1,
              stars: mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1,
              subtitle: (language === 'bm' ? '2 Papan Selesai • ' : '2 Boards Cleared • ') + elapsed + 's',
              stats: [
                { label: 'Pairs', value: '10/10', icon: 'link' },
                { label: 'Time', value: elapsed + 's', icon: 'bolt' },
                { label: '+XP', value: '+' + (35 + nextTotal * 8 + bestCombo * 4), icon: 'star' },
                { label: '+Coins', value: '+' + (25 + nextTotal * 6), icon: 'coin' }
              ]
            });
          }
        }
      }, 420);
    } else {
      SoundFX.wrong(soundEnabled);
      setCombo(0);
      setMistakes((m) => m + 1);
      setWrongPair({ l: selLeft.id, r: item.id });
      setBanner({ ok: false, txt: language === 'bm' ? 'Tak sepadan! Cuba lagi.' : 'Not a match! Try again.' });
      setTimeout(() => { setWrongPair(null); setSelLeft(null); setBanner(null); }, 650);
    }
  };

  const mm = Math.floor(elapsed / 60);
  const ss = String(elapsed % 60).padStart(2, '0');
  return (
    <div className="rounded-3xl p-4 sm:p-5 border-4 border-[#60A5FA] shadow-2xl space-y-4 sk-pop-in" style={{ background: 'linear-gradient(165deg, #172554 0%, #0F2353 55%, #07122B 100%)' }}>
      <div className="flex items-center justify-between flex-wrap gap-2">
        <span className="sk-ribbon sk-ribbon-blue text-xs px-4 py-1">
          <SvgIcon name="link" className="w-3.5 h-3.5 mr-1.5" />
          <span>{language === 'bm' ? ('PADANAN KILAT • PAPAN ' + round + '/2') : ('QUICK MATCH • BOARD ' + round + '/2')}</span>
        </span>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/25 text-[#FDE047]">{totalMatched}/10</span>
          <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/25 text-sky-100">Combo ×{combo}</span>
          <span className="px-2.5 py-1 rounded-full bg-[#2563EB] text-white">{mm}:{ss}</span>
        </div>
      </div>

      <div className="h-2.5 rounded-full bg-white/15 overflow-hidden border border-white/30">
        <div className="h-full transition-all duration-300" style={{ width: (totalMatched * 10) + '%', background: 'linear-gradient(90deg, #38BDF8 0%, #FACC15 100%)' }} />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="space-y-2.5">
          <div className="text-[10px] font-bold uppercase tracking-widest text-sky-200 text-center">{language === 'bm' ? 'Kad Soalan' : 'Equations'}</div>
          {board.leftItems.map((it) => {
            const done = !!matched[it.id];
            const active = selLeft && selLeft.id === it.id;
            const err = wrongPair && wrongPair.l === it.id;
            return (
              <button
                key={'ql_' + it.id}
                type="button"
                disabled={done}
                onClick={() => { setSelLeft(it); SoundFX.click(soundEnabled); }}
                className={'sk-3d-tile w-full py-3.5 px-3 flex items-center justify-between ' + (done ? 'sk-3d-tile-green opacity-65' : err ? 'sk-3d-tile-red sk-shake-x' : active ? 'sk-3d-tile-gold scale-[1.03]' : 'sk-3d-tile-blue')}
              >
                <span className="relative z-10 sk-game-font text-lg sm:text-xl font-bold">{it.a} × {it.b}</span>
                <span className="relative z-10 w-6 h-6 rounded-full bg-white/25 border border-white/70 flex items-center justify-center text-xs font-bold">
                  {done ? <SvgIcon name="check" className="w-3.5 h-3.5" /> : '?'}
                </span>
              </button>
            );
          })}
        </div>
        <div className="space-y-2.5">
          <div className="text-[10px] font-bold uppercase tracking-widest text-[#FDE047] text-center">{language === 'bm' ? 'Jawapan Emas' : 'Golden Answers'}</div>
          {board.rightItems.map((it) => {
            const done = !!matched[it.id];
            const err = wrongPair && wrongPair.r === it.id;
            return (
              <button
                key={'qr_' + it.id}
                type="button"
                disabled={done}
                onClick={() => pickRight(it)}
                className={'sk-3d-tile w-full py-3.5 px-3 flex items-center justify-center gap-2 ' + (done ? 'sk-3d-tile-green opacity-65' : err ? 'sk-3d-tile-red sk-shake-x' : '')}
              >
                <SvgIcon name={done ? 'star' : 'coin'} className="relative z-10 w-5 h-5 shrink-0" />
                <span className={'relative z-10 sk-game-font text-xl sm:text-2xl font-bold ' + (done || err ? 'text-white' : 'text-[#1E3A8A]')}>{it.answer}</span>
              </button>
            );
          })}
        </div>
      </div>

      {banner && <GlossyFeedbackBadge ok={banner.ok} text={banner.txt} />}
    </div>
  );
}

const ORB_PALETTES = [
  'radial-gradient(circle at 32% 28%, #6EE7B7 0%, #10B981 55%, #047857 100%)',
  'radial-gradient(circle at 32% 28%, #93C5FD 0%, #2563EB 55%, #1E3A8A 100%)',
  'radial-gradient(circle at 32% 28%, #FDE047 0%, #F59E0B 55%, #B45309 100%)',
  'radial-gradient(circle at 32% 28%, #F9A8D4 0%, #EC4899 55%, #9D174D 100%)',
  'radial-gradient(circle at 32% 28%, #D8B4FE 0%, #9333EA 55%, #581C87 100%)',
  'radial-gradient(circle at 32% 28%, #67E8F9 0%, #06B6D4 55%, #155E75 100%)',
  'radial-gradient(circle at 32% 28%, #FCA5A5 0%, #EF4444 55%, #991B1B 100%)',
  'radial-gradient(circle at 32% 28%, #FDBA74 0%, #F97316 55%, #9A3412 100%)'
];

function buildHuntWave(tables, difficulty, usedKeys) {
  const q = DynamicQuestionEngine.generateQuestion({ tables, difficulty, type: 'standard', language: 'en', usedKeys });
  const vals = new Set([q.answer]);
  let g = 0;
  while (vals.size < 8 && g < 80) {
    g++;
    const step = Math.random() > 0.45 ? q.a : Math.max(1, Math.floor(Math.random() * 6));
    const sign = Math.random() > 0.5 ? 1 : -1;
    const cand = Math.max(1, q.answer + sign * step * (1 + Math.floor(Math.random() * 2)));
    vals.add(cand);
  }
  let extra = 1;
  while (vals.size < 8) { vals.add(q.answer + extra); extra++; }
  const shuffledCols = [...ORB_PALETTES].sort(() => Math.random() - 0.5);
  const orbs = Array.from(vals).sort(() => Math.random() - 0.5).map((v, i) => ({
    val: v,
    bg: shuffledCols[i % shuffledCols.length],
    delay: (i * 0.28) + 's',
    dur: (2.3 + (i % 3) * 0.45) + 's',
    offsetY: i % 2 === 0 ? '-6px' : '8px'
  }));
  return { q, orbs };
}

function NumberHuntGame({ child, language, soundEnabled, onComplete }) {
  const usedKeysRef = useRef(new Set());
  const [step, setStep] = useState(0);
  const [wave, setWave] = useState(() => buildHuntWave(child.tables, child.difficulty, usedKeysRef.current));
  const [firstTry, setFirstTry] = useState(true);
  const [firstTryHits, setFirstTryHits] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [poppedVal, setPoppedVal] = useState(null);
  const [wrongVal, setWrongVal] = useState(null);
  const [disabledWrong, setDisabledWrong] = useState({});
  const [feedback, setFeedback] = useState(null);

  const tapOrb = (orbVal) => {
    if (poppedVal !== null || disabledWrong[orbVal]) return;
    if (orbVal === wave.q.answer) {
      SoundFX.good(soundEnabled);
      setPoppedVal(orbVal);
      const nf = firstTry ? firstTryHits + 1 : firstTryHits;
      const ns = firstTry ? streak + 1 : 0;
      setFirstTryHits(nf);
      setStreak(ns);
      setBestStreak((b) => Math.max(b, ns));
      setFeedback({ ok: true, txt: language === 'bm' ? 'Buih Tepat!' : 'Orb Caught!', sub: wave.q.a + ' × ' + wave.q.b + ' = ' + wave.q.answer });
      usedKeysRef.current.add(wave.q.key);
      setTimeout(() => {
        if (step + 1 >= 10) {
          onComplete({
            score: nf, total: 10,
            xp: 30 + nf * 10 + bestStreak * 4,
            coins: 20 + nf * 7,
            gems: nf >= 8 ? 2 : 1,
            stars: nf >= 8 ? 3 : nf >= 5 ? 2 : 1,
            subtitle: language === 'bm' ? ('Tepat Cubaan Pertama: ' + nf + '/10') : ('First-Try Pops: ' + nf + '/10'),
            stats: [
              { label: 'First Try', value: nf + '/10', icon: 'star' },
              { label: 'Best Streak', value: Math.max(bestStreak, ns), icon: 'bolt' },
              { label: '+XP', value: '+' + (30 + nf * 10 + Math.max(bestStreak, ns) * 4), icon: 'trophy' },
              { label: '+Coins', value: '+' + (20 + nf * 7), icon: 'coin' }
            ]
          });
        } else {
          setStep((s) => s + 1);
          setWave(buildHuntWave(child.tables, child.difficulty, usedKeysRef.current));
          setFirstTry(true);
          setPoppedVal(null);
          setWrongVal(null);
          setDisabledWrong({});
          setFeedback(null);
        }
      }, 620);
    } else {
      SoundFX.wrong(soundEnabled);
      setFirstTry(false);
      setStreak(0);
      setWrongVal(orbVal);
      setDisabledWrong((d) => ({ ...d, [orbVal]: true }));
      setFeedback({ ok: false, txt: language === 'bm' ? 'Bukan buih tu! Cari lagi!' : 'Not that orb! Keep hunting!' });
      setTimeout(() => { setWrongVal(null); setFeedback(null); }, 650);
    }
  };

  return (
    <div className="rounded-3xl p-4 sm:p-5 border-4 border-[#34D399] shadow-2xl space-y-4 sk-pop-in relative overflow-hidden" style={{ background: 'linear-gradient(180deg, #065F46 0%, #064E3B 55%, #022C22 100%)' }}>
      <div className="flex items-center justify-between flex-wrap gap-2">
        <span className="sk-ribbon sk-ribbon-green text-xs px-4 py-1">
          {language === 'bm' ? ('BURU NOMBOR • ' + (step + 1) + '/10') : ('NUMBER HUNT • ' + (step + 1) + '/10')}
        </span>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="px-2.5 py-1 rounded-full bg-white/15 border border-emerald-300/40 text-[#FEF08A]">Streak: {streak}</span>
          <span className="px-2.5 py-1 rounded-full bg-[#10B981] text-white">Score: {firstTryHits}/10</span>
        </div>
      </div>

      <div className="rounded-2xl border-3 border-[#FEF08A] bg-white/95 py-3 px-4 text-center shadow-xl">
        <div className="text-[10px] font-bold uppercase tracking-widest text-[#047857]">
          {language === 'bm' ? 'PECAHKAN BUIH JAWAPAN BAGI:' : 'POP THE MATCHING ORB FOR:'}
        </div>
        <div className="sk-game-font text-3xl sm:text-4xl font-bold text-[#064E3B] leading-tight">
          {wave.q.a} × {wave.q.b} = <span className="text-[#D97706]">?</span>
        </div>
      </div>

      <div className="rounded-2xl p-4 sm:p-6 min-h-[250px] border-2 border-emerald-300/40 grid grid-cols-2 sm:grid-cols-4 gap-4 place-items-center" style={{ background: 'radial-gradient(circle at 50% 30%, rgba(52, 211, 153, 0.25) 0%, rgba(6, 78, 59, 0.5) 75%)' }}>
        {wave.orbs.map((orb, idx) => {
          const isPopped = poppedVal === orb.val;
          const isWrong = wrongVal === orb.val;
          const isDim = !!disabledWrong[orb.val];
          return (
            <div key={step + '_' + idx + '_' + orb.val} className="sk-float-orb" style={{ animationDelay: orb.delay, animationDuration: orb.dur, marginTop: orb.offsetY }}>
              <button
                type="button"
                disabled={isDim || poppedVal !== null}
                onClick={() => tapOrb(orb.val)}
                className={'sk-orb-bubble w-20 h-20 sm:w-22 sm:h-22 text-2xl sm:text-3xl ' + (isPopped ? 'scale-125 opacity-0' : isWrong ? 'sk-shake-x' : isDim ? 'opacity-30 grayscale' : '')}
                style={{ background: orb.bg, width: '5.1rem', height: '5.1rem' }}
              >
                <span className="relative z-10">{orb.val}</span>
              </button>
            </div>
          );
        })}
      </div>

      {feedback && <GlossyFeedbackBadge ok={feedback.ok} text={feedback.txt} subText={feedback.sub} />}
    </div>
  );
}

function MissingFactorGame({ child, language, soundEnabled, onComplete }) {
  const buildLock = () => {
    const pool = Array.isArray(child.tables) && child.tables.length > 0 ? child.tables : [2, 3, 4, 5];
    const maxB = child.difficulty === 'hard' ? 12 : child.difficulty === 'medium' ? 10 : 8;
    const a = pool[Math.floor(Math.random() * pool.length)];
    const b = 1 + Math.floor(Math.random() * Math.min(12, maxB));
    return { a, b, product: a * b };
  };

  const [step, setStep] = useState(0);
  const [lock, setLock] = useState(() => buildLock());
  const [dial, setDial] = useState(null);
  const [tiltDeg, setTiltDeg] = useState(0);
  const [checkedState, setCheckedState] = useState('idle');
  const [firstTry, setFirstTry] = useState(true);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState(null);

  const checkScale = () => {
    if (dial === null || checkedState === 'ok') return;
    const leftWeight = lock.a * dial;
    if (leftWeight === lock.product) {
      SoundFX.good(soundEnabled);
      setTiltDeg(0);
      setCheckedState('ok');
      const ns = firstTry ? score + 1 : score;
      setScore(ns);
      setFeedback({ ok: true, txt: language === 'bm' ? 'SEIMBANG! Kubu Dibuka!' : 'BALANCED! Vault Unlocked!', sub: lock.a + ' × ' + lock.b + ' = ' + lock.product });
      setTimeout(() => {
        if (step + 1 >= 10) {
          onComplete({
            score: ns, total: 10,
            xp: 35 + ns * 11,
            coins: 25 + ns * 8,
            gems: ns >= 8 ? 2 : 1,
            stars: ns >= 8 ? 3 : ns >= 5 ? 2 : 1,
            subtitle: language === 'bm' ? ('Kubu Seimbang: ' + ns + '/10') : ('First-Try Balanced: ' + ns + '/10'),
            stats: [
              { label: 'Balanced', value: ns + '/10', icon: 'shield' },
              { label: 'Vaults', value: '10/10', icon: 'trophy' },
              { label: '+XP', value: '+' + (35 + ns * 11), icon: 'bolt' },
              { label: '+Coins', value: '+' + (25 + ns * 8), icon: 'coin' }
            ]
          });
        } else {
          setStep((s) => s + 1);
          setLock(buildLock());
          setDial(null);
          setTiltDeg(0);
          setCheckedState('idle');
          setFirstTry(true);
          setFeedback(null);
        }
      }, 780);
    } else {
      SoundFX.wrong(soundEnabled);
      setFirstTry(false);
      if (leftWeight < lock.product) {
        setTiltDeg(11);
        setCheckedState('light');
        setFeedback({ ok: false, txt: language === 'bm' ? 'Terlalu Ringan!' : 'Too Light!', sub: language === 'bm' ? 'Cuba nombor lebih BESAR!' : 'Try a BIGGER factor!' });
      } else {
        setTiltDeg(-11);
        setCheckedState('heavy');
        setFeedback({ ok: false, txt: language === 'bm' ? 'Terlalu Berat!' : 'Too Heavy!', sub: language === 'bm' ? 'Cuba nombor lebih KECIL!' : 'Try a SMALLER factor!' });
      }
    }
  };

  return (
    <div className="rounded-3xl p-4 sm:p-5 border-4 border-[#FACC15] shadow-2xl space-y-4 sk-pop-in" style={{ background: 'linear-gradient(165deg, #78350F 0%, #451A03 65%, #271002 100%)' }}>
      <div className="flex items-center justify-between flex-wrap gap-2">
        <span className="sk-ribbon sk-ribbon-gold text-xs px-4 py-1">
          {language === 'bm' ? ('PENIMBANG KUBU • ' + (step + 1) + '/10') : ('BALANCE VAULT • ' + (step + 1) + '/10')}
        </span>
        <span className="px-3 py-1 rounded-full bg-white/15 border border-[#FDE047]/50 text-xs font-bold text-[#FEF08A]">
          {language === 'bm' ? ('Tepat: ' + score + '/10') : ('Balanced: ' + score + '/10')}
        </span>
      </div>

      {/* Dynamic SVG Mechanical Balance Scale */}
      <div className="rounded-2xl border-2 border-[#F59E0B] p-2 sm:p-3 overflow-hidden" style={{ background: 'radial-gradient(circle at 50% 35%, #FEF3C7 0%, #FDE68A 65%, #D97706 100%)' }}>
        <svg viewBox="0 0 340 160" className="w-full max-w-md mx-auto h-36 sm:h-40 select-none">
          <defs>
            <linearGradient id="brassBeam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#78350F" />
            </linearGradient>
          </defs>
          {/* Base Stand */}
          <rect x="130" y="138" width="80" height="14" rx="7" fill="#78350F" stroke="#FEF08A" strokeWidth="2" />
          <rect x="163" y="48" width="14" height="92" rx="4" fill="url(#brassBeam)" stroke="#451A03" strokeWidth="2" />
          <polygon points="170,30 156,56 184,56" fill="#FACC15" stroke="#78350F" strokeWidth="2.5" />

          {/* Tilting Beam */}
          <g style={{ transform: 'rotate(' + tiltDeg + 'deg)', transformOrigin: '170px 44px', transition: 'transform 0.45s cubic-bezier(0.22, 1.35, 0.36, 1)' }}>
            <rect x="52" y="39" width="236" height="11" rx="5.5" fill="url(#brassBeam)" stroke="#451A03" strokeWidth="2" />
            <circle cx="170" cy="44" r="9" fill={checkedState === 'ok' ? '#22C55E' : '#FDE047'} stroke="#FFFFFF" strokeWidth="2.5" />

            {/* Left Hanging Pan */}
            <g style={{ transform: 'rotate(' + (-tiltDeg) + 'deg)', transformOrigin: '72px 44px', transition: 'transform 0.45s cubic-bezier(0.22, 1.35, 0.36, 1)' }}>
              <line x1="72" y1="44" x2="46" y2="96" stroke="#78350F" strokeWidth="2.5" />
              <line x1="72" y1="44" x2="98" y2="96" stroke="#78350F" strokeWidth="2.5" />
              <rect x="26" y="64" width="92" height="36" rx="10" fill={checkedState === 'ok' ? '#16A34A' : checkedState === 'idle' ? '#1E3A8A' : '#DC2626'} stroke="#FFFFFF" strokeWidth="2.5" />
              <text x="72" y="88" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="18" fill="#FEF9C3">
                {lock.a + ' × ' + (dial === null ? '?' : dial)}
              </text>
              <path d="M30 96 Q72 114 114 96 Z" fill="url(#brassBeam)" stroke="#451A03" strokeWidth="2" />
            </g>

            {/* Right Hanging Pan */}
            <g style={{ transform: 'rotate(' + (-tiltDeg) + 'deg)', transformOrigin: '268px 44px', transition: 'transform 0.45s cubic-bezier(0.22, 1.35, 0.36, 1)' }}>
              <line x1="268" y1="44" x2="242" y2="96" stroke="#78350F" strokeWidth="2.5" />
              <line x1="268" y1="44" x2="294" y2="96" stroke="#78350F" strokeWidth="2.5" />
              <rect x="224" y="64" width="88" height="36" rx="10" fill="#B45309" stroke="#FFFFFF" strokeWidth="2.5" />
              <text x="268" y="89" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="22" fill="#FEF08A">
                {lock.product}
              </text>
              <path d="M226 96 Q268 114 310 96 Z" fill="url(#brassBeam)" stroke="#451A03" strokeWidth="2" />
            </g>
          </g>
        </svg>
      </div>

      {/* Brass Dial 1-12 */}
      <div className="space-y-2.5">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#FEF08A] text-center">
          {language === 'bm' ? 'PILIH NOMBOR PENGIMBANG (1–12):' : 'PICK THE MISSING FACTOR (1–12):'}
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
          {ALL_TABLES.map((n) => (
            <button
              key={n}
              type="button"
              disabled={checkedState === 'ok'}
              onClick={() => { setDial(n); setCheckedState('idle'); setFeedback(null); SoundFX.click(soundEnabled); }}
              className={'sk-3d-tile py-2.5 text-lg sk-game-font font-bold ' + (dial === n ? 'sk-3d-tile-gold scale-105' : '')}
            >
              <span className="relative z-10">{n}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          disabled={dial === null || checkedState === 'ok'}
          onClick={checkScale}
          className="sk-candy-btn sk-candy-green w-full py-3 text-base"
        >
          <SvgIcon name="check" className="w-5 h-5" />
          <span>{language === 'bm' ? 'SEMAK PENIMBANG!' : 'CHECK BALANCE!'}</span>
        </button>
      </div>

      {feedback && <GlossyFeedbackBadge ok={feedback.ok} text={feedback.txt} subText={feedback.sub} />}
    </div>
  );
}

function TrueFalseJudgeGame({ child, language, soundEnabled, onComplete }) {
  const usedKeysRef = useRef(new Set());
  const nextCard = () => {
    const q = DynamicQuestionEngine.generateQuestion({ tables: child.tables, difficulty: child.difficulty, type: 'tf', language, usedKeys: usedKeysRef.current });
    usedKeysRef.current.add(q.key);
    return q;
  };
  const [step, setStep] = useState(0);
  const [card, setCard] = useState(() => nextCard());
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [stamp, setStamp] = useState(null);
  const dragStartRef = useRef(null);

  const judge = (pickedTrue) => {
    if (stamp) return;
    const expectedTrue = card.answer === 'True' || card.answer === 'Betul';
    const ok = pickedTrue === expectedTrue;
    if (ok) SoundFX.good(soundEnabled); else SoundFX.wrong(soundEnabled);
    const ns = ok ? score + 1 : score;
    const nSt = ok ? streak + 1 : 0;
    setScore(ns);
    setStreak(nSt);
    setBestStreak((b) => Math.max(b, nSt));
    setStamp({
      ok,
      side: pickedTrue ? 'right' : 'left',
      text: ok ? (pickedTrue ? (language === 'bm' ? 'BETUL!' : 'TRUE!') : (language === 'bm' ? 'SALAH! TEPAT!' : 'BUSTED!')) : (language === 'bm' ? 'TERSILAP!' : 'OOPS!'),
      sub: card.displayAnswer
    });
    setTimeout(() => {
      if (step + 1 >= 12) {
        onComplete({
          score: ns, total: 12,
          xp: 25 + ns * 9 + Math.max(bestStreak, nSt) * 3,
          coins: 20 + ns * 6,
          gems: ns >= 10 ? 2 : 1,
          stars: ns >= 10 ? 3 : ns >= 6 ? 2 : 1,
          subtitle: language === 'bm' ? ('Streak Terbaik: ' + Math.max(bestStreak, nSt)) : ('Best Streak: ' + Math.max(bestStreak, nSt)),
          stats: [
            { label: 'Correct', value: ns + '/12', icon: 'check' },
            { label: 'Best Streak', value: Math.max(bestStreak, nSt), icon: 'bolt' },
            { label: '+XP', value: '+' + (25 + ns * 9 + Math.max(bestStreak, nSt) * 3), icon: 'star' },
            { label: '+Coins', value: '+' + (20 + ns * 6), icon: 'coin' }
          ]
        });
      } else {
        setStep((s) => s + 1);
        setCard(nextCard());
        setDragX(0);
        setStamp(null);
      }
    }, 640);
  };

  const onStartDrag = (x) => { if (!stamp) dragStartRef.current = x; };
  const onMoveDrag = (x) => { if (dragStartRef.current === null || stamp) return; setDragX(Math.max(-150, Math.min(150, x - dragStartRef.current))); };
  const onEndDrag = () => {
    if (dragStartRef.current === null) return;
    const dx = dragX;
    dragStartRef.current = null;
    if (dx >= 72) judge(true);
    else if (dx <= -72) judge(false);
    else setDragX(0);
  };

  const cardShift = stamp ? (stamp.side === 'right' ? 240 : -240) : dragX;
  const cardRot = stamp ? (stamp.side === 'right' ? 14 : -14) : (dragX * 0.08);
  const swipeTint = cardShift > 28 ? 'ring-4 ring-[#4ADE80]' : cardShift < -28 ? 'ring-4 ring-[#FB7185]' : '';

  return (
    <div className="rounded-3xl p-4 sm:p-5 border-4 border-[#C084FC] shadow-2xl space-y-4 sk-pop-in overflow-hidden" style={{ background: 'linear-gradient(165deg, #4C1D95 0%, #2E1065 60%, #1E1B4B 100%)' }}>
      <div className="flex items-center justify-between flex-wrap gap-2">
        <span className="sk-ribbon sk-ribbon-purple text-xs px-4 py-1">
          {language === 'bm' ? ('KAD HAKIM • ' + (step + 1) + '/12') : ('JUDGE DECK • ' + (step + 1) + '/12')}
        </span>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="px-2.5 py-1 rounded-full bg-white/15 text-[#FDE047]">Streak ×{streak}</span>
          <span className="px-2.5 py-1 rounded-full bg-[#9333EA] text-white">{score}/{step + (stamp ? 1 : 0)}</span>
        </div>
      </div>

      {/* Stacked 3D Swipe Card Deck */}
      <div className="relative h-56 sm:h-60 flex items-center justify-center sk-touch-none">
        <div className="absolute w-full max-w-xs h-44 rounded-3xl bg-purple-900/60 border-2 border-purple-300/30 transform rotate-6 translate-y-2 scale-90 pointer-events-none" />
        <div className="absolute w-full max-w-xs h-44 rounded-3xl bg-indigo-900/80 border-2 border-purple-200/40 transform -rotate-3 translate-y-1 scale-95 pointer-events-none" />

        <div
          onMouseDown={(e) => onStartDrag(e.clientX)}
          onMouseMove={(e) => onMoveDrag(e.clientX)}
          onMouseUp={onEndDrag}
          onMouseLeave={onEndDrag}
          onTouchStart={(e) => { if (e.touches[0]) onStartDrag(e.touches[0].clientX); }}
          onTouchMove={(e) => { if (e.touches[0]) onMoveDrag(e.touches[0].clientX); }}
          onTouchEnd={onEndDrag}
          className={'relative z-10 w-full max-w-xs h-44 rounded-3xl border-4 border-white shadow-2xl flex flex-col items-center justify-center p-4 cursor-grab active:cursor-grabbing select-none ' + swipeTint}
          style={{
            background: 'linear-gradient(180deg, #FFFFFF 0%, #F3E8FF 100%)',
            transform: 'translateX(' + cardShift + 'px) rotate(' + cardRot + 'deg)',
            opacity: stamp ? 0.35 : 1,
            transition: dragStartRef.current !== null && !stamp ? 'none' : 'transform 0.32s ease, opacity 0.32s ease'
          }}
        >
          <span className="px-3 py-0.5 rounded-full bg-[#7E22CE] text-white text-[10px] font-bold mb-2">
            {language === 'bm' ? '← SALAH | LERET | BETUL →' : '← FALSE | SWIPE | TRUE →'}
          </span>
          <div className="sk-game-font text-3xl sm:text-4xl font-bold text-[#3B0764] text-center">{card.prompt}</div>
        </div>

        {stamp && (
          <div className="absolute z-20 sk-stamp-slam pointer-events-none">
            <div className={'px-6 py-2.5 rounded-2xl border-4 text-center shadow-2xl ' + (stamp.ok ? 'bg-[#16A34A] border-[#FEF08A] text-white' : 'bg-[#DC2626] border-[#FECACA] text-white')}>
              <div className="sk-game-font text-2xl font-bold tracking-wider">{stamp.text}</div>
              <div className="text-[11px] font-bold text-white/95">{stamp.sub}</div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
        <button type="button" disabled={!!stamp} onClick={() => judge(false)} className="sk-candy-btn sk-candy-red py-4 text-lg">
          <span>✕ {language === 'bm' ? 'SALAH' : 'FALSE'}</span>
        </button>
        <button type="button" disabled={!!stamp} onClick={() => judge(true)} className="sk-candy-btn sk-candy-green py-4 text-lg">
          <span>✓ {language === 'bm' ? 'BETUL' : 'TRUE'}</span>
        </button>
      </div>
    </div>
  );
}

function SpeedBlitzGame({ child, language, soundEnabled, onComplete }) {
  const usedKeysRef = useRef(new Set());
  const genQ = () => {
    const q = DynamicQuestionEngine.generateQuestion({ tables: child.tables, difficulty: child.difficulty, type: 'standard', language, usedKeys: usedKeysRef.current });
    usedKeysRef.current.add(q.key);
    return q;
  };
  const TOTAL_SEC = 60;
  const TOTAL_Q = 15;
  const [timeLeft, setTimeLeft] = useState(TOTAL_SEC);
  const [idx, setIdx] = useState(0);
  const [q, setQ] = useState(() => genQ());
  const [qStartTs, setQStartTs] = useState(() => Date.now());
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [turboHits, setTurboHits] = useState(0);
  const [flash, setFlash] = useState(null);
  const endedRef = useRef(false);

  const finishBlitz = useCallback((finalScore, finalTurbo, finalLeft) => {
    if (endedRef.current) return;
    endedRef.current = true;
    const xpG = 25 + finalScore * 10 + finalTurbo * 5;
    const coinG = 15 + finalScore * 6 + finalTurbo * 4;
    onComplete({
      score: finalScore, total: TOTAL_Q,
      xp: xpG, coins: coinG,
      gems: finalScore >= 12 ? 3 : finalScore >= 8 ? 2 : 1,
      stars: finalScore >= 12 ? 3 : finalScore >= 7 ? 2 : 1,
      subtitle: (finalLeft <= 0 ? (language === 'bm' ? 'Masa Tamat! ' : 'Time Up! ') : (language === 'bm' ? 'Pantas! ' : 'Lightning Finish! ')) + finalTurbo + ' Turbo Hits',
      stats: [
        { label: 'Score', value: finalScore + '/' + TOTAL_Q, icon: 'trophy' },
        { label: 'Turbo <3s', value: finalTurbo, icon: 'bolt' },
        { label: '+XP', value: '+' + xpG, icon: 'star' },
        { label: '+Coins', value: '+' + coinG, icon: 'coin' }
      ]
    });
  }, [language, onComplete]);

  useEffect(() => {
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(id);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (timeLeft === 0 && !endedRef.current) finishBlitz(score, turboHits, 0);
  }, [timeLeft, score, turboHits, finishBlitz]);

  const pick = (opt) => {
    if (flash || endedRef.current) return;
    const fast = (Date.now() - qStartTs) <= 3000;
    const ok = String(opt) === String(q.answer);
    if (ok) SoundFX.coin(soundEnabled); else SoundFX.wrong(soundEnabled);
    const ns = ok ? score + 1 : score;
    const nTurbo = ok && fast ? turboHits + 1 : turboHits;
    const nStreak = ok ? streak + 1 : 0;
    setScore(ns); setTurboHits(nTurbo); setStreak(nStreak);
    setFlash({ opt, ok, fast: ok && fast });
    setTimeout(() => {
      setFlash(null);
      if (idx + 1 >= TOTAL_Q) finishBlitz(ns, nTurbo, timeLeft);
      else { setIdx((i) => i + 1); setQ(genQ()); setQStartTs(Date.now()); }
    }, 220);
  };

  const fever = streak >= 3;
  const r = 24;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - timeLeft / TOTAL_SEC);

  return (
    <div className={'rounded-3xl p-4 sm:p-5 border-4 border-[#FB7185] shadow-2xl space-y-4 sk-pop-in ' + (fever ? 'sk-fever-glow' : '')} style={{ background: 'linear-gradient(165deg, #7F1D1D 0%, #3F0A1D 55%, #0F172A 100%)' }}>
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 60 60" className="w-14 h-14 -rotate-90">
              <circle cx="30" cy="30" r={r} fill="#0F172A" stroke="rgba(255,255,255,0.2)" strokeWidth="6" />
              <circle cx="30" cy="30" r={r} fill="none" stroke={timeLeft <= 10 ? '#EF4444' : fever ? '#FACC15' : '#38BDF8'} strokeWidth="6" strokeDasharray={circ} strokeDashoffset={dashOffset} strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.9s linear' }} />
            </svg>
            <span className="absolute sk-game-font text-sm font-bold text-white">{timeLeft}s</span>
          </div>
          <div>
            <span className="sk-ribbon sk-ribbon-red text-[11px] px-3 py-0.5">{fever ? 'FEVER 2× TURBO!' : 'SPEED BLITZ'}</span>
            <div className="text-[11px] font-bold text-rose-100 mt-1">Q{idx + 1}/{TOTAL_Q} • Turbo: {turboHits}</div>
          </div>
        </div>
        <div className="px-3.5 py-1.5 rounded-2xl bg-[#0F172A]/80 border-2 border-[#FACC15] text-center">
          <div className="text-[9px] font-bold uppercase text-[#FDE047]">Score</div>
          <div className="sk-game-font text-xl font-bold text-white leading-none">{score}</div>
        </div>
      </div>

      {/* Neon RPM Strip */}
      <div className="h-3 rounded-full bg-slate-900 overflow-hidden border border-white/25 p-0.5">
        <div className="h-full rounded-full transition-all duration-200" style={{ width: Math.min(100, (streak / 5) * 100) + '%', background: fever ? 'linear-gradient(90deg, #FACC15 0%, #F97316 50%, #EF4444 100%)' : 'linear-gradient(90deg, #38BDF8 0%, #4ADE80 100%)' }} />
      </div>

      <div className="rounded-2xl bg-[#0F172A]/90 border-2 border-cyan-300/60 py-5 px-4 text-center shadow-inner">
        <div className="sk-game-font text-4xl sm:text-5xl font-bold text-[#FEF08A] tracking-wide">{q.prompt}</div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {(q.options || []).map((opt, oi) => {
          const isHit = flash && flash.opt === opt;
          return (
            <button
              key={idx + '_' + oi + '_' + String(opt)}
              type="button"
              onClick={() => pick(opt)}
              className={'sk-3d-tile py-4 sm:py-5 text-2xl sm:text-3xl sk-game-font font-bold ' + (isHit ? (flash.ok ? 'sk-3d-tile-green scale-95' : 'sk-3d-tile-red sk-shake-x') : 'sk-3d-tile-navy')}
            >
              <span className="relative z-10">{String(opt)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function MixedMasteryTrailGame({ child, language, soundEnabled, onComplete }) {
  const usedKeysRef = useRef(new Set());
  const stepTypes = useMemo(() => {
    const pattern = ['standard', 'missing', 'tf', 'word'];
    return Array.from({ length: 12 }, (_, i) => pattern[i % 4]);
  }, []);

  const makeStepQ = useCallback((i) => {
    const kind = stepTypes[i] || 'standard';
    const q = DynamicQuestionEngine.generateQuestion({ tables: child.tables, difficulty: child.difficulty, type: kind, language, usedKeys: usedKeysRef.current });
    usedKeysRef.current.add(q.key);
    return { ...q, stepKind: kind };
  }, [child.tables, child.difficulty, language, stepTypes]);

  const [step, setStep] = useState(0);
  const [q, setQ] = useState(() => makeStepQ(0));
  const [results, setResults] = useState([]);
  const [keypadVal, setKeypadVal] = useState('');
  const [feedback, setFeedback] = useState(null);

  const advance = (ok) => {
    if (ok) SoundFX.good(soundEnabled); else SoundFX.wrong(soundEnabled);
    const nextRes = [...results, ok];
    setResults(nextRes);
    const hits = nextRes.filter(Boolean).length;
    setFeedback({
      ok,
      txt: ok ? (language === 'bm' ? 'Langkah Maju!' : 'Stepping Forward!') : (language === 'bm' ? 'Jawapan: ' + q.displayAnswer : 'Answer: ' + q.displayAnswer)
    });
    setTimeout(() => {
      setFeedback(null);
      setKeypadVal('');
      if (step + 1 >= 12) {
        onComplete({
          score: hits, total: 12,
          xp: 40 + hits * 11,
          coins: 30 + hits * 8,
          gems: hits >= 10 ? 3 : hits >= 6 ? 2 : 1,
          stars: hits >= 10 ? 3 : hits >= 6 ? 2 : 1,
          subtitle: language === 'bm' ? ('12 Batu Pulau Selesai: ' + hits + '/12') : ('12-Stone Trail Complete: ' + hits + '/12'),
          stats: [
            { label: 'Cleared', value: hits + '/12', icon: 'star' },
            { label: 'Trail', value: '12/12', icon: 'trophy' },
            { label: '+XP', value: '+' + (40 + hits * 11), icon: 'bolt' },
            { label: '+Coins', value: '+' + (30 + hits * 8), icon: 'coin' }
          ]
        });
      } else {
        setStep((s) => s + 1);
        setQ(makeStepQ(step + 1));
      }
    }, 760);
  };

  const kindLabel = q.stepKind === 'missing' ? (language === 'bm' ? 'Kunci Hilang' : 'Missing Key')
    : q.stepKind === 'tf' ? (language === 'bm' ? 'Betul / Salah' : 'True / False')
      : q.stepKind === 'word' ? (language === 'bm' ? 'Keypad Cerita' : 'Story Keypad')
        : (language === 'bm' ? 'Kuiz Bintang' : 'Star Quiz');

  return (
    <div className="rounded-3xl p-4 sm:p-5 border-4 border-[#22D3EE] shadow-2xl space-y-4 sk-pop-in" style={{ background: 'linear-gradient(165deg, #155E75 0%, #0E7490 45%, #0F2353 100%)' }}>
      <div className="flex items-center justify-between flex-wrap gap-2">
        <span className="sk-ribbon sk-ribbon-blue text-xs px-4 py-1">
          {language === 'bm' ? ('LALUAN PULAU • ' + (step + 1) + '/12') : ('ISLAND TRAIL • ' + (step + 1) + '/12')}
        </span>
        <span className="px-3 py-1 rounded-full bg-[#FEF08A] text-[#451A03] text-xs font-bold">{kindLabel}</span>
      </div>

      {/* 12-Step Winding Island Map */}
      <div className="rounded-2xl bg-[#072B3B]/80 border-2 border-cyan-300/40 p-2.5 overflow-x-auto">
        <div className="flex items-center justify-between gap-1.5 min-w-[440px]">
          {stepTypes.map((st, i) => {
            const done = i < results.length;
            const ok = results[i];
            const cur = i === step;
            return (
              <div key={i} className="flex flex-col items-center gap-0.5 flex-1">
                <div className={'w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 flex items-center justify-center sk-game-font text-xs font-bold transition-all ' + (cur ? 'bg-[#FACC15] border-white text-[#451A03] scale-115 shadow-lg' : done ? (ok ? 'bg-[#22C55E] border-white text-white' : 'bg-[#EF4444] border-white text-white') : 'bg-white/15 border-cyan-200/40 text-cyan-100')}>
                  {cur ? <SvgIcon name="star" className="w-4 h-4" /> : (i + 1)}
                </div>
                <span className="text-[8px] font-bold uppercase text-cyan-200/90">{st === 'standard' ? 'Q' : st === 'missing' ? '?' : st === 'tf' ? 'T/F' : 'KB'}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dynamic Challenge Widget per Step */}
      <div className="sk-gloss-card p-4 space-y-3">
        {q.stepKind === 'word' ? (
          <div className="space-y-3 text-center">
            <div className="sk-gloss-inset p-3 space-y-2">
              <div className="text-xs sm:text-sm font-bold text-[#1E3A8A]">{q.prompt}</div>
              {q.a <= 6 && q.b <= 6 && (
                <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                  {Array.from({ length: q.a }).map((_, bi) => (
                    <div key={bi} className="px-2 py-1 rounded-xl bg-[#0F2353] border-2 border-[#60A5FA] flex items-center gap-0.5">
                      {Array.from({ length: q.b }).map((__, si) => (
                        <SvgIcon key={si} name="star" className="w-3.5 h-3.5" />
                      ))}
                    </div>
                  ))}
                </div>
              )}
              <div className="sk-game-font text-2xl font-bold text-[#3D2508]">{q.a} × {q.b} = <span className="text-[#2563EB]">{keypadVal || '_'}</span></div>
            </div>
            <div className="grid grid-cols-3 gap-1.5 max-w-xs mx-auto">
              {[1,2,3,4,5,6,7,8,9].map((d) => (
                <button key={d} type="button" disabled={!!feedback} onClick={() => { if (keypadVal.length < 3) setKeypadVal((v) => v + String(d)); SoundFX.click(soundEnabled); }} className="sk-candy-btn sk-candy-blue py-2.5 text-lg">{d}</button>
              ))}
              <button type="button" disabled={!!feedback} onClick={() => setKeypadVal('')} className="sk-candy-btn sk-candy-red py-2.5 text-xs">CLR</button>
              <button type="button" disabled={!!feedback} onClick={() => { if (keypadVal.length < 3) setKeypadVal((v) => v + '0'); SoundFX.click(soundEnabled); }} className="sk-candy-btn sk-candy-blue py-2.5 text-lg">0</button>
              <button type="button" disabled={!!feedback} onClick={() => setKeypadVal((v) => v.slice(0, -1))} className="sk-candy-btn sk-candy-gold py-2.5 text-xs">DEL</button>
            </div>
            <button type="button" disabled={!keypadVal || !!feedback} onClick={() => advance(Number(keypadVal) === q.answer)} className="sk-candy-btn sk-candy-green w-full max-w-xs mx-auto flex py-2.5 text-sm">
              <SvgIcon name="check" className="w-4 h-4" /><span>{language === 'bm' ? 'HANTAR!' : 'SUBMIT!'}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3 text-center">
            <div className="sk-gloss-inset p-4">
              <div className="sk-game-font text-3xl sm:text-4xl font-bold text-[#1E3A8A]">{q.prompt}</div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {(q.options || []).map((opt, oi) => (
                <button
                  key={String(opt) + '_' + oi}
                  type="button"
                  disabled={!!feedback}
                  onClick={() => advance(String(opt) === String(q.answer))}
                  className={'sk-candy-btn py-3.5 text-lg sm:text-xl ' + (q.stepKind === 'tf' ? (oi === 0 ? 'sk-candy-green' : 'sk-candy-red') : ['sk-candy-blue', 'sk-candy-gold', 'sk-candy-purple', 'sk-candy-green'][oi % 4])}
                >
                  {String(opt)}
                </button>
              ))}
            </div>
          </div>
        )}
        {feedback && <GlossyFeedbackBadge ok={feedback.ok} text={feedback.txt} />}
      </div>
    </div>
  );
}

function PracticeArenaShell({ mode, child, language, soundEnabled, onFinish, onClose }) {
  const [summary, setSummary] = useState(null);

  const handleComplete = useCallback((res) => {
    setSummary(res);
  }, []);

  if (summary) {
    const parts = mode.name.split(' ');
    return (
      <WorldSummaryModal
        headingLeft={parts[0]}
        headingRight={parts.slice(1).join(' ') || 'Done!'}
        ribbonText={language === 'bm' ? 'ARENA SELESAI!' : 'ARENA CLEAR!'}
        ribbonColor={mode.ribbon || 'sk-ribbon-gold'}
        title={mode.name + ' • ' + summary.subtitle}
        language={language}
        starsEarned={summary.stars || 2}
        stats={summary.stats || []}
        onDone={() => {
          onFinish('practice', summary.xp, summary.coins, summary.gems, summary.total, summary.score, mode.name + ': ' + summary.score + '/' + summary.total);
          onClose();
        }}
      />
    );
  }

  const common = { child, language, soundEnabled, onComplete: handleComplete };
  return (
    <div className="max-w-2xl mx-auto space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <button type="button" onClick={onClose} className="sk-candy-btn sk-candy-navy px-3.5 py-1.5 text-xs">
          <span>← {language === 'bm' ? 'Tukar Game' : 'All Games'}</span>
        </button>
        <span className="px-3 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] font-bold text-[#FEF08A]">
          {(language === 'bm' ? 'Sifir: ' : 'Tables: ') + formatTablesLabel(child.tables)}
        </span>
      </div>
      {mode.id === 'quick' && <QuickMatchGame {...common} />}
      {mode.id === 'hunt' && <NumberHuntGame {...common} />}
      {mode.id === 'missing' && <MissingFactorGame {...common} />}
      {mode.id === 'tf' && <TrueFalseJudgeGame {...common} />}
      {mode.id === 'speed' && <SpeedBlitzGame {...common} />}
      {mode.id === 'mixed' && <MixedMasteryTrailGame {...common} />}
    </div>
  );
}

/* =========================================================================
   MULTIPLICATION TABLE / CARTA SIFIR (3D Studio Notes, Drill 12/12 & Matrix)
   ========================================================================= */
const SIFIR_TIPS_EN = {
  1: 'Any number times 1 stays the same!',
  2: 'Just double the number (add it to itself).',
  3: 'Skip-count by 3s: 3, 6, 9, 12, 15...',
  4: 'Double the number twice!',
  5: 'Answers always end in 0 or 5.',
  6: 'Multiply by 5, then add one more group.',
  7: 'Use 5× plus 2× for an easy mental trick.',
  8: 'Double the number three times in a row!',
  9: 'Digits always add up to 9 (up to 9×10).',
  10: 'Just place a zero at the end!',
  11: 'Up to 9, repeat the digit (11×4 = 44).',
  12: 'Multiply by 10, then add 2× the number.'
};
const SIFIR_TIPS_BM = {
  1: 'Sebarang nombor darab 1 kekal sama!',
  2: 'Ganda dua sahaja (tambah nombor itu sendiri).',
  3: 'Bilang langkau 3: 3, 6, 9, 12, 15...',
  4: 'Ganda dua sebanyak dua kali!',
  5: 'Jawapan sentiasa berakhir dengan 0 atau 5.',
  6: 'Darab 5 dahulu, kemudian tambah satu kumpulan lagi.',
  7: 'Guna trik 5× tambah 2× untuk kira pantas.',
  8: 'Ganda dua sebanyak tiga kali berturut-turut!',
  9: 'Jumlah digit jawapan sentiasa 9 (hingga 9×10).',
  10: 'Tambah satu sifar di belakang nombor!',
  11: 'Hingga 9, ulang digit yang sama (11×4 = 44).',
  12: 'Darab 10 dahulu, kemudian tambah 2× nombor itu.'
};

function SifirTableInteractive({ table, equipped, companionLevels, language, soundEnabled, onReward }) {
  const [subMode, setSubMode] = useState('notes');
  const [activeFact, setActiveFact] = useState(1);
  const [hideAns, setHideAns] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [itemKind, setItemKind] = useState('diamond');
  const [pulseKey, setPulseKey] = useState(0);

  // Drill 12/12: Match Pairs (2 rounds: 1..6, 7..12) OR Keypad Vault (1..12)
  const [drillKind, setDrillKind] = useState('match');
  const [matchRound, setMatchRound] = useState(1);
  const [matchSelQ, setMatchSelQ] = useState(null);
  const [matchDone, setMatchDone] = useState({});
  const [matchWrong, setMatchWrong] = useState(null);
  const [rightOrder, setRightOrder] = useState([3, 1, 5, 2, 6, 4]);
  const [matchFeedback, setMatchFeedback] = useState(null);

  const [kpIdx, setKpIdx] = useState(1);
  const [kpVal, setKpVal] = useState('');
  const [kpDone, setKpDone] = useState({});
  const [kpFeedback, setKpFeedback] = useState(null);
  const [rewardedTables, setRewardedTables] = useState({});

  const [matR, setMatR] = useState(table);
  const [matC, setMatC] = useState(1);

  const shuffleRange = useCallback((start) => {
    const arr = [start, start + 1, start + 2, start + 3, start + 4, start + 5];
    return arr.sort(() => Math.random() - 0.5);
  }, []);

  useEffect(() => {
    setActiveFact(1);
    setAutoPlay(false);
    setMatR(table);
    setMatC(1);
    setMatchRound(1);
    setMatchSelQ(null);
    setMatchDone({});
    setRightOrder(shuffleRange(1));
    setKpIdx(1);
    setKpVal('');
    setKpDone({});
    setMatchFeedback(null);
    setKpFeedback(null);
  }, [table, shuffleRange]);

  useEffect(() => {
    if (!autoPlay || subMode !== 'notes') return undefined;
    const id = setInterval(() => {
      setActiveFact((prev) => {
        if (prev >= 12) { setAutoPlay(false); return 12; }
        setPulseKey((p) => p + 1);
        return prev + 1;
      });
    }, 1500);
    return () => clearInterval(id);
  }, [autoPlay, subMode]);

  const claimDrillBonus = (tag) => {
    if (rewardedTables[table + '_' + tag]) return;
    setRewardedTables((r) => ({ ...r, [table + '_' + tag]: true }));
    if (onReward) onReward(30, 25, 1, (language === 'bm' ? 'Carta Sifir ×' : 'Multiplication Table ×') + table + ' (' + tag + ')');
  };

  const matchStart = matchRound === 1 ? 1 : 7;
  const leftFacts = [matchStart, matchStart + 1, matchStart + 2, matchStart + 3, matchStart + 4, matchStart + 5];
  const matchedTotal = Object.keys(matchDone).length;

  const pickMatchRight = (bAns) => {
    if (matchDone[bAns] || matchWrong) return;
    if (!matchSelQ) {
      setMatchFeedback({ ok: false, text: language === 'bm' ? 'Pilih soalan di kiri dahulu!' : 'Tap an equation on the left first!' });
      return;
    }
    if (matchSelQ === bAns) {
      SoundFX.good(soundEnabled);
      const nextDone = { ...matchDone, [bAns]: true };
      setMatchDone(nextDone);
      setActiveFact(bAns);
      setPulseKey((p) => p + 1);
      setMatchSelQ(null);
      setMatchFeedback({ ok: true, text: table + ' × ' + bAns + ' = ' + (table * bAns) });
      const roundCleared = leftFacts.every((n) => nextDone[n]);
      if (roundCleared) {
        if (matchRound === 1) {
          setTimeout(() => {
            setMatchRound(2);
            setRightOrder(shuffleRange(7));
            setMatchFeedback(null);
          }, 700);
        } else {
          claimDrillBonus('Match 12/12');
          setMatchFeedback({ ok: true, text: language === 'bm' ? 'Tahniah 12/12! +30 XP • +25C • +1G' : 'All 12/12 Matched! +30 XP • +25C • +1G' });
        }
      }
    } else {
      SoundFX.wrong(soundEnabled);
      setMatchWrong(bAns);
      setMatchFeedback({ ok: false, text: language === 'bm' ? 'Belum tepat! Cuba lagi.' : 'Not a match! Try again.' });
      setTimeout(() => { setMatchWrong(null); setMatchSelQ(null); }, 550);
    }
  };

  const submitKeypad = () => {
    if (!kpVal) return;
    const expected = table * kpIdx;
    if (Number(kpVal) === expected) {
      SoundFX.good(soundEnabled);
      const nextDone = { ...kpDone, [kpIdx]: true };
      setKpDone(nextDone);
      setActiveFact(kpIdx);
      setPulseKey((p) => p + 1);
      setKpFeedback({ ok: true, text: table + ' × ' + kpIdx + ' = ' + expected + '!' });
      setKpVal('');
      if (Object.keys(nextDone).length >= 12) {
        claimDrillBonus('Keypad 12/12');
        setKpFeedback({ ok: true, text: language === 'bm' ? 'Semua 12 Kunci Terbuka! +30 XP • +25C • +1G' : '12/12 Keys Unlocked! +30 XP • +25C • +1G' });
      } else {
        setKpIdx((n) => (n < 12 ? n + 1 : 1));
      }
    } else {
      SoundFX.wrong(soundEnabled);
      setKpFeedback({ ok: false, text: language === 'bm' ? ('Cuba lagi! Semak ' + table + ' × ' + kpIdx) : ('Try again! Check ' + table + ' × ' + kpIdx) });
      setKpVal('');
    }
  };

  const stageA = subMode === 'matrix' ? matR : table;
  const stageB = subMode === 'matrix' ? matC : subMode === 'drill' ? (drillKind === 'keypad' ? kpIdx : (matchSelQ || activeFact)) : activeFact;
  const hideStageItems = subMode === 'drill' && drillKind === 'keypad' && !kpDone[kpIdx];

  return (
    <div className="space-y-4">
      <div className="sk-gloss-card p-4 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="sk-game-font text-lg sm:text-xl font-bold text-[#3D2508]">
            {(language === 'bm' ? 'Carta Sifir ×' : 'Multiplication Table ×') + table}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'notes', en: 'Study Notes', bm: 'Nota Sifir' },
              { id: 'drill', en: 'Drill 12/12', bm: 'Latihan 12/12' },
              { id: 'matrix', en: '12×12 Matrix', bm: 'Jadual 12×12' }
            ].map((tb) => (
              <button key={tb.id} type="button" onClick={() => { setSubMode(tb.id); SoundFX.click(soundEnabled); }} className={'sk-candy-btn px-3 py-1.5 text-xs ' + (subMode === tb.id ? 'sk-candy-gold' : 'sk-candy-blue')}>
                {language === 'bm' ? tb.bm : tb.en}
              </button>
            ))}
          </div>
        </div>

        <div className="sk-3d-stage-frame">
          <div className="sk-3d-stage-inner h-56 sm:h-64 relative">
            <InteractiveLearnStage3D
              equipped={equipped}
              companionLevels={companionLevels}
              groups={stageA}
              perGroup={stageB}
              itemKind={itemKind}
              pulseKey={pulseKey}
              hideItems={hideStageItems}
            />
            <div className="absolute top-2.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-[#0F2353]/90 border-2 border-[#FACC15] text-[#FEF08A] sk-game-font text-sm font-bold whitespace-nowrap shadow">
              {hideStageItems ? (stageA + ' × ' + stageB + ' = ?') : (stageA + ' × ' + stageB + ' = ' + (stageA * stageB))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex gap-1.5 flex-wrap">
            {['diamond', 'coin', 'emerald', 'ruby'].map((k) => (
              <button key={k} type="button" onClick={() => setItemKind(k)} className={'sk-candy-btn px-2.5 py-1 text-[11px] capitalize ' + (itemKind === k ? 'sk-candy-gold' : 'sk-candy-blue')}>
                {k === 'coin' ? 'Star Coin' : k}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => { setPulseKey((p) => p + 1); SoundFX.coin(soundEnabled); }} className="sk-candy-btn sk-candy-green px-3.5 py-1 text-xs">
            {language === 'bm' ? 'Kira Bersama!' : 'Count Together!'}
          </button>
        </div>
      </div>

      {subMode === 'notes' && (
        <div className="sk-gloss-card p-4 space-y-3">
          <div className="sk-gloss-inset px-3.5 py-2.5 flex items-center justify-between flex-wrap gap-2">
            <div className="text-xs font-bold text-[#1E3A8A]">
              {(language === 'bm' ? 'Tip Hafalan Pantas: ' : 'Memory Tip: ') + (language === 'bm' ? SIFIR_TIPS_BM[table] : SIFIR_TIPS_EN[table])}
            </div>
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => setHideAns((h) => !h)} className={'sk-candy-btn px-3 py-1 text-[11px] ' + (hideAns ? 'sk-candy-purple' : 'sk-candy-navy')}>
                <SvgIcon name="eye" className="w-3.5 h-3.5" />
                <span>{hideAns ? (language === 'bm' ? 'Tunjuk Jawapan' : 'Show Answers') : (language === 'bm' ? 'Sembunyi' : 'Hide Answers')}</span>
              </button>
              <button type="button" onClick={() => { if (!autoPlay) setActiveFact(1); setAutoPlay((a) => !a); }} className={'sk-candy-btn px-3 py-1 text-[11px] ' + (autoPlay ? 'sk-candy-red' : 'sk-candy-green')}>
                {autoPlay ? (language === 'bm' ? 'Berhenti' : 'Stop Tour') : (language === 'bm' ? 'Baca Semua' : 'Auto Tour')}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
            {ALL_TABLES.map((b) => {
              const sel = activeFact === b;
              return (
                <button
                  key={b}
                  type="button"
                  onClick={() => { setActiveFact(b); setPulseKey((p) => p + 1); SoundFX.click(soundEnabled); }}
                  className={'sk-3d-tile p-3 text-center ' + (sel ? 'sk-3d-tile-gold scale-[1.03]' : '')}
                >
                  <div className="relative z-10 sk-game-font text-base sm:text-lg font-bold text-[#1E3A8A]">
                    {table} × {b}
                  </div>
                  <div className={'relative z-10 sk-game-font text-2xl font-bold leading-none mt-1 ' + (sel ? 'text-[#78350F]' : 'text-[#15803D]')}>
                    {hideAns && !sel ? '?' : (table * b)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {subMode === 'drill' && (
        <div className="sk-gloss-card p-4 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex gap-1.5">
              <button type="button" onClick={() => { setDrillKind('match'); SoundFX.click(soundEnabled); }} className={'sk-candy-btn px-3 py-1.5 text-xs ' + (drillKind === 'match' ? 'sk-candy-gold' : 'sk-candy-blue')}>
                <SvgIcon name="link" className="w-3.5 h-3.5" /><span>{language === 'bm' ? 'Padanan Pantas' : 'Match Pairs'}</span>
              </button>
              <button type="button" onClick={() => { setDrillKind('keypad'); SoundFX.click(soundEnabled); }} className={'sk-candy-btn px-3 py-1.5 text-xs ' + (drillKind === 'keypad' ? 'sk-candy-gold' : 'sk-candy-blue')}>
                <SvgIcon name="keypad" className="w-3.5 h-3.5" /><span>{language === 'bm' ? 'Papan Kekunci' : 'Keypad Vault'}</span>
              </button>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#FEF08A] text-[#451A03] text-xs font-bold">
              {(drillKind === 'match' ? matchedTotal : Object.keys(kpDone).length) + '/12'}
            </span>
          </div>

          {drillKind === 'match' ? (
            <div className="space-y-3">
              <div className="text-center text-xs font-bold text-[#7C4A12]">
                {language === 'bm' ? ('Pusingan ' + matchRound + '/2 — Padankan Soalan & Syiling Jawapan') : ('Round ' + matchRound + '/2 — Link Equations to Golden Answers')}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  {leftFacts.map((b) => {
                    const done = !!matchDone[b];
                    const sel = matchSelQ === b;
                    return (
                      <button key={'ml_' + b} type="button" disabled={done} onClick={() => { setMatchSelQ(b); setActiveFact(b); SoundFX.click(soundEnabled); }} className={'sk-3d-tile w-full py-2.5 text-base sk-game-font font-bold ' + (done ? 'sk-3d-tile-green opacity-70' : sel ? 'sk-3d-tile-gold' : 'sk-3d-tile-blue')}>
                        <span className="relative z-10">{table} × {b}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="space-y-2">
                  {rightOrder.map((b) => {
                    const done = !!matchDone[b];
                    const wrong = matchWrong === b;
                    return (
                      <button key={'mr_' + b} type="button" disabled={done} onClick={() => pickMatchRight(b)} className={'sk-3d-tile w-full py-2.5 text-base sk-game-font font-bold flex items-center justify-center gap-1.5 ' + (done ? 'sk-3d-tile-green opacity-70' : wrong ? 'sk-3d-tile-red sk-shake-x' : '')}>
                        <SvgIcon name={done ? 'star' : 'coin'} className="w-4 h-4 relative z-10" />
                        <span className={'relative z-10 ' + (done || wrong ? 'text-white' : 'text-[#1E3A8A]')}>{table * b}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              {matchFeedback && <GlossyFeedbackBadge ok={matchFeedback.ok} text={matchFeedback.text} />}
            </div>
          ) : (
            <div className="space-y-3 text-center">
              <div className="flex flex-wrap justify-center gap-1">
                {ALL_TABLES.map((n) => (
                  <button key={n} type="button" onClick={() => { setKpIdx(n); setKpVal(''); SoundFX.click(soundEnabled); }} className={'w-7 h-7 rounded-full border-2 text-[11px] font-bold ' + (kpDone[n] ? 'bg-[#22C55E] border-white text-white' : kpIdx === n ? 'bg-[#FACC15] border-white text-[#451A03]' : 'bg-[#1E3A8A] border-white/50 text-sky-100')}>
                    {n}
                  </button>
                ))}
              </div>
              <div className="sk-gloss-inset p-3">
                <div className="sk-game-font text-3xl font-bold text-[#1E3A8A]">{table} × {kpIdx} = <span className="text-[#D97706]">{kpVal || '_'}</span></div>
              </div>
              <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto">
                {[1,2,3,4,5,6,7,8,9].map((d) => (
                  <button key={d} type="button" onClick={() => { if (kpVal.length < 3) setKpVal((v) => v + String(d)); SoundFX.click(soundEnabled); }} className="sk-candy-btn sk-candy-blue py-2.5 text-lg">{d}</button>
                ))}
                <button type="button" onClick={() => setKpVal('')} className="sk-candy-btn sk-candy-red py-2.5 text-xs">CLR</button>
                <button type="button" onClick={() => { if (kpVal.length < 3) setKpVal((v) => v + '0'); SoundFX.click(soundEnabled); }} className="sk-candy-btn sk-candy-blue py-2.5 text-lg">0</button>
                <button type="button" onClick={() => setKpVal((v) => v.slice(0, -1))} className="sk-candy-btn sk-candy-gold py-2.5 text-xs">DEL</button>
              </div>
              <button type="button" disabled={!kpVal} onClick={submitKeypad} className="sk-candy-btn sk-candy-green w-full max-w-xs mx-auto flex py-2.5 text-sm">
                <SvgIcon name="check" className="w-4 h-4" /><span>{language === 'bm' ? 'BUKA KUNCI!' : 'UNLOCK!'}</span>
              </button>
              {kpFeedback && <GlossyFeedbackBadge ok={kpFeedback.ok} text={kpFeedback.text} />}
            </div>
          )}
        </div>
      )}

      {subMode === 'matrix' && (
        <div className="sk-gloss-card p-3 sm:p-4 space-y-2.5">
          <div className="text-center sk-game-font text-base font-bold text-[#1E3A8A]">
            {matR} × {matC} = <span className="text-[#D97706]">{matR * matC}</span>
          </div>
          <div className="overflow-x-auto pb-1">
            <div className="grid gap-1 min-w-[460px]" style={{ gridTemplateColumns: 'repeat(13, minmax(0, 1fr))' }}>
              <div className="sk-3d-matrix-cell py-1.5 text-center text-[10px] bg-[#1E3A8A] text-[#FEF08A]">×</div>
              {ALL_TABLES.map((c) => (
                <button key={'hc_' + c} type="button" onClick={() => { setMatC(c); SoundFX.click(soundEnabled); }} className={'sk-3d-matrix-cell py-1.5 text-[10px] ' + (c === matC ? 'bg-[#FACC15] text-[#451A03]' : 'bg-[#1D4ED8] text-white')}>{c}</button>
              ))}
              {ALL_TABLES.map((r) => (
                <React.Fragment key={'mr_' + r}>
                  <button type="button" onClick={() => { setMatR(r); SoundFX.click(soundEnabled); }} className={'sk-3d-matrix-cell py-1.5 text-[10px] ' + (r === matR ? 'bg-[#FACC15] text-[#451A03]' : 'bg-[#1D4ED8] text-white')}>{r}</button>
                  {ALL_TABLES.map((c) => {
                    const hit = r === matR && c === matC;
                    const cross = r === matR || c === matC;
                    return (
                      <button
                        key={r + '_' + c}
                        type="button"
                        onClick={() => { setMatR(r); setMatC(c); setPulseKey((p) => p + 1); SoundFX.click(soundEnabled); }}
                        className={'sk-3d-matrix-cell py-1.5 text-[10px] ' + (hit ? 'bg-[#FACC15] text-[#451A03] scale-110' : cross ? 'bg-[#BFDBFE] text-[#1E3A8A]' : 'bg-[#FFFBEB] text-[#5C3206]')}
                      >
                        {r * c}
                      </button>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   WORLD 1: DASH WORLD ∞ (Mechanical 3D Sky Lifts/Bridges, Side Islands, Tier Bonus)
   ========================================================================= */
function DashWorldGame({ child, language, soundEnabled, timeOverride, onFinish, onExit }) {
  const mountRef = useRef(null);
  const joyRef = useRef({ x: 0, y: 0 });
  const jumpRef = useRef(false);
  const zoomRef = useRef(1.0);
  const pausedRef = useRef(false);
  const childRef = useRef(child);
  const onFinishRef = useRef(onFinish);
  useEffect(() => { childRef.current = child; onFinishRef.current = onFinish; }, [child, onFinish]);

  const [hud, setHud] = useState({ gates: 0, coins: 0, gems: 0, note: '' });
  const [question, setQuestion] = useState(null);
  const [summary, setSummary] = useState(null);
  const gateCbRef = useRef(null);

  const showToast = useCallback((txt) => {
    setHud((h) => ({ ...h, note: txt }));
    setTimeout(() => setHud((h) => (h.note === txt ? { ...h, note: '' } : h)), 2200);
  }, []);

  useEffect(() => {
    const el = mountRef.current; if (!el) return;
    let renderer; try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = true;
    el.innerHTML = ''; el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const skyCtl = createSkyRig(scene, getSkyMood(timeOverride), { skyDist: 92, fogDensity: 0.006, boostLight: 0.16 });
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 220);
    const sizeUp = () => {
      const w = Math.max(200, el.clientWidth); const h = Math.max(200, el.clientHeight);
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
    };
    sizeUp(); const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sizeUp) : null; if (ro) ro.observe(el);
    const detachZoom = attachPinchWheelZoom(el, zoomRef, 0.65, 1.55);

    const grassTex = makePatternTex('grass'); grassTex.repeat.set(3, 3);
    const blueDeckTex = makePatternTex('dashBlueDeck'); blueDeckTex.repeat.set(2, 1);
    const grateTex = makePatternTex('dashGrate'); grateTex.repeat.set(2, 2);
    const hazardTex = makePatternTex('dashHazard'); hazardTex.repeat.set(3, 1);
    const plankTex = makePatternTex('dashPlank'); plankTex.repeat.set(1, 3);

    const player = buildSharedBlockyAvatarRig(childRef.current.equipped, { companionLevels: childRef.current.companionLevels });
    scene.add(player);

    const state = {
      px: 0, py: 0, pz: 1.5, vy: 0, grounded: true,
      cpX: 0, cpY: 0, cpZ: 1.5,
      gates: 0, coins: 0, gems: 0, answered: 0, correct: 0,
      nextIdx: 0, nextZ: 4,
      hitCd: 0, knockX: 0, knockZ: 0
    };

    const islands = [];
    const movPlats = [];
    const hurdles = [];
    const sweepers = [];
    const fireBlocks = [];
    const hammers = [];
    const chasers = [];
    const springs = [];
    const pickups = [];
    const gateList = [];
    const propsAnim = [];
    const sideChunks = new Set();

    const makeBlueBridge3D = (w, d) => {
      const g = new THREE.Group();
      const deck = new THREE.Mesh(new THREE.BoxGeometry(w, 0.42, d), new THREE.MeshStandardMaterial({ map: blueDeckTex, roughness: 0.35, metalness: 0.45 }));
      deck.position.y = -0.21; deck.receiveShadow = true;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.34, 0.24, d + 0.34), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.72, roughness: 0.32 }));
      frame.position.y = -0.45;
      const ledMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const ledF = new THREE.Mesh(new THREE.BoxGeometry(w + 0.36, 0.08, 0.08), ledMat); ledF.position.set(0, -0.32, d * 0.5 + 0.16);
      const ledB = ledF.clone(); ledB.position.z = -d * 0.5 - 0.16;
      const railM = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.65 });
      const rF = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 0.1, 0.1), railM); rF.position.set(0, 0.58, d * 0.48);
      const rB = rF.clone(); rB.position.z = -d * 0.48;
      g.add(deck, frame, ledF, ledB, rF, rB);
      [[-w * 0.46, -d * 0.46], [w * 0.46, -d * 0.46], [-w * 0.46, d * 0.46], [w * 0.46, d * 0.46]].forEach(([px, pz]) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.7, 0.16), railM); post.position.set(px, 0.3, pz);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), ledMat); cap.position.set(px, 0.72, pz);
        const thruster = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.18, 0.36, 8), new THREE.MeshBasicMaterial({ color: 0x38bdf8 })); thruster.position.set(px * 0.78, -0.72, pz * 0.78);
        const halo = makeGlowHalo(0x38bdf8, 1.3); halo.position.set(px * 0.78, -0.82, pz * 0.78);
        g.add(post, cap, thruster, halo);
      });
      return g;
    };

    const makeYellowLift3D = (w, d) => {
      const g = new THREE.Group();
      const deck = new THREE.Mesh(new THREE.BoxGeometry(w, 0.42, d), new THREE.MeshStandardMaterial({ map: grateTex, roughness: 0.35, metalness: 0.52 }));
      deck.position.y = -0.21; deck.receiveShadow = true;
      const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.36, 0.32, d + 0.36), new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.4 }));
      trim.position.y = -0.44;
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.55, 0.45, 12), new THREE.MeshBasicMaterial({ color: 0xfacc15 })); core.position.y = -0.78;
      const halo = makeGlowHalo(0xfde047, 2.2); halo.position.y = -0.88;
      const postM = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7 });
      g.add(deck, trim, core, halo);
      [[-w * 0.47, -d * 0.47], [w * 0.47, -d * 0.47], [-w * 0.47, d * 0.47], [w * 0.47, d * 0.47]].forEach(([px, pz]) => {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.85, 0.22), postM); p.position.set(px, 0.38, pz);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfde047 })); lamp.position.set(px, 0.85, pz);
        g.add(p, lamp);
      });
      return g;
    };

    const spawnSideProps = (zBand) => {
      if (sideChunks.has(zBand)) return;
      sideChunks.add(zBand);
      [-1, 1].forEach((side) => {
        const ix = side * (16 + ((Math.abs(zBand) * 3) % 8));
        const iy = -1.5 + ((Math.abs(zBand) + (side > 0 ? 1 : 0)) % 3) * 2.2;
        const iz = zBand * 22;
        const g = new THREE.Group(); g.position.set(ix, iy, iz);
        const top = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.85, 9.5), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.88 }));
        const base = new THREE.Mesh(new THREE.BoxGeometry(9.6, 2.6, 8.6), new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.92 })); base.position.y = -1.65;
        g.add(top, base);
        if (Math.abs(zBand + side) % 3 === 0) {
          const wm = makeWindmill(0.95); wm.position.set(0, 0.42, 0); g.add(wm); propsAnim.push({ kind: 'wm', obj: wm });
          const t1 = makeVoxelTree('pine', 1.1); t1.position.set(-3.2, 0.42, 2.4); g.add(t1);
        } else if (Math.abs(zBand + side) % 3 === 1) {
          const fw = makeFerrisWheel(0.82); fw.position.set(0, 0.42, -0.5); g.add(fw); propsAnim.push({ kind: 'fw', obj: fw });
          const t1 = makeVoxelTree('sakura', 1.0); t1.position.set(3.2, 0.42, 2.0); g.add(t1);
        } else {
          const hs = makeHouse(side > 0 ? 0x2563eb : 0xef4444, 0xfef3c7, 1.0); hs.position.set(-1.5, 0.42, -1.0); g.add(hs);
          const t1 = makeVoxelTree('autumn', 1.05); t1.position.set(2.8, 0.42, 1.5); g.add(t1);
        }
        scene.add(g);
        if (Math.abs(zBand) % 2 === 0) {
          const bl = new THREE.Group();
          const env = new THREE.Mesh(new THREE.SphereGeometry(2.1, 12, 12), new THREE.MeshStandardMaterial({ color: side > 0 ? 0xf97316 : 0xec4899 }));
          const bsk = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.7, 0.8), new THREE.MeshStandardMaterial({ color: 0x78350f })); bsk.position.y = -3.0;
          bl.add(env, bsk); bl.position.set(side * 24, iy + 11, iz - 6); scene.add(bl);
          propsAnim.push({ kind: 'balloon', obj: bl, baseY: iy + 11, phase: zBand + side });
        }
      });
    };

    const addIsland = (cx, cy, cz, w, d) => {
      const g = new THREE.Group(); g.position.set(cx, cy, cz);
      const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.85, d), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.86 }));
      top.position.y = -0.42; top.receiveShadow = true;
      const under = new THREE.Mesh(new THREE.BoxGeometry(w - 0.55, 2.2, d - 0.55), new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.92 }));
      under.position.y = -1.92;
      g.add(top, under); scene.add(g);
      islands.push({ minX: cx - w * 0.5, maxX: cx + w * 0.5, minZ: cz - d * 0.5, maxZ: cz + d * 0.5, maxY: cy });
      return g;
    };

    const spawnIslandSegment = (idx) => {
      const w = 13.5;
      const d = idx === 0 ? 11.5 : 16.5;
      const yBase = idx === 0 ? 0 : (idx % 3 === 1 ? 1.0 : idx % 3 === 2 ? 2.2 : 0.6);
      const zCenter = idx === 0 ? 0 : state.nextZ - d * 0.5;
      const g = addIsland(0, yBase, zCenter, w, d);

      // Decorative pines, flowers & glowing lamps along outer edge
      const tL = makeVoxelTree(idx % 2 === 0 ? 'pine' : 'autumn', 0.95); tL.position.set(-5.2, 0, -2.2);
      const tR = makeVoxelTree(idx % 3 === 0 ? 'pine' : 'sakura', 0.9); tR.position.set(5.2, 0, 2.2);
      const fb = makeFlowerBed(3.2, 1.4, idx); fb.position.set(4.5, 0, -3.5);
      const lp = makeLantern(0xfde047, 0.72, 2.5); lp.position.set(-5.6, 0, 3.0);
      g.add(tL, tR, fb, lp);

      // Coin line leading forward
      for (let ci = 0; ci < 3; ci++) {
        const cn = makeGlossyCoin(0.62);
        cn.position.set(0, yBase + 1.05, zCenter + 3.6 - ci * 2.4);
        scene.add(cn); pickups.push({ mesh: cn, kind: 'coin', got: false });
      }

      if (idx > 0) {
        const pat = (idx - 1) % 5;
        if (pat === 0) {
          // 1. Flaming Lava Blocks sliding across scorching rails
          [1.6, -1.6].forEach((zOff, bi) => {
            const bz = zCenter + zOff;
            const rail = new THREE.Mesh(
              new THREE.BoxGeometry(10.8, 0.08, 0.65),
              new THREE.MeshBasicMaterial({ color: 0x7c2d12, transparent: true, opacity: 0.78 })
            );
            rail.position.set(0, yBase + 0.04, bz);
            scene.add(rail);

            const bg = new THREE.Group();
            bg.position.set(0, yBase + 0.68, bz);
            const core = new THREE.Mesh(
              new THREE.BoxGeometry(1.9, 1.32, 1.5),
              new THREE.MeshStandardMaterial({ color: 0x291712, emissive: 0x9a3412, emissiveIntensity: 0.45, roughness: 0.55 })
            );
            core.castShadow = true;
            const lavaBand = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.24, 1.56), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
            lavaBand.position.y = -0.18;
            const lavaTop = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.14, 1.24), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
            lavaTop.position.y = 0.66;
            const halo = makeGlowHalo(0xf97316, 2.9);
            halo.position.y = 0.75;
            bg.add(core, lavaBand, lavaTop, halo);

            const fList = [];
            [-0.48, 0, 0.48].forEach((fx, fi) => {
              const outerF = new THREE.Mesh(new THREE.ConeGeometry(0.32, fi === 1 ? 1.05 : 0.78, 6), new THREE.MeshBasicMaterial({ color: fi === 1 ? 0xef4444 : 0xf97316 }));
              outerF.position.set(fx, fi === 1 ? 1.12 : 0.98, 0);
              const innerF = new THREE.Mesh(new THREE.ConeGeometry(0.16, fi === 1 ? 0.64 : 0.46, 5), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
              innerF.position.set(fx, fi === 1 ? 0.98 : 0.88, 0);
              bg.add(outerF, innerF);
              fList.push(outerF, innerF);
            });

            scene.add(bg);
            fireBlocks.push({
              group: bg, flames: fList,
              baseX: 0, curX: 0, z: bz, y: yBase,
              range: 3.9, speed: 1.55 + (bi * 0.35), phase: bi === 0 ? 0 : Math.PI
            });
          });
        } else if (pat === 1) {
          // 2. Falling Iron Hammers on steel gantry frames with warning rings & shockwaves
          const frameM = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.32 });
          const stripeM = new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.4 });
          const ironM = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.82, roughness: 0.28 });
          const bandM = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.65, roughness: 0.25 });

          [
            { hx: -2.6, hz: zCenter + 1.4, phase: 0.0 },
            { hx: 2.6, hz: zCenter + 1.4, phase: 0.34 },
            { hx: 0.0, hz: zCenter - 1.5, phase: 0.62 }
          ].forEach((cfg) => {
            const pilL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 6.0, 0.32), frameM);
            pilL.position.set(cfg.hx - 1.55, yBase + 3.0, cfg.hz);
            const pilR = pilL.clone(); pilR.position.x = cfg.hx + 1.55;
            const beam = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.42, 0.56), stripeM);
            beam.position.set(cfg.hx, yBase + 5.95, cfg.hz);
            scene.add(pilL, pilR, beam);

            const head = new THREE.Group();
            head.position.set(cfg.hx, yBase + 4.4, cfg.hz);
            const block = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.38, 1.55), ironM);
            block.castShadow = true;
            const face = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.28, 1.62), stripeM);
            face.position.y = -0.56;
            const collar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 1.6), bandM);
            collar.position.y = 0.22;
            const spikeM = new THREE.MeshBasicMaterial({ color: 0xef4444 });
            [-0.65, 0, 0.65].forEach((sx) => {
              const sp = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 4), spikeM);
              sp.rotation.x = Math.PI; sp.position.set(sx, -0.84, 0);
              head.add(sp);
            });
            head.add(block, face, collar);

            const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.0, 8), frameM);
            shaft.position.set(cfg.hx, yBase + 5.15, cfg.hz);

            const warnRing = new THREE.Mesh(
              new THREE.RingGeometry(0.95, 1.48, 24),
              new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.4, side: THREE.DoubleSide })
            );
            warnRing.rotation.x = -Math.PI / 2;
            warnRing.position.set(cfg.hx, yBase + 0.06, cfg.hz);

            const waveRing = new THREE.Mesh(
              new THREE.RingGeometry(0.7, 1.05, 24),
              new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
            );
            waveRing.rotation.x = -Math.PI / 2;
            waveRing.position.set(cfg.hx, yBase + 0.09, cfg.hz);
            waveRing.visible = false;

            scene.add(head, shaft, warnRing, waveRing);
            hammers.push({
              head, shaft, warnRing, waveRing,
              x: cfg.hx, z: cfg.hz, y: yBase,
              speed: 0.56, phase: cfg.phase
            });
          });
        } else if (pat === 2) {
          // 3. Chasing Shadow Monster patrolling & actively hunting player on its island
          const mg = new THREE.Group();
          const mBodyM = new THREE.MeshStandardMaterial({ color: 0x991b1b, emissive: 0x450a0a, emissiveIntensity: 0.35, roughness: 0.45 });
          const mArmorM = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65 });
          const torso = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.25, 0.9), mBodyM); torso.position.y = 1.08; torso.castShadow = true;
          const head = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.82, 0.86), mArmorM); head.position.set(0, 2.02, 0.06);
          const hornM = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
          const hL = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.62, 5), hornM); hL.position.set(-0.34, 2.66, 0.06); hL.rotation.z = 0.25;
          const hR = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.62, 5), hornM); hR.position.set(0.34, 2.66, 0.06); hR.rotation.z = -0.25;
          const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
          const eL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.08), eyeMat); eL.position.set(-0.22, 2.06, 0.5);
          const eR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.08), eyeMat); eR.position.set(0.22, 2.06, 0.5);
          const armL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.95, 0.36), mBodyM); armL.position.set(-0.82, 1.15, 0.15);
          const armR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.95, 0.36), mBodyM); armR.position.set(0.82, 1.15, 0.15);
          const legL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.58, 0.38), mArmorM); legL.position.set(-0.32, 0.29, 0);
          const legR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.58, 0.38), mArmorM); legR.position.set(0.32, 0.29, 0);
          const auraMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.38, side: THREE.DoubleSide });
          const aura = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.38, 24), auraMat);
          aura.rotation.x = -Math.PI / 2; aura.position.y = 0.08;
          mg.add(torso, head, hL, hR, eL, eR, armL, armR, legL, legR, aura);
          mg.position.set(0, yBase, zCenter + 0.5);
          scene.add(mg);
          chasers.push({
            group: mg, eyeMat, auraMat, armL, armR, legL, legR,
            x: 0, z: zCenter + 0.5, homeZ: zCenter + 0.5, y: yBase,
            zMin: zCenter - d * 0.5 + 1.0, zMax: zCenter + d * 0.5 - 0.8, halfW: w * 0.5,
            speed: 4.15, phase: idx * 0.8
          });
        } else if (pat === 3) {
          // 4. Double Red-White Hurdles
          [2.1, -1.2].forEach((zOff) => {
            const hz = zCenter + zOff;
            const hGeo = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.72, 0.65), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 }));
            hGeo.position.set(0, yBase + 0.36, hz);
            const st1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.74, 0.68), new THREE.MeshBasicMaterial({ color: 0xffffff })); st1.position.set(-2.4, yBase + 0.36, hz);
            const st2 = st1.clone(); st2.position.x = 0;
            const st3 = st1.clone(); st3.position.x = 2.4;
            scene.add(hGeo, st1, st2, st3);
            hurdles.push({ x: 0, z: hz, y: yBase, w: 8.8, d: 0.65 });
          });
        } else {
          // 5. Spinning Fire Sweeper with glowing flame orb tips & real knockback
          const sg = new THREE.Group(); sg.position.set(0, yBase + 0.55, zCenter + 0.4);
          const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.58, 1.05, 10), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
          const arm = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.36, 0.4), new THREE.MeshStandardMaterial({ color: 0xec4899, emissive: 0xdb2777, emissiveIntensity: 0.5 }));
          [-3.75, 3.75].forEach((ex) => {
            const tip = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
            tip.position.set(ex, 0, 0);
            const th = makeGlowHalo(0xf97316, 1.65); th.position.set(ex, 0, 0);
            sg.add(tip, th);
          });
          sg.add(hub, arm); scene.add(sg);
          sweepers.push({ group: sg, x: 0, z: zCenter + 0.4, y: yBase, len: 3.85, speed: 1.55 + (idx % 3) * 0.25 });
        }

        // Green bouncy spring pad launching into arc of coins + diamond ring
        const spX = idx % 2 === 0 ? -3.8 : 3.8;
        const spZ = zCenter + 5.2;
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.16, 8, 22), new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.4 }));
        rim.rotation.x = Math.PI / 2; rim.position.set(spX, yBase + 0.14, spZ);
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.16, 18), new THREE.MeshBasicMaterial({ color: 0x6ee7b7 }));
        pad.position.set(spX, yBase + 0.1, spZ);
        scene.add(rim, pad);
        springs.push({ x: spX, z: spZ, y: yBase, r: 1.25 });

        const dr = makeDiamondRing(0x38bdf8, 0.9);
        dr.position.set(spX, yBase + 3.2, spZ - 2.0);
        scene.add(dr); pickups.push({ mesh: dr, kind: 'gem', got: false });

        // Clean Math Gate (NO "MATH GATE" text label!)
        const gateZ = zCenter - 4.8;
        const gateGrp = new THREE.Group(); gateGrp.position.set(0, yBase, gateZ);
        const pilM = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45 });
        const pilL = new THREE.Mesh(new THREE.BoxGeometry(0.95, 5.2, 0.95), pilM); pilL.position.set(-4.6, 2.6, 0);
        const pilR = pilL.clone(); pilR.position.x = 4.6;
        const topBeam = new THREE.Mesh(
          new THREE.BoxGeometry(10.6, 0.85, 1.15),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xb45309, emissiveIntensity: 0.25, roughness: 0.35 })
        );
        topBeam.position.set(0, 5.25, 0);
        const energy = new THREE.Mesh(
          new THREE.PlaneGeometry(8.3, 4.7),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.26, side: THREE.DoubleSide })
        );
        energy.position.set(0, 2.45, 0);
        gateGrp.add(pilL, pilR, topBeam, energy);
        scene.add(gateGrp);
        gateList.push({ z: gateZ, y: yBase, energy, opened: false });
      }

      // Connect forward to the next island with 3D mechanical bridges, vertical lifts & static cyan walkways
      const zFront = zCenter - d * 0.5;
      const gapLen = 11.5;
      const nIdx = idx + 1;
      const nextY = nIdx === 0 ? 0 : (nIdx % 3 === 1 ? 1.0 : nIdx % 3 === 2 ? 2.2 : 0.6);
      const bZ = zFront - gapLen * 0.5;
      const bridgeY = (yBase + nextY) * 0.5;
      const railM = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.35 });

      if (idx % 3 === 0) {
        // Horizontal sliding 3D Blue Sky-Glider Bridge with steel guide rail across the chasm
        const bW = 6.2; const bD = gapLen - 1.2;
        const guideRail = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.24, 0.34), railM);
        guideRail.position.set(0, bridgeY - 0.58, bZ);
        scene.add(guideRail);
        const bg = makeBlueBridge3D(bW, bD);
        bg.position.set(0, bridgeY, bZ);
        scene.add(bg);
        movPlats.push({
          group: bg, axis: 'x', base: 0, range: 2.9, speed: 1.15, phase: idx * 0.9,
          w: bW, d: bD, cx: 0, cy: bridgeY, cz: bZ, prevX: 0, prevY: bridgeY, prevZ: bZ
        });
      } else if (idx % 3 === 1) {
        // Vertical 3D Yellow Hover Lift with twin steel guide columns & glowing beacons
        const lW = 6.4; const lD = gapLen - 0.8;
        const liftMinY = Math.min(yBase, nextY) - 1.4;
        const liftMaxY = Math.max(yBase, nextY) + 2.6;
        const colH = liftMaxY - liftMinY;
        [-lW * 0.5 - 0.28, lW * 0.5 + 0.28].forEach((px) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, colH, 8), railM);
          post.position.set(px, liftMinY + colH * 0.5, bZ);
          const cap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
          cap.position.set(px, liftMaxY + 0.1, bZ);
          scene.add(post, cap);
        });
        const lg = makeYellowLift3D(lW, lD);
        lg.position.set(0, bridgeY, bZ);
        scene.add(lg);
        movPlats.push({
          group: lg, axis: 'y', base: bridgeY, range: Math.max(0.85, Math.abs(nextY - yBase) * 0.5 + 0.25),
          speed: 1.25, phase: idx * 1.1, w: lW, d: lD, cx: 0, cy: bridgeY, cz: bZ, prevX: 0, prevY: bridgeY, prevZ: bZ
        });
      } else {
        // Static 3D Cyan Plank Sky-Bridge with side rails & support beam
        const pW = 5.8; const pD = gapLen + 0.6;
        const deck = new THREE.Mesh(
          new THREE.BoxGeometry(pW, 0.42, pD),
          new THREE.MeshStandardMaterial({ map: plankTex, roughness: 0.4, metalness: 0.35 })
        );
        deck.position.set(0, bridgeY - 0.21, bZ); deck.receiveShadow = true;
        const trimM = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.3 });
        const sL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, pD), trimM); sL.position.set(-pW * 0.5 + 0.12, bridgeY + 0.18, bZ);
        const sR = sL.clone(); sR.position.x = pW * 0.5 - 0.12;
        const beam = new THREE.Mesh(new THREE.BoxGeometry(pW - 0.6, 0.45, pD - 0.4), railM);
        beam.position.set(0, bridgeY - 0.62, bZ);
        scene.add(deck, sL, sR, beam);
        islands.push({ minX: -pW * 0.5, maxX: pW * 0.5, minZ: zFront - gapLen, maxZ: zFront, maxY: bridgeY });
        for (let ci = 0; ci < 3; ci++) {
          const cn = makeGlossyCoin(0.55);
          cn.position.set(0, bridgeY + 1.0, bZ + 3.0 - ci * 3.0);
          scene.add(cn); pickups.push({ mesh: cn, kind: 'coin', got: false });
        }
      }

      spawnSideProps(Math.floor(zCenter / 22));
      spawnSideProps(Math.floor((zFront - gapLen) / 22));
      state.nextZ = zFront - gapLen;
      state.nextIdx = nIdx;
    };

    for (let i = 0; i < 4; i++) spawnIslandSegment(i);

    const keys = {};
    const onKD = (e) => { keys[e.code] = true; if (e.code === 'Space') jumpRef.current = true; };
    const onKU = (e) => { keys[e.code] = false; };
    window.addEventListener('keydown', onKD); window.addEventListener('keyup', onKU);

    let raf = 0; const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta()); const t = clock.getElapsedTime();
      propsAnim.forEach((p) => {
        if (p.kind === 'wm' && p.obj.userData.blades) p.obj.userData.blades.rotation.z -= dt * 1.4;
        if (p.kind === 'fw' && p.obj.userData.wheel) p.obj.userData.wheel.rotation.z += dt * 0.5;
        if (p.kind === 'balloon') p.obj.position.y = p.baseY + Math.sin(t * 0.7 + p.phase) * 0.9;
      });
      sweepers.forEach((sw) => {
        sw.group.rotation.y += dt * sw.speed;
        if (!pausedRef.current && state.hitCd <= 0 && state.py < sw.y + 0.92 && state.py > sw.y - 0.6) {
          const ang = sw.group.rotation.y;
          const ux = Math.cos(ang);
          const uz = -Math.sin(ang);
          const rx = state.px - sw.x;
          const rz = state.pz - sw.z;
          const proj = Math.max(-sw.len, Math.min(sw.len, rx * ux + rz * uz));
          const cx = sw.x + proj * ux;
          const cz = sw.z + proj * uz;
          const dist = Math.hypot(state.px - cx, state.pz - cz);
          if (dist < 0.68) {
            state.hitCd = 0.72;
            const kx = state.px - cx;
            const kz = state.pz - cz;
            const kd = Math.hypot(kx, kz) || 1;
            state.knockX = (kx / kd) * 7.5;
            state.knockZ = (kz / kd) * 7.5 + 3.0;
            state.vy = 6.8;
            state.grounded = false;
            SoundFX.wrong(soundEnabled);
            showToast(language === 'bm' ? 'Terkena Pemutar Berapi!' : 'Hit by Fire Sweeper!');
          }
        }
      });

      // Animate & collide Flaming Fire Blocks
      fireBlocks.forEach((fb) => {
        fb.curX = fb.baseX + Math.sin(t * fb.speed + fb.phase) * fb.range;
        fb.group.position.x = fb.curX;
        fb.flames.forEach((fl, fi) => {
          const sy = 0.88 + Math.sin(t * 20 + fb.phase + fi * 1.4) * 0.22;
          const sx = 0.95 + Math.cos(t * 17 + fi) * 0.08;
          fl.scale.set(sx, sy, sx);
        });
        if (!pausedRef.current && state.hitCd <= 0 &&
          Math.abs(state.px - fb.curX) < 1.25 &&
          Math.abs(state.pz - fb.z) < 1.05 &&
          state.py < fb.y + 1.35 && state.py > fb.y - 0.6) {
          state.hitCd = 0.72;
          state.knockZ = 9.8;
          state.knockX = (state.px >= fb.curX ? 1 : -1) * 4.5;
          state.vy = 6.8;
          state.grounded = false;
          SoundFX.wrong(soundEnabled);
          showToast(language === 'bm' ? 'Awas! Blok Berapi!' : 'Watch out! Flaming Block!');
        }
      });

      // Animate & collide Falling Iron Hammers
      hammers.forEach((hm) => {
        const cyc = (t * hm.speed + hm.phase) % 1;
        let hy = hm.y + 4.4;
        let warn = 0.22;
        let warnScale = 0.92;
        let showWave = false;
        let waveScale = 0.4;
        if (cyc < 0.42) {
          hy = hm.y + 4.4;
          warn = 0.18 + Math.sin(t * 4 + hm.phase) * 0.06;
        } else if (cyc < 0.60) {
          const p = (cyc - 0.42) / 0.18;
          hy = hm.y + 4.4 + Math.sin(p * Math.PI) * 0.35;
          warn = 0.42 + Math.abs(Math.sin(t * 22)) * 0.52;
          warnScale = 1.0 + Math.sin(t * 22) * 0.09;
        } else if (cyc < 0.70) {
          const p = (cyc - 0.60) / 0.10;
          hy = hm.y + 4.4 - (p * p) * 3.68;
          warn = 0.95;
          warnScale = 1.08;
        } else if (cyc < 0.84) {
          hy = hm.y + 0.72;
          const p = (cyc - 0.70) / 0.14;
          showWave = true;
          waveScale = 0.8 + p * 2.2;
          warn = 0.85 * (1 - p * 0.5);
          hm.waveRing.material.opacity = Math.max(0, 0.9 * (1 - p));
        } else {
          const p = (cyc - 0.84) / 0.16;
          hy = hm.y + 0.72 + p * 3.68;
          warn = 0.25;
        }
        hm.head.position.y = hy;
        const shaftH = Math.max(0.2, (hm.y + 5.9) - hy);
        hm.shaft.scale.y = shaftH;
        hm.shaft.position.y = hy + shaftH * 0.5;
        hm.warnRing.material.opacity = warn;
        hm.warnRing.scale.set(warnScale, warnScale, 1);
        hm.waveRing.visible = showWave;
        if (showWave) hm.waveRing.scale.set(waveScale, waveScale, 1);

        if (!pausedRef.current && state.hitCd <= 0 &&
          hy < hm.y + 1.85 &&
          Math.abs(state.px - hm.x) < 1.38 &&
          Math.abs(state.pz - hm.z) < 1.08 &&
          state.py < hy + 0.85 && state.py > hm.y - 0.6) {
          state.hitCd = 0.78;
          state.knockZ = 10.6;
          state.knockX = (state.px >= hm.x ? 1 : -1) * 4.8;
          state.vy = 7.2;
          state.grounded = false;
          SoundFX.wrong(soundEnabled);
          showToast(language === 'bm' ? 'BOOM! Tukul Besi Jatuh!' : 'SLAM! Falling Iron Hammer!');
        }
      });

      // Animate & collide Chasing Shadow Monsters
      chasers.forEach((mc) => {
        const onIsland = state.pz < mc.zMax && state.pz > mc.zMin && Math.abs(state.px) < mc.halfW && state.py > mc.y - 1.5;
        const chasing = !pausedRef.current && onIsland;
        mc.eyeMat.color.setHex(chasing ? 0xef4444 : 0xfacc15);
        mc.auraMat.color.setHex(chasing ? 0xef4444 : 0xf59e0b);
        mc.auraMat.opacity = chasing ? 0.68 + Math.sin(t * 14) * 0.2 : 0.34;
        if (chasing) {
          const dx = state.px - mc.x;
          const dz = state.pz - mc.z;
          const d = Math.hypot(dx, dz) || 1;
          if (d > 0.35) {
            mc.x += (dx / d) * mc.speed * dt;
            mc.z += (dz / d) * mc.speed * dt;
          }
          mc.group.rotation.y = Math.atan2(dx, dz);
        } else {
          const patrolX = Math.sin(t * 1.15 + mc.phase) * 4.2;
          const dx = patrolX - mc.x;
          const dz = mc.homeZ - mc.z;
          mc.x += dx * Math.min(1, dt * 2.1);
          mc.z += dz * Math.min(1, dt * 2.1);
          mc.group.rotation.y = Math.atan2(dx, dz || 0.01);
        }
        mc.x = Math.max(-mc.halfW + 1.1, Math.min(mc.halfW - 1.1, mc.x));
        mc.z = Math.max(mc.zMin + 1.2, Math.min(mc.zMax - 1.2, mc.z));
        mc.group.position.set(mc.x, mc.y + Math.abs(Math.sin(t * (chasing ? 12 : 6) + mc.phase)) * 0.16, mc.z);
        if (mc.armL && mc.armR) {
          const sw = Math.sin(t * (chasing ? 14 : 6) + mc.phase) * (chasing ? 0.72 : 0.3);
          mc.armL.rotation.x = chasing ? -1.1 + sw * 0.45 : sw;
          mc.armR.rotation.x = chasing ? -1.1 - sw * 0.45 : -sw;
        }
        if (mc.legL && mc.legR) {
          const lsw = Math.sin(t * (chasing ? 14 : 6) + mc.phase) * 0.5;
          mc.legL.rotation.x = lsw;
          mc.legR.rotation.x = -lsw;
        }
        if (!pausedRef.current && state.hitCd <= 0 &&
          Math.hypot(state.px - mc.x, state.pz - mc.z) < 1.32 &&
          state.py < mc.y + 1.72 && state.py > mc.y - 0.6) {
          state.hitCd = 0.8;
          const kx = state.px - mc.x;
          const kz = state.pz - mc.z;
          const kd = Math.hypot(kx, kz) || 1;
          state.knockX = (kx / kd) * 8.6;
          state.knockZ = (kz / kd) * 8.6 + 2.5;
          state.vy = 7.4;
          state.grounded = false;
          SoundFX.wrong(soundEnabled);
          showToast(language === 'bm' ? 'Lari! Raksasa Kejar!' : 'Run! Shadow Monster!');
        }
      });

      pickups.forEach((pk) => { if (!pk.got) pk.mesh.rotation.y += dt * 2.4; });

      // Move mechanical bridges & vertical lifts first
      movPlats.forEach((mp) => {
        mp.prevX = mp.cx; mp.prevY = mp.cy; mp.prevZ = mp.cz;
        const off = Math.sin(t * mp.speed + mp.phase) * mp.range;
        if (mp.axis === 'x') mp.cx = mp.base + off;
        if (mp.axis === 'y') mp.cy = mp.base + off;
        mp.group.position.set(mp.cx, mp.cy, mp.cz);
      });

      if (!pausedRef.current) {
        let jx = joyRef.current.x; let jy = joyRef.current.y;
        if (keys.ArrowLeft || keys.KeyA) jx -= 1;
        if (keys.ArrowRight || keys.KeyD) jx += 1;
        if (keys.ArrowUp || keys.KeyW) jy -= 1;
        if (keys.ArrowDown || keys.KeyS) jy += 1;
        const mag = Math.hypot(jx, jy);
        if (mag > 1) { jx /= mag; jy /= mag; }
        const spd = 8.4;
        state.hitCd = Math.max(0, state.hitCd - dt);
        state.px += (jx * spd + state.knockX) * dt;
        state.pz += (jy * spd + state.knockZ) * dt;
        const knockDecay = Math.exp(-6.5 * dt);
        state.knockX *= knockDecay;
        state.knockZ *= knockDecay;
        let supY = -999; let onMP = null;
        for (let i = 0; i < islands.length; i++) {
          const b = islands[i];
          if (state.px > b.minX - 0.35 && state.px < b.maxX + 0.35 && state.pz > b.minZ - 0.35 && state.pz < b.maxZ + 0.35) {
            if (state.py >= b.maxY - 0.95 && b.maxY > supY) supY = b.maxY;
          }
        }
        for (let i = 0; i < movPlats.length; i++) {
          const mp = movPlats[i];
          if (state.px > mp.cx - mp.w * 0.5 - 0.3 && state.px < mp.cx + mp.w * 0.5 + 0.3 && state.pz > mp.cz - mp.d * 0.5 - 0.3 && state.pz < mp.cz + mp.d * 0.5 + 0.3) {
            if (state.py >= mp.cy - 1.15 && mp.cy > supY) { supY = mp.cy; onMP = mp; }
          }
        }

        if (state.grounded && onMP) {
          state.px += (onMP.cx - onMP.prevX);
          state.py += (onMP.cy - onMP.prevY);
        }

        if (jumpRef.current && state.grounded) {
          state.vy = 10.6; state.grounded = false; SoundFX.jump(soundEnabled);
        }
        jumpRef.current = false;

        state.vy -= 24.5 * dt;
        state.py += state.vy * dt;

        if (supY > -900 && state.py <= supY && state.vy <= 0.1) {
          state.py = supY; state.vy = 0; state.grounded = true;
        } else if (supY <= -900 || state.py > supY + 0.25) {
          state.grounded = false;
        }

        if (state.py < -9) {
          state.px = state.cpX; state.py = state.cpY + 0.5; state.pz = state.cpZ; state.vy = 0;
          state.knockX = 0; state.knockZ = 0;
          showToast(language === 'bm' ? 'Kembali ke Checkpoint!' : 'Back to Checkpoint!');
        }

        // Spring pads
        springs.forEach((sp) => {
          if (Math.hypot(state.px - sp.x, state.pz - sp.z) < sp.r && Math.abs(state.py - sp.y) < 1.2) {
            state.vy = 16.5; state.grounded = false; SoundFX.jump(soundEnabled);
          }
        });

        // Hurdle bump
        hurdles.forEach((hd) => {
          if (Math.abs(state.pz - hd.z) < 0.65 && Math.abs(state.px - hd.x) < hd.w * 0.5 && state.py < hd.y + 0.55) {
            state.pz += 0.35;
          }
        });

        // Pickups
        pickups.forEach((pk) => {
          if (pk.got) return;
          if (pk.mesh.position.distanceTo(new THREE.Vector3(state.px, state.py + 1.0, state.pz)) < 1.85) {
            pk.got = true; pk.mesh.visible = false; SoundFX.coin(soundEnabled);
            if (pk.kind === 'gem') state.gems += 1; else state.coins += 2;
            setHud((h) => ({ ...h, coins: state.coins, gems: state.gems }));
          }
        });

        // Math Gates
        for (let i = 0; i < gateList.length; i++) {
          const gt = gateList[i];
          if (!gt.opened && Math.abs(state.pz - gt.z) < 1.35 && Math.abs(state.px) < 4.8 && Math.abs(state.py - gt.y) < 3.5) {
            pausedRef.current = true;
            const q = DynamicQuestionEngine.generateQuestion({ tables: childRef.current.tables, difficulty: childRef.current.difficulty, type: 'standard', language });
            gateCbRef.current = (ok) => {
              gt.opened = true; gt.energy.visible = false;
              state.cpX = 0; state.cpY = gt.y; state.cpZ = gt.z - 2.0;
              state.pz = gt.z - 2.2;
              state.answered += 1; state.gates += 1;
              if (ok) { state.correct += 1; state.coins += 12; }
              if (state.gates % 5 === 0) {
                const tier = state.gates / 5;
                state.coins += 50; state.gems += 1;
                showToast((language === 'bm' ? 'BONUS TIER ' : 'TIER BONUS ') + tier + ': +50C • +1G!');
              }
              setHud((h) => ({ ...h, gates: state.gates, coins: state.coins, gems: state.gems }));
              setQuestion(null); pausedRef.current = false;
            };
            setQuestion(q);
            break;
          }
        }

        if (state.pz < state.nextZ + 52) spawnIslandSegment(state.nextIdx);

        if (mag > 0.1) player.rotation.y = Math.atan2(-jx, -jy);
        player.position.set(state.px, state.py, state.pz);
        animateAvatarRig(player, mag * 6, t);
      }

      const camDist = 11.5 / zoomRef.current;
      camera.position.lerp(new THREE.Vector3(state.px * 0.45, state.py + 5.8 / zoomRef.current + 1.0, state.pz + camDist), 0.12);
      camera.lookAt(state.px * 0.4, state.py + 1.4, state.pz - 5.5);
      skyCtl.update(dt, t, state.px, state.pz);
      renderer.render(scene, camera);
    };
    tick();

    window.__skDashSnap = () => ({ gates: state.gates, coins: state.coins, gems: state.gems, answered: state.answered, correct: state.correct });

    return () => {
      cancelAnimationFrame(raf); if (ro) ro.disconnect(); detachZoom();
      window.removeEventListener('keydown', onKD); window.removeEventListener('keyup', onKU);
      delete window.__skDashSnap;
      renderer.dispose();
    };
  }, [language, soundEnabled, timeOverride, showToast]);

  const finishDash = () => {
    pausedRef.current = true;
    const snap = window.__skDashSnap ? window.__skDashSnap() : { gates: hud.gates, coins: hud.coins, gems: hud.gems, answered: hud.gates, correct: hud.gates };
    const xp = 15 + snap.gates * 15 + snap.correct * 8;
    const coins = 5 + snap.coins;
    setSummary({ xp, coins, gems: snap.gems, gates: snap.gates, answered: snap.answered, correct: snap.correct, stars: snap.gates >= 5 ? 3 : snap.gates >= 2 ? 2 : 1 });
  };

  return (
    <div className="fixed inset-0 z-40 bg-[#0D224E] overflow-hidden">
      <div ref={mountRef} className="w-full h-full sk-touch-none" />
      <div className="absolute top-2.5 left-2.5 right-2.5 sm:top-3 sm:left-3 sm:right-3 z-20 flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-2 pointer-events-none">
        <div className="pointer-events-auto sk-glass-dark rounded-2xl px-2.5 py-1.5 sm:px-3 text-[11px] sm:text-xs font-bold leading-snug max-w-full sm:max-w-[58%]">
          <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5"><span className="px-2 py-0.5 rounded-full bg-[#2563EB] text-[10px]">DASH WORLD ∞</span><span className="text-[#FEF08A]">Gates: {hud.gates} • Tier ({hud.gates % 5}/5)</span></div>
          <div className="text-[10px] text-sky-100 mt-0.5">{language === 'bm' ? 'Naik lif, lompat halangan & buka Gerbang untuk Bonus Tier!' : 'Ride lifts, hop hurdles & claim Tier Bonus every 5 gates!'}</div>
        </div>
        <div className="pointer-events-auto flex items-center gap-1.5 flex-wrap sm:justify-end shrink-0">
          <div className="sk-glass-dark rounded-full px-3 py-1 text-[11px] sm:text-xs font-bold flex items-center gap-2">
            <span className="flex items-center gap-1"><SvgIcon name="coin" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />{hud.coins}</span>
            <span className="flex items-center gap-1"><SvgIcon name="gem" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />{hud.gems}</span>
          </div>
          <button type="button" onClick={finishDash} className="sk-candy-btn sk-candy-green px-3.5 py-1 sm:py-1.5 text-[11px] sm:text-xs">Finish</button>
        </div>
      </div>
      {hud.note && (
        <div className="absolute top-28 sm:top-20 left-1/2 -translate-x-1/2 z-20 pointer-events-none max-w-[92vw]">
          <div className="sk-ribbon sk-ribbon-gold text-xs px-5 py-1 whitespace-nowrap">{hud.note}</div>
        </div>
      )}
      <div className="absolute bottom-6 left-5 z-20"><VirtualJoystick onChange={(v) => { joyRef.current = v; }} /></div>
      <div className="absolute bottom-6 right-5 z-20">
        <button type="button" onMouseDown={() => { jumpRef.current = true; }} onTouchStart={(e) => { e.preventDefault(); jumpRef.current = true; }} className="sk-action-orb w-20 h-20 text-xs" style={{ background: 'linear-gradient(180deg,#FDE047 0%,#F59E0B 60%,#D97706 100%)', boxShadow: '0 6px 0 #92400E, 0 10px 20px rgba(0,0,0,0.4)' }}>
          <SvgIcon name="jumpArrow" className="w-6 h-6" /><span>JUMP</span>
        </button>
      </div>
      {question && <GameQuestionPopup theme="blue" badge="DASH GATE" title={language === 'bm' ? 'Jawab untuk buka gerbang & checkpoint!' : 'Solve to unlock the gate & checkpoint!'} question={question} language={language} soundEnabled={soundEnabled} onAnswer={(ok) => { if (gateCbRef.current) gateCbRef.current(ok); }} />}
      {summary && <WorldSummaryModal title={'Dash World • ' + summary.gates + ' Gates'} language={language} starsEarned={summary.stars} stats={[{ label: 'Gates', value: summary.gates, icon: 'star' }, { label: '+XP', value: '+' + summary.xp, icon: 'bolt' }, { label: '+Coins', value: '+' + summary.coins, icon: 'coin' }, { label: '+Diamonds', value: '+' + summary.gems, icon: 'gem' }]} onDone={() => { onFinishRef.current('dash', summary.xp, summary.coins, summary.gems, summary.answered, summary.correct, 'Dash World: ' + summary.gates + ' Gates'); onExit(); }} />}
    </div>
  );
}

/* =========================================================================
   WORLD 2: BUILD CITY ∞ (Endless Cozy Valley, 16 Building Styles & Build Here!)
   ========================================================================= */
function getMissingMaterials(bp, mats) {
  return {
    wood: Math.max(0, (bp.wood || 0) - (mats.wood || 0)),
    brick: Math.max(0, (bp.brick || 0) - (mats.brick || 0)),
    glass: Math.max(0, (bp.glass || 0) - (mats.glass || 0)),
    metal: Math.max(0, (bp.metal || 0) - (mats.metal || 0))
  };
}

function formatMissingMaterials(miss, language) {
  const parts = [];
  if (miss.wood > 0) parts.push(miss.wood + ' ' + (language === 'bm' ? 'Kayu' : 'Wood'));
  if (miss.brick > 0) parts.push(miss.brick + ' ' + (language === 'bm' ? 'Bata' : 'Brick'));
  if (miss.glass > 0) parts.push(miss.glass + ' ' + (language === 'bm' ? 'Kaca' : 'Glass'));
  if (miss.metal > 0) parts.push(miss.metal + ' ' + (language === 'bm' ? 'Logam' : 'Metal'));
  return parts.join(', ');
}

function BuildCityWorldGame({ child, language, soundEnabled, timeOverride, onFinish, onExit }) {
  const mountRef = useRef(null);
  const joyRef = useRef({ x: 0, y: 0 });
  const jumpRef = useRef(false);
  const zoomRef = useRef(1.0);
  const pausedRef = useRef(false);
  const childRef = useRef(child);
  const onFinishRef = useRef(onFinish);
  useEffect(() => { childRef.current = child; onFinishRef.current = onFinish; }, [child, onFinish]);

  const [mats, setMats] = useState({ wood: 3, brick: 2, glass: 1, metal: 1 });
  const matsRef = useRef(mats);
  useEffect(() => { matsRef.current = mats; }, [mats]);
  const [builtCount, setBuiltCount] = useState(0);
  const [showBP, setShowBP] = useState(false);
  const [selectedBpId, setSelectedBpId] = useState(BUILD_BLUEPRINTS[0].id);
  const [nearPlot, setNearPlot] = useState(false);
  const [question, setQuestion] = useState(null);
  const [qMeta, setQMeta] = useState({ badge: 'GATHER MATERIALS', title: '' });
  const [summary, setSummary] = useState(null);
  const [note, setNote] = useState('');
  const apiRef = useRef(null);
  const qCbRef = useRef(null);
  const reopenBpRef = useRef(false);

  const flash = useCallback((t) => { setNote(t); setTimeout(() => setNote((c) => (c === t ? '' : c)), 2800); }, []);

  useEffect(() => {
    const el = mountRef.current; if (!el) return;
    let renderer; try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = true;
    el.innerHTML = ''; el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const skyCtl = createSkyRig(scene, getSkyMood(timeOverride), { skyDist: 96, fogDensity: 0.0055, boostLight: 0.14 });
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 240);
    const sizeUp = () => {
      const w = Math.max(200, el.clientWidth); const h = Math.max(200, el.clientHeight);
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
    };
    sizeUp(); const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sizeUp) : null; if (ro) ro.observe(el);
    const detachZoom = attachPinchWheelZoom(el, zoomRef, 0.65, 1.55);

    const grassTex = makePatternTex('grass'); grassTex.repeat.set(36, 36);
    const cobbleTex = makePatternTex('cobble'); cobbleTex.repeat.set(2, 24);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(360, 360), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.9 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

    const ave = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 160), new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.88 }));
    ave.rotation.x = -Math.PI / 2; ave.position.set(0, 0.02, -30); scene.add(ave);

    // Starter cozy village landmarks (clear of the main road & lamps)
    const wm = makeWindmill(1.1); wm.position.set(-14, 0, 2); scene.add(wm);
    const fw = makeFerrisWheel(1.0); fw.position.set(16, 0, -2); scene.add(fw);
    const koi = makeFishPond(3.2, true); koi.position.set(12, 0, 8); scene.add(koi);
    const starterCottage = makeDetailedCityBuilding('cottage', 0xef4444, 0xfef3c7, 1.0);
    starterCottage.position.set(10.5, 0, 1); scene.add(starterCottage);
    const starterHouse = makeDetailedCityBuilding('bakery', 0xf59e0b, 0xfffbeb, 1.05);
    starterHouse.position.set(-10.5, 0, 9); scene.add(starterHouse);
    for (let z = 12; z >= -72; z -= 14) {
      const l1 = makeLantern(0xfde047, 0.82, 3.0); l1.position.set(-4.3, 0, z);
      const l2 = makeLantern(0xfde047, 0.82, 3.0); l2.position.set(4.3, 0, z);
      scene.add(l1, l2);
    }

    const avatar = buildSharedBlockyAvatarRig(childRef.current.equipped, { companionLevels: childRef.current.companionLevels });
    scene.add(avatar);

    const plots = [];
    const builtAnim = [wm];
    const generatedChunks = new Set();
    let totalBuilt = 0;

    const addPlot = (x, z, bpIdx) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.14, 8, 24), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
      ring.rotation.x = Math.PI / 2; ring.position.set(x, 0.08, z);
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.9, 6.5, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.22, side: THREE.DoubleSide }));
      beam.position.set(x, 3.25, z);
      scene.add(ring, beam);
      plots.push({ x, z, built: false, ring, beam, bpIdx: bpIdx % BUILD_BLUEPRINTS.length });
    };

    BUILD_BLUEPRINTS.forEach((bp, i) => addPlot(bp.x, bp.z, i));

    const ensureChunks = (px, pz) => {
      const cx = Math.floor(px / 40); const cz = Math.floor(pz / 40);
      for (let ox = -1; ox <= 1; ox++) {
        for (let oz = -1; oz <= 1; oz++) {
          const key = (cx + ox) + '_' + (cz + oz);
          if (generatedChunks.has(key)) continue;
          generatedChunks.add(key);
          if (cx + ox === 0 && cz + oz === 0) continue;
          const bx = (cx + ox) * 40; const bz = (cz + oz) * 40;
          [[-11, -10], [11, -10], [-11, 10], [11, 10]].forEach(([dx, dz], pi) => {
            if (Math.hypot(bx + dx, bz + dz) > 22) addPlot(bx + dx, bz + dz, Math.abs(cx + cz + pi));
          });
          const t1 = makeVoxelTree(Math.abs(ox + oz) % 2 === 0 ? 'pine' : 'sakura', 1.15); t1.position.set(bx, 0, bz);
          const fb = makeFlowerBed(3.5, 2.0, Math.abs(cx + cz)); fb.position.set(bx + 5, 0, bz + 4);
          scene.add(t1, fb);
        }
      }
    };

    const st = { px: 0, py: 0, pz: 12, vy: 0, grounded: true, answered: 0, correct: 0 };

    const constructBuilding = (bp, x, z, plotObj) => {
      const cur = matsRef.current;
      const miss = getMissingMaterials(bp, cur);
      if (miss.wood > 0 || miss.brick > 0 || miss.glass > 0 || miss.metal > 0) {
        const missStr = formatMissingMaterials(miss, language);
        flash((language === 'bm' ? 'Bahan tak cukup! Kurang: ' : 'Not enough materials! Missing: ') + missStr);
        SoundFX.wrong(soundEnabled);
        return false;
      }
      setMats({ wood: cur.wood - bp.wood, brick: cur.brick - bp.brick, glass: cur.glass - bp.glass, metal: cur.metal - bp.metal });
      const b = makeDetailedCityBuilding(bp.style, bp.color, 0xfef3c7, 1.05);
      b.position.set(x, 0, z); scene.add(b);
      if (b.userData.blades) builtAnim.push(b);
      if (plotObj) { plotObj.built = true; plotObj.ring.visible = false; plotObj.beam.visible = false; }
      totalBuilt += 1; setBuiltCount(totalBuilt); SoundFX.good(soundEnabled);
      flash((language === 'bm' ? 'Berjaya bina: ' : 'Built: ') + bp.name + '!');
      return true;
    };

    apiRef.current = {
      buildBlueprint(bp) {
        const openPlot = plots.find((p) => !p.built && Math.hypot(st.px - p.x, st.pz - p.z) < 9);
        if (openPlot) return constructBuilding(bp, openPlot.x, openPlot.z, openPlot);
        let bx = st.px + (st.px >= 0 ? 4.5 : -4.5);
        let bz = st.pz - 5.2;
        if (Math.abs(bx) < 6.4 && bz > -110 && bz < 50) bx = st.px >= 0 ? 8.2 : -8.2;
        return constructBuilding(bp, bx, bz, null);
      },
      getSuggestedBpId() {
        const openPlot = plots.find((p) => !p.built && Math.hypot(st.px - p.x, st.pz - p.z) < 6.5);
        if (openPlot && BUILD_BLUEPRINTS[openPlot.bpIdx]) return BUILD_BLUEPRINTS[openPlot.bpIdx].id;
        return null;
      },
      grantBundle(ok, grantObj) {
        st.answered += 1;
        if (ok) {
          st.correct += 1;
          const gw = grantObj.wood || 0;
          const gb = grantObj.brick || 0;
          const gg = grantObj.glass || 0;
          const gm = grantObj.metal || 0;
          setMats((m) => ({ wood: m.wood + gw, brick: m.brick + gb, glass: m.glass + gg, metal: m.metal + gm }));
          const gainParts = [];
          if (gw > 0) gainParts.push('+' + gw + ' ' + (language === 'bm' ? 'Kayu' : 'Wood'));
          if (gb > 0) gainParts.push('+' + gb + ' ' + (language === 'bm' ? 'Bata' : 'Brick'));
          if (gg > 0) gainParts.push('+' + gg + ' ' + (language === 'bm' ? 'Kaca' : 'Glass'));
          if (gm > 0) gainParts.push('+' + gm + ' ' + (language === 'bm' ? 'Logam' : 'Metal'));
          flash(gainParts.join(' • ') + '!');
        } else {
          flash(language === 'bm' ? 'Cuba cabaran lagi untuk dapatkan bahan!' : 'Try the challenge again to earn materials!');
        }
      },
      snap() { return { built: totalBuilt, answered: st.answered, correct: st.correct }; }
    };

    const keys = {};
    const onKD = (e) => { keys[e.code] = true; if (e.code === 'Space') jumpRef.current = true; };
    const onKU = (e) => { keys[e.code] = false; };
    window.addEventListener('keydown', onKD); window.addEventListener('keyup', onKU);

    let raf = 0; const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta()); const t = clock.getElapsedTime();
      builtAnim.forEach((b) => { if (b.userData.blades) b.userData.blades.rotation.z -= dt * 1.4; });
      if (fw.userData.wheel) fw.userData.wheel.rotation.z += dt * 0.45;
      if (koi.userData.fish) {
        koi.userData.fish.forEach((f) => {
          const a = t * f.speed + f.phase;
          f.group.position.set(Math.cos(a) * f.r, 0.14, Math.sin(a) * f.r);
          f.group.rotation.y = -a;
          if (f.tail) f.tail.rotation.y = Math.sin(t * 10 + f.phase) * 0.4;
        });
      }

      if (!pausedRef.current) {
        let jx = joyRef.current.x; let jy = joyRef.current.y;
        if (keys.ArrowLeft || keys.KeyA) jx -= 1;
        if (keys.ArrowRight || keys.KeyD) jx += 1;
        if (keys.ArrowUp || keys.KeyW) jy -= 1;
        if (keys.ArrowDown || keys.KeyS) jy += 1;
        const mag = Math.hypot(jx, jy);
        if (mag > 1) { jx /= mag; jy /= mag; }
        st.px += jx * 9.0 * dt; st.pz += jy * 9.0 * dt;
        if (jumpRef.current && st.grounded) { st.vy = 10.0; st.grounded = false; SoundFX.jump(soundEnabled); }
        jumpRef.current = false;
        st.vy -= 24 * dt; st.py += st.vy * dt;
        if (st.py <= 0) { st.py = 0; st.vy = 0; st.grounded = true; }
        ensureChunks(st.px, st.pz);
        const foundNear = plots.some((p) => !p.built && Math.hypot(st.px - p.x, st.pz - p.z) < 5.2);
        setNearPlot((prev) => (prev === foundNear ? prev : foundNear));
        if (mag > 0.1) avatar.rotation.y = Math.atan2(-jx, -jy);
        avatar.position.set(st.px, st.py, st.pz);
        animateAvatarRig(avatar, mag * 6, t);
      }

      camera.position.lerp(new THREE.Vector3(st.px, st.py + 8.5 / zoomRef.current, st.pz + 13.5 / zoomRef.current), 0.12);
      camera.lookAt(st.px, 1.5, st.pz - 3.5);
      skyCtl.update(dt, t, st.px, st.pz);
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf); if (ro) ro.disconnect(); detachZoom();
      window.removeEventListener('keydown', onKD); window.removeEventListener('keyup', onKU);
      renderer.dispose();
    };
  }, [language, soundEnabled, timeOverride, flash]);

  const startMaterialChallenge = (grantObj, reopenAfter, labelOverride) => {
    pausedRef.current = true;
    reopenBpRef.current = !!reopenAfter;
    setShowBP(false);
    const rewardLabel = formatMissingMaterials(grantObj, language);
    setQMeta({
      badge: language === 'bm' ? 'CABARAN BAHAN BINAAN' : 'MATERIAL CHALLENGE',
      title: labelOverride || (language === 'bm' ? ('Jawab betul untuk menang: ' + rewardLabel) : ('Solve correctly to earn: ' + rewardLabel))
    });
    qCbRef.current = (ok) => {
      if (apiRef.current) apiRef.current.grantBundle(ok, grantObj);
      setQuestion(null);
      if (reopenBpRef.current) {
        reopenBpRef.current = false;
        setShowBP(true);
      } else {
        pausedRef.current = false;
      }
    };
    setQuestion(DynamicQuestionEngine.generateQuestion({ tables: childRef.current.tables, difficulty: childRef.current.difficulty, type: 'standard', language }));
  };

  const askMats = () => {
    startMaterialChallenge({ wood: 2, brick: 2, glass: 1, metal: 1 }, false);
  };

  const openChooser = () => {
    const sug = apiRef.current ? apiRef.current.getSuggestedBpId() : null;
    if (sug) setSelectedBpId(sug);
    pausedRef.current = true;
    setShowBP(true);
  };

  const closeChooser = () => {
    setShowBP(false);
    pausedRef.current = false;
  };

  const finishCity = () => {
    const snap = apiRef.current ? apiRef.current.snap() : { built: builtCount, answered: 0, correct: 0 };
    const xp = 20 + snap.built * 18 + snap.correct * 8;
    const coins = 15 + snap.built * 14;
    const gems = snap.built >= 3 ? 2 : 1;
    setSummary({ xp, coins, gems, built: snap.built, answered: snap.answered, correct: snap.correct, stars: snap.built >= 4 ? 3 : snap.built >= 1 ? 2 : 1 });
  };

  const activeBp = BUILD_BLUEPRINTS.find((b) => b.id === selectedBpId) || BUILD_BLUEPRINTS[0];
  const activeMiss = getMissingMaterials(activeBp, mats);
  const activeCanBuild = activeMiss.wood === 0 && activeMiss.brick === 0 && activeMiss.glass === 0 && activeMiss.metal === 0;
  const activeMissStr = formatMissingMaterials(activeMiss, language);

  return (
    <div className="fixed inset-0 z-40 bg-[#0D224E] overflow-hidden">
      <div ref={mountRef} className="w-full h-full sk-touch-none" />
      <div className="absolute top-2.5 left-2.5 right-2.5 sm:top-3 sm:left-3 sm:right-3 z-20 flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-2 pointer-events-none">
        <div className="pointer-events-auto sk-glass-dark rounded-2xl px-2.5 py-1.5 sm:px-3 text-[11px] sm:text-xs font-bold leading-snug max-w-full sm:max-w-[54%]">
          <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5"><span className="px-2 py-0.5 rounded-full bg-[#F59E0B] text-[#451A03] text-[10px]">BUILD CITY ∞</span><span>Built: {builtCount}</span></div>
          <div className="text-[10px] text-sky-100 mt-0.5">Wood {mats.wood} • Brick {mats.brick} • Glass {mats.glass} • Metal {mats.metal}</div>
        </div>
        <div className="pointer-events-auto flex items-center gap-1.5 flex-wrap sm:justify-end shrink-0">
          <button type="button" onClick={askMats} className="sk-candy-btn sk-candy-gold px-2.5 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs">+Materials</button>
          <button type="button" onClick={openChooser} className="sk-candy-btn sk-candy-blue px-2.5 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs">Blueprints (16)</button>
          <button type="button" onClick={finishCity} className="sk-candy-btn sk-candy-red px-2.5 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs">Save &amp; Exit</button>
        </div>
      </div>
      {note && (
        <div className="absolute top-28 sm:top-20 left-1/2 -translate-x-1/2 z-30 pointer-events-none max-w-[92vw]">
          <div className="sk-ribbon sk-ribbon-gold text-xs px-5 py-1 text-center">{note}</div>
        </div>
      )}
      <div className="absolute bottom-6 left-5 z-20"><VirtualJoystick onChange={(v) => { joyRef.current = v; }} /></div>
      <div className="absolute bottom-6 right-5 z-20 flex items-end gap-2.5">
        <button type="button" onClick={openChooser} className={'sk-action-orb w-20 h-20 text-[10px] ' + (nearPlot ? 'scale-105' : '')} style={{ background: 'linear-gradient(180deg,#86EFAC 0%,#22C55E 60%,#15803D 100%)', boxShadow: '0 6px 0 #14532D' }}>
          <span>{nearPlot ? 'BUILD!' : 'BUILD'}</span><span>HERE</span>
        </button>
        <button type="button" onMouseDown={() => { jumpRef.current = true; }} onTouchStart={(e) => { e.preventDefault(); jumpRef.current = true; }} className="sk-action-orb w-18 h-18 text-xs" style={{ width: '4.5rem', height: '4.5rem', background: 'linear-gradient(180deg,#FDE047 0%,#F59E0B 60%,#D97706 100%)', boxShadow: '0 6px 0 #92400E' }}>
          <SvgIcon name="jumpArrow" className="w-5 h-5" /><span>JUMP</span>
        </button>
      </div>
      {showBP && (
        <GameModalShell ribbon={language === 'bm' ? 'PILIH & BINA (16 BANGUNAN)' : 'CHOOSE & BUILD (16)'} ribbonColor="sk-ribbon-gold" onClose={closeChooser} maxWidth="max-w-lg">
          <div className="space-y-3">
            {/* Current inventory summary */}
            <div className="sk-gloss-inset px-3 py-2 flex items-center justify-between flex-wrap gap-1.5 text-[11px] font-bold text-[#3D2508]">
              <span>{language === 'bm' ? 'Bahan Anda:' : 'Your Materials:'}</span>
              <div className="flex items-center gap-2 flex-wrap">
                <span>Wood {mats.wood}</span>
                <span>• Brick {mats.brick}</span>
                <span>• Glass {mats.glass}</span>
                <span>• Metal {mats.metal}</span>
              </div>
            </div>

            {/* Selected building 3D preview & requirements panel */}
            <div className="sk-gloss-inset p-3 space-y-2.5">
              <div className="h-44 rounded-2xl border-2 border-[#60A5FA] overflow-hidden relative" style={{ background: 'linear-gradient(180deg,#0F2353 0%,#1E3A8A 100%)' }}>
                <CityBuildingPreview3D blueprint={activeBp} />
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#0F172A]/80 border border-white/30 text-[10px] font-bold text-sky-100 whitespace-nowrap pointer-events-none">
                  {language === 'bm' ? 'Seret untuk pusing 360°' : 'Drag to spin 360°'}
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="sk-game-font text-base sm:text-lg font-bold text-[#3D2508]">{activeBp.name}</div>
                <span className={'px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white ' + (activeCanBuild ? 'bg-[#16A34A]' : 'bg-[#DC2626]')}>
                  {activeCanBuild ? (language === 'bm' ? 'Sedia Dibina!' : 'Ready to Build!') : (language === 'bm' ? 'Bahan Kurang' : 'Missing Materials')}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px] font-bold">
                {[
                  { key: 'wood', label: language === 'bm' ? 'Kayu' : 'Wood', need: activeBp.wood, have: mats.wood, miss: activeMiss.wood },
                  { key: 'brick', label: language === 'bm' ? 'Bata' : 'Brick', need: activeBp.brick, have: mats.brick, miss: activeMiss.brick },
                  { key: 'glass', label: language === 'bm' ? 'Kaca' : 'Glass', need: activeBp.glass, have: mats.glass, miss: activeMiss.glass },
                  { key: 'metal', label: language === 'bm' ? 'Logam' : 'Metal', need: activeBp.metal, have: mats.metal, miss: activeMiss.metal }
                ].filter((x) => x.need > 0).map((it) => (
                  <div key={it.key} className={'px-2 py-1.5 rounded-xl border text-center ' + (it.miss === 0 ? 'bg-[#DCFCE7] border-[#4ADE80] text-[#14532D]' : 'bg-[#FEE2E2] border-[#F87171] text-[#7F1D1D]')}>
                    <div>{it.label}: {it.have}/{it.need}</div>
                    <div className="text-[9px]">{it.miss === 0 ? 'OK' : ((language === 'bm' ? 'Kurang ' : 'Need +') + it.miss)}</div>
                  </div>
                ))}
              </div>
              {activeCanBuild ? (
                <button type="button" onClick={() => { if (apiRef.current && apiRef.current.buildBlueprint(activeBp)) closeChooser(); }} className="sk-candy-btn sk-candy-green w-full py-2.5 text-sm">
                  {language === 'bm' ? ('BINA ' + activeBp.name.toUpperCase() + '!') : ('BUILD ' + activeBp.name.toUpperCase() + '!')}
                </button>
              ) : (
                <div className="space-y-2">
                  <div className="px-3 py-2 rounded-xl bg-[#FEE2E2] border-2 border-[#F87171] text-[11px] font-bold text-[#7F1D1D]">
                    {language === 'bm'
                      ? ('Bahan tidak cukup! Perlu lagi: ' + activeMissStr + '. Selesaikan cabaran sifir di bawah untuk dapatkan bahan!')
                      : ('Not enough materials! Missing: ' + activeMissStr + '. Solve the quick multiplication challenge below to win them!')}
                  </div>
                  <button type="button" onClick={() => startMaterialChallenge(activeMiss, true)} className="sk-candy-btn sk-candy-gold w-full py-2.5 text-xs sm:text-sm">
                    {language === 'bm' ? ('CABARAN SIFIR (+ ' + activeMissStr + ')') : ('SOLVE CHALLENGE (+ ' + activeMissStr + ')')}
                  </button>
                </div>
              )}
            </div>

            {/* All 16 selectable building cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {BUILD_BLUEPRINTS.map((bp) => {
                const miss = getMissingMaterials(bp, mats);
                const ready = miss.wood === 0 && miss.brick === 0 && miss.glass === 0 && miss.metal === 0;
                const selected = bp.id === activeBp.id;
                const shortTxt = formatMissingMaterials(miss, language);
                return (
                  <div
                    key={bp.id}
                    onClick={() => { setSelectedBpId(bp.id); SoundFX.click(soundEnabled); }}
                    className={'sk-gloss-inset p-2.5 flex items-center justify-between gap-2 text-xs font-bold text-[#3D2508] cursor-pointer border-2 transition-all ' + (selected ? 'ring-2 ring-[#2563EB] bg-[#FEF9C3]' : '')}
                  >
                    <div className="min-w-0">
                      <div className="sk-game-font text-sm truncate">{bp.name}</div>
                      <div className="text-[10px] text-[#8F5B24]">W:{bp.wood} B:{bp.brick} G:{bp.glass} M:{bp.metal}</div>
                      {!ready && <div className="text-[9px] text-[#B91C1C] truncate">{(language === 'bm' ? 'Kurang: ' : 'Need: ') + shortTxt}</div>}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedBpId(bp.id);
                        if (ready) {
                          if (apiRef.current && apiRef.current.buildBlueprint(bp)) closeChooser();
                        } else {
                          startMaterialChallenge(miss, true);
                        }
                      }}
                      className={'sk-candy-btn px-2.5 py-1 text-[10px] shrink-0 ' + (ready ? 'sk-candy-green' : 'sk-candy-gold')}
                    >
                      {ready ? (language === 'bm' ? 'Bina' : 'Build') : (language === 'bm' ? 'Dapat Bahan' : 'Get Mats')}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </GameModalShell>
      )}
      {question && <GameQuestionPopup theme="gold" badge={qMeta.badge} title={qMeta.title} question={question} language={language} soundEnabled={soundEnabled} onAnswer={(ok) => { if (qCbRef.current) qCbRef.current(ok); }} />}
      {summary && <WorldSummaryModal title={'Build City • ' + summary.built + ' Buildings'} language={language} starsEarned={summary.stars} stats={[{ label: 'Built', value: summary.built, icon: 'trophy' }, { label: '+XP', value: '+' + summary.xp, icon: 'bolt' }, { label: '+Coins', value: '+' + summary.coins, icon: 'coin' }, { label: '+Diamonds', value: '+' + summary.gems, icon: 'gem' }]} onDone={() => { onFinishRef.current('build', summary.xp, summary.coins, summary.gems, summary.answered, summary.correct, 'Build City: ' + summary.built + ' Built'); onExit(); }} />}
    </div>
  );
}

/* =========================================================================
   WORLD 3: TREASURE QUEST ∞ (Infinite 6-Biome Archipelago & Tier Vaults!)
   ========================================================================= */
function makeTreasurePlankTex() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#78350F'; ctx.fillRect(0, 0, 128, 128);
  for (let r = 0; r < 8; r++) {
    ctx.fillStyle = r % 2 === 0 ? '#9A5B25' : '#8A4F1E';
    ctx.fillRect(2, r * 16 + 1, 124, 14);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(2, r * 16 + 1, 124, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 3);
  return tex;
}

function TreasureQuestWorldGame({ child, language, soundEnabled, timeOverride, onFinish, onExit }) {
  const mountRef = useRef(null);
  const joyRef = useRef({ x: 0, y: 0 });
  const jumpRef = useRef(false);
  const zoomRef = useRef(1.0);
  const pausedRef = useRef(false);
  const childRef = useRef(child);
  const onFinishRef = useRef(onFinish);
  useEffect(() => { childRef.current = child; onFinishRef.current = onFinish; }, [child, onFinish]);

  const [hud, setHud] = useState({ chests: 0, tier: 0, coins: 0, gems: 0, dist: 0, note: '' });
  const [nearChest, setNearChest] = useState(false);
  const [question, setQuestion] = useState(null);
  const [summary, setSummary] = useState(null);
  const apiRef = useRef(null);
  const qCbRef = useRef(null);

  const flash = useCallback((t) => { setHud((h) => ({ ...h, note: t })); setTimeout(() => setHud((h) => (h.note === t ? { ...h, note: '' } : h)), 2800); }, []);

  useEffect(() => {
    const el = mountRef.current; if (!el) return;
    let renderer; try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = true;
    el.innerHTML = ''; el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const skyCtl = createSkyRig(scene, getSkyMood(timeOverride), { skyDist: 92, fogDensity: 0.006, boostLight: 0.14 });
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 220);
    const sizeUp = () => {
      const w = Math.max(200, el.clientWidth); const h = Math.max(200, el.clientHeight);
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
    };
    sizeUp(); const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sizeUp) : null; if (ro) ro.observe(el);
    const detachZoom = attachPinchWheelZoom(el, zoomRef, 0.65, 1.55);

    const waterTex = makePatternTex('water'); waterTex.repeat.set(30, 30);
    const ocean = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), new THREE.MeshStandardMaterial({ map: waterTex, roughness: 0.22, metalness: 0.18 }));
    ocean.rotation.x = -Math.PI / 2; ocean.position.y = -0.85; scene.add(ocean);

    const sandTex = makePatternTex('sand'); sandTex.repeat.set(3, 3);
    const grassTex = makePatternTex('grass'); grassTex.repeat.set(3, 3);
    const marbleTex = makePatternTex('marble'); marbleTex.repeat.set(3, 3);
    const plankTex = makeTreasurePlankTex();
    const biomes = [
      { topTex: sandTex, col: 0xfef3c7, tree: 'palm' },
      { topTex: grassTex, col: 0xbbf7d0, tree: 'pine' },
      { topTex: marbleTex, col: 0xfde68a, tree: 'autumn' },
      { topTex: marbleTex, col: 0xe0f2fe, tree: 'sakura' },
      { topTex: sandTex, col: 0xfbcfe8, tree: 'palm' },
      { topTex: grassTex, col: 0xfef08a, tree: 'pine' }
    ];

    const islandBoxes = [];
    const bridgeSegs = [];
    const chests = [];
    const pickups = [];
    const solidBoxes = [];

    const makeChest = (x, z) => {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.15, 1.4), new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 })); body.position.y = 0.58; body.castShadow = true;
      const trim = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.18, 1.46), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.72, roughness: 0.25 })); trim.position.y = 1.05;
      const lid = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.5, 1.42), new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.55 })); lid.position.set(0, 1.4, 0);
      const lock = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.18), new THREE.MeshStandardMaterial({ color: 0xfde047, metalness: 0.8 })); lock.position.set(0, 1.05, 0.72);
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.8, 11, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.22, side: THREE.DoubleSide })); beam.position.y = 5.5;
      const gem = makeGlossyCrystal(0x38bdf8, 0.65); gem.position.y = 2.55; gem.visible = false;
      g.add(body, trim, lid, lock, beam, gem); scene.add(g);
      solidBoxes.push({ minX: x - 1.1, maxX: x + 1.1, minZ: z - 0.85, maxZ: z + 0.85, maxY: 1.65 });
      chests.push({ x, z, lid, beam, gem, opened: false });
    };

    const st = { px: 0, py: 0, pz: 3, vy: 0, grounded: true, nextIdx: 0, nextZ: 12, chests: 0, coins: 0, gems: 0, answered: 0, correct: 0 };

    const getNearestChestInfo = () => {
      let best = null; let bestD = 9999;
      chests.forEach((c) => {
        if (c.opened) return;
        const d = Math.hypot(c.x - st.px, c.z - st.pz);
        if (d < bestD) { bestD = d; best = c; }
      });
      return { best, bestD: best ? bestD : 0 };
    };

    const spawnIsland = (idx) => {
      const bm = biomes[idx % biomes.length];
      const w = 16; const d = 16;
      const cx = idx === 0 ? 0 : Math.sin(idx * 0.85) * 6;
      const cz = st.nextZ - d * 0.5;
      const top = new THREE.Mesh(new THREE.BoxGeometry(w, 1.0, d), new THREE.MeshStandardMaterial({ map: bm.topTex, color: bm.col, roughness: 0.85 }));
      top.position.set(cx, -0.5, cz); top.receiveShadow = true; scene.add(top);
      const under = new THREE.Mesh(new THREE.BoxGeometry(w - 0.8, 1.2, d - 0.8), new THREE.MeshStandardMaterial({ color: 0x78350f })); under.position.set(cx, -1.5, cz); scene.add(under);
      islandBoxes.push({ minX: cx - w * 0.5, maxX: cx + w * 0.5, minZ: cz - d * 0.5, maxZ: cz + d * 0.5 });

      const t1 = makeVoxelTree(bm.tree, 1.1); t1.position.set(cx - 5.5, 0, cz - 4.0);
      const t2 = makeVoxelTree(bm.tree, 0.95); t2.position.set(cx + 5.5, 0, cz + 4.0);
      scene.add(t1, t2);

      makeChest(cx, cz - 1.5);
      const dr = makeDiamondRing(0x38bdf8, 0.85); dr.position.set(cx + 3.5, 1.6, cz + 1.5); scene.add(dr);
      pickups.push({ mesh: dr, kind: 'gem', got: false });

      // Aligned wooden plank bridge with side rails connecting edge-to-edge cleanly
      const gapLen = 10.0;
      const nCx = Math.sin((idx + 1) * 0.85) * 6;
      const x1 = cx; const z1 = cz - d * 0.5;
      const x2 = nCx; const z2 = z1 - gapLen;
      const dx = x2 - x1;
      const bridgeLen = Math.hypot(dx, gapLen) + 2.2;
      const bX = (x1 + x2) * 0.5;
      const bZ = (z1 + z2) * 0.5;
      const brGrp = new THREE.Group();
      brGrp.position.set(bX, -0.18, bZ);
      brGrp.rotation.y = Math.atan2(x1 - x2, gapLen);

      const deck = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.4, bridgeLen), new THREE.MeshStandardMaterial({ map: plankTex, roughness: 0.82 }));
      const railM = new THREE.MeshStandardMaterial({ color: 0x5c2d0e, roughness: 0.86 });
      const railL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.46, bridgeLen), railM); railL.position.set(-2.28, 0.36, 0);
      const railR = railL.clone(); railR.position.x = 2.28;
      const lp1 = makeLantern(0xfde047, 0.72, 2.2); lp1.position.set(-2.05, 0.18, 0);
      const lp2 = makeLantern(0xfde047, 0.72, 2.2); lp2.position.set(2.05, 0.18, 0);
      brGrp.add(deck, railL, railR, lp1, lp2);
      scene.add(brGrp);

      bridgeSegs.push({ x1, z1, x2, z2, halfW: 2.65 });

      for (let ci = 0; ci < 3; ci++) {
        const cn = makeGlossyCoin(0.58);
        const f = (ci + 0.5) / 3;
        cn.position.set(x1 + dx * f, 1.15, z1 - gapLen * f);
        scene.add(cn); pickups.push({ mesh: cn, kind: 'coin', got: false });
      }

      st.nextZ = z2;
      st.nextIdx += 1;
    };

    for (let i = 0; i < 6; i++) spawnIsland(i);

    const avatar = buildSharedBlockyAvatarRig(childRef.current.equipped, { companionLevels: childRef.current.companionLevels });
    const compass = makeBeaconArrow(0xfacc15, 0.92); compass.position.y = 3.1;
    avatar.add(compass); scene.add(avatar);

    apiRef.current = {
      unlockNearest() {
        const c = chests.find((ch) => !ch.opened && Math.hypot(st.px - ch.x, st.pz - ch.z) < 4.5);
        if (!c) return;
        pausedRef.current = true;
        qCbRef.current = (ok) => {
          st.answered += 1;
          c.opened = true; c.lid.rotation.x = -1.1; c.lid.position.set(0, 1.68, -0.58); c.beam.visible = false; c.gem.visible = true;
          st.chests += 1;
          if (ok) { st.correct += 1; st.coins += 20; st.gems += 1; SoundFX.good(soundEnabled); }
          if (st.pz < st.nextZ + 80 || chests.filter((x) => !x.opened).length < 3) spawnIsland(st.nextIdx);
          const { bestD } = getNearestChestInfo();
          const nextMeters = Math.round(bestD);
          if (st.chests % 4 === 0) {
            const tier = st.chests / 4;
            const bonusC = 80 + tier * 20; const bonusG = 2 + Math.floor(tier / 2);
            st.coins += bonusC; st.gems += bonusG;
            flash((language === 'bm' ? 'TIER HARTA ' : 'TREASURE TIER ') + tier + ': +' + bonusC + 'C • +' + bonusG + 'G! (' + (language === 'bm' ? 'Peti baharu ' + nextMeters + 'm' : 'Next chest ' + nextMeters + 'm') + ')');
          } else {
            flash(language === 'bm' ? ('Peti #' + st.chests + ' dibuka! Peti baharu ' + nextMeters + ' meter di hadapan!') : ('Chest #' + st.chests + ' opened! Next chest is ' + nextMeters + ' meters ahead!'));
          }
          setHud((h) => ({ ...h, chests: st.chests, tier: Math.floor(st.chests / 4), coins: st.coins, gems: st.gems, dist: nextMeters }));
          setQuestion(null); pausedRef.current = false;
        };
        setQuestion(DynamicQuestionEngine.generateQuestion({ tables: childRef.current.tables, difficulty: childRef.current.difficulty, type: 'mixed', language }));
      },
      snap() { return { chests: st.chests, coins: st.coins, gems: st.gems, answered: st.answered, correct: st.correct }; }
    };

    const keys = {};
    const onKD = (e) => { keys[e.code] = true; if (e.code === 'Space') jumpRef.current = true; };
    const onKU = (e) => { keys[e.code] = false; };
    window.addEventListener('keydown', onKD); window.addEventListener('keyup', onKU);

    let raf = 0; const clock = new THREE.Clock(); let distTick = 0;
    const isOnWalkable = (nx, nz) => {
      for (let i = 0; i < islandBoxes.length; i++) {
        const w = islandBoxes[i];
        if (nx > w.minX && nx < w.maxX && nz > w.minZ && nz < w.maxZ) return true;
      }
      for (let i = 0; i < bridgeSegs.length; i++) {
        const b = bridgeSegs[i];
        const vx = b.x2 - b.x1; const vz = b.z2 - b.z1;
        const lenSq = vx * vx + vz * vz;
        if (lenSq < 0.01) continue;
        const u = ((nx - b.x1) * vx + (nz - b.z1) * vz) / lenSq;
        if (u >= -0.08 && u <= 1.08) {
          const px = b.x1 + u * vx; const pz = b.z1 + u * vz;
          if (Math.hypot(nx - px, nz - pz) <= b.halfW) return true;
        }
      }
      return false;
    };

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta()); const t = clock.getElapsedTime();
      waterTex.offset.x = t * 0.04; waterTex.offset.y = t * 0.03;
      pickups.forEach((pk) => { if (!pk.got) pk.mesh.rotation.y += dt * 2.4; });
      chests.forEach((ch) => { if (ch.opened) ch.gem.rotation.y += dt * 2.6; });

      if (!pausedRef.current) {
        let jx = joyRef.current.x; let jy = joyRef.current.y;
        if (keys.ArrowLeft || keys.KeyA) jx -= 1;
        if (keys.ArrowRight || keys.KeyD) jx += 1;
        if (keys.ArrowUp || keys.KeyW) jy -= 1;
        if (keys.ArrowDown || keys.KeyS) jy += 1;
        const mag = Math.hypot(jx, jy);
        if (mag > 1) { jx /= mag; jy /= mag; }
        let nx = st.px + jx * 8.6 * dt; let nz = st.pz + jy * 8.6 * dt;
        const res = resolveSolidBoxes(nx, nz, st.py, 0.45, solidBoxes);
        nx = res.x; nz = res.z;
        if (isOnWalkable(nx, nz)) { st.px = nx; st.pz = nz; }
        if (jumpRef.current && st.grounded) { st.vy = 10; st.grounded = false; SoundFX.jump(soundEnabled); }
        jumpRef.current = false;
        st.vy -= 24 * dt; st.py += st.vy * dt;
        if (st.py <= 0) { st.py = 0; st.vy = 0; st.grounded = true; }

        pickups.forEach((pk) => {
          if (pk.got) return;
          if (pk.mesh.position.distanceTo(new THREE.Vector3(st.px, st.py + 1.0, st.pz)) < 1.95) {
            pk.got = true; pk.mesh.visible = false; SoundFX.coin(soundEnabled);
            if (pk.kind === 'gem') st.gems += 1; else st.coins += 2;
            setHud((h) => ({ ...h, coins: st.coins, gems: st.gems }));
          }
        });

        if (st.pz < st.nextZ + 75 || chests.filter((x) => !x.opened).length < 3) spawnIsland(st.nextIdx);

        // Point golden compass to nearest unopened chest
        const { best, bestD } = getNearestChestInfo();
        if (best) {
          compass.visible = true;
          compass.rotation.y = Math.atan2(best.x - st.px, best.z - st.pz) - avatar.rotation.y;
          setNearChest(bestD < 4.5);
          distTick += dt;
          if (distTick >= 0.16) {
            distTick = 0;
            setHud((h) => (h.dist === Math.round(bestD) ? h : { ...h, dist: Math.round(bestD) }));
          }
        } else {
          compass.visible = false; setNearChest(false);
        }

        if (mag > 0.1) avatar.rotation.y = Math.atan2(-jx, -jy);
        avatar.position.set(st.px, st.py, st.pz);
        animateAvatarRig(avatar, mag * 6, t);
      }

      camera.position.lerp(new THREE.Vector3(st.px, st.py + 8.0 / zoomRef.current, st.pz + 13.0 / zoomRef.current), 0.12);
      camera.lookAt(st.px, 1.0, st.pz - 4.0);
      skyCtl.update(dt, t, st.px, st.pz);
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf); if (ro) ro.disconnect(); detachZoom();
      window.removeEventListener('keydown', onKD); window.removeEventListener('keyup', onKU);
      renderer.dispose();
    };
  }, [language, soundEnabled, timeOverride, flash]);

  const finishTreasure = () => {
    const s = apiRef.current ? apiRef.current.snap() : { chests: hud.chests, coins: hud.coins, gems: hud.gems, answered: 0, correct: 0 };
    const xp = 20 + s.chests * 22 + s.correct * 8;
    const coins = 10 + s.coins;
    setSummary({ xp, coins, gems: Math.max(1, s.gems), chests: s.chests, answered: s.answered, correct: s.correct, stars: s.chests >= 4 ? 3 : s.chests >= 2 ? 2 : 1 });
  };

  return (
    <div className="fixed inset-0 z-40 bg-[#0D224E] overflow-hidden">
      <div ref={mountRef} className="w-full h-full sk-touch-none" />
      <div className="absolute top-2.5 left-2.5 right-2.5 sm:top-3 sm:left-3 sm:right-3 z-20 flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-2 pointer-events-none">
        <div className="pointer-events-auto sk-glass-dark rounded-2xl px-2.5 py-1.5 sm:px-3 text-[11px] sm:text-xs font-bold leading-snug max-w-full sm:max-w-[58%]">
          <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5"><span className="px-2 py-0.5 rounded-full bg-[#EAB308] text-[#451A03] text-[10px]">TREASURE QUEST ∞</span><span className="text-[#FEF08A]">Chests: {hud.chests} • Tier {hud.tier} ({hud.chests % 4}/4)</span></div>
          <div className="text-[10px] text-sky-100 mt-0.5">{language === 'bm' ? ('Tiada Had Masa • Jarak peti seterusnya: ' + hud.dist + ' meter') : ('No Time Limit • Next chest distance: ' + hud.dist + (hud.dist === 1 ? ' meter' : ' meters'))}</div>
        </div>
        <div className="pointer-events-auto flex items-center gap-1.5 flex-wrap sm:justify-end shrink-0">
          <div className="sk-glass-dark rounded-full px-3 py-1 text-[11px] sm:text-xs font-bold flex items-center gap-2">
            <span className="flex items-center gap-1"><SvgIcon name="coin" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />{hud.coins}</span>
            <span className="flex items-center gap-1"><SvgIcon name="gem" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />{hud.gems}</span>
          </div>
          <button type="button" onClick={finishTreasure} className="sk-candy-btn sk-candy-red px-3.5 py-1 sm:py-1.5 text-[11px] sm:text-xs">Save &amp; Exit</button>
        </div>
      </div>
      {hud.note && (
        <div className="absolute top-28 sm:top-20 left-1/2 -translate-x-1/2 z-20 pointer-events-none max-w-[92vw]">
          <div className="sk-ribbon sk-ribbon-gold text-xs px-5 py-1 text-center">{hud.note}</div>
        </div>
      )}
      <div className="absolute bottom-6 left-5 z-20"><VirtualJoystick onChange={(v) => { joyRef.current = v; }} /></div>
      <div className="absolute bottom-6 right-5 z-20 flex items-end gap-2.5">
        {nearChest && <button type="button" onClick={() => apiRef.current && apiRef.current.unlockNearest()} className="sk-action-orb w-20 h-20 text-[10px]" style={{ background: 'linear-gradient(180deg,#FEF08A 0%,#F59E0B 60%,#D97706 100%)', boxShadow: '0 6px 0 #92400E', color: '#451A03' }}><span>UNLOCK</span><span>CHEST</span></button>}
        <button type="button" onMouseDown={() => { jumpRef.current = true; }} onTouchStart={(e) => { e.preventDefault(); jumpRef.current = true; }} className="sk-action-orb w-18 h-18 text-xs" style={{ width: '4.5rem', height: '4.5rem', background: 'linear-gradient(180deg,#FDE047 0%,#F59E0B 60%,#D97706 100%)', boxShadow: '0 6px 0 #92400E' }}><SvgIcon name="jumpArrow" className="w-5 h-5" /><span>JUMP</span></button>
      </div>
      {question && <GameQuestionPopup theme="gold" badge="TREASURE CHEST" title={language === 'bm' ? 'Buka peti harta!' : 'Unlock the treasure chest!'} question={question} language={language} soundEnabled={soundEnabled} onAnswer={(ok) => { if (qCbRef.current) qCbRef.current(ok); }} />}
      {summary && <WorldSummaryModal title={'Treasure Quest • ' + summary.chests + ' Chests'} language={language} starsEarned={summary.stars} stats={[{ label: 'Chests', value: summary.chests, icon: 'trophy' }, { label: '+XP', value: '+' + summary.xp, icon: 'bolt' }, { label: '+Coins', value: '+' + summary.coins, icon: 'coin' }, { label: '+Diamonds', value: '+' + summary.gems, icon: 'gem' }]} onDone={() => { onFinishRef.current('treasure', summary.xp, summary.coins, summary.gems, summary.answered, summary.correct, 'Treasure Quest: ' + summary.chests + ' Chests'); onExit(); }} />}
    </div>
  );
}

/* =========================================================================
   WORLD 4: SPEED CIRCUIT ∞ (6 Vehicles × 9 Colors, Glowing Exhaust, 4 AI & 2:00 Race!)
   ========================================================================= */
function buildVehicleMesh(typeId, colorHex, withFlames) {
  const g = new THREE.Group();
  const bodyM = new THREE.MeshStandardMaterial({ color: colorHex || 0x2563eb, metalness: 0.45, roughness: 0.25 });
  const darkM = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.72 });
  const glassM = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x0284c7, emissiveIntensity: 0.25, roughness: 0.12 });
  const chromeM = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.15 });
  const flames = [];
  const wheels = [];

  const addWheel = (x, y, z, r, w) => {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 14), darkM);
    wh.rotation.z = Math.PI / 2; wh.position.set(x, y, z); g.add(wh);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.52, r * 0.52, w + 0.04, 10), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.75 }));
    rim.rotation.z = Math.PI / 2; rim.position.set(x, y, z); g.add(rim);
  };
  const addFlame = (x, y, z, sc, rx) => {
    if (!withFlames) return;
    const f = makeExhaustFlamePlume(sc || 0.75);
    f.position.set(x, y, z); f.userData.baseScale = sc || 0.75;
    if (rx) f.rotation.x = rx;
    g.add(f); flames.push(f);
  };

  if (typeId === 'motor') {
    const goldM = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.82, roughness: 0.22 });
    const alloyM = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.22 });
    const engineM = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.42 });
    const bronzeM = new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.72, roughness: 0.3 });
    const seatM = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.88 });
    const redM = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });
    const stripeM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });
    const tintGlassM = new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x0369a1, emissiveIntensity: 0.28, metalness: 0.5, roughness: 0.1, transparent: true, opacity: 0.78 });

    const makeSportWheel = (y, z, rCore, tube, isRear) => {
      const wg = new THREE.Group();
      wg.position.set(0, y, z);
      const tire = new THREE.Mesh(new THREE.TorusGeometry(rCore, tube, 12, 24), darkM);
      tire.rotation.y = Math.PI / 2;
      const rimRing = new THREE.Mesh(new THREE.TorusGeometry(rCore - 0.075, 0.026, 8, 22), goldM);
      rimRing.rotation.y = Math.PI / 2;
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, tube * 1.9, 12), alloyM);
      hub.rotation.z = Math.PI / 2;
      wg.add(tire, rimRing, hub);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.23, 0.046), goldM);
        spoke.position.set(0, Math.cos(a) * 0.135, Math.sin(a) * 0.135);
        spoke.rotation.x = a;
        wg.add(spoke);
      }
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.024, 16), alloyM);
      disc.rotation.z = Math.PI / 2; disc.position.x = isRear ? -tube - 0.01 : tube + 0.01;
      wg.add(disc);
      if (isRear) {
        const sprock = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.025, 14), goldM);
        sprock.rotation.z = Math.PI / 2; sprock.position.x = tube + 0.01;
        wg.add(sprock);
      }
      g.add(wg);
      wheels.push(wg);
    };

    makeSportWheel(0.42, -1.15, 0.31, 0.11, false);
    makeSportWheel(0.445, 1.12, 0.31, 0.135, true);

    // Front brake caliper & painted segmented fender
    const calF = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.09), redM); calF.position.set(0.14, 0.56, -1.03);
    g.add(calF);
    [-0.42, 0, 0.42].forEach((a) => {
      const fd = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.24), bodyM);
      fd.position.set(0, 0.42 + Math.cos(a) * 0.455, -1.15 + Math.sin(a) * 0.455);
      fd.rotation.x = a;
      g.add(fd);
    });

    // Twin USD gold/chrome front fork tubes + triple clamp
    [-0.175, 0.175].forEach((fx) => {
      const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.038, 0.46, 8), chromeM);
      lower.position.set(fx, 0.59, -1.025); lower.rotation.x = 0.633;
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.052, 0.42, 8), goldM);
      upper.position.set(fx, 0.89, -0.805); upper.rotation.x = 0.633;
      g.add(lower, upper);
    });
    const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.075, 0.16), alloyM); clamp.position.set(0, 1.07, -0.67);
    const dash = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.06), glassM); dash.position.set(0, 1.15, -0.78); dash.rotation.x = -0.5;
    g.add(clamp, dash);

    // Clip-on handlebars, grips & mirrors
    [-1, 1].forEach((s) => {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.34, 6), alloyM);
      bar.rotation.z = Math.PI / 2 - s * 0.16; bar.rotation.y = s * 0.25;
      bar.position.set(s * 0.28, 1.08, -0.62);
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.16, 8), darkM);
      grip.rotation.z = Math.PI / 2 - s * 0.16; grip.rotation.y = s * 0.25;
      grip.position.set(s * 0.42, 1.05, -0.58);
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.22, 6), darkM);
      stalk.position.set(s * 0.28, 1.24, -0.85); stalk.rotation.z = -s * 0.42;
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.05), darkM);
      mirror.position.set(s * 0.36, 1.32, -0.86); mirror.rotation.y = -s * 0.2;
      g.add(bar, grip, stalk, mirror);
    });

    // Nose fairing, dual glowing LED headlights & swept tinted windscreen
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.62), bodyM); nose.position.set(0, 0.94, -0.98); nose.rotation.x = -0.25;
    const noseTip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.28), bodyM); noseTip.position.set(0, 0.87, -1.25); noseTip.rotation.x = -0.18;
    const ledM = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    [-0.125, 0.125].forEach((lx) => {
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.06), ledM);
      led.position.set(lx, 0.90, -1.35);
      g.add(led);
    });
    const windScreen = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.045), tintGlassM);
    windScreen.position.set(0, 1.22, -0.89); windScreen.rotation.x = 0.78;
    g.add(nose, noseTip, windScreen);

    // Side fairings, racing stripe & lower belly pan
    [-1, 1].forEach((s) => {
      const cowl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.98), bodyM);
      cowl.position.set(s * 0.255, 0.74, -0.44); cowl.rotation.y = -s * 0.08;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.11, 0.76), stripeM);
      stripe.position.set(s * 0.262, 0.79, -0.45); stripe.rotation.x = 0.26;
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.18, 0.28), darkM);
      vent.position.set(s * 0.264, 0.62, -0.32);
      const spar = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.12, 1.05), alloyM);
      spar.position.set(s * 0.215, 0.79, -0.10); spar.rotation.x = 0.41;
      g.add(cowl, stripe, vent, spar);
    });
    const belly = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.96), darkM); belly.position.set(0, 0.34, -0.16);
    g.add(belly);

    // Sculpted engine block, clutch cover & radiator
    const engine = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.44, 0.68), engineM); engine.position.set(0, 0.56, 0.02);
    const clutchR = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.07, 12), bronzeM); clutchR.rotation.z = Math.PI / 2; clutchR.position.set(0.21, 0.49, 0.14);
    const statorL = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.07, 12), bronzeM); statorL.rotation.z = Math.PI / 2; statorL.position.set(-0.21, 0.49, 0.08);
    const rad = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.09), alloyM); rad.position.set(0, 0.63, -0.58); rad.rotation.x = 0.42;
    g.add(engine, clutchR, statorL, rad);

    // Curved fuel tank + white racing stripe + metallic cap
    const tank = new THREE.Mesh(new THREE.SphereGeometry(0.30, 16, 12), bodyM);
    tank.scale.set(0.96, 0.68, 1.56); tank.position.set(0, 1.04, -0.22);
    const tankStripe = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.72), stripeM); tankStripe.position.set(0, 1.22, -0.22);
    const fuelCap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 12), alloyM); fuelCap.position.set(0, 1.245, -0.26);
    g.add(tank, tankStripe, fuelCap);

    // Contoured leather seat + aggressive swept-up sport tail + glowing red LED taillight
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.64), seatM); seat.position.set(0, 0.89, 0.34); seat.rotation.x = -0.10;
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.76), bodyM); tail.position.set(0, 1.06, 0.92); tail.rotation.x = -0.29;
    const pillion = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.09, 0.30), seatM); pillion.position.set(0, 1.13, 0.92); pillion.rotation.x = -0.28;
    const tailLed = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.06), new THREE.MeshBasicMaterial({ color: 0xef4444 })); tailLed.position.set(0, 1.16, 1.30);
    const plateHold = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.04), darkM); plateHold.position.set(0, 0.94, 1.34); plateHold.rotation.x = 0.55;
    g.add(seat, tail, pillion, tailLed, plateHold);

    // Twin aluminum swingarm + yellow coil monoshock
    [-0.205, 0.205].forEach((sx) => {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.13, 0.79), alloyM);
      sw.position.set(sx, 0.493, 0.73); sw.rotation.x = 0.121;
      g.add(sw);
    });
    const mono = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.44, 10), goldM);
    mono.position.set(0, 0.71, 0.46); mono.rotation.x = 0.62;
    g.add(mono);

    // Twin up-swept chrome exhaust mufflers + carbon tips + dual animated flames
    [-0.28, 0.28].forEach((ex) => {
      const muff = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.085, 0.86, 12), chromeM);
      muff.position.set(ex, 0.66, 0.92); muff.rotation.x = Math.PI / 2 - 0.28;
      const tipRing = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.022, 8, 14), darkM);
      tipRing.position.set(ex, 0.78, 1.33); tipRing.rotation.x = -0.28;
      g.add(muff, tipRing);
      addFlame(ex, 0.78, 1.33, 0.62, -0.28);
    });
  } else {
    // Shared ultra-realistic PBR materials for F1, Car, Lorry, Truck & Tank
    const vPaintM = new THREE.MeshPhysicalMaterial({ color: colorHex || 0x2563eb, metalness: 0.56, roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.08 });
    const vCarbonM = new THREE.MeshStandardMaterial({ color: 0x161b26, metalness: 0.36, roughness: 0.46 });
    const vRubberM = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.88 });
    const vAlloyM = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.88, roughness: 0.2 });
    const vGoldM = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.82, roughness: 0.22 });
    const vGunM = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.34 });
    const vWhiteM = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.15, roughness: 0.32 });
    const vGlassM = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, emissive: 0x0369a1, emissiveIntensity: 0.2, metalness: 0.55, roughness: 0.08, clearcoat: 1.0, transparent: true, opacity: 0.86 });
    const vHeadM = new THREE.MeshBasicMaterial({ color: 0xf0f9ff });
    const vDrlM = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const vTailM = new THREE.MeshBasicMaterial({ color: 0xff2244 });
    const vAmberM = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
    const vCalM = new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.4, roughness: 0.3 });
    const vStripeM = new THREE.MeshStandardMaterial({ color: colorHex === 0xf8fafc ? 0xef4444 : 0xffffff, roughness: 0.22, metalness: 0.2 });

    // Detailed multi-part rotating wheel builder with rounded shoulders, tread, alloy spokes & brake disc
    const makeRealisticWheel = (x, y, z, r, w, style) => {
      const wg = new THREE.Group();
      wg.position.set(x, y, z);
      const side = x >= 0 ? 1 : -1;
      const tube = Math.min(w * 0.21, r * 0.19);
      const treadW = Math.max(0.05, w - tube * 1.9);

      // Flat contact tread + dual rounded shoulder sidewalls
      const tread = new THREE.Mesh(new THREE.CylinderGeometry(r, r, treadW, 20), vRubberM);
      tread.rotation.z = Math.PI / 2;
      const coreWall = new THREE.Mesh(new THREE.CylinderGeometry(r - tube * 0.62, r - tube * 0.62, w * 0.84, 18), vRubberM);
      coreWall.rotation.z = Math.PI / 2;
      const shL = new THREE.Mesh(new THREE.TorusGeometry(r - tube, tube, 10, 22), vRubberM);
      shL.rotation.y = Math.PI / 2; shL.position.x = -w * 0.5 + tube;
      const shR = shL.clone(); shR.position.x = w * 0.5 - tube;
      wg.add(tread, coreWall, shL, shR);

      // Aggressive off-road lug tread blocks for pickup truck
      if (style === 'offroad') {
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          const lug = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, 0.046, r * 0.22), vRubberM);
          lug.position.set(0, Math.cos(a) * (r - 0.01), Math.sin(a) * (r - 0.01));
          lug.rotation.x = a;
          wg.add(lug);
        }
      }

      // Soft-compound red Pirelli-style sidewall ring on F1 slicks
      if (style === 'f1') {
        const slickStripe = new THREE.Mesh(new THREE.TorusGeometry(r * 0.78, 0.016, 6, 22), vCalM);
        slickStripe.rotation.y = Math.PI / 2; slickStripe.position.x = side * (w * 0.455);
        wg.add(slickStripe);
      }

      // Recessed alloy barrel, outer rim lip & brake disc
      const rRim = style === 'heavy' ? r * 0.56 : style === 'offroad' ? r * 0.54 : style === 'f1' ? r * 0.60 : r * 0.64;
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(rRim, rRim, w * 0.72, 16), style === 'heavy' ? vGunM : vCarbonM);
      barrel.rotation.z = Math.PI / 2;
      const lipMat = style === 'f1' ? vCarbonM : style === 'heavy' ? chromeM : vAlloyM;
      const lip = new THREE.Mesh(new THREE.TorusGeometry(rRim, 0.022, 8, 20), lipMat);
      lip.rotation.y = Math.PI / 2; lip.position.x = side * (w * 0.42);
      wg.add(barrel, lip);

      if (style !== 'heavy') {
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(rRim * 0.78, rRim * 0.78, 0.026, 16), vAlloyM);
        disc.rotation.z = Math.PI / 2; disc.position.x = side * (w * 0.28);
        wg.add(disc);
      }

      if (style === 'sport') {
        // 5-twin-spoke exotic alloy wheel + gold center cap + stationary red caliper
        for (let i = 0; i < 5; i++) {
          const baseA = (i / 5) * Math.PI * 2;
          [-0.14, 0.14].forEach((off) => {
            const a = baseA + off;
            const sp = new THREE.Mesh(new THREE.BoxGeometry(0.032, rRim * 0.92, 0.034), vAlloyM);
            sp.position.set(side * (w * 0.39), Math.cos(a) * (rRim * 0.48), Math.sin(a) * (rRim * 0.48));
            sp.rotation.x = a;
            wg.add(sp);
          });
        }
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(rRim * 0.26, rRim * 0.26, 0.06, 10), vGoldM);
        hub.rotation.z = Math.PI / 2; hub.position.x = side * (w * 0.40);
        wg.add(hub);
        const cal = new THREE.Mesh(new THREE.BoxGeometry(0.06, rRim * 0.42, rRim * 0.26), vCalM);
        cal.position.set(x + side * (w * 0.29), y + rRim * 0.32, z + rRim * 0.42);
        g.add(cal);
      } else if (style === 'f1') {
        // 6-spoke carbon wheel + gold center-lock nut + caliper
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const sp = new THREE.Mesh(new THREE.BoxGeometry(0.032, rRim * 0.92, 0.045), vGunM);
          sp.position.set(side * (w * 0.39), Math.cos(a) * (rRim * 0.48), Math.sin(a) * (rRim * 0.48));
          sp.rotation.x = a;
          wg.add(sp);
        }
        const lockNut = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.08, 6), vGoldM);
        lockNut.rotation.z = Math.PI / 2; lockNut.position.x = side * (w * 0.41);
        wg.add(lockNut);
        const cal = new THREE.Mesh(new THREE.BoxGeometry(0.055, rRim * 0.4, rRim * 0.24), vCalM);
        cal.position.set(x + side * (w * 0.29), y + rRim * 0.3, z + rRim * 0.38);
        g.add(cal);
      } else if (style === 'offroad') {
        // 6-spoke rugged beadlock rim with silver bolts
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const sp = new THREE.Mesh(new THREE.BoxGeometry(0.042, rRim * 0.92, 0.068), vGunM);
          sp.position.set(side * (w * 0.37), Math.cos(a) * (rRim * 0.46), Math.sin(a) * (rRim * 0.46));
          sp.rotation.x = a;
          wg.add(sp);
          const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.04, 6), chromeM);
          bolt.rotation.z = Math.PI / 2;
          bolt.position.set(side * (w * 0.43), Math.cos(a) * (rRim * 0.92), Math.sin(a) * (rRim * 0.92));
          wg.add(bolt);
        }
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 8), vAlloyM);
        cap.rotation.z = Math.PI / 2; cap.position.x = side * (w * 0.39);
        wg.add(cap);
      } else {
        // Heavy commercial chrome hub dish with 8 lug bolts
        const dish = new THREE.Mesh(new THREE.CylinderGeometry(rRim * 0.72, rRim * 0.86, 0.1, 14), chromeM);
        dish.rotation.z = Math.PI / 2; dish.position.x = side * (w * 0.36);
        wg.add(dish);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.05, 6), vGunM);
          lug.rotation.z = Math.PI / 2;
          lug.position.set(side * (w * 0.41), Math.cos(a) * (rRim * 0.48), Math.sin(a) * (rRim * 0.48));
          wg.add(lug);
        }
        const axleCap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.12, 10), vGunM);
        axleCap.rotation.z = Math.PI / 2; axleCap.position.x = side * (w * 0.40);
        wg.add(axleCap);
      }

      g.add(wg);
      wheels.push(wg);
    };

    // Curved wheel-well arch lip helper (curves cleanly over tire in Y-Z plane)
    const addWheelArch = (x, y, z, archR, tubeR, mat) => {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(archR, tubeR, 8, 16, Math.PI), mat);
      arch.rotation.y = Math.PI / 2;
      arch.position.set(x, y, z);
      g.add(arch);
    };

    if (typeId === 'f1') {
      // Modern Ground-Effect Formula 1 Racer (exposed slicks, Halo, sidepods, shark fin & DRS wing)
      makeRealisticWheel(-0.96, 0.36, -1.36, 0.36, 0.38, 'f1');
      makeRealisticWheel(0.96, 0.36, -1.36, 0.36, 0.38, 'f1');
      makeRealisticWheel(-1.00, 0.40, 1.18, 0.40, 0.48, 'f1');
      makeRealisticWheel(1.00, 0.40, 1.18, 0.40, 0.48, 'f1');

      // Double-wishbone carbon suspension arms connecting chassis to all 4 hubs
      [-1, 1].forEach((s) => {
        [0.44, 0.28].forEach((wy) => {
          const fw = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.036, 0.08), vCarbonM);
          fw.position.set(s * 0.52, wy, -1.34); fw.rotation.y = s * 0.14;
          const rw = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.04, 0.09), vCarbonM);
          rw.position.set(s * 0.54, wy + 0.04, 1.16); rw.rotation.y = -s * 0.12;
          g.add(fw, rw);
        });
        const pushF = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.64, 6), vAlloyM);
        pushF.position.set(s * 0.54, 0.42, -1.32); pushF.rotation.z = s * 1.15;
        const eyebrow = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.022, 6, 12, Math.PI * 0.58), vCarbonM);
        eyebrow.rotation.y = Math.PI / 2; eyebrow.rotation.x = 0.25; eyebrow.position.set(s * 0.78, 0.39, -1.34);
        g.add(pushF, eyebrow);
      });

      // Carbon ground-effect floor & undertray edge skirts
      const floor = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.075, 2.38), vCarbonM); floor.position.set(0, 0.11, 0.18);
      const bib = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.55), vCarbonM); bib.position.set(0, 0.11, -1.16);
      [-0.78, 0.78].forEach((sx) => {
        const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.13, 1.85), vCarbonM); skirt.position.set(sx, 0.15, 0.22);
        const edgeAccent = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.036, 1.48), vStripeM); edgeAccent.position.set(sx, 0.19, 0.18);
        g.add(skirt, edgeAccent);
      });
      g.add(floor, bib);

      // Multi-element front wing with sculpted endplates & carbon pylons
      const fwMain = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.065, 0.42), vCarbonM); fwMain.position.set(0, 0.17, -2.22);
      const fwFlap1 = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.05, 0.24), vPaintM); fwFlap1.position.set(0, 0.23, -2.14); fwFlap1.rotation.x = -0.22;
      const fwFlap2 = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.045, 0.16), vStripeM); fwFlap2.position.set(0, 0.29, -2.06); fwFlap2.rotation.x = -0.32;
      [-1.12, 1.12].forEach((ex) => {
        const ep = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.28, 0.54), vPaintM); ep.position.set(ex, 0.26, -2.20);
        const epTrim = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.06, 0.54), vCalM); epTrim.position.set(ex, 0.37, -2.20);
        g.add(ep, epTrim);
      });
      [-0.14, 0.14].forEach((px) => {
        const py = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.16, 0.24), vCarbonM); py.position.set(px, 0.24, -2.12);
        g.add(py);
      });
      g.add(fwMain, fwFlap1, fwFlap2);

      // Tapered monocoque tub & descending aero nose cone
      const mono = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.40, 1.85), vPaintM); mono.position.set(0, 0.36, 0.10);
      const nose1 = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.30, 0.88), vPaintM); nose1.position.set(0, 0.40, -1.16); nose1.rotation.x = -0.14;
      const nose2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.20, 0.78), vPaintM); nose2.position.set(0, 0.30, -1.86); nose2.rotation.x = -0.12;
      const noseStripe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 1.48), vStripeM); noseStripe.position.set(0, 0.47, -1.45); noseStripe.rotation.x = -0.13;
      const noseTip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.18), vCarbonM); noseTip.position.set(0, 0.24, -2.22);
      g.add(mono, nose1, nose2, noseStripe, noseTip);

      // Sculpted undercut sidepods with cooling intakes, gills & Coke-bottle taper
      [-1, 1].forEach((s) => {
        const pod = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 1.38), vPaintM); pod.position.set(s * 0.50, 0.36, 0.16); pod.rotation.y = s * 0.06;
        const podRear = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.66), vPaintM); podRear.position.set(s * 0.40, 0.33, 1.00); podRear.rotation.y = -s * 0.24;
        const inlet = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.20, 0.10), vRubberM); inlet.position.set(s * 0.52, 0.42, -0.52);
        const inletLip = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.14), vCarbonM); inletLip.position.set(s * 0.52, 0.52, -0.53);
        const podStripe = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.09, 1.08), vStripeM); podStripe.position.set(s * 0.72, 0.40, 0.14); podStripe.rotation.y = s * 0.06;
        const mirrorStalk = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.06), vCarbonM); mirrorStalk.position.set(s * 0.38, 0.59, -0.52);
        const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.09), vPaintM); mirror.position.set(s * 0.48, 0.61, -0.54);
        g.add(pod, podRear, inlet, inletLip, podStripe, mirrorStalk, mirror);
      });

      // Recessed cockpit tub, driver helmet with reflective visor & titanium Halo
      const tub = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.12, 0.76), vRubberM); tub.position.set(0, 0.54, -0.10);
      const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.16, 0.26), vStripeM); headrest.position.set(0, 0.60, 0.20);
      const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), vWhiteM); helmet.position.set(0, 0.69, -0.04);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.12), vGlassM); visor.position.set(0, 0.71, -0.18);
      const haloPillar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.32, 0.085), vCarbonM); haloPillar.position.set(0, 0.73, -0.44); haloPillar.rotation.x = 0.48;
      const haloArc = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.036, 8, 18, Math.PI), vCarbonM);
      haloArc.rotation.x = -Math.PI / 2; haloArc.position.set(0, 0.85, -0.08);
      const haloRearL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.06, 0.36), vCarbonM); haloRearL.position.set(-0.29, 0.82, 0.12); haloRearL.rotation.x = 0.2;
      const haloRearR = haloRearL.clone(); haloRearR.position.x = 0.29;
      g.add(tub, headrest, helmet, visor, haloPillar, haloArc, haloRearL, haloRearR);

      // Tall roll-hoop airbox intake, dorsal shark fin & broadcast T-cam pod
      const airbox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.56), vPaintM); airbox.position.set(0, 0.74, 0.38);
      const airInlet = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.20, 0.10), vRubberM); airInlet.position.set(0, 0.78, 0.10);
      const engineCover = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.30, 1.05), vPaintM); engineCover.position.set(0, 0.56, 0.96); engineCover.rotation.x = 0.16;
      const sharkFin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.30, 1.02), vCarbonM); sharkFin.position.set(0, 0.78, 0.94); sharkFin.rotation.x = 0.14;
      const tCamPost = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.08), vCarbonM); tCamPost.position.set(0, 0.99, 0.26);
      const tCamBar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.055, 0.10), vGoldM); tCamBar.position.set(0, 1.06, 0.26);
      g.add(airbox, airInlet, engineCover, sharkFin, tCamPost, tCamBar);

      // Rear diffuser, glowing FIA rain light, DRS wing & central exhaust flames
      const diff = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.20, 0.34), vCarbonM); diff.position.set(0, 0.20, 1.48); diff.rotation.x = -0.22;
      [-0.4, -0.14, 0.14, 0.4].forEach((fx) => {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.32), vGunM); fin.position.set(fx, 0.18, 1.56);
        g.add(fin);
      });
      const rainLight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.08), vTailM); rainLight.position.set(0, 0.34, 1.66);
      [-0.14, 0.14].forEach((px) => {
        const py = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.54, 0.18), vCarbonM); py.position.set(px, 0.68, 1.72); py.rotation.x = -0.16;
        g.add(py);
      });
      const rwBeam = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.055, 0.22), vCarbonM); rwBeam.position.set(0, 0.48, 1.78);
      const rwMain = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.065, 0.34), vCarbonM); rwMain.position.set(0, 0.94, 1.84); rwMain.rotation.x = -0.12;
      const rwDrs = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.055, 0.20), vPaintM); rwDrs.position.set(0, 1.07, 1.94); rwDrs.rotation.x = -0.28;
      [-0.94, 0.94].forEach((ex) => {
        const rep = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.66, 0.46), vPaintM); rep.position.set(ex, 0.80, 1.86);
        const repTrim = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.09, 0.46), vStripeM); repTrim.position.set(ex, 1.02, 1.86);
        g.add(rep, repTrim);
      });
      const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 0.34, 12), chromeM); exh.rotation.x = Math.PI / 2; exh.position.set(0, 0.46, 1.56);
      const wasteL = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.26, 8), chromeM); wasteL.rotation.x = Math.PI / 2; wasteL.position.set(-0.18, 0.44, 1.56);
      const wasteR = wasteL.clone(); wasteR.position.x = 0.18;
      g.add(diff, rainLight, rwBeam, rwMain, rwDrs, exh, wasteL, wasteR);
      addFlame(-0.18, 0.44, 1.72, 0.56);
      addFlame(0.18, 0.44, 1.72, 0.56);
    } else if (typeId === 'lorry') {
      // Modern European Aero 6-Wheeler Cargo Box Lorry (cab-over, wind deflector, reefer unit & barn doors)
      makeRealisticWheel(-0.98, 0.41, -1.48, 0.41, 0.34, 'heavy');
      makeRealisticWheel(0.98, 0.41, -1.48, 0.41, 0.34, 'heavy');
      makeRealisticWheel(-0.98, 0.41, 0.58, 0.41, 0.38, 'heavy');
      makeRealisticWheel(0.98, 0.41, 0.58, 0.41, 0.38, 'heavy');
      makeRealisticWheel(-0.98, 0.41, 1.54, 0.41, 0.38, 'heavy');
      makeRealisticWheel(0.98, 0.41, 1.54, 0.41, 0.38, 'heavy');

      // Heavy ladder chassis rails, side chrome fuel tank & underrun guards
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.28, 4.30), vGunM); frame.position.set(0, 0.54, 0.06);
      const fuelTank = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.12, 12), chromeM);
      fuelTank.rotation.x = Math.PI / 2; fuelTank.position.set(0.84, 0.50, -0.32);
      const toolBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.40, 0.96), vGunM); toolBox.position.set(-0.84, 0.52, -0.32);
      [-1, 1].forEach((s) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.98), vAlloyM); rail.position.set(s * 1.02, 0.46, -0.32);
        const flap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.06), vRubberM); flap.position.set(s * 0.96, 0.34, 2.02);
        g.add(rail, flap);
        addWheelArch(s * 0.98, 0.41, 0.58, 0.48, 0.06, vGunM);
        addWheelArch(s * 0.98, 0.41, 1.54, 0.48, 0.06, vGunM);
      });
      g.add(frame, fuelTank, toolBox);

      // Detailed Cab-Over-Engine Truck Cab + chrome grille + aero roof fairing
      const cabLower = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.52, 1.44), vGunM); cabLower.position.set(0, 0.62, -1.48);
      const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.10, 0.38, 0.22), vPaintM); bumper.position.set(0, 0.50, -2.14);
      const cabBody = new THREE.Mesh(new THREE.BoxGeometry(2.00, 1.12, 1.38), vPaintM); cabBody.position.set(0, 1.34, -1.46);
      const grilleBg = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.68, 0.10), vRubberM); grilleBg.position.set(0, 1.02, -2.14);
      [0.82, 0.96, 1.10, 1.24].forEach((gy) => {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.045, 0.12), chromeM); slat.position.set(0, gy, -2.16);
        g.add(slat);
      });
      const emblem = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.06, 12), chromeM);
      emblem.rotation.x = Math.PI / 2; emblem.position.set(0, 1.18, -2.19);
      const wind = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.58, 0.08), vGlassM); wind.position.set(0, 1.56, -2.14); wind.rotation.x = 0.10;
      const wiperL = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.035, 0.04), vRubberM); wiperL.position.set(-0.42, 1.34, -2.19); wiperL.rotation.z = 0.14;
      const wiperR = wiperL.clone(); wiperR.position.x = 0.42;
      const roofDefl = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.14, 0.88), vPaintM); roofDefl.position.set(0, 2.02, -1.16); roofDefl.rotation.x = -0.34;
      const hornL = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 0.46, 8), chromeM); hornL.rotation.x = Math.PI / 2; hornL.position.set(-0.56, 1.94, -1.52);
      const hornR = hornL.clone(); hornR.position.x = 0.56;
      [-0.6, -0.3, 0, 0.3, 0.6].forEach((lx) => {
        const mk = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.055, 0.06), vAmberM); mk.position.set(lx, 1.91, -2.12);
        g.add(mk);
      });
      [-1, 1].forEach((s) => {
        const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.54, 0.72), vGlassM); sideWin.position.set(s * 0.99, 1.54, -1.54);
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.18), chromeM); handle.position.set(s * 1.02, 1.12, -1.24);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.045), vRubberM); arm.position.set(s * 1.10, 1.66, -1.86);
        const armLo = arm.clone(); armLo.position.y = 1.36;
        const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.42, 0.14), vRubberM); mirror.position.set(s * 1.22, 1.52, -1.86);
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), vHeadM); head.position.set(s * 0.78, 0.54, -2.23);
        const fog = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.08), vAmberM); fog.position.set(s * 0.78, 0.39, -2.23);
        const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.38, 10), chromeM); stack.position.set(s * 0.92, 1.32, -0.74);
        g.add(sideWin, handle, arm, armLo, mirror, head, fog, stack);
      });
      const plateF = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.13, 0.05), vWhiteM); plateF.position.set(0, 0.44, -2.25);
      g.add(cabLower, bumper, cabBody, grilleBg, emblem, wind, wiperL, wiperR, roofDefl, hornL, hornR, plateF);

      // Corrugated refrigerated cargo box with color-matched livery stripes & rear barn doors
      const cargo = new THREE.Mesh(new THREE.BoxGeometry(2.08, 1.56, 2.90), vWhiteM); cargo.position.set(0, 1.48, 0.80);
      const reefer = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.52, 0.24), vGunM); reefer.position.set(0, 1.88, -0.72);
      const reeferVent = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.32, 0.08), vRubberM); reeferVent.position.set(0, 1.88, -0.84);
      [-1, 1].forEach((s) => {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.26, 2.86), vPaintM); stripe.position.set(s * 1.045, 1.36, 0.80);
        const stripeThin = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.08, 2.86), vGoldM); stripeThin.position.set(s * 1.048, 1.16, 0.80);
        const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, 2.94), vAlloyM); railTop.position.set(s * 1.04, 2.24, 0.80);
        const railBot = railTop.clone(); railBot.position.y = 0.72;
        [-0.2, 0.45, 1.10, 1.75].forEach((rz) => {
          const rib = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.46, 0.06), vAlloyM); rib.position.set(s * 1.035, 1.48, rz);
          g.add(rib);
        });
        g.add(stripe, stripeThin, railTop, railBot);
      });

      // Detailed rear double barn doors, chrome lock bars & hazard bumper
      const doorSeam = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.50, 0.06), vGunM); doorSeam.position.set(0, 1.48, 2.26);
      [-0.28, -0.10, 0.10, 0.28].forEach((bx) => {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.44, 6), chromeM); bar.position.set(bx, 1.48, 2.28);
        g.add(bar);
      });
      const rBumper = new THREE.Mesh(new THREE.BoxGeometry(2.10, 0.24, 0.18), vGunM); rBumper.position.set(0, 0.48, 2.24);
      [-0.78, 0.78].forEach((tx) => {
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.08), vTailM); tl.position.set(tx, 0.50, 2.34);
        const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.26, 10), chromeM); exh.rotation.x = Math.PI / 2; exh.position.set(tx * 0.72, 0.42, 2.26);
        g.add(tl, exh);
      });
      g.add(cargo, reefer, reeferVent, doorSeam, rBumper);
      addFlame(-0.56, 0.42, 2.40, 0.78);
      addFlame(0.56, 0.42, 2.40, 0.78);
    } else if (typeId === 'truck') {
      // Heavy-Duty Off-Road Raptor Pickup Truck (lifted suspension, bull bar, roll bar & open bed)
      makeRealisticWheel(-0.98, 0.47, -1.24, 0.47, 0.44, 'offroad');
      makeRealisticWheel(0.98, 0.47, -1.24, 0.47, 0.44, 'offroad');
      makeRealisticWheel(-0.98, 0.47, 1.18, 0.47, 0.44, 'offroad');
      makeRealisticWheel(0.98, 0.47, 1.18, 0.47, 0.44, 'offroad');

      // Raised ladder frame, coilover shocks, skid plate & side step bars
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.26, 3.60), vRubberM); frame.position.set(0, 0.54, 0.0);
      const skid = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.10, 0.62), vAlloyM); skid.position.set(0, 0.50, -1.78); skid.rotation.x = -0.52;
      [-1, 1].forEach((s) => {
        const step = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.09, 1.48), vCarbonM); step.position.set(s * 0.96, 0.46, -0.02);
        const coilF = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.42, 8), vCalM); coilF.position.set(s * 0.66, 0.64, -1.24);
        const coilR = coilF.clone(); coilR.position.z = 1.18;
        g.add(step, coilF, coilR);
        addWheelArch(s * 0.92, 0.48, -1.24, 0.56, 0.08, vCarbonM);
        addWheelArch(s * 0.92, 0.48, 1.18, 0.56, 0.08, vCarbonM);
      });
      g.add(frame, skid);

      // Sculpted crew cab body, raised hood scoop & open pickup cargo bed
      const lowerBelt = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.52, 3.74), vPaintM); lowerBelt.position.set(0, 0.94, 0.0);
      const hoodScoop = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.14, 0.92), vCarbonM); hoodScoop.position.set(0, 1.24, -1.18);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.64, 1.32), vPaintM); cab.position.set(0, 1.48, -0.10);
      const wind = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.54, 0.07), vGlassM); wind.position.set(0, 1.46, -0.78); wind.rotation.x = 0.34;
      const rearWin = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.44, 0.07), vGlassM); rearWin.position.set(0, 1.48, 0.56);
      const roofBar = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.10, 0.16), vCarbonM); roofBar.position.set(0, 1.84, -0.44);
      [-0.45, -0.15, 0.15, 0.45].forEach((lx) => {
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.07, 0.06), vHeadM); lamp.position.set(lx, 1.84, -0.53);
        g.add(lamp);
      });
      [-1, 1].forEach((s) => {
        const sideW1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.54), vGlassM); sideW1.position.set(s * 0.88, 1.48, -0.36);
        const sideW2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.44), vGlassM); sideW2.position.set(s * 0.88, 1.48, 0.24);
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 3.50), vStripeM); stripe.position.set(s * 0.945, 0.98, 0.0);
        const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.12), vCarbonM); mirror.position.set(s * 1.00, 1.38, -0.62);
        const bedWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 1.34), vPaintM); bedWall.position.set(s * 0.85, 1.24, 1.22);
        const bedCap = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.06, 1.36), vCarbonM); bedCap.position.set(s * 0.85, 1.46, 1.22);
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.08), vTailM); tl.position.set(s * 0.82, 1.04, 1.89);
        const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.62, 8), vCarbonM); roll.position.set(s * 0.72, 1.56, 0.78);
        const rollDiag = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.82, 8), vCarbonM); rollDiag.position.set(s * 0.72, 1.44, 1.12); rollDiag.rotation.x = -0.96;
        g.add(sideW1, sideW2, stripe, mirror, bedWall, bedCap, tl, roll, rollDiag);
      });
      const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.10, 1.30), vRubberM); bedFloor.position.set(0, 1.18, 1.20);
      const tailgate = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.44, 0.14), vPaintM); tailgate.position.set(0, 1.24, 1.84);
      const spareTire = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.11, 8, 16), vRubberM); spareTire.rotation.x = 0.85; spareTire.position.set(0, 1.36, 1.30);
      const rollTop = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.48, 8), vCarbonM); rollTop.rotation.z = Math.PI / 2; rollTop.position.set(0, 1.84, 0.78);
      [-0.36, 0.36].forEach((rx) => {
        const rally = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 10), vAmberM); rally.rotation.x = Math.PI / 2; rally.position.set(rx, 1.94, 0.74);
        g.add(rally);
      });
      g.add(lowerBelt, hoodScoop, cab, wind, rearWin, roofBar, bedFloor, tailgate, spareTire, rollTop);

      // Bold Raptor grille, bull bar, tow hooks, rear steel bumper & chrome dual exhausts
      const grille = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.40, 0.10), vRubberM); grille.position.set(0, 0.96, -1.87);
      [-0.24, 0, 0.24].forEach((gx) => {
        const am = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.08), vAmberM); am.position.set(gx, 1.09, -1.92);
        g.add(am);
      });
      [-0.74, 0.74].forEach((hx) => {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.08), vHeadM); hl.position.set(hx, 0.98, -1.88);
        const drl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.09), vDrlM); drl.position.set(hx, 1.11, -1.89);
        const hook = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.026, 6, 12), vCalM); hook.position.set(hx * 0.65, 0.66, -1.99);
        g.add(hl, drl, hook);
      });
      const fBump = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.24, 0.22), vCarbonM); fBump.position.set(0, 0.66, -1.89);
      const bullTop = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.24, 8), vCarbonM); bullTop.rotation.z = Math.PI / 2; bullTop.position.set(0, 1.04, -2.02);
      const bullL = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.42, 8), vCarbonM); bullL.position.set(-0.56, 0.84, -2.02);
      const bullR = bullL.clone(); bullR.position.x = 0.56;
      const rBump = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.22, 0.20), vCarbonM); rBump.position.set(0, 0.64, 1.90);
      [-0.60, 0.60].forEach((ex) => {
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.30, 10), chromeM); tip.rotation.x = Math.PI / 2; tip.position.set(ex, 0.54, 1.92);
        g.add(tip);
      });
      g.add(grille, fBump, bullTop, bullL, bullR, rBump);
      addFlame(-0.60, 0.54, 2.08, 0.78);
      addFlame(0.60, 0.54, 2.08, 0.78);
    } else if (typeId === 'tank') {
      // Modern Main Battle Tank (120mm bore-evacuator cannon, reactive skirts, bustle rack, MG & 12 rolling road wheels!)
      [-1, 1].forEach((s) => {
        const tx = s * 0.96;
        // 6 rotating road wheels + elevated front idler + rear drive sprocket
        [-1.30, -0.78, -0.26, 0.26, 0.78, 1.30].forEach((rz) => {
          makeRealisticWheel(tx, 0.26, rz, 0.24, 0.40, 'f1');
        });
        makeRealisticWheel(tx, 0.44, -1.66, 0.22, 0.38, 'offroad');
        makeRealisticWheel(tx, 0.44, 1.64, 0.22, 0.38, 'offroad');

        // Continuous armored track belt wrapping the wheels
        const trkBot = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 2.86), vRubberM); trkBot.position.set(tx, 0.045, 0.0);
        const trkTop = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 3.36), vRubberM); trkTop.position.set(tx, 0.63, -0.01);
        const rampF = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.58), vRubberM); rampF.position.set(tx, 0.22, -1.52); rampF.rotation.x = 0.62;
        const rampR = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.58), vRubberM); rampR.position.set(tx, 0.22, 1.50); rampR.rotation.x = -0.62;
        g.add(trkBot, trkTop, rampF, rampR);

        // Segmented reactive armor side skirts covering upper tracks
        for (let i = 0; i < 5; i++) {
          const sk = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.34, 0.62), i % 2 === 0 ? vPaintM : vGunM);
          sk.position.set(s * 1.22, 0.55, -1.32 + i * 0.66);
          g.add(sk);
        }
        // Armored front mudguard, protected LED headlamp & tow shackle
        const guard = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.32), vGunM); guard.position.set(tx, 0.68, -1.78);
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.10, 0.08), vHeadM); lamp.position.set(s * 0.66, 0.78, -1.78);
        const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.024, 6, 12), vCalM); shackle.position.set(s * 0.56, 0.48, -1.92);
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.62, 12), vGunM); drum.rotation.z = Math.PI / 2; drum.position.set(s * 0.56, 0.84, 1.72);
        const tailSlit = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, 0.08), vTailM); tailSlit.position.set(s * 0.70, 0.72, 1.76);
        g.add(guard, lamp, shackle, drum, tailSlit);
      });

      // Sloped composite armored hull, driver's periscope & engine deck louvers
      const hull = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.56, 3.24), vPaintM); hull.position.set(0, 0.58, 0.04);
      const glacis = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.30, 0.96), vPaintM); glacis.position.set(0, 0.66, -1.48); glacis.rotation.x = -0.36;
      const lowerGlacis = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.28, 0.64), vGunM); lowerGlacis.position.set(0, 0.42, -1.70); lowerGlacis.rotation.x = 0.45;
      const driverHatch = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.30), vGunM); driverHatch.position.set(0, 0.89, -1.04);
      const peri = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.08), vDrlM); peri.position.set(0, 0.92, -1.16);
      const ventGrille = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.07, 0.76), vRubberM); ventGrille.position.set(0, 0.87, 1.24);
      [-0.50, 0.50].forEach((ex) => {
        const grille = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.22, 0.14), vGunM); grille.position.set(ex, 0.62, 1.72);
        g.add(grille);
      });
      g.add(hull, glacis, lowerGlacis, driverHatch, peri, ventGrille);

      // Angular modern arrowhead turret, wedge cheek armor, bustle rack & smoke launchers
      const turBase = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.52, 1.78), vPaintM); turBase.position.set(0, 1.14, 0.04);
      const turRoof = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.12, 1.56), vGunM); turRoof.position.set(0, 1.44, 0.08);
      [-1, 1].forEach((s) => {
        const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.48, 0.88), vPaintM);
        cheek.position.set(s * 0.64, 1.15, -0.58); cheek.rotation.y = s * 0.42;
        const smkBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.24), vRubberM);
        smkBar.position.set(s * 0.88, 1.22, -0.26); smkBar.rotation.y = s * 0.35;
        for (let k = 0; k < 3; k++) {
          const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.20, 6), vGunM);
          tube.rotation.x = Math.PI / 2 - 0.38; tube.rotation.z = -s * 0.32;
          tube.position.set(s * (0.90 + k * 0.04), 1.24 + k * 0.04, -0.34);
          g.add(tube);
        }
        g.add(cheek, smkBar);
      });
      const bustle = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.36, 0.52), vGunM); bustle.position.set(0, 1.18, 1.14);
      const rackRail = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.06, 0.56), vCarbonM); rackRail.position.set(0, 1.40, 1.16);
      const sight = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.30), vGunM); sight.position.set(-0.44, 1.56, -0.18);
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, 0.06), vAmberM); lens.position.set(-0.44, 1.56, -0.33);
      const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.30, 0.14, 12), vPaintM); cupola.position.set(0.38, 1.54, 0.14);
      const mgBody = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 0.36), vCarbonM); mgBody.position.set(0.38, 1.66, 0.02);
      const mgBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.52, 6), vRubberM); mgBarrel.rotation.x = Math.PI / 2; mgBarrel.position.set(0.38, 1.67, -0.32);
      const antL = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 0.68, 5), vCarbonM); antL.position.set(-0.56, 1.72, 0.92); antL.rotation.x = 0.14;
      const antR = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 0.56, 5), vCarbonM); antR.position.set(0.56, 1.66, 0.92); antR.rotation.x = 0.18;
      g.add(turBase, turRoof, bustle, rackRail, sight, lens, cupola, mgBody, mgBarrel, antL, antR);

      // 120mm smoothbore main cannon with armored mantlet, bore evacuator & muzzle crown
      const mantlet = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.38, 0.34), vGunM); mantlet.position.set(0, 1.18, -0.78);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 1.68, 12), vGunM); barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 1.18, -1.56);
      const evac = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.42, 12), vPaintM); evac.rotation.x = Math.PI / 2; evac.position.set(0, 1.18, -1.52);
      const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.105, 0.14, 12), vCarbonM); muzzle.rotation.x = Math.PI / 2; muzzle.position.set(0, 1.18, -2.38);
      const bore = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.06, 10), vRubberM); bore.rotation.x = Math.PI / 2; bore.position.set(0, 1.18, -2.44);
      g.add(mantlet, barrel, evac, muzzle, bore);
      addFlame(-0.50, 0.62, 1.84, 0.84);
      addFlame(0.50, 0.62, 1.84, 0.84);
    } else {
      // Low-Slung Modern Exotic Supercar (clearcoat wedge, LED blades, GT wing, diffuser & quad exhaust)
      makeRealisticWheel(-0.90, 0.35, -1.16, 0.35, 0.30, 'sport');
      makeRealisticWheel(0.90, 0.35, -1.16, 0.35, 0.30, 'sport');
      makeRealisticWheel(-0.93, 0.38, 1.14, 0.38, 0.36, 'sport');
      makeRealisticWheel(0.93, 0.38, 1.14, 0.38, 0.36, 'sport');

      // Carbon front splitter, underbody tray & side skirts
      const splitter = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.075, 0.56), vCarbonM); splitter.position.set(0, 0.14, -1.78);
      const under = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.09, 3.40), vCarbonM); under.position.set(0, 0.15, -0.02);
      [-0.88, 0.88].forEach((sx) => {
        const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.10, 1.62), vCarbonM); skirt.position.set(sx, 0.19, -0.02);
        const sTrim = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.036, 1.44), vStripeM); sTrim.position.set(sx, 0.24, -0.02);
        g.add(skirt, sTrim);
      });
      g.add(splitter, under);

      // Low-slung main body, sloped hood, flared rear haunches & wheel-well arches
      const mainBody = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.44, 3.16), vPaintM); mainBody.position.set(0, 0.44, 0.10);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.16, 1.24), vPaintM); hood.position.set(0, 0.54, -1.30); hood.rotation.x = -0.17;
      const stripeF = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 1.20), vStripeM); stripeF.position.set(0, 0.62, -1.30); stripeF.rotation.x = -0.17;
      const hoodVent = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.045, 0.34), vCarbonM); hoodVent.position.set(0, 0.54, -1.52); hoodVent.rotation.x = -0.17;
      const nose = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.26, 0.48), vPaintM); nose.position.set(0, 0.31, -1.78);
      const grilleC = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.17, 0.08), vRubberM); grilleC.position.set(0, 0.24, -1.99);
      [-1, 1].forEach((s) => {
        const intakeF = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.09), vRubberM); intakeF.position.set(s * 0.64, 0.25, -1.98);
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.085, 0.18), vHeadM); hl.position.set(s * 0.62, 0.45, -1.80); hl.rotation.x = -0.22; hl.rotation.y = -s * 0.18;
        const drl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.036, 0.16), vDrlM); drl.position.set(s * 0.62, 0.50, -1.82); drl.rotation.y = -s * 0.18;
        const haunch = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.40, 1.18), vPaintM); haunch.position.set(s * 0.78, 0.56, 1.10);
        const sideScoop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.42), vCarbonM); sideScoop.position.set(s * 0.87, 0.52, 0.42);
        const mirrorStalk = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.06), vCarbonM); mirrorStalk.position.set(s * 0.78, 0.78, -0.46);
        const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.12), vPaintM); mirror.position.set(s * 0.90, 0.81, -0.48);
        g.add(intakeF, hl, drl, haunch, sideScoop, mirrorStalk, mirror);
        addWheelArch(s * 0.82, 0.35, -1.16, 0.43, 0.055, vPaintM);
        addWheelArch(s * 0.84, 0.38, 1.14, 0.46, 0.06, vPaintM);
      });
      g.add(mainBody, hood, stripeF, hoodVent, nose, grilleC);

      // Teardrop tinted glass cabin, fastback louvers & exposed gold V10 hint
      const wind = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.74, 0.055), vGlassM); wind.position.set(0, 0.85, -0.48); wind.rotation.x = 0.88;
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.09, 0.92), vPaintM); roof.position.set(0, 1.11, 0.22);
      const roofCarbon = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.10, 0.86), vCarbonM); roofCarbon.position.set(0, 1.12, 0.22);
      const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.32, 1.02), vGlassM); sideGlass.position.set(0, 0.90, 0.24);
      const engineBay = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.16, 0.86), vGoldM); engineBay.position.set(0, 0.72, 1.08);
      const fastback = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.055, 1.04), vGlassM); fastback.position.set(0, 0.92, 1.14); fastback.rotation.x = 0.34;
      [-0.58, 0.58].forEach((px) => {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.08, 1.08), vPaintM); pillar.position.set(px, 0.93, 1.14); pillar.rotation.x = 0.34;
        g.add(pillar);
      });
      g.add(wind, roof, roofCarbon, sideGlass, engineBay, fastback);

      // Carbon GT rear wing, glowing LED taillight bar, multi-fin diffuser & quad chrome exhausts
      const deckRear = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.26, 0.44), vPaintM); deckRear.position.set(0, 0.58, 1.68);
      const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.075, 0.08), vTailM); tailBar.position.set(0, 0.62, 1.90);
      [-0.44, 0.44].forEach((px) => {
        const py = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.40, 0.20), vCarbonM); py.position.set(px, 0.88, 1.64); py.rotation.x = -0.18;
        g.add(py);
      });
      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.06, 0.32), vCarbonM); wing.position.set(0, 1.08, 1.72); wing.rotation.x = -0.16;
      [-0.94, 0.94].forEach((ex) => {
        const ep = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.22, 0.38), vPaintM); ep.position.set(ex, 1.08, 1.72);
        g.add(ep);
      });
      const diff = new THREE.Mesh(new THREE.BoxGeometry(1.70, 0.22, 0.22), vCarbonM); diff.position.set(0, 0.24, 1.84);
      [-0.58, -0.22, 0.22, 0.58].forEach((fx) => {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.20, 0.22), vGunM); fin.position.set(fx, 0.22, 1.92);
        g.add(fin);
      });
      [-0.44, -0.32, 0.32, 0.44].forEach((ex) => {
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.26, 10), chromeM); tip.rotation.x = Math.PI / 2; tip.position.set(ex, 0.32, 1.86);
        g.add(tip);
      });
      g.add(deckRear, tailBar, wing, diff);
      addFlame(-0.38, 0.32, 2.00, 0.66);
      addFlame(0.38, 0.32, 2.00, 0.66);
    }
  }
  g.userData.flames = flames;
  g.userData.wheels = wheels;
  return g;
}

function GarageVehiclePreview3D({ vehicleType, vehicleColor }) {
  const mountRef = useRef(null);
  useEffect(() => {
    const el = mountRef.current; if (!el) return;
    let renderer; try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    el.innerHTML = ''; el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
    const sizeUp = () => {
      const w = Math.max(180, el.clientWidth); const h = Math.max(130, el.clientHeight);
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
    };
    sizeUp(); const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sizeUp) : null; if (ro) ro.observe(el);

    scene.add(new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 1.35));
    const kl = new THREE.DirectionalLight(0xffffff, 1.35); kl.position.set(5, 8, 6); scene.add(kl);
    const rl = new THREE.DirectionalLight(0x38bdf8, 0.85); rl.position.set(-5, 4, -5); scene.add(rl);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.6, 0.25, 28), new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.45, roughness: 0.3 })); pad.position.y = -0.13; scene.add(pad);

    const colObj = VEHICLE_COLORS.find((c) => c.id === vehicleColor) || VEHICLE_COLORS[0];
    const veh = buildVehicleMesh(vehicleType, colObj.hex, false); scene.add(veh);

    let raf = 0; const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      veh.rotation.y = t * 0.85;
      camera.position.set(0, 2.4, 5.4); camera.lookAt(0, 0.75, 0);
      renderer.render(scene, camera);
    };
    tick();
    return () => { cancelAnimationFrame(raf); if (ro) ro.disconnect(); renderer.dispose(); };
  }, [vehicleType, vehicleColor]);
  return <div ref={mountRef} className="w-full h-full" />;
}

function trackCenterX(s) {
  if (s < 35) return 0;
  return Math.sin((s - 35) * 0.022) * 14 + Math.sin((s - 35) * 0.0085) * 8;
}
function trackSlopeDX(s) {
  if (s < 35) return 0;
  return Math.cos((s - 35) * 0.022) * 14 * 0.022 + Math.cos((s - 35) * 0.0085) * 8 * 0.0085;
}

function SpeedCircuitWorldGame({ child, language, soundEnabled, timeOverride, onFinish, onExit, onUpdateEquipped }) {
  const mountRef = useRef(null);
  const ctrlRef = useRef({ left: false, right: false, gas: false, brake: false, turbo: false });
  const zoomRef = useRef(1.0);
  const pausedRef = useRef(true);
  const modeRef = useRef('free');
  const eqRef = useRef(child.equipped);
  const childRef = useRef(child);
  const onFinishRef = useRef(onFinish);
  useEffect(() => { childRef.current = child; eqRef.current = child.equipped; onFinishRef.current = onFinish; }, [child, onFinish]);

  const [showGarage, setShowGarage] = useState(true);
  const [raceMode, setRaceMode] = useState('free');
  const [vType, setVType] = useState(child.equipped.vehicleType || 'f1');
  const [vCol, setVCol] = useState(child.equipped.vehicleColor || 'blue');
  const [hud, setHud] = useState({ speed: 0, nitro: 100, dist: 0, rank: 1, gates: 0, coins: 0, timeLeft: 120 });
  const [question, setQuestion] = useState(null);
  const [summary, setSummary] = useState(null);
  const apiRef = useRef(null);
  const qCbRef = useRef(null);

  useEffect(() => {
    const el = mountRef.current; if (!el) return;
    let renderer; try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    el.innerHTML = ''; el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const skyCtl = createSkyRig(scene, getSkyMood(timeOverride), { skyDist: 100, fogDensity: 0.0052, boostLight: 0.16 });
    const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 260);
    const sizeUp = () => {
      const w = Math.max(200, el.clientWidth); const h = Math.max(200, el.clientHeight);
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
    };
    sizeUp(); const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sizeUp) : null; if (ro) ro.observe(el);
    const detachZoom = attachPinchWheelZoom(el, zoomRef, 0.65, 1.5);

    const roadTex = makePatternTex('road'); roadTex.repeat.set(1, 2);
    const checkerTex = makePatternTex('checker');
    const grassTex = makePatternTex('grass'); grassTex.repeat.set(2, 2);

    // Checkered Start Gantry
    const gantry = new THREE.Group(); gantry.position.set(0, 0, -4);
    const gL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 6.2, 0.9), new THREE.MeshStandardMaterial({ color: 0x38bdf8 })); gL.position.set(-8.6, 3.1, 0);
    const gR = gL.clone(); gR.position.x = 8.6;
    const gTop = new THREE.Mesh(new THREE.BoxGeometry(18.2, 1.4, 0.9), new THREE.MeshStandardMaterial({ map: checkerTex })); gTop.position.set(0, 6.2, 0);
    gantry.add(gL, gR, gTop); scene.add(gantry);

    const segs = []; const gates = []; const coins = []; const propsAnim = [];
    const segLen = 10; const roadW = 16.5;
    let maxSpawnS = 0;

    const spawnTrackUpTo = (targetS) => {
      while (maxSpawnS < targetS) {
        const s = maxSpawnS;
        const cx = trackCenterX(s);
        const ang = -Math.atan(trackSlopeDX(s));
        const sg = new THREE.Group(); sg.position.set(cx, 0, -s); sg.rotation.y = ang;
        const deck = new THREE.Mesh(new THREE.BoxGeometry(roadW, 0.8, segLen + 1.2), new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.72 })); deck.position.y = -0.4;
        const curbM = new THREE.MeshStandardMaterial({ color: Math.floor(s / segLen) % 2 === 0 ? 0xfacc15 : 0x9333ea });
        const cL = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.72, segLen + 1.0), curbM); cL.position.set(-roadW * 0.5, 0.25, 0);
        const cR = cL.clone(); cR.position.x = roadW * 0.5;
        const dash = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 3.6), new THREE.MeshBasicMaterial({ color: 0x38bdf8 })); dash.position.set(-2.6, 0.04, 0);
        const dashR = dash.clone(); dashR.position.x = 2.6;
        sg.add(deck, cL, cR, dash, dashR);

        // Street lamps + rainbow neon tunnel arches + rich scenery side islands
        const idx = Math.floor(s / segLen);
        if (idx % 4 === 0) {
          const l1 = makeLantern(0x38bdf8, 0.82, 3.8); l1.position.set(-roadW * 0.52, 0.2, 0);
          const l2 = makeLantern(0xf472b6, 0.82, 3.8); l2.position.set(roadW * 0.52, 0.2, 0);
          sg.add(l1, l2);
        }
        if (idx > 0 && idx % 6 === 0) {
          const colors = [0x38bdf8, 0xc084fc, 0xf472b6];
          colors.forEach((col, ri) => {
            const arc = new THREE.Mesh(new THREE.TorusGeometry(8.1 + ri * 0.52, 0.28, 8, 28, Math.PI), new THREE.MeshBasicMaterial({ color: col }));
            arc.position.set(0, 0, 0); sg.add(arc);
          });
        }
        if (idx > 0 && idx % 10 === 0) {
          const beam = new THREE.Mesh(new THREE.BoxGeometry(roadW, 0.7, 0.7), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.45 })); beam.position.set(0, 5.2, 0);
          const energy = new THREE.Mesh(new THREE.PlaneGeometry(roadW - 1.5, 4.8), new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.24, side: THREE.DoubleSide })); energy.position.set(0, 2.4, 0);
          sg.add(beam, energy);
          gates.push({ s, energy, passed: false });
        }
        if (idx % 3 === 0) {
          const side = idx % 6 === 0 ? -1 : 1;
          const ig = new THREE.Group(); ig.position.set(side * 19.5, -0.5, 0);
          const itop = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.9, 10.5), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.88 }));
          const ibase = new THREE.Mesh(new THREE.BoxGeometry(9.6, 2.5, 9.6), new THREE.MeshStandardMaterial({ color: 0x5c3a21 })); ibase.position.y = -1.65;
          ig.add(itop, ibase);
          const mod = idx % 9;
          if (mod === 0) { const wm = makeWindmill(0.95); wm.position.y = 0.45; ig.add(wm); propsAnim.push({ kind: 'wm', obj: wm }); }
          else if (mod === 3) { const fw = makeFerrisWheel(0.85); fw.position.y = 0.45; ig.add(fw); propsAnim.push({ kind: 'fw', obj: fw }); }
          else { const hs = makeHouse(side > 0 ? 0xef4444 : 0x3b82f6, 0xfef3c7, 0.95); hs.position.y = 0.45; ig.add(hs); }
          const tr = makeVoxelTree(idx % 2 === 0 ? 'pine' : 'sakura', 1.0); tr.position.set(3.2 * -side, 0.45, 2.4); ig.add(tr);
          sg.add(ig);
        }
        if (idx > 0 && idx % 5 === 0) {
          const lane = ((idx % 3) - 1) * 4.0;
          const cn = makeGlossyCoin(0.75); cn.position.set(cx + lane, 1.35, -s); scene.add(cn);
          coins.push({ s, lane, mesh: cn, got: false });
        }

        scene.add(sg); segs.push({ s, g: sg });
        maxSpawnS += segLen;
      }
      // Trim distant old segments for smooth iPad FPS
      while (segs.length > 52) { const old = segs.shift(); scene.remove(old.g); }
    };

    const st = { s: 4, lane: 0, speed: 0, nitro: 100, gates: 0, coins: 0, timeLeft: 120, answered: 0, correct: 0, ended: false };
    const colHexOf = (cid) => (VEHICLE_COLORS.find((c) => c.id === cid) || VEHICLE_COLORS[0]).hex;

    const playerGroup = new THREE.Group(); scene.add(playerGroup);
    let playerVeh = buildVehicleMesh(eqRef.current.vehicleType || 'f1', colHexOf(eqRef.current.vehicleColor), true);
    playerGroup.add(playerVeh);

    const rivals = [
      { name: 'Nova', s: 12, lane: -4.2, spd: 28, mesh: buildVehicleMesh('car', 0x06b6d4, true) },
      { name: 'Blaze', s: 16, lane: 3.8, spd: 32, mesh: buildVehicleMesh('f1', 0xef4444, true) },
      { name: 'Turbo', s: 20, lane: 0.4, spd: 26, mesh: buildVehicleMesh('truck', 0x10b981, true) },
      { name: 'Vex', s: 24, lane: -2.0, spd: 30, mesh: buildVehicleMesh('motor', 0xfacc15, true) }
    ];
    rivals.forEach((rv) => {
      const tag = makeTextBanner(rv.name, '#0F172A', '#38BDF8');
      tag.position.set(0, 2.75, 0); tag.scale.set(2.2, 0.52, 1); rv.mesh.add(tag);
      scene.add(rv.mesh);
    });

    spawnTrackUpTo(260);

    // Spark particles behind exhaust
    const sparks = [];
    const spGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(spGeo, new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.85 }));
      m.visible = false; scene.add(m); sparks.push({ m, life: 0, vx: 0, vy: 0, vz: 0 });
    }
    let spIdx = 0;

    apiRef.current = {
      rebuildVehicle(typeId, colorId) {
        playerGroup.remove(playerVeh);
        playerVeh = buildVehicleMesh(typeId, colHexOf(colorId), true);
        playerGroup.add(playerVeh);
      },
      startMode(m) {
        modeRef.current = m; st.timeLeft = 120; st.ended = false;
        pausedRef.current = false; setShowGarage(false);
      },
      endRaceNow() {
        pausedRef.current = true; st.ended = true;
        const ahead = rivals.filter((rv) => rv.s > st.s).length;
        const rank = 1 + ahead;
        const xp = 25 + st.gates * 15 + (rank === 1 ? 45 : 20);
        const cg = 15 + st.coins + (rank === 1 ? 40 : 15);
        const gems = rank === 1 ? 3 : rank <= 3 ? 2 : 1;
        setSummary({ isTimeRace: modeRef.current === 'time', rank, dist: Math.round(st.s), gates: st.gates, coins: cg, xp, gems, answered: st.answered, correct: st.correct, stars: rank === 1 ? 3 : rank <= 3 ? 2 : 1 });
      }
    };

    const onKD = (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') ctrlRef.current.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') ctrlRef.current.right = true;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') ctrlRef.current.gas = true;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') ctrlRef.current.brake = true;
      if (e.code === 'ShiftLeft' || e.code === 'Space') ctrlRef.current.turbo = true;
    };
    const onKU = (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') ctrlRef.current.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') ctrlRef.current.right = false;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') ctrlRef.current.gas = false;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') ctrlRef.current.brake = false;
      if (e.code === 'ShiftLeft' || e.code === 'Space') ctrlRef.current.turbo = false;
    };
    window.addEventListener('keydown', onKD); window.addEventListener('keyup', onKU);

    let raf = 0; const clock = new THREE.Clock(); let hudTick = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta()); const t = clock.getElapsedTime();
      propsAnim.forEach((p) => {
        if (p.kind === 'wm' && p.obj.userData.blades) p.obj.userData.blades.rotation.z -= dt * 1.4;
        if (p.kind === 'fw' && p.obj.userData.wheel) p.obj.userData.wheel.rotation.z += dt * 0.5;
      });
      coins.forEach((c) => { if (!c.got) c.mesh.rotation.y += dt * 2.5; });

      if (!pausedRef.current && !st.ended) {
        const c = ctrlRef.current;
        const usingTurbo = c.turbo && st.nitro > 4;
        const maxSpd = usingTurbo ? 56 : 36;
        if (c.gas || usingTurbo) st.speed += (usingTurbo ? 42 : 24) * dt;
        else if (c.brake) st.speed -= 42 * dt;
        else st.speed -= 10 * dt;
        st.speed = Math.max(0, Math.min(maxSpd, st.speed));
        if (usingTurbo) st.nitro = Math.max(0, st.nitro - 28 * dt);
        else st.nitro = Math.min(100, st.nitro + 4 * dt);

        if (c.left) st.lane -= 12 * dt;
        if (c.right) st.lane += 12 * dt;
        st.lane = Math.max(-6.2, Math.min(6.2, st.lane));
        st.s += st.speed * dt;

        // Time Race strictly counts down 2:00 -> 0:00
        if (modeRef.current === 'time') {
          st.timeLeft = Math.max(0, st.timeLeft - dt);
          if (st.timeLeft <= 0) apiRef.current.endRaceNow();
        }

        // AI Rivals keep competitive close to player
        rivals.forEach((rv, idx) => {
          const targetSpd = 24 + (idx % 3) * 3.2 + Math.sin(t * 0.6 + idx) * 3.0;
          rv.s += targetSpd * dt;
          if (rv.s < st.s - 35) rv.s = st.s + 22 + idx * 4;
          const rx = trackCenterX(rv.s) + rv.lane;
          rv.mesh.position.set(rx, 0, -rv.s);
          rv.mesh.rotation.y = -Math.atan(trackSlopeDX(rv.s));
          animateExhaustFlames(rv.mesh.userData.flames, t + idx, 0.72, false);
          if (rv.mesh.userData.wheels) {
            rv.mesh.userData.wheels.forEach((wh) => { wh.rotation.x -= targetSpd * dt * 2.2; });
          }
        });

        // Math Gates (+12 Coins & +25% Nitro — never extends Time Race clock!)
        for (let i = 0; i < gates.length; i++) {
          const gt = gates[i];
          if (!gt.passed && st.s >= gt.s) {
            gt.passed = true; gt.energy.visible = false; pausedRef.current = true;
            qCbRef.current = (ok) => {
              st.answered += 1; st.gates += 1;
              if (ok) { st.correct += 1; st.coins += 12; st.nitro = Math.min(100, st.nitro + 25); SoundFX.good(soundEnabled); }
              setQuestion(null); pausedRef.current = false;
            };
            setQuestion(DynamicQuestionEngine.generateQuestion({ tables: childRef.current.tables, difficulty: childRef.current.difficulty, type: 'standard', language }));
            break;
          }
        }

        if (maxSpawnS < st.s + 200) spawnTrackUpTo(st.s + 250);

        // Emit exhaust sparks when driving
        if (st.speed > 5 && playerVeh.userData.flames && playerVeh.userData.flames.length > 0 && Math.random() < 0.65) {
          const sp = sparks[spIdx % sparks.length]; spIdx += 1;
          const srcF = playerVeh.userData.flames[0];
          const wp = new THREE.Vector3(); srcF.getWorldPosition(wp);
          sp.m.position.copy(wp); sp.m.material.color.setHex(usingTurbo ? 0x38bdf8 : 0xfde047);
          sp.m.visible = true; sp.life = 0.35; sp.vx = (Math.random() - 0.5) * 1.4; sp.vy = 0.6 + Math.random(); sp.vz = 5 + Math.random() * 3;
        }
      }

      sparks.forEach((sp) => {
        if (sp.life > 0) {
          sp.life -= dt; sp.m.position.x += sp.vx * dt; sp.m.position.y += sp.vy * dt; sp.m.position.z += sp.vz * dt;
          if (sp.life <= 0) sp.m.visible = false;
        }
      });

      const px = trackCenterX(st.s) + st.lane;
      const pAng = -Math.atan(trackSlopeDX(st.s));
      playerGroup.position.set(px, 0, -st.s);
      playerGroup.rotation.y = pAng;
      animateExhaustFlames(playerVeh.userData.flames, t, st.speed / 36, ctrlRef.current.turbo && st.nitro > 4);
      if (playerVeh.userData.wheels) {
        playerVeh.userData.wheels.forEach((wh) => { wh.rotation.x -= st.speed * dt * 2.2; });
      }

      camera.position.lerp(new THREE.Vector3(px - Math.sin(pAng) * (9.5 / zoomRef.current), 4.6 / zoomRef.current + 0.8, -st.s + Math.cos(pAng) * (10.5 / zoomRef.current)), 0.16);
      camera.lookAt(trackCenterX(st.s + 14) + st.lane * 0.4, 1.4, -st.s - 14);
      skyCtl.update(dt, t, px, -st.s);
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf); if (ro) ro.disconnect(); detachZoom();
      window.removeEventListener('keydown', onKD); window.removeEventListener('keyup', onKU);
      renderer.dispose();
    };
  }, [language, soundEnabled, timeOverride]);

  const mm = Math.floor(hud.timeLeft / 60); const ss = String(hud.timeLeft % 60).padStart(2, '0');
  const applyGaragePick = (nextType, nextCol) => {
    setVType(nextType); setVCol(nextCol);
    if (onUpdateEquipped) onUpdateEquipped({ vehicleType: nextType, vehicleColor: nextCol });
    if (apiRef.current) apiRef.current.rebuildVehicle(nextType, nextCol);
  };
  const holdCtrl = (key) => ({
    onMouseDown: () => { ctrlRef.current[key] = true; },
    onMouseUp: () => { ctrlRef.current[key] = false; },
    onMouseLeave: () => { ctrlRef.current[key] = false; },
    onTouchStart: (e) => { e.preventDefault(); ctrlRef.current[key] = true; },
    onTouchEnd: (e) => { e.preventDefault(); ctrlRef.current[key] = false; },
    onTouchCancel: () => { ctrlRef.current[key] = false; }
  });

  return (
    <div className="fixed inset-0 z-40 bg-[#0D224E] overflow-hidden">
      <div ref={mountRef} className="w-full h-full sk-touch-none" />
      <div className="absolute top-2.5 left-2.5 right-2.5 sm:top-3 sm:left-3 sm:right-3 z-20 flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-2 pointer-events-none">
        <div className="pointer-events-auto sk-glass-dark rounded-2xl px-2.5 py-1.5 sm:px-3 text-[11px] sm:text-xs font-bold leading-snug max-w-full sm:max-w-[60%]">
          <div className="flex items-center flex-wrap gap-1.5 sm:gap-2">
            <span className="px-2 py-0.5 rounded-full bg-[#9333EA] text-[10px]">{raceMode === 'time' ? ('TIME ' + mm + ':' + ss) : 'FREE PLAY ∞'}</span>
            <span className="px-2 py-0.5 rounded-full bg-[#2563EB] text-[10px]">#{hud.rank}/5</span>
            <span className="text-[#FEF08A]">{hud.dist}m</span>
          </div>
          <div className="text-[10px] text-sky-100 mt-0.5">{hud.speed} km/h • Nitro {hud.nitro}% • Gates {hud.gates}</div>
        </div>
        <div className="pointer-events-auto flex items-center gap-1.5 flex-wrap sm:justify-end shrink-0">
          <button type="button" onClick={() => { pausedRef.current = true; setShowGarage(true); }} className="sk-candy-btn sk-candy-gold px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs">Garage</button>
          <button type="button" onClick={() => apiRef.current && apiRef.current.endRaceNow()} className="sk-candy-btn sk-candy-green px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs">Bank</button>
        </div>
      </div>
      <div className="absolute bottom-6 left-3 sm:left-4 z-20 flex items-center gap-1.5 sm:gap-2.5">
        <button type="button" {...holdCtrl('left')} className="sk-action-orb w-12 h-12 sm:w-16 sm:h-16 text-base sm:text-lg" style={{ background: 'linear-gradient(180deg,#60A5FA 0%,#2563EB 100%)', boxShadow: '0 5px 0 #1E3A8A' }}>◀</button>
        <button type="button" {...holdCtrl('right')} className="sk-action-orb w-12 h-12 sm:w-16 sm:h-16 text-base sm:text-lg" style={{ background: 'linear-gradient(180deg,#60A5FA 0%,#2563EB 100%)', boxShadow: '0 5px 0 #1E3A8A' }}>▶</button>
      </div>
      <div className="absolute bottom-6 right-3 sm:right-4 z-20 flex items-end gap-1.5 sm:gap-2">
        <button type="button" {...holdCtrl('brake')} className="sk-action-orb w-12 h-12 sm:w-[3.75rem] sm:h-[3.75rem] text-[8px] sm:text-[10px]" style={{ background: 'linear-gradient(180deg,#FB7185 0%,#DC2626 100%)', boxShadow: '0 5px 0 #7F1D1D' }}>BRAKE</button>
        <button type="button" {...holdCtrl('gas')} className="sk-action-orb w-16 h-16 sm:w-20 sm:h-20 text-[11px] sm:text-xs" style={{ background: 'linear-gradient(180deg,#86EFAC 0%,#16A34A 100%)', boxShadow: '0 6px 0 #14532D' }}>GAS</button>
        <button type="button" {...holdCtrl('turbo')} className="sk-action-orb w-12 h-12 sm:w-16 sm:h-16 text-[8px] sm:text-[10px]" style={{ background: 'linear-gradient(180deg,#FEF08A 0%,#F59E0B 100%)', boxShadow: '0 5px 0 #92400E', color: '#451A03' }}><SvgIcon name="bolt" className="w-3.5 h-3.5 sm:w-4 sm:h-4" /><span>TURBO</span></button>
      </div>
      {showGarage && (
        <GameModalShell ribbon="SPEED GARAGE 3D" ribbonColor="sk-ribbon-purple" onClose={() => { setShowGarage(false); pausedRef.current = false; }} maxWidth="max-w-md">
          <div className="space-y-3">
            <div className="h-36 rounded-2xl border-2 border-[#60A5FA] overflow-hidden" style={{ background: 'linear-gradient(180deg,#0F2353 0%,#1E3A8A 100%)' }}>
              <GarageVehiclePreview3D vehicleType={vType} vehicleColor={vCol} />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase text-[#7C4A12] mb-1">Vehicle Type</div>
              <div className="grid grid-cols-3 gap-1.5">
                {VEHICLE_TYPES.map((vt) => (<button key={vt.id} type="button" onClick={() => applyGaragePick(vt.id, vCol)} className={'sk-candy-btn py-1.5 text-xs ' + (vType === vt.id ? 'sk-candy-gold' : 'sk-candy-blue')}>{vt.label}</button>))}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase text-[#7C4A12] mb-1">Paint Color</div>
              <div className="flex flex-wrap gap-2">
                {VEHICLE_COLORS.map((vc) => (<button key={vc.id} type="button" onClick={() => applyGaragePick(vType, vc.id)} className={'w-7 h-7 rounded-full border-2 ' + (vCol === vc.id ? 'border-[#0F172A] scale-115' : 'border-white')} style={{ background: vc.dot }} title={vc.label} />))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button type="button" onClick={() => { setRaceMode('free'); apiRef.current && apiRef.current.startMode('free'); }} className="sk-candy-btn sk-candy-green py-2.5 text-xs">Free Play ∞</button>
              <button type="button" onClick={() => { setRaceMode('time'); apiRef.current && apiRef.current.startMode('time'); }} className="sk-candy-btn sk-candy-red py-2.5 text-xs">Time Race (2:00)</button>
            </div>
          </div>
        </GameModalShell>
      )}
      {question && <GameQuestionPopup theme="purple" badge="SPEED GATE" title={language === 'bm' ? 'Jawapan betul: +12 Syiling & +25% Nitro!' : 'Correct gives +12 Coins & +25% Nitro!'} question={question} language={language} soundEnabled={soundEnabled} onAnswer={(ok) => { if (qCbRef.current) qCbRef.current(ok); }} />}
      {summary && <WorldSummaryModal headingLeft={summary.isTimeRace ? 'Game' : 'Race'} headingRight={summary.isTimeRace ? 'Over!' : 'Banked!'} ribbonText={'RANK #' + summary.rank + '/5'} ribbonColor={summary.rank === 1 ? 'sk-ribbon-gold' : 'sk-ribbon-purple'} title={'Speed Circuit • ' + summary.dist + 'm • ' + summary.gates + ' Gates'} language={language} starsEarned={summary.stars} stats={[{ label: 'Place', value: '#' + summary.rank + '/5', icon: 'trophy' }, { label: '+XP', value: '+' + summary.xp, icon: 'bolt' }, { label: '+Coins', value: '+' + summary.coins, icon: 'coin' }, { label: '+Diamonds', value: '+' + summary.gems, icon: 'gem' }]} onDone={() => { onFinishRef.current('speed', summary.xp, summary.coins, summary.gems, summary.answered, summary.correct, 'Speed Circuit #' + summary.rank + '/5 (' + summary.dist + 'm)'); onExit(); }} />}
    </div>
  );
}

/* =========================================================================
   WORLD 5: PET PARADISE ∞ (Endless Parks, Trampoline Playground, Koi Ponds & Pet House Storage!)
   ========================================================================= */
function PetParadiseWorldGame({ child, language, soundEnabled, timeOverride, onFinish, onExit }) {
  const mountRef = useRef(null);
  const joyRef = useRef({ x: 0, y: 0 });
  const jumpRef = useRef(false);
  const zoomRef = useRef(1.0);
  const pausedRef = useRef(false);
  const childRef = useRef(child);
  const onFinishRef = useRef(onFinish);
  useEffect(() => { childRef.current = child; onFinishRef.current = onFinish; }, [child, onFinish]);

  const [hud, setHud] = useState({ rescued: 0, following: 0, housed: 0, coins: 0, gems: 0, note: '' });
  const [nearWild, setNearWild] = useState(null);
  const [nearHouse, setNearHouse] = useState(null);
  const [houseModal, setHouseModal] = useState(null);
  const [question, setQuestion] = useState(null);
  const [summary, setSummary] = useState(null);
  const apiRef = useRef(null);
  const qCbRef = useRef(null);
  const savedRef = useRef({ xp: 0, coins: 0, gems: 0, answered: 0, correct: 0 });

  const flash = useCallback((t) => { setHud((h) => ({ ...h, note: t })); setTimeout(() => setHud((h) => (h.note === t ? { ...h, note: '' } : h)), 2200); }, []);

  useEffect(() => {
    const el = mountRef.current; if (!el) return;
    let renderer; try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = true;
    el.innerHTML = ''; el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const skyCtl = createSkyRig(scene, getSkyMood(timeOverride), { skyDist: 92, fogDensity: 0.0055, boostLight: 0.14 });
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 220);
    const sizeUp = () => {
      const w = Math.max(200, el.clientWidth); const h = Math.max(200, el.clientHeight);
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
    };
    sizeUp(); const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sizeUp) : null; if (ro) ro.observe(el);
    const detachZoom = attachPinchWheelZoom(el, zoomRef, 0.65, 1.55);

    const grassTex = makePatternTex('grass'); grassTex.repeat.set(42, 42);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(360, 360), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.9 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

    const parkTex = makePatternTex('parkPath'); parkTex.repeat.set(1, 24);
    const pathZ = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 160), new THREE.MeshStandardMaterial({ map: parkTex })); pathZ.rotation.x = -Math.PI / 2; pathZ.position.set(0, 0.02, -25); scene.add(pathZ);

    const wildSpecies = ['dog', 'lion', 'mouse', 'cat', 'rabbit', 'tiger', 'elephant'];
    const wildNames = ['Bobi', 'Leo', 'Momo', 'Neko', 'Pipi', 'Tora', 'Dumbo'];
    const pets = [];
    const houses = [];
    const playgrounds = [];
    const ponds = [];
    const chunks = new Set();
    let petCounter = 0; let houseCounter = 0;

    const addHouse = (x, z, roofHex, wallHex) => {
      const hid = 'house_' + (houseCounter++);
      const ph = makePetHouse(roofHex, wallHex, 1.05); ph.position.set(x, 0, z); scene.add(ph);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.14, 8, 22), new THREE.MeshBasicMaterial({ color: 0x4ade80 }));
      ring.rotation.x = Math.PI / 2; ring.position.set(x, 0.08, z + 3.2); scene.add(ring);
      houses.push({ id: hid, name: 'Pet House #' + houseCounter, x, z, ringX: x, ringZ: z + 3.2, stored: [] });
    };

    const spawnWildPet = (x, z) => {
      const idx = petCounter++;
      const species = wildSpecies[idx % wildSpecies.length];
      const name = wildNames[idx % wildNames.length];
      const rig = buildSharedBlockyAvatarRig({ character: species }, { hideCompanion: true });
      rig.position.set(x, 0, z);
      const tag = makeTextBanner(name, '#065F46', '#4ADE80'); tag.position.set(0, 2.35, 0); tag.scale.set(2.2, 0.52, 1); rig.add(tag);
      scene.add(rig);
      pets.push({ id: 'pet_' + idx, name, species, rig, x, z, state: 'wild', houseId: null, housedEver: false });
    };

    const ensureChunks = (px, pz) => {
      const cx = Math.floor(px / 36); const cz = Math.floor(pz / 36);
      for (let ox = -1; ox <= 1; ox++) {
        for (let oz = -1; oz <= 1; oz++) {
          const key = (cx + ox) + '_' + (cz + oz);
          if (chunks.has(key)) continue;
          chunks.add(key);
          const bx = (cx + ox) * 36; const bz = (cz + oz) * 36;

          const pg = makePlaygroundSet(); pg.group.position.set(bx - 8.5, 0, bz - 5); scene.add(pg.group);
          playgrounds.push({ ...pg, trampX: bx - 8.5 + pg.trampLocal.x, trampZ: bz - 5 + pg.trampLocal.z });

          const koi = makeFishPond(3.5, true); koi.position.set(bx + 8.5, 0, bz - 7.5); scene.add(koi); ponds.push(koi);

          addHouse(bx - 9, bz + 8, 0xf59e0b, 0xfffbeb);
          addHouse(bx + 9, bz + 8, 0xec4899, 0xfdf2f8);

          const fb = makeFlowerBed(4.2, 2.0, Math.abs(cx + cz)); fb.position.set(bx + 7.5, 0, bz + 1.5); scene.add(fb);
          const bn = makeParkBench(1.0); bn.position.set(bx - 3.5, 0, bz + 3.0); bn.rotation.y = Math.PI / 2; scene.add(bn);
          const lp = makeLantern(0xfde047, 0.8, 2.8); lp.position.set(bx + 2.8, 0, bz + 2.5); scene.add(lp); // clean offset from trampoline!
          const t1 = makeVoxelTree('sakura', 1.05); t1.position.set(bx - 13, 0, bz - 1);
          const t2 = makeVoxelTree('pine', 1.0); t2.position.set(bx + 13, 0, bz - 2);
          scene.add(t1, t2);

          spawnWildPet(bx - 3.0, bz - 11.5);
          spawnWildPet(bx + 4.0, bz - 3.5);
        }
      }
    };

    const st = { px: 0, py: 0, pz: 4, vy: 0, grounded: true, coins: 0, gems: 0, answered: 0, correct: 0 };
    ensureChunks(0, 0);

    const avatar = buildSharedBlockyAvatarRig(childRef.current.equipped, { companionLevels: childRef.current.companionLevels });
    scene.add(avatar);

    const syncCounts = () => {
      const rescued = pets.filter((p) => p.state !== 'wild').length;
      const following = pets.filter((p) => p.state === 'follow').length;
      const housed = pets.filter((p) => p.state === 'housed').length;
      setHud((h) => ({ ...h, rescued, following, housed, coins: st.coins, gems: st.gems }));
    };

    apiRef.current = {
      rescue(petId) {
        const p = pets.find((x) => x.id === petId);
        if (!p || p.state !== 'wild') return;
        pausedRef.current = true;
        qCbRef.current = (ok) => {
          st.answered += 1;
          if (ok) { st.correct += 1; p.state = 'follow'; st.coins += 12; SoundFX.good(soundEnabled); flash(p.name + (language === 'bm' ? ' ikut pasukan anda!' : ' joined your squad!')); }
          syncCounts(); setQuestion(null); pausedRef.current = false;
        };
        setQuestion(DynamicQuestionEngine.generateQuestion({ tables: childRef.current.tables, difficulty: childRef.current.difficulty, type: 'standard', language }));
      },
      storeOne(houseId, petId) {
        const h = houses.find((x) => x.id === houseId); const p = pets.find((x) => x.id === petId);
        if (!h || !p) return;
        p.state = 'housed'; p.houseId = h.id;
        const slot = h.stored.length;
        if (!h.stored.includes(p.id)) h.stored.push(p.id);
        p.x = h.x + ((slot % 3) - 1) * 1.6; p.z = h.z + 2.8 + Math.floor(slot / 3) * 1.4;
        p.rig.position.set(p.x, 0, p.z);
        if (!p.housedEver) {
          p.housedEver = true; st.coins += 20; SoundFX.coin(soundEnabled);
          const totalEver = pets.filter((x) => x.housedEver).length;
          if (totalEver % 3 === 0) { st.coins += 50; st.gems += 1; flash('SANCTUARY TIER! +50C • +1G!'); }
          else flash(p.name + ' housed! +20C');
        }
        syncCounts(); setHouseModal({ house: h, following: pets.filter((x) => x.state === 'follow'), stored: pets.filter((x) => x.houseId === h.id && x.state === 'housed') });
      },
      storeAll(houseId) {
        const fol = pets.filter((x) => x.state === 'follow');
        fol.forEach((p) => apiRef.current.storeOne(houseId, p.id));
      },
      takeOut(houseId, petId) {
        const h = houses.find((x) => x.id === houseId); const p = pets.find((x) => x.id === petId);
        if (!h || !p) return;
        p.state = 'follow'; p.houseId = null; h.stored = h.stored.filter((id) => id !== petId);
        syncCounts(); setHouseModal({ house: h, following: pets.filter((x) => x.state === 'follow'), stored: pets.filter((x) => x.houseId === h.id && x.state === 'housed') });
      },
      openHouse(houseId) {
        const h = houses.find((x) => x.id === houseId); if (!h) return;
        pausedRef.current = true;
        setHouseModal({ house: h, following: pets.filter((x) => x.state === 'follow'), stored: pets.filter((x) => x.houseId === h.id && x.state === 'housed') });
      },
      snap() {
        return {
          rescued: pets.filter((p) => p.state !== 'wild').length,
          housed: pets.filter((p) => p.state === 'housed').length,
          coins: st.coins, gems: st.gems, answered: st.answered, correct: st.correct
        };
      }
    };

    const keys = {};
    const onKD = (e) => { keys[e.code] = true; if (e.code === 'Space') jumpRef.current = true; };
    const onKU = (e) => { keys[e.code] = false; };
    window.addEventListener('keydown', onKD); window.addEventListener('keyup', onKU);

    let raf = 0; const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta()); const t = clock.getElapsedTime();

      playgrounds.forEach((pg) => {
        if (pg.sw1) pg.sw1.rotation.x = Math.sin(t * 2.2) * 0.42;
        if (pg.sw2) pg.sw2.rotation.x = -Math.sin(t * 2.2) * 0.42;
        if (pg.plank) pg.plank.rotation.z = Math.sin(t * 1.8) * 0.16;
      });
      ponds.forEach((pd) => {
        if (!pd.userData.fish) return;
        pd.userData.fish.forEach((f) => {
          const a = t * f.speed + f.phase;
          f.group.position.set(Math.cos(a) * f.r, 0.14, Math.sin(a) * f.r);
          f.group.rotation.y = -a;
          if (f.tail) f.tail.rotation.y = Math.sin(t * 11 + f.phase) * 0.42;
        });
      });

      if (!pausedRef.current) {
        let jx = joyRef.current.x; let jy = joyRef.current.y;
        if (keys.ArrowLeft || keys.KeyA) jx -= 1;
        if (keys.ArrowRight || keys.KeyD) jx += 1;
        if (keys.ArrowUp || keys.KeyW) jy -= 1;
        if (keys.ArrowDown || keys.KeyS) jy += 1;
        const mag = Math.hypot(jx, jy);
        if (mag > 1) { jx /= mag; jy /= mag; }
        st.px += jx * 8.6 * dt; st.pz += jy * 8.6 * dt;

        // Bouncy green playground trampolines
        playgrounds.forEach((pg) => {
          if (Math.hypot(st.px - pg.trampX, st.pz - pg.trampZ) < 1.35 && st.py < 0.7) {
            st.vy = 13.5; st.grounded = false; SoundFX.jump(soundEnabled);
          }
        });

        if (jumpRef.current && st.grounded) { st.vy = 9.8; st.grounded = false; SoundFX.jump(soundEnabled); }
        jumpRef.current = false;
        st.vy -= 24 * dt; st.py += st.vy * dt;
        if (st.py <= 0) { st.py = 0; st.vy = 0; st.grounded = true; }

        ensureChunks(st.px, st.pz);

        // Following squad trail
        const fol = pets.filter((p) => p.state === 'follow');
        fol.forEach((p, idx) => {
          const tx = idx === 0 ? st.px - 1.6 : fol[idx - 1].x - 1.3;
          const tz = idx === 0 ? st.pz + 1.4 : fol[idx - 1].z + 1.1;
          const dx = tx - p.x; const dz = tz - p.z;
          const d = Math.hypot(dx, dz);
          if (d > 0.4) {
            p.x += dx * Math.min(1, dt * 4.5); p.z += dz * Math.min(1, dt * 4.5);
            p.rig.rotation.y = Math.atan2(-dx, -dz);
            animateAvatarRig(p.rig, 5, t + idx);
          } else animateAvatarRig(p.rig, 0, t + idx);
          p.rig.position.set(p.x, 0, p.z);
        });

        const wNear = pets.find((p) => p.state === 'wild' && Math.hypot(st.px - p.x, st.pz - p.z) < 3.6);
        setNearWild(wNear ? { id: wNear.id, name: wNear.name } : null);
        const hNear = houses.find((h) => Math.hypot(st.px - h.ringX, st.pz - h.ringZ) < 2.6);
        setNearHouse(hNear ? { id: hNear.id, name: hNear.name } : null);

        if (mag > 0.1) avatar.rotation.y = Math.atan2(-jx, -jy);
        avatar.position.set(st.px, st.py, st.pz);
        animateAvatarRig(avatar, mag * 6, t);
      }

      camera.position.lerp(new THREE.Vector3(st.px, st.py + 8.5 / zoomRef.current, st.pz + 13.5 / zoomRef.current), 0.12);
      camera.lookAt(st.px, 1.0, st.pz - 3.5);
      skyCtl.update(dt, t, st.px, st.pz);
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf); if (ro) ro.disconnect(); detachZoom();
      window.removeEventListener('keydown', onKD); window.removeEventListener('keyup', onKU);
      renderer.dispose();
    };
  }, [language, soundEnabled, timeOverride, flash]);

  const computeDelta = () => {
    const s = apiRef.current ? apiRef.current.snap() : { rescued: hud.rescued, housed: hud.housed, coins: hud.coins, gems: hud.gems, answered: 0, correct: 0 };
    const hasProgress = s.rescued > 0 || s.housed > 0 || s.coins > 0 || s.gems > 0 || s.answered > 0;
    const xpTot = hasProgress ? (20 + s.rescued * 18 + s.housed * 12) : 0;
    const coinTot = hasProgress ? (10 + s.coins) : 0;
    const gemTot = hasProgress ? Math.max(1, s.gems) : 0;
    const prev = savedRef.current;
    return {
      s,
      dXp: Math.max(0, xpTot - prev.xp),
      dCoins: Math.max(0, coinTot - prev.coins),
      dGems: Math.max(0, gemTot - prev.gems),
      dAns: Math.max(0, s.answered - prev.answered),
      dCor: Math.max(0, s.correct - prev.correct),
      totals: { xp: Math.max(prev.xp, xpTot), coins: Math.max(prev.coins, coinTot), gems: Math.max(prev.gems, gemTot), answered: Math.max(prev.answered, s.answered), correct: Math.max(prev.correct, s.correct) }
    };
  };

  const saveNow = () => {
    const d = computeDelta();
    if (d.dXp > 0 || d.dCoins > 0 || d.dGems > 0) {
      onFinishRef.current('pet', d.dXp, d.dCoins, d.dGems, d.dAns, d.dCor, 'Pet Paradise: ' + d.s.rescued + ' Rescued, ' + d.s.housed + ' Housed');
      savedRef.current = d.totals;
      SoundFX.good(soundEnabled);
      flash(language === 'bm' ? 'Kemajuan disimpan!' : 'Progress saved!');
    } else {
      SoundFX.click(soundEnabled);
      flash(language === 'bm' ? 'Sudah disimpan!' : 'Already saved!');
    }
  };

  const backToMainMenu = () => {
    const d = computeDelta();
    if (d.dXp > 0 || d.dCoins > 0 || d.dGems > 0) {
      pausedRef.current = true;
      setSummary({ xp: d.dXp, coins: d.dCoins, gems: d.dGems, rescued: d.s.rescued, housed: d.s.housed, answered: d.dAns, correct: d.dCor, totals: d.totals, stars: d.s.housed >= 3 ? 3 : d.s.rescued >= 2 ? 2 : 1 });
    } else {
      onExit();
    }
  };

  return (
    <div className="fixed inset-0 z-40 bg-[#0D224E] overflow-hidden">
      <div ref={mountRef} className="w-full h-full sk-touch-none" />
      <div className="absolute top-2.5 left-2.5 right-2.5 sm:top-3 sm:left-3 sm:right-3 z-20 flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-2 pointer-events-none">
        <div className="pointer-events-auto sk-glass-dark rounded-2xl px-2.5 py-1.5 sm:px-3 text-[11px] sm:text-xs font-bold leading-snug max-w-full sm:max-w-[58%]">
          <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5"><span className="px-2 py-0.5 rounded-full bg-[#10B981] text-[10px]">PET PARADISE ∞</span><span className="text-[#FEF08A]">Rescued: {hud.rescued} • Housed: {hud.housed}</span></div>
          <div className="text-[10px] text-sky-100 mt-0.5">Following: {hud.following} • {language === 'bm' ? 'Simpan haiwan di gelang hijau Pet House!' : 'Walk to any Pet House green ring to store pets!'}</div>
        </div>
        <div className="pointer-events-auto flex items-center gap-1.5 flex-wrap sm:justify-end shrink-0">
          <button type="button" onClick={saveNow} className="sk-candy-btn sk-candy-green px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs">{language === 'bm' ? 'Simpan' : 'Save'}</button>
          <button type="button" onClick={backToMainMenu} className="sk-candy-btn sk-candy-red px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs">{language === 'bm' ? 'Menu Utama' : 'Main Menu'}</button>
        </div>
      </div>
      {hud.note && (
        <div className="absolute top-28 sm:top-20 left-1/2 -translate-x-1/2 z-20 pointer-events-none max-w-[92vw]">
          <div className="sk-ribbon sk-ribbon-gold text-xs px-5 py-1 whitespace-nowrap">{hud.note}</div>
        </div>
      )}
      <div className="absolute bottom-6 left-5 z-20"><VirtualJoystick onChange={(v) => { joyRef.current = v; }} /></div>
      <div className="absolute bottom-6 right-5 z-20 flex items-end gap-2.5">
        {nearWild && <button type="button" onClick={() => apiRef.current && apiRef.current.rescue(nearWild.id)} className="sk-action-orb w-20 h-20 text-[10px]" style={{ background: 'linear-gradient(180deg,#86EFAC 0%,#16A34A 100%)', boxShadow: '0 6px 0 #14532D' }}><span>RESCUE</span><span>{nearWild.name}</span></button>}
        {nearHouse && <button type="button" onClick={() => apiRef.current && apiRef.current.openHouse(nearHouse.id)} className="sk-action-orb w-20 h-20 text-[10px]" style={{ background: 'linear-gradient(180deg,#FEF08A 0%,#F59E0B 100%)', boxShadow: '0 6px 0 #92400E', color: '#451A03' }}><span>PET</span><span>HOUSE</span></button>}
        <button type="button" onMouseDown={() => { jumpRef.current = true; }} onTouchStart={(e) => { e.preventDefault(); jumpRef.current = true; }} className="sk-action-orb w-18 h-18 text-xs" style={{ width: '4.5rem', height: '4.5rem', background: 'linear-gradient(180deg,#FDE047 0%,#F59E0B 60%,#D97706 100%)', boxShadow: '0 6px 0 #92400E' }}><SvgIcon name="jumpArrow" className="w-5 h-5" /><span>JUMP</span></button>
      </div>
      {houseModal && (
        <GameModalShell ribbon={houseModal.house.name.toUpperCase()} ribbonColor="sk-ribbon-green" onClose={() => { setHouseModal(null); pausedRef.current = false; }} maxWidth="max-w-md">
          <div className="space-y-3 text-xs font-bold text-[#3D2508]">
            <div className="sk-gloss-inset p-2.5 flex items-center justify-between gap-2">
              <span>{language === 'bm' ? ('Mengikut anda: ' + houseModal.following.length) : ('Following you: ' + houseModal.following.length)}</span>
              {houseModal.following.length > 0 && <button type="button" onClick={() => apiRef.current && apiRef.current.storeAll(houseModal.house.id)} className="sk-candy-btn sk-candy-green px-3 py-1 text-[10px]">{language === 'bm' ? 'Simpan Semua' : 'Store All'}</button>}
            </div>
            {houseModal.following.map((p) => (
              <div key={p.id} className="sk-gloss-inset px-3 py-2 flex items-center justify-between">
                <span>{p.name} ({p.species})</span>
                <button type="button" onClick={() => apiRef.current && apiRef.current.storeOne(houseModal.house.id, p.id)} className="sk-candy-btn sk-candy-gold px-3 py-1 text-[10px]">{language === 'bm' ? 'Simpan' : 'Store'}</button>
              </div>
            ))}
            <div className="text-[10px] uppercase text-[#7C4A12] pt-1">{language === 'bm' ? 'Haiwan di Rumah Ini' : 'Pets Staying Here'}</div>
            {houseModal.stored.length === 0 ? <div className="sk-gloss-inset p-2.5 text-[#8F5B24]">{language === 'bm' ? 'Tiada lagi haiwan disimpan di sini.' : 'No pets staying here yet.'}</div> : houseModal.stored.map((p) => (
              <div key={p.id} className="sk-gloss-inset px-3 py-2 flex items-center justify-between">
                <span>{p.name} ({p.species})</span>
                <button type="button" onClick={() => apiRef.current && apiRef.current.takeOut(houseModal.house.id, p.id)} className="sk-candy-btn sk-candy-blue px-3 py-1 text-[10px]">{language === 'bm' ? 'Bawa Keluar' : 'Take Out'}</button>
              </div>
            ))}
          </div>
        </GameModalShell>
      )}
      {question && <GameQuestionPopup theme="green" badge="RESCUE PET" title={language === 'bm' ? 'Jawab untuk menyelamatkan haiwan!' : 'Solve to rescue this wild pet!'} question={question} language={language} soundEnabled={soundEnabled} onAnswer={(ok) => { if (qCbRef.current) qCbRef.current(ok); }} />}
      {summary && <WorldSummaryModal title={'Pet Paradise • ' + summary.rescued + ' Rescued'} language={language} starsEarned={summary.stars} stats={[{ label: 'Rescued', value: summary.rescued, icon: 'star' }, { label: 'Housed', value: summary.housed, icon: 'home' }, { label: '+XP', value: '+' + summary.xp, icon: 'bolt' }, { label: '+Coins', value: '+' + summary.coins, icon: 'coin' }]} onDone={() => { if (summary.totals) savedRef.current = summary.totals; onFinishRef.current('pet', summary.xp, summary.coins, summary.gems, summary.answered, summary.correct, 'Pet Paradise: ' + summary.rescued + ' Rescued'); onExit(); }} />}
    </div>
  );
}

/* =========================================================================
   WORLD 6: NUMBER ACADEMY ∞ (Ninjago Sky Monastery, 5 Dojos, 8 Energy Rings & Master Axiom)
   ========================================================================= */
function NumberAcademyWorldGame({ child, language, soundEnabled, timeOverride, onFinish, onExit }) {
  const mountRef = useRef(null);
  const joyRef = useRef({ x: 0, y: 0 });
  const jumpRef = useRef(false);
  const zoomRef = useRef(1.0);
  const pausedRef = useRef(false);
  const childRef = useRef(child);
  const onFinishRef = useRef(onFinish);
  useEffect(() => { childRef.current = child; onFinishRef.current = onFinish; }, [child, onFinish]);

  const [hud, setHud] = useState({ dojos: 0, rings: 0, targetLabel: '1. Lightning Dojo', dist: 0, bossHp: 3 });
  const [showMap, setShowMap] = useState(false);
  const [dojoList, setDojoList] = useState([]);
  const [question, setQuestion] = useState(null);
  const [summary, setSummary] = useState(null);
  const apiRef = useRef(null);
  const qCbRef = useRef(null);

  useEffect(() => {
    const el = mountRef.current; if (!el) return;
    let renderer; try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = true;
    el.innerHTML = ''; el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const skyCtl = createSkyRig(scene, getSkyMood(timeOverride), { skyDist: 96, fogDensity: 0.0055, boostLight: 0.16 });
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 240);
    const sizeUp = () => {
      const w = Math.max(200, el.clientWidth); const h = Math.max(200, el.clientHeight);
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
    };
    sizeUp(); const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sizeUp) : null; if (ro) ro.observe(el);
    const detachZoom = attachPinchWheelZoom(el, zoomRef, 0.65, 1.55);

    const marbleTex = makePatternTex('marble'); marbleTex.repeat.set(36, 36);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(360, 360), new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.62 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

    // Ninjago Red Torii Gate courtyard avenue
    const avenue = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 34), new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.6 }));
    avenue.rotation.x = -Math.PI / 2; avenue.position.set(0, 0.03, -6); scene.add(avenue);
    const torii = makeToriiGate(1.25); torii.position.set(0, 0, 4); scene.add(torii);

    const koi = makeFishPond(3.2, false); koi.position.set(-8.5, 0, -2); scene.add(koi);
    const koi2 = makeFishPond(3.2, false); koi2.position.set(8.5, 0, -2); scene.add(koi2);
    const dummy1 = makeTrainingDummy(1.0); dummy1.position.set(-6.0, 0, 5.5); scene.add(dummy1);
    const dummy2 = makeTrainingDummy(1.0); dummy2.position.set(6.0, 0, 5.5); scene.add(dummy2);

    // Sakura trees kept cleanly spaced away from outer bamboo groves
    [[-17, -4], [17, -4], [-22, -22], [22, -22]].forEach(([tx, tz]) => {
      const sk = makeVoxelTree('sakura', 1.25); sk.position.set(tx, 0, tz); scene.add(sk);
    });
    const bmMat = new THREE.MeshStandardMaterial({ color: 0x15803d });
    [[-24, 6], [-26, 2], [24, 6], [26, 2]].forEach(([bx, bz]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 7.5, 6), bmMat); pole.position.set(bx, 3.75, bz); scene.add(pole);
    });

    // 5 Pagoda Dojos (spaced wide so banners never overlap)
    const dojoDefs = [
      { id: 'd1', name: '1. Lightning Dojo', color: 0x2563eb, x: -16, z: -13 },
      { id: 'd2', name: '2. Fire Temple', color: 0xdc2626, x: 16, z: -13 },
      { id: 'd3', name: '3. Earth Monastery', color: 0xd97706, x: -19, z: -29 },
      { id: 'd4', name: '4. Ice Shrine', color: 0x0284c7, x: 19, z: -29 },
      { id: 'd5', name: '5. Energy Pagoda', color: 0x16a34a, x: 0, z: -22 }
    ];
    const dojos = dojoDefs.map((dd) => {
      const pg = makePagodaTower(2, dd.color, 0xfacc15, 1.05); pg.position.set(dd.x, 0, dd.z); scene.add(pg);
      const tag = makeTextBanner(dd.name, '#7F1D1D', '#FACC15'); tag.position.set(dd.x, 8.2, dd.z); tag.scale.set(4.6, 0.96, 1); scene.add(tag);
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.85, 14, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.22, side: THREE.DoubleSide })); beam.position.set(dd.x, 7.0, dd.z); scene.add(beam);
      return { ...dd, cleared: false, beam };
    });

    // Grand Master Axiom 3-tier Pagoda
    const bossPos = { x: 0, z: -42 };
    const grand = makePagodaTower(3, 0x7f1d1d, 0xfacc15, 1.45); grand.position.set(bossPos.x, 0, bossPos.z); scene.add(grand);
    const bossTag = makeTextBanner('Master Axiom', '#450A0A', '#FACC15'); bossTag.position.set(bossPos.x, 12.8, bossPos.z); scene.add(bossTag);
    const dragon = makeDragon(0xf59e0b, 1.2); scene.add(dragon);

    // 8 Golden Energy Rings directly in the main courtyard!
    const ringSpots = [[0, 0], [0, -6], [0, -12], [-6, -7], [6, -7], [-11, -10], [11, -10], [0, -17]];
    const energyRings = ringSpots.map(([rx, rz]) => {
      const rg = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.14, 10, 24), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.72, metalness: 0.65 }));
      rg.position.set(rx, 1.25, rz);
      const halo = makeGlowHalo(0xfde047, 1.85); rg.add(halo);
      scene.add(rg);
      return { x: rx, z: rz, mesh: rg, got: false };
    });

    const avatar = buildSharedBlockyAvatarRig(childRef.current.equipped, { companionLevels: childRef.current.companionLevels });
    const compass = makeBeaconArrow(0xfacc15, 0.96); compass.position.y = 3.2; avatar.add(compass);
    scene.add(avatar);

    const st = { px: 0, py: 0, pz: 10, vy: 0, grounded: true, rings: 0, bossHp: 3, answered: 0, correct: 0 };
    const syncList = () => setDojoList(dojos.map((d) => ({ id: d.id, name: d.name, cleared: d.cleared })));
    syncList();

    apiRef.current = {
      teleport(id) {
        if (id === 'boss') { st.px = bossPos.x; st.pz = bossPos.z + 6.5; }
        else { const d = dojos.find((x) => x.id === id); if (d) { st.px = d.x; st.pz = d.z + 5.0; } }
        setShowMap(false);
      },
      snap() { return { dojos: dojos.filter((d) => d.cleared).length, rings: st.rings, answered: st.answered, correct: st.correct, bossBeaten: st.bossHp <= 0 }; }
    };

    const keys = {};
    const onKD = (e) => { keys[e.code] = true; if (e.code === 'Space') jumpRef.current = true; };
    const onKU = (e) => { keys[e.code] = false; };
    window.addEventListener('keydown', onKD); window.addEventListener('keyup', onKU);

    let raf = 0; const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta()); const t = clock.getElapsedTime();
      if (dummy1.userData.spin) dummy1.userData.spin.rotation.y += dt * 1.4;
      if (dummy2.userData.spin) dummy2.userData.spin.rotation.y -= dt * 1.4;
      dragon.position.set(Math.cos(t * 0.45) * 18, 13.5 + Math.sin(t * 1.8) * 1.1, -24 + Math.sin(t * 0.45) * 14);
      dragon.rotation.y = Math.atan2(Math.sin(t * 0.45) * 18, -Math.cos(t * 0.45) * 14);
      energyRings.forEach((rg) => { if (!rg.got) rg.mesh.rotation.y += dt * 2.5; });
      [koi, koi2].forEach((pd) => {
        if (!pd.userData.fish) return;
        pd.userData.fish.forEach((f) => { const a = t * f.speed + f.phase; f.group.position.set(Math.cos(a) * f.r, 0.14, Math.sin(a) * f.r); f.group.rotation.y = -a; });
      });

      if (!pausedRef.current) {
        let jx = joyRef.current.x; let jy = joyRef.current.y;
        if (keys.ArrowLeft || keys.KeyA) jx -= 1;
        if (keys.ArrowRight || keys.KeyD) jx += 1;
        if (keys.ArrowUp || keys.KeyW) jy -= 1;
        if (keys.ArrowDown || keys.KeyS) jy += 1;
        const mag = Math.hypot(jx, jy);
        if (mag > 1) { jx /= mag; jy /= mag; }
        st.px += jx * 9.0 * dt; st.pz += jy * 9.0 * dt;
        if (jumpRef.current && st.grounded) { st.vy = 10.2; st.grounded = false; SoundFX.jump(soundEnabled); }
        jumpRef.current = false;
        st.vy -= 24 * dt; st.py += st.vy * dt;
        if (st.py <= 0) { st.py = 0; st.vy = 0; st.grounded = true; }

        // Generous Energy Ring pickup (2.8m radius)
        energyRings.forEach((rg) => {
          if (!rg.got && Math.hypot(st.px - rg.x, st.pz - rg.z) < 2.8) {
            rg.got = true; rg.mesh.visible = false; st.rings += 1; SoundFX.coin(soundEnabled);
            setHud((h) => ({ ...h, rings: st.rings }));
          }
        });

        // Trigger Dojo Quiz
        for (let i = 0; i < dojos.length; i++) {
          const d = dojos[i];
          if (!d.cleared && Math.hypot(st.px - d.x, st.pz - d.z) < 4.2) {
            pausedRef.current = true;
            qCbRef.current = (ok) => {
              st.answered += 1;
              if (ok) { st.correct += 1; d.cleared = true; d.beam.visible = false; SoundFX.good(soundEnabled); syncList(); }
              else st.pz = d.z + 5.2;
              setQuestion(null); pausedRef.current = false;
            };
            setQuestion(DynamicQuestionEngine.generateQuestion({ tables: childRef.current.tables, difficulty: childRef.current.difficulty, type: 'mixed', language }));
            break;
          }
        }

        // Trigger Master Axiom Boss duel
        const clearedCount = dojos.filter((d) => d.cleared).length;
        if (clearedCount >= 5 && st.bossHp > 0 && Math.hypot(st.px - bossPos.x, st.pz - bossPos.z) < 5.6) {
          pausedRef.current = true;
          qCbRef.current = (ok) => {
            st.answered += 1;
            if (ok) { st.correct += 1; st.bossHp -= 1; SoundFX.good(soundEnabled); }
            else st.pz = bossPos.z + 7.0;
            setHud((h) => ({ ...h, bossHp: st.bossHp }));
            setQuestion(null); pausedRef.current = false;
            if (st.bossHp <= 0) {
              setSummary({ xp: 140 + st.rings * 8, coins: 110 + st.rings * 6, gems: 4, dojos: 5, rings: st.rings, answered: st.answered, correct: st.correct, stars: 3 });
            }
          };
          setQuestion(DynamicQuestionEngine.generateQuestion({ tables: childRef.current.tables, difficulty: 'hard', type: 'missing', language }));
        }

        // Compass points to nearest uncleared Dojo (turns red toward Master Axiom once 5/5 done)
        let tgt = null; let bestD = 9999; let label = 'Master Axiom';
        if (clearedCount < 5) {
          dojos.forEach((d) => {
            if (d.cleared) return;
            const dist = Math.hypot(d.x - st.px, d.z - st.pz);
            if (dist < bestD) { bestD = dist; tgt = d; label = d.name; }
          });
          compass.children.forEach((ch) => { if (ch.material && ch.material.color && ch.isMesh) ch.material.color.setHex(0xfacc15); });
        } else {
          tgt = bossPos; bestD = Math.hypot(bossPos.x - st.px, bossPos.z - st.pz);
          compass.children.forEach((ch) => { if (ch.material && ch.material.color && ch.isMesh) ch.material.color.setHex(0xef4444); });
        }
        if (tgt) {
          compass.rotation.y = Math.atan2(tgt.x - st.px, tgt.z - st.pz) - avatar.rotation.y;
          if (Math.floor(t * 5) % 5 === 0) setHud((h) => ({ ...h, dojos: clearedCount, targetLabel: label, dist: Math.round(bestD) }));
        }

        if (mag > 0.1) avatar.rotation.y = Math.atan2(-jx, -jy);
        avatar.position.set(st.px, st.py, st.pz);
        animateAvatarRig(avatar, mag * 6, t);
      }

      camera.position.lerp(new THREE.Vector3(st.px, st.py + 8.5 / zoomRef.current, st.pz + 13.5 / zoomRef.current), 0.12);
      camera.lookAt(st.px, 1.5, st.pz - 4.5);
      skyCtl.update(dt, t, st.px, st.pz);
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf); if (ro) ro.disconnect(); detachZoom();
      window.removeEventListener('keydown', onKD); window.removeEventListener('keyup', onKU);
      renderer.dispose();
    };
  }, [language, soundEnabled, timeOverride]);

  const exitAcademy = () => {
    const s = apiRef.current ? apiRef.current.snap() : { dojos: hud.dojos, rings: hud.rings, answered: 0, correct: 0 };
    setSummary({ xp: 20 + s.dojos * 22 + s.rings * 6, coins: 10 + s.dojos * 15 + s.rings * 5, gems: s.dojos >= 5 ? 3 : 1, dojos: s.dojos, rings: s.rings, answered: s.answered, correct: s.correct, stars: s.dojos >= 5 ? 3 : s.dojos >= 2 ? 2 : 1 });
  };

  return (
    <div className="fixed inset-0 z-40 bg-[#0D224E] overflow-hidden">
      <div ref={mountRef} className="w-full h-full sk-touch-none" />
      <div className="absolute top-2.5 left-2.5 right-2.5 sm:top-3 sm:left-3 sm:right-3 z-20 flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-2 pointer-events-none">
        <div className="pointer-events-auto sk-glass-dark rounded-2xl px-2.5 py-1.5 sm:px-3 text-[11px] sm:text-xs font-bold leading-snug max-w-full sm:max-w-[58%]">
          <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5"><span className="px-2 py-0.5 rounded-full bg-[#EF4444] text-[10px]">NUMBER ACADEMY ∞</span><span className="text-[#FEF08A]">Dojos {hud.dojos}/5 • Rings: {hud.rings}</span></div>
          <div className="text-[10px] text-sky-100 mt-0.5">Follow golden arrow -&gt; {hud.targetLabel} ({hud.dist}m)</div>
        </div>
        <div className="pointer-events-auto flex items-center gap-1.5 flex-wrap sm:justify-end shrink-0">
          <button type="button" onClick={() => setShowMap(true)} className="sk-candy-btn sk-candy-blue px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs">Map / Guide</button>
          <button type="button" onClick={exitAcademy} className="sk-candy-btn sk-candy-red px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs">Exit</button>
        </div>
      </div>
      <div className="absolute bottom-6 left-5 z-20"><VirtualJoystick onChange={(v) => { joyRef.current = v; }} /></div>
      <div className="absolute bottom-6 right-5 z-20">
        <button type="button" onMouseDown={() => { jumpRef.current = true; }} onTouchStart={(e) => { e.preventDefault(); jumpRef.current = true; }} className="sk-action-orb w-20 h-20 text-xs" style={{ background: 'linear-gradient(180deg,#FDE047 0%,#F59E0B 60%,#D97706 100%)', boxShadow: '0 6px 0 #92400E' }}><SvgIcon name="jumpArrow" className="w-6 h-6" /><span>JUMP</span></button>
      </div>
      {showMap && (
        <GameModalShell ribbon="DOJO MAP & TELEPORT" ribbonColor="sk-ribbon-red" onClose={() => setShowMap(false)} maxWidth="max-w-md">
          <div className="space-y-2.5 text-xs font-bold text-[#3D2508]">
            <div className="sk-gloss-inset p-2.5 text-[#1E3A8A]">
              {language === 'bm' ? 'Dojo ialah 5 Dewan Pagoda Latihan berwarna-warni di sekeliling halaman Gerbang Torii merah!' : 'Dojos are the 5 colorful Pagoda Training Halls surrounding the red Torii courtyard!'}
            </div>
            {dojoList.map((d) => (
              <div key={d.id} className="sk-gloss-inset px-3 py-2 flex items-center justify-between">
                <span>{d.name + (d.cleared ? ' (Cleared)' : '')}</span>
                <button type="button" onClick={() => apiRef.current && apiRef.current.teleport(d.id)} className="sk-candy-btn sk-candy-blue px-3 py-1 text-[10px]">{language === 'bm' ? 'Pergi' : 'Go'}</button>
              </div>
            ))}
            <div className="sk-gloss-inset px-3 py-2 flex items-center justify-between">
              <span>Master Axiom ({hud.dojos}/5 Required)</span>
              <button type="button" onClick={() => apiRef.current && apiRef.current.teleport('boss')} className="sk-candy-btn sk-candy-red px-3 py-1 text-[10px]">Boss</button>
            </div>
          </div>
        </GameModalShell>
      )}
      {question && <GameQuestionPopup theme="red" badge={hud.dojos >= 5 ? 'MASTER AXIOM DUEL' : 'DOJO CHALLENGE'} title={language === 'bm' ? 'Selesaikan untuk menakluki Dojo!' : 'Solve to conquer this Dojo!'} question={question} language={language} soundEnabled={soundEnabled} onAnswer={(ok) => { if (qCbRef.current) qCbRef.current(ok); }} />}
      {summary && <WorldSummaryModal title={'Number Academy • ' + summary.dojos + '/5 Dojos'} language={language} starsEarned={summary.stars} stats={[{ label: 'Dojos', value: summary.dojos + '/5', icon: 'trophy' }, { label: 'Rings', value: summary.rings, icon: 'star' }, { label: '+XP', value: '+' + summary.xp, icon: 'bolt' }, { label: '+Coins', value: '+' + summary.coins, icon: 'coin' }]} onDone={() => { onFinishRef.current('academy', summary.xp, summary.coins, summary.gems, summary.answered, summary.correct, 'Number Academy: ' + summary.dojos + '/5 Dojos'); onExit(); }} />}
    </div>
  );
}

/* =========================================================================
   WORLD 7: SHADOW REALM ∞ (Gothic Castle, 9 Villains, 3D Love Hearts, Minecraft Sword & Magic!)
   ========================================================================= */
function buildEvilVillainMesh(kind) {
  const g = new THREE.Group();
  const rune = makeArcaneRuneCircle(kind === 'boss' ? 0xfacc15 : 0xf97316, kind === 'boss' ? 3.8 : 2.1);
  rune.rotation.x = -Math.PI / 2; rune.position.y = 0.05; g.add(rune);

  if (kind === 'slime') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.15, 1.35), new THREE.MeshStandardMaterial({ color: 0x9333ea, emissive: 0x6b21a8, emissiveIntensity: 0.45, transparent: true, opacity: 0.86 }));
    body.position.y = 0.58;
    const eyeM = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const eL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.1), eyeM); eL.position.set(-0.28, 0.72, 0.68);
    const eR = eL.clone(); eR.position.x = 0.28;
    g.add(body, eL, eR);
  } else if (kind === 'wizard') {
    const robe = new THREE.Mesh(new THREE.ConeGeometry(0.85, 2.0, 8), new THREE.MeshStandardMaterial({ color: 0x581c87, roughness: 0.6 })); robe.position.y = 1.0;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 0.72), new THREE.MeshBasicMaterial({ color: 0x05050a })); head.position.y = 2.15;
    [-0.22, 0, 0.22].forEach((ex) => { const e = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.08), new THREE.MeshBasicMaterial({ color: 0xf97316 })); e.position.set(ex, 2.15, 0.37); g.add(e); });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.12, 10), new THREE.MeshStandardMaterial({ color: 0x6b21a8 })); brim.position.y = 2.48;
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.1, 8), new THREE.MeshStandardMaterial({ color: 0x7e22ce })); hat.position.y = 3.05;
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6), new THREE.MeshStandardMaterial({ color: 0x78350f })); staff.position.set(0.82, 1.3, 0.2);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), new THREE.MeshBasicMaterial({ color: 0xf97316 })); orb.position.set(0.82, 2.65, 0.2);
    g.add(robe, head, brim, hat, staff, orb);
  } else if (kind === 'golem') {
    const sm = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.85, 1.25), sm); torso.position.y = 1.65;
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.42), new THREE.MeshBasicMaterial({ color: 0x38bdf8 })); core.position.set(0, 1.7, 0.65);
    const aL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.55, 0.55), sm); aL.position.set(-1.2, 1.45, 0.1);
    const aR = aL.clone(); aR.position.x = 1.2;
    const lL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.85, 0.55), sm); lL.position.set(-0.48, 0.42, 0);
    const lR = lL.clone(); lR.position.x = 0.48;
    g.add(torso, core, aL, aR, lL, lR);
  } else if (kind === 'demon') {
    const bm = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x991b1b, emissiveIntensity: 0.3 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.4, 0.8), bm); body.position.y = 1.3;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.72, 0.72), bm); head.position.y = 2.35;
    const wM = new THREE.MeshBasicMaterial({ color: 0x450a0a });
    const wL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.85, 0.12), wM); wL.position.set(-1.1, 1.85, -0.35); wL.rotation.z = 0.35;
    const wR = wL.clone(); wR.position.x = 1.1; wR.rotation.z = -0.35;
    const hL = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.52, 5), new THREE.MeshBasicMaterial({ color: 0xfacc15 })); hL.position.set(-0.32, 2.85, 0);
    const hR = hL.clone(); hR.position.x = 0.32;
    g.add(body, head, wL, wR, hL, hR);
  } else if (kind === 'skeleton') {
    const bn = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.6 });
    const ribs = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.1, 0.52), bn); ribs.position.y = 1.25;
    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.68), bn); skull.position.y = 2.18;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6), new THREE.MeshStandardMaterial({ color: 0x334155 })); pole.position.set(0.75, 1.3, 0.2);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 0.12), new THREE.MeshBasicMaterial({ color: 0x38bdf8 })); blade.position.set(0.45, 2.45, 0.2);
    g.add(ribs, skull, pole, blade);
  } else if (kind === 'reaper') {
    const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.4, 8), new THREE.MeshStandardMaterial({ color: 0x1e1b4b })); cloak.position.y = 1.3;
    const e1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.1), new THREE.MeshBasicMaterial({ color: 0xc084fc })); e1.position.set(-0.18, 2.05, 0.45);
    const e2 = e1.clone(); e2.position.x = 0.18;
    g.add(cloak, e1, e2);
  } else if (kind === 'goblin') {
    const gm = new THREE.MeshStandardMaterial({ color: 0x15803d });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.85, 0.56), gm); body.position.y = 0.68;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.58, 0.58), gm); head.position.y = 1.38;
    const erL = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.4, 4), gm); erL.position.set(-0.48, 1.48, 0); erL.rotation.z = 1.2;
    const erR = erL.clone(); erR.position.x = 0.48; erR.rotation.z = -1.2;
    g.add(body, head, erL, erR);
  } else if (kind === 'boss') {
    const armor = new THREE.MeshStandardMaterial({ color: 0x3b0764, emissive: 0x1e1b4b, emissiveIntensity: 0.35, metalness: 0.5 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.9, 1.6), armor); body.position.y = 2.0;
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 1.2), new THREE.MeshBasicMaterial({ color: 0x05050a })); head.position.y = 4.0;
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.9, 5), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.6 })); crown.position.y = 5.0;
    const eL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.12), new THREE.MeshBasicMaterial({ color: 0xef4444 })); eL.position.set(-0.34, 4.05, 0.62);
    const eR = eL.clone(); eR.position.x = 0.34;
    g.add(body, head, crown, eL, eR);
  } else {
    // knight (default)
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.35, 0.72), new THREE.MeshStandardMaterial({ color: 0x991b1b })); torso.position.y = 1.05;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.78, 0.78), new THREE.MeshBasicMaterial({ color: 0x0f172a })); head.position.y = 2.1;
    const hL = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 5), new THREE.MeshBasicMaterial({ color: 0xfacc15 })); hL.position.set(-0.28, 2.68, 0);
    const hR = hL.clone(); hR.position.x = 0.28;
    g.add(torso, head, hL, hR);
  }

  g.userData.rune = rune;
  return g;
}

function ShadowRealmWorldGame({ child, language, soundEnabled, onFinish, onExit, onEquipGear }) {
  const mountRef = useRef(null);
  const joyRef = useRef({ x: 0, y: 0 });
  const jumpRef = useRef(false);
  const zoomRef = useRef(1.0);
  const pausedRef = useRef(false);
  const childRef = useRef(child);
  const onFinishRef = useRef(onFinish);
  useEffect(() => { childRef.current = child; onFinishRef.current = onFinish; }, [child, onFinish]);

  const [hud, setHud] = useState({ hp: 100, mp: 100, wave: 1, ko: 0, cages: 0, coop: false, note: '' });
  const [showArmory, setShowArmory] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [question, setQuestion] = useState(null);
  const [summary, setSummary] = useState(null);
  const apiRef = useRef(null);
  const qCbRef = useRef(null);

  const flash = useCallback((t) => { setHud((h) => ({ ...h, note: t })); setTimeout(() => setHud((h) => (h.note === t ? { ...h, note: '' } : h)), 2100); }, []);

  useEffect(() => {
    const el = mountRef.current; if (!el) return;
    let renderer; try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = true;
    el.innerHTML = ''; el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const skyCtl = createSkyRig(scene, getSkyMood('shadow'), { skyDist: 96, fogDensity: 0.0085, boostLight: 0.16 });
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 260);
    const sizeUp = () => {
      const w = Math.max(200, el.clientWidth); const h = Math.max(200, el.clientHeight);
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
    };
    sizeUp(); const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sizeUp) : null; if (ro) ro.observe(el);
    const detachZoom = attachPinchWheelZoom(el, zoomRef, 0.65, 1.55);

    const shadowGroundSize = 420;
    const shadowTileCount = 42;
    const shadowTileUnit = shadowGroundSize / shadowTileCount;
    const grassTex = makePatternTex('shadowGrass'); grassTex.repeat.set(shadowTileCount, shadowTileCount);
    const cobbleTex = makePatternTex('cobble'); cobbleTex.repeat.set(2, 24);
    const brickTex = makePatternTex('castleBrick'); brickTex.repeat.set(3, 2);
    const towerBrickTex = makePatternTex('castleBrick'); towerBrickTex.repeat.set(2, 3);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(shadowGroundSize, shadowGroundSize), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

    const path = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 140), new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.85 }));
    path.rotation.x = -Math.PI / 2; path.position.set(0, 0.03, -24); scene.add(path);

    // Central Gothic Castle Keep + flanking courtyards
    const castle = makeShadowCastleKeep(brickTex, towerBrickTex, 1.0); castle.position.set(0, 0, -22); scene.add(castle);
    const braziers = [...(castle.userData.braziers || [])];
    const manor = makeShadowAbandonedManor(brickTex); manor.position.set(-15, 0, -6); manor.rotation.y = 0.3; scene.add(manor);
    if (manor.userData.braziers) braziers.push(...manor.userData.braziers);
    const watch = makeShadowWatchtower(brickTex); watch.position.set(14, 0, -6); scene.add(watch);
    if (watch.userData.braziers) braziers.push(...watch.userData.braziers);
    const arch = makeShadowRunicArch(0xc084fc); arch.position.set(0, 0, 12); scene.add(arch);
    const fL = makeShadowFence(7); fL.position.set(-8.5, 0, -14); scene.add(fL);
    const fR = makeShadowFence(7); fR.position.set(8.5, 0, -14); scene.add(fR);

    const chunks = new Set();
    const cages = [];
    const ensureChunks = (px, pz) => {
      const cx = Math.floor(px / 32); const cz = Math.floor(pz / 32);
      for (let ox = -1; ox <= 1; ox++) {
        for (let oz = -1; oz <= 1; oz++) {
          const key = (cx + ox) + '_' + (cz + oz);
          if (chunks.has(key)) continue;
          chunks.add(key);
          const bx = (cx + ox) * 32; const bz = (cz + oz) * 32;
          const ct = makeCrystalTree(Math.abs(ox + oz) % 2 === 0 ? 0xc084fc : 0x38bdf8, 1.05); ct.position.set(bx - 10, 0, bz - 10); scene.add(ct);
          const pn = makeVoxelTree('pine', 1.15); pn.position.set(bx + 10, 0, bz + 8); scene.add(pn);
          const brk = makeShadowBoulder(0.95); brk.position.set(bx + 8, 0, bz - 12); scene.add(brk);
          if (!(cx + ox === 0 && cz + oz === 0)) {
            const sub = (Math.abs(cx + cz) % 3 === 0) ? makeShadowWatchtower(brickTex) : makeShadowRunicArch(0x38bdf8);
            sub.position.set(bx, 0, bz); scene.add(sub);
            if (sub.userData && sub.userData.braziers) braziers.push(...sub.userData.braziers);
            const cg = makeAnimalCage(['rabbit', 'cat', 'dog', 'mouse'][Math.abs(cx + oz) % 4], 0.95);
            cg.group.position.set(bx - 7, 0, bz + 6); scene.add(cg.group);
            cages.push({ ...cg, x: bx - 7, z: bz + 6, freed: false });
          } else {
            const cg1 = makeAnimalCage('rabbit', 0.95); cg1.group.position.set(-8.5, 0, -2); scene.add(cg1.group);
            const cg2 = makeAnimalCage('dog', 0.95); cg2.group.position.set(8.5, 0, -2); scene.add(cg2.group);
            cages.push({ ...cg1, x: -8.5, z: -2, freed: false }, { ...cg2, x: 8.5, z: -2, freed: false });
          }
        }
      }
    };

    const avatar = buildSharedBlockyAvatarRig(childRef.current.equipped, { companionLevels: childRef.current.companionLevels });
    // Wizard Hat + Glowing Rune Shield + Chunky Minecraft Voxel Sword
    const wBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.08, 12), new THREE.MeshStandardMaterial({ color: 0x1d4ed8 })); wBrim.position.set(0, 1.98, 0);
    const wCone = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.85, 10), new THREE.MeshStandardMaterial({ color: 0x2563eb })); wCone.position.set(0, 2.42, 0);
    avatar.add(wBrim, wCone);
    const shieldRune = makeArcaneRuneCircle(0x38bdf8, 1.25); shieldRune.position.set(-0.68, 1.05, -0.15); shieldRune.rotation.y = Math.PI * 0.3; avatar.add(shieldRune);

    const wepInfo = () => SHADOW_ARMORY.find((x) => x.id === childRef.current.equipped.shadowWeapon) || SHADOW_ARMORY[0];
    let sword = buildMinecraftSword(wepInfo().color);
    sword.position.set(0.58, 0.88, -0.25); sword.rotation.set(0.2, 0.15, -0.12); avatar.add(sword);
    scene.add(avatar);

    // Co-op AI Wizard ally
    const ally = buildSharedBlockyAvatarRig({ character: 'girl', shirt: 'purple', skin: 'fair' }, { hideCompanion: true });
    ally.visible = false; scene.add(ally);

    const sim = { px: 0, py: 0, pz: 4, vy: 0, grounded: true, hp: 100, maxHp: 100, mp: 100, maxMp: 100, wave: 1, ko: 0, cagesFreed: 0, coop: false, swordSwing: 0, auraT: 0, hitCd: 0 };
    const enemies = []; const beams = []; const heartDrops = []; const slashArcs = [];
    const villainPool = ['slime', 'knight', 'wizard', 'golem', 'demon', 'skeleton', 'reaper', 'goblin'];

    const spawnWave = (waveNum) => {
      const count = Math.min(11, 5 + waveNum);
      for (let i = 0; i < count; i++) {
        const kind = villainPool[(i + waveNum) % villainPool.length];
        const ang = (i / count) * Math.PI * 2;
        const rad = 8.5 + (i % 3) * 3.5;
        const ex = sim.px + Math.cos(ang) * rad;
        const ez = sim.pz - 3 + Math.sin(ang) * rad;
        const mesh = buildEvilVillainMesh(kind);
        const maxHp = kind === 'golem' ? 95 : kind === 'demon' ? 75 : kind === 'wizard' ? 60 : 45 + waveNum * 6;
        const hRow = makeHeartRow3D(kind === 'golem' ? 4 : 3, false);
        hRow.group.position.y = kind === 'wizard' ? 4.1 : 3.2; mesh.add(hRow.group);
        mesh.position.set(ex, 0, ez); scene.add(mesh);
        enemies.push({ kind, mesh, hRow, hp: maxHp, maxHp, x: ex, z: ez, spd: 2.0 + (i % 3) * 0.45, hitCd: 0 });
      }
      if (waveNum % 3 === 0) {
        const bMesh = buildEvilVillainMesh('boss');
        const bRow = makeHeartRow3D(5, true); bRow.group.position.y = 6.1; bMesh.add(bRow.group);
        const bx = sim.px; const bz = sim.pz - 12; bMesh.position.set(bx, 0, bz); scene.add(bMesh);
        enemies.push({ kind: 'boss', mesh: bMesh, hRow: bRow, hp: 220 + waveNum * 30, maxHp: 220 + waveNum * 30, x: bx, z: bz, spd: 1.75, hitCd: 0 });
        flash('DARK OVERLORD BOSS WAVE ' + waveNum + '!');
      } else flash('WAVE ' + waveNum + ' — ' + count + ' VILLAINS!');
    };

    ensureChunks(0, 0);
    spawnWave(1);

    const auraCol = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.8, 5.2, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.45, side: THREE.DoubleSide }));
    auraCol.visible = false; scene.add(auraCol);

    const syncHud = () => setHud((h) => ({ ...h, hp: Math.round(sim.hp), mp: Math.round(sim.mp), wave: sim.wave, ko: sim.ko, cages: sim.cagesFreed, coop: sim.coop }));

    const damageEnemy = (e, dmg) => {
      e.hp -= dmg;
      if (e.hp <= 0) {
        scene.remove(e.mesh); e.dead = true; sim.ko += 1;
        if (Math.random() < 0.65 || e.kind === 'boss') {
          const hm = makeFloatingHeartPickup(); hm.position.set(e.x, 1.0, e.z); scene.add(hm);
          heartDrops.push({ mesh: hm, x: e.x, z: e.z, got: false });
        }
        syncHud();
      }
    };

    apiRef.current = {
      refreshGear() {
        avatar.remove(sword);
        sword = buildMinecraftSword(wepInfo().color);
        sword.position.set(0.58, 0.88, -0.25); sword.rotation.set(0.2, 0.15, -0.12); avatar.add(sword);
      },
      slash() {
        if (pausedRef.current) return;
        sim.swordSwing = 0.28; SoundFX.slash(soundEnabled);
        const arc = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.22, 6, 20, Math.PI * 0.85), new THREE.MeshBasicMaterial({ color: wepInfo().color, transparent: true, opacity: 0.9 }));
        arc.rotation.x = Math.PI / 2; arc.rotation.z = avatar.rotation.y + 0.6; arc.position.set(sim.px, sim.py + 1.15, sim.pz); scene.add(arc);
        slashArcs.push({ mesh: arc, life: 0.26 });
        const dmg = wepInfo().dmg || 20;
        enemies.forEach((e) => { if (!e.dead && Math.hypot(e.x - sim.px, e.z - sim.pz) < 4.9) damageEnemy(e, dmg); });
      },
      cast() {
        if (pausedRef.current) return;
        if (sim.mp < 20) { flash(language === 'bm' ? 'Perlu 20 MP! Tekan +MAGIC.' : 'Need 20 MP! Tap +MAGIC to refill!'); SoundFX.wrong(soundEnabled); return; }
        sim.mp = Math.max(0, sim.mp - 20); SoundFX.cast(soundEnabled); syncHud();
        const living = enemies.filter((e) => !e.dead).sort((a, b) => Math.hypot(a.x - sim.px, a.z - sim.pz) - Math.hypot(b.x - sim.px, b.z - sim.pz));
        const targets = living.length > 0 ? [living[0], living[1] || living[0]] : [null, null];
        targets.forEach((tgt, idx) => {
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 10), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
          const halo = makeGlowHalo(0x38bdf8, 1.8); orb.add(halo);
          orb.position.set(sim.px + (idx === 0 ? -0.45 : 0.45), sim.py + 1.35, sim.pz);
          scene.add(orb);
          const dirX = tgt ? (tgt.x - sim.px) : -Math.sin(avatar.rotation.y);
          const dirZ = tgt ? (tgt.z - sim.pz) : -Math.cos(avatar.rotation.y);
          const len = Math.hypot(dirX, dirZ) || 1;
          beams.push({ mesh: orb, target: tgt, vx: (dirX / len) * 20, vz: (dirZ / len) * 20, dmg: 38, life: 1.5 });
        });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.14, 8, 22), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 }));
        ring.rotation.x = Math.PI / 2; ring.position.set(sim.px, 0.25, sim.pz); scene.add(ring);
        slashArcs.push({ mesh: ring, life: 0.45, grow: true });
      },
      refillMagic() {
        pausedRef.current = true;
        qCbRef.current = (ok) => {
          if (ok) {
            sim.mp = sim.maxMp; sim.hp = Math.min(sim.maxHp, sim.hp + 40); sim.auraT = 1.2;
            SoundFX.good(soundEnabled); flash('+MAGIC FULL! MP 100 • +2 Hearts!');
          } else flash(language === 'bm' ? 'Cuba lagi untuk cas sihir!' : 'Try again to recharge!');
          syncHud(); setQuestion(null); pausedRef.current = false;
        };
        setQuestion(DynamicQuestionEngine.generateQuestion({ tables: childRef.current.tables, difficulty: childRef.current.difficulty, type: 'standard', language }));
      },
      toggleCoop() {
        sim.coop = !sim.coop; ally.visible = sim.coop;
        ally.position.set(sim.px + 2.2, 0, sim.pz + 1.5);
        flash(sim.coop ? 'Co-op Ally Joined!' : 'Co-op Ally Rested');
        syncHud();
      },
      snap() { return { hp: sim.hp, mp: sim.mp, wave: sim.wave, ko: sim.ko, cages: sim.cagesFreed }; }
    };

    const keys = {};
    const onKD = (e) => { keys[e.code] = true; if (e.code === 'Space') jumpRef.current = true; };
    const onKU = (e) => { keys[e.code] = false; };
    window.addEventListener('keydown', onKD); window.addEventListener('keyup', onKU);

    let raf = 0; const clock = new THREE.Clock(); let allyShotT = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta()); const t = clock.getElapsedTime();

      braziers.forEach((b, bi) => {
        if (b.userData.flame) b.userData.flame.scale.setScalar(0.9 + Math.sin(t * 14 + bi) * 0.16);
      });
      if (sword.userData.bladeMat) sword.userData.bladeMat.emissiveIntensity = 0.72 + Math.sin(t * 6.5) * 0.4;
      if (sword.userData.tipGlow) { const s = 1.15 + Math.sin(t * 7) * 0.28; sword.userData.tipGlow.scale.set(s, s, 1); }
      shieldRune.rotation.z += dt * 1.4;

      if (!pausedRef.current) {
        let jx = joyRef.current.x; let jy = joyRef.current.y;
        if (keys.ArrowLeft || keys.KeyA) jx -= 1;
        if (keys.ArrowRight || keys.KeyD) jx += 1;
        if (keys.ArrowUp || keys.KeyW) jy -= 1;
        if (keys.ArrowDown || keys.KeyS) jy += 1;
        const mag = Math.hypot(jx, jy);
        if (mag > 1) { jx /= mag; jy /= mag; }
        sim.px += jx * 9.0 * dt; sim.pz += jy * 9.0 * dt;
        if (jumpRef.current && sim.grounded) { sim.vy = 10.2; sim.grounded = false; SoundFX.jump(soundEnabled); }
        jumpRef.current = false;
        sim.vy -= 24 * dt; sim.py += sim.vy * dt;
        if (sim.py <= 0) { sim.py = 0; sim.vy = 0; sim.grounded = true; }
        ensureChunks(sim.px, sim.pz);

        if (sim.swordSwing > 0) {
          sim.swordSwing -= dt;
          sword.rotation.x = 0.2 + Math.sin(sim.swordSwing * 22) * 1.25;
        } else { sword.rotation.x = 0.2; }

        if (sim.auraT > 0) {
          sim.auraT -= dt; auraCol.visible = true; auraCol.position.set(sim.px, sim.py + 2.4, sim.pz); auraCol.rotation.y += dt * 4;
        } else auraCol.visible = false;

        // Free caged animals by walking close
        cages.forEach((cg) => {
          if (!cg.freed && Math.hypot(sim.px - cg.x, sim.pz - cg.z) < 3.0) {
            cg.freed = true; cg.bars.visible = false; sim.cagesFreed += 1; SoundFX.good(soundEnabled);
            flash(language === 'bm' ? 'Haiwan Berjaya Dibebaskan!' : 'Caged Animal Rescued!'); syncHud();
          }
        });

        // Floating 3D Heart pickups
        heartDrops.forEach((hd) => {
          if (hd.got) return;
          hd.mesh.rotation.y += dt * 2.5; hd.mesh.position.y = 1.0 + Math.sin(t * 4) * 0.2;
          if (Math.hypot(sim.px - hd.x, sim.pz - hd.z) < 2.2) {
            hd.got = true; hd.mesh.visible = false; sim.hp = Math.min(sim.maxHp, sim.hp + 20); sim.mp = Math.min(sim.maxMp, sim.mp + 15);
            SoundFX.heart(soundEnabled); syncHud();
          }
        });

        // Co-op ally follows & fires bolts
        if (sim.coop) {
          ally.position.x += (sim.px + 2.2 - ally.position.x) * dt * 3;
          ally.position.z += (sim.pz + 1.5 - ally.position.z) * dt * 3;
          animateAvatarRig(ally, 3, t);
          allyShotT += dt;
          if (allyShotT > 1.8) {
            allyShotT = 0;
            const tgt = enemies.find((e) => !e.dead);
            if (tgt) {
              const orb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
              orb.position.set(ally.position.x, 1.3, ally.position.z); scene.add(orb);
              const dx = tgt.x - ally.position.x; const dz = tgt.z - ally.position.z; const d = Math.hypot(dx, dz) || 1;
              beams.push({ mesh: orb, target: tgt, vx: (dx / d) * 16, vz: (dz / d) * 16, dmg: 18, life: 1.3 });
            }
          }
        }

        // Update magic beams
        for (let i = beams.length - 1; i >= 0; i--) {
          const b = beams[i]; b.life -= dt;
          if (b.target && !b.target.dead) {
            const dx = b.target.x - b.mesh.position.x; const dz = b.target.z - b.mesh.position.z; const d = Math.hypot(dx, dz) || 1;
            b.vx = (dx / d) * 20; b.vz = (dz / d) * 20;
          }
          b.mesh.position.x += b.vx * dt; b.mesh.position.z += b.vz * dt;
          let hit = false;
          enemies.forEach((e) => { if (!e.dead && !hit && Math.hypot(e.x - b.mesh.position.x, e.z - b.mesh.position.z) < 1.8) { damageEnemy(e, b.dmg); hit = true; } });
          if (hit || b.life <= 0) { scene.remove(b.mesh); beams.splice(i, 1); }
        }

        // Update slash/shockwave arcs
        for (let i = slashArcs.length - 1; i >= 0; i--) {
          const sa = slashArcs[i]; sa.life -= dt;
          if (sa.grow) sa.mesh.scale.setScalar(1 + (0.45 - sa.life) * 11);
          if (sa.life <= 0) { scene.remove(sa.mesh); slashArcs.splice(i, 1); }
        }

        // Update villains & 3D Love Heart rows
        sim.hitCd = Math.max(0, sim.hitCd - dt);
        let aliveCount = 0;
        enemies.forEach((e) => {
          if (e.dead) return;
          aliveCount += 1;
          const dx = sim.px - e.x; const dz = sim.pz - e.z; const d = Math.hypot(dx, dz) || 1;
          if (d > 1.8) { e.x += (dx / d) * e.spd * dt; e.z += (dz / d) * e.spd * dt; }
          e.mesh.position.set(e.x, 0, e.z);
          e.mesh.rotation.y = Math.atan2(dx, dz);
          if (e.mesh.userData.rune) e.mesh.userData.rune.rotation.z += dt * 1.6;
          updateHeartRow3D(e.hRow, e.hp, e.maxHp, t, camera.position);
          if (d < 2.1 && sim.hitCd <= 0) {
            sim.hp = Math.max(0, sim.hp - 10); sim.hitCd = 1.0; syncHud();
            if (sim.hp <= 0) {
              sim.hp = 100; sim.mp = 100; sim.px = 0; sim.pz = 6;
              flash(language === 'bm' ? 'Hati dipulihkan di Istana!' : 'Hearts restored at Castle!');
              syncHud();
            }
          }
        });

        if (aliveCount === 0) {
          sim.wave += 1; spawnWave(sim.wave); syncHud();
        }

        if (mag > 0.1) avatar.rotation.y = Math.atan2(-jx, -jy);
        avatar.position.set(sim.px, sim.py, sim.pz);
        animateAvatarRig(avatar, mag * 6, t);
      }

      camera.position.lerp(new THREE.Vector3(sim.px, sim.py + 8.5 / zoomRef.current, sim.pz + 13.5 / zoomRef.current), 0.12);
      camera.lookAt(sim.px, 1.5, sim.pz - 3.5);
      ground.position.x = Math.round(sim.px / shadowTileUnit) * shadowTileUnit;
      ground.position.z = Math.round(sim.pz / shadowTileUnit) * shadowTileUnit;
      skyCtl.update(dt, t, sim.px, sim.pz);
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf); if (ro) ro.disconnect(); detachZoom();
      window.removeEventListener('keydown', onKD); window.removeEventListener('keyup', onKU);
      renderer.dispose();
    };
  }, [language, soundEnabled, flash]);

  const finishShadow = () => {
    const s = apiRef.current ? apiRef.current.snap() : hud;
    const xp = 20 + s.ko * 10 + s.cages * 20;
    const coins = 10 + s.ko * 6 + s.cages * 15;
    setSummary({ xp, coins, gems: Math.max(1, Math.floor(s.wave / 2)), wave: s.wave, ko: s.ko, cages: s.cages, stars: s.ko >= 8 ? 3 : s.ko >= 3 ? 2 : 1 });
  };

  return (
    <div className="fixed inset-0 z-40 bg-[#1A0B36] overflow-hidden">
      <div ref={mountRef} className="w-full h-full sk-touch-none" />
      <div className="absolute top-2.5 left-2.5 right-2.5 sm:top-3 sm:left-3 sm:right-3 z-20 flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-2 pointer-events-none">
        <div className="pointer-events-auto sk-glass-dark rounded-2xl px-2.5 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-xs font-bold space-y-1 max-w-full sm:max-w-[54%]">
          <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5"><span className="px-2 py-0.5 rounded-full bg-[#9333EA] text-[10px]">SHADOW REALM ∞</span><span className="text-[#FEF08A]">Wave {hud.wave} • KO {hud.ko}</span></div>
          <div className="flex items-center flex-wrap gap-1">
            {[0, 1, 2, 3, 4].map((i) => {
              const fill = hud.hp - i * 20;
              const icon = fill >= 16 ? 'heartFull' : fill >= 6 ? 'heartHalf' : 'heartEmpty';
              return <SvgIcon key={i} name={icon} className={'w-4 h-4 sm:w-5 sm:h-5 ' + (fill > 0 ? (hud.hp <= 30 ? 'sk-heart-low' : 'sk-heart-pulse') : 'opacity-50')} />;
            })}
            <span className="ml-1 text-[10px] text-sky-200">MP {hud.mp} • Cages {hud.cages}</span>
          </div>
        </div>
        <div className="pointer-events-auto flex items-center gap-1.5 flex-wrap sm:justify-end shrink-0">
          <button type="button" onClick={() => { pausedRef.current = true; setShowArmory(true); }} className="sk-candy-btn sk-candy-gold px-2.5 py-1 text-[11px]">Armory</button>
          <button type="button" onClick={() => setShowMap(true)} className="sk-candy-btn sk-candy-purple px-2.5 py-1 text-[11px]">Map</button>
          <button type="button" onClick={() => apiRef.current && apiRef.current.toggleCoop()} className={'sk-candy-btn px-2.5 py-1 text-[11px] ' + (hud.coop ? 'sk-candy-green' : 'sk-candy-blue')}>Co-op</button>
          <button type="button" onClick={finishShadow} className="sk-candy-btn sk-candy-red px-2.5 py-1 text-[11px]">Save</button>
        </div>
      </div>
      {hud.note && (
        <div className="absolute top-32 sm:top-[5.5rem] left-1/2 -translate-x-1/2 z-20 pointer-events-none max-w-[92vw]">
          <div className="sk-ribbon sk-ribbon-purple text-xs px-5 py-1 whitespace-nowrap">{hud.note}</div>
        </div>
      )}
      <div className="absolute bottom-6 left-3 sm:left-5 z-20"><VirtualJoystick onChange={(v) => { joyRef.current = v; }} /></div>
      <div className="absolute bottom-6 right-3 sm:right-4 z-20 grid grid-cols-2 gap-1.5 items-end sm:flex sm:items-end sm:gap-2">
        <button type="button" onClick={() => apiRef.current && apiRef.current.refillMagic()} className="sk-action-orb w-14 h-14 sm:w-16 sm:h-16 text-[8px] sm:text-[9px] sm:order-1" style={{ background: 'linear-gradient(180deg,#86EFAC 0%,#16A34A 100%)', boxShadow: '0 5px 0 #14532D' }}><SvgIcon name="magicOrb" className="w-4 h-4 sm:w-5 sm:h-5" /><span>+MAGIC</span></button>
        <button type="button" onClick={() => apiRef.current && apiRef.current.cast()} className="sk-action-orb w-14 h-14 sm:w-16 sm:h-16 text-[9px] sm:text-[10px] sm:order-3" style={{ background: 'linear-gradient(180deg,#D8B4FE 0%,#9333EA 100%)', boxShadow: '0 5px 0 #4C1D95' }}><SvgIcon name="bolt" className="w-4 h-4 sm:w-5 sm:h-5" /><span>CAST</span></button>
        <button type="button" onClick={() => apiRef.current && apiRef.current.slash()} className="sk-action-orb w-14 h-14 sm:w-[4.5rem] sm:h-[4.5rem] text-[9px] sm:text-[10px] sm:order-2" style={{ background: 'linear-gradient(180deg,#FB7185 0%,#DC2626 100%)', boxShadow: '0 5px 0 #7F1D1D' }}><SvgIcon name="sword" className="w-4 h-4 sm:w-5 sm:h-5" /><span>SLASH</span></button>
        <button type="button" onMouseDown={() => { jumpRef.current = true; }} onTouchStart={(e) => { e.preventDefault(); jumpRef.current = true; }} className="sk-action-orb w-14 h-14 sm:w-16 sm:h-16 text-[9px] sm:text-[10px] sm:order-4" style={{ background: 'linear-gradient(180deg,#FDE047 0%,#D97706 100%)', boxShadow: '0 5px 0 #92400E', color: '#451A03' }}><SvgIcon name="jumpArrow" className="w-4 h-4 sm:w-5 sm:h-5" /><span>JUMP</span></button>
      </div>
      {showArmory && (
        <GameModalShell ribbon="SHADOW ARMORY" ribbonColor="sk-ribbon-gold" onClose={() => { setShowArmory(false); pausedRef.current = false; }} maxWidth="max-w-md">
          <div className="space-y-2 text-xs font-bold text-[#3D2508]">
            {SHADOW_ARMORY.map((it) => {
              const owned = (child.ownedShadowGear || []).includes(it.id);
              const eqKey = it.slot === 'weapon' ? 'shadowWeapon' : it.slot === 'shield' ? 'shadowShield' : 'shadowRobe';
              const eq = child.equipped[eqKey] === it.id;
              return (
                <div key={it.id} className="sk-gloss-inset px-3 py-2 flex items-center justify-between gap-2">
                  <div>
                    <div className="sk-game-font text-sm">{it.name}</div>
                    <div className="text-[10px] text-[#8F5B24] capitalize">{it.slot}{it.dmg ? (' • DMG ' + it.dmg) : ''}{it.def ? (' • DEF ' + it.def) : ''}</div>
                  </div>
                  <button type="button" onClick={() => { if (onEquipGear) onEquipGear(it); setTimeout(() => { if (apiRef.current) apiRef.current.refreshGear(); }, 40); }} className={'sk-candy-btn px-3 py-1 text-[10px] ' + (eq ? 'sk-candy-gold' : owned ? 'sk-candy-blue' : 'sk-candy-green')}>
                    {eq ? 'Equipped' : owned ? 'Equip' : (it.coins + 'C')}
                  </button>
                </div>
              );
            })}
          </div>
        </GameModalShell>
      )}
      {showMap && (
        <GameModalShell ribbon="SHADOW REALM STATUS" ribbonColor="sk-ribbon-purple" onClose={() => setShowMap(false)} maxWidth="max-w-xs">
          <div className="space-y-2 text-xs font-bold text-[#3D2508]">
            <div className="sk-gloss-inset p-3">Wave: {hud.wave} • KO: {hud.ko} • Cages Freed: {hud.cages}</div>
            <div className="sk-gloss-inset p-3">Villains: Slime, Dark Knight, Wizard, Golem, Fire Demon, Skeleton, Reaper, Goblin &amp; Dark Overlord Boss (Wave 3/6/9...)</div>
          </div>
        </GameModalShell>
      )}
      {question && <GameQuestionPopup theme="green" badge="+MAGIC RECHARGE" title={language === 'bm' ? 'Jawab betul untuk MP 100 & +2 Hati!' : 'Correct refills MP 100 & restores +2 Hearts!'} question={question} language={language} soundEnabled={soundEnabled} onAnswer={(ok) => { if (qCbRef.current) qCbRef.current(ok); }} />}
      {summary && <WorldSummaryModal title={'Shadow Realm • Wave ' + summary.wave + ' • ' + summary.ko + ' KO'} language={language} starsEarned={summary.stars} stats={[{ label: 'KO', value: summary.ko, icon: 'sword' }, { label: '+XP', value: '+' + summary.xp, icon: 'bolt' }, { label: '+Coins', value: '+' + summary.coins, icon: 'coin' }, { label: '+Diamonds', value: '+' + summary.gems, icon: 'gem' }]} onDone={() => { onFinishRef.current('shadow', summary.xp, summary.coins, summary.gems, summary.ko, summary.ko, 'Shadow Realm: Wave ' + summary.wave + ' (' + summary.ko + ' KO)'); onExit(); }} />}
    </div>
  );
}

/* =========================================================================
   MAIN APPLICATION SHELL (Firebase Cloud Sync Across Devices!)
   ========================================================================= */
function SifirKlubMain() {
  const [familyCode, setFamilyCode] = useState(() => {
    try {
      return typeof window !== 'undefined' && window.localStorage
        ? String(window.localStorage.getItem('sifir_klub_family_code') || '').trim().toUpperCase().slice(0, 64)
        : '';
    } catch (e) {
      return '';
    }
  });
  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        if (familyCode) window.localStorage.setItem('sifir_klub_family_code', familyCode);
        else window.localStorage.removeItem('sifir_klub_family_code');
      }
    } catch (e) {}
  }, [familyCode]);
  const [user, setUser] = useState(null);
  const [cloudStatus, setCloudStatus] = useState('connecting');
  const [codeDraft, setCodeDraft] = useState('');
  const [language, setLanguage] = useState('en');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicOn, setMusicOn] = useState(true);
  const [musicStarted, setMusicStarted] = useState(false);
  const [skyPreset, setSkyPreset] = useState('auto');

  const [children, setChildren] = useState([]);
  const [guestProfile, setGuestProfile] = useState(() => createEmptyChild('Guest', 2, 'easy'));
  const [activeChildId, setActiveChildId] = useState(null);
  const childrenRef = useRef([]);
  const guestRef = useRef(guestProfile);
  const [activeTab, setActiveTab] = useState('home');
  const [selectedWorldId, setSelectedWorldId] = useState('dash');
  const [playingWorldId, setPlayingWorldId] = useState(null);
  const [howToWorld, setHowToWorld] = useState(null);
  const [showMissions, setShowMissions] = useState(false);

  const [childForm, setChildForm] = useState({ name: '', year: 2, difficulty: 'easy', tables: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] });
  const [editingChild, setEditingChild] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const tapLogoRef = useRef({ count: 0, ts: 0 });
  const [showAdminPin, setShowAdminPin] = useState(false);
  const [adminPinInput, setAdminPinInput] = useState('');
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  const [previewCompId, setPreviewCompId] = useState(null);

  const [learnTable, setLearnTable] = useState(2);
  const [learnMode, setLearnMode] = useState('quiz');
  const [learnItem, setLearnItem] = useState('diamond');
  const [exploreA, setExploreA] = useState(4);
  const [exploreB, setExploreB] = useState(3);
  const [learnPulse, setLearnPulse] = useState(0);
  const [learnQ, setLearnQ] = useState(() => DynamicQuestionEngine.generateQuestion({ tables: [2], difficulty: 'easy', type: 'standard', language: 'en' }));
  const [learnFeedback, setLearnFeedback] = useState(null);
  const [learnStreak, setLearnStreak] = useState(0);
  const [practiceRun, setPracticeRun] = useState(null);

  // 1) Sign in to Firebase Auth FIRST (once on mount)
  useEffect(() => {
    if (!auth) {
      setCloudStatus('offline');
      return undefined;
    }
    let cancelled = false;
    const initAuth = async () => {
      try {
        let useEnvToken = false;
        if (
          typeof __initial_auth_token !== 'undefined' &&
          __initial_auth_token &&
          typeof __firebase_config !== 'undefined' &&
          __firebase_config
        ) {
          try {
            useEnvToken = JSON.parse(__firebase_config).projectId === USER_FIREBASE_CONFIG.projectId;
          } catch (e) {
            useEnvToken = false;
          }
        }
        if (useEnvToken) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        try {
          await signInAnonymously(auth);
        } catch (anonErr) {
          console.error('Firebase auth error:', anonErr);
          if (!cancelled) setCloudStatus('offline');
        }
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (!cancelled) {
        setUser(fbUser);
        if (fbUser) setCloudStatus((s) => (s === 'offline' ? 'connecting' : s));
      }
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  // Keep refs aligned with latest state for race-free cloud writes
  useEffect(() => { childrenRef.current = children; }, [children]);
  useEffect(() => { guestRef.current = guestProfile; }, [guestProfile]);

  // 2) Subscribe to real-time Firestore family document (guarded by authenticated user)
  useEffect(() => {
    if (!user || !db || !familyCode) return undefined;
    const famId = sanitizeFamilyId(familyCode);
    const famRef = doc(db, 'artifacts', appId, 'public', 'data', 'sifir_families', famId);
    setCloudStatus('connecting');
    const unsubscribe = onSnapshot(
      famRef,
      (snap) => {
        setCloudStatus('synced');
        if (!snap.exists()) return;
        const data = snap.data() || {};
        if (data.guestProfile && typeof data.guestProfile === 'object') {
          const normGuest = normalizeChild(data.guestProfile);
          guestRef.current = normGuest;
          setGuestProfile(normGuest);
        }
        if (data.childrenMap && typeof data.childrenMap === 'object') {
          const list = Object.values(data.childrenMap)
            .filter((x) => x && typeof x === 'object' && x.id)
            .map(normalizeChild)
            .sort((a, b) => String(a.id).localeCompare(String(b.id)));
          childrenRef.current = list;
          setChildren(list);
          setActiveChildId((prevId) => {
            if (prevId && list.some((c) => c.id === prevId)) return prevId;
            return list[0] ? list[0].id : null;
          });
        } else {
          childrenRef.current = [];
          setChildren([]);
          setActiveChildId(null);
        }
      },
      (err) => {
        console.error('Firestore listener error:', err);
        setCloudStatus('offline');
      }
    );
    return () => unsubscribe();
  }, [user, familyCode]);

  // Cloud write helpers using strict RULE 1 path + merge-safe updates
  const saveChildToCloud = useCallback(async (childObj) => {
    if (!db || !user || !familyCode || !childObj || !childObj.id) return;
    try {
      setCloudStatus('saving');
      const famRef = doc(db, 'artifacts', appId, 'public', 'data', 'sifir_families', sanitizeFamilyId(familyCode));
      const cleanChild = JSON.parse(JSON.stringify(childObj));
      await setDoc(famRef, {
        familyCode: String(familyCode).slice(0, 64),
        updatedAt: Date.now(),
        childrenMap: { [cleanChild.id]: cleanChild }
      }, { merge: true });
      setCloudStatus('synced');
    } catch (err) {
      console.error('Firestore save child error:', err);
      setCloudStatus('offline');
    }
  }, [user, familyCode]);

  const saveGuestToCloud = useCallback(async (guestObj) => {
    if (!db || !user || !familyCode || !guestObj) return;
    try {
      setCloudStatus('saving');
      const famRef = doc(db, 'artifacts', appId, 'public', 'data', 'sifir_families', sanitizeFamilyId(familyCode));
      const cleanGuest = JSON.parse(JSON.stringify(guestObj));
      await setDoc(famRef, {
        familyCode: String(familyCode).slice(0, 64),
        updatedAt: Date.now(),
        guestProfile: cleanGuest
      }, { merge: true });
      setCloudStatus('synced');
    } catch (err) {
      console.error('Firestore save guest error:', err);
      setCloudStatus('offline');
    }
  }, [user, familyCode]);

  const deleteChildFromCloud = useCallback(async (childId) => {
    if (!db || !user || !familyCode || !childId) return;
    try {
      setCloudStatus('saving');
      const famRef = doc(db, 'artifacts', appId, 'public', 'data', 'sifir_families', sanitizeFamilyId(familyCode));
      await updateDoc(famRef, {
        ['childrenMap.' + childId]: deleteField(),
        updatedAt: Date.now()
      });
      setCloudStatus('synced');
    } catch (err) {
      console.error('Firestore delete child error:', err);
      setCloudStatus('offline');
    }
  }, [user, familyCode]);

  const isGuest = children.length === 0 || !children.some((c) => c.id === activeChildId);
  const activeChild = useMemo(() => children.find((c) => c.id === activeChildId) || guestProfile, [children, activeChildId, guestProfile]);

  useEffect(() => {
    const w = WORLDS.find((x) => x.id === (playingWorldId || selectedWorldId)) || WORLDS[0];
    AmbientMusicEngine.setMood(w.music || 'cozy');
  }, [playingWorldId, selectedWorldId]);

  const toggleMusic = () => {
    const next = !musicOn; setMusicOn(next); AmbientMusicEngine.setEnabled(next);
    if (next) setMusicStarted(true); SoundFX.click(soundEnabled);
  };
  const handleGlobalUnlock = () => { if (musicOn && !musicStarted) { AmbientMusicEngine.unlockAndPlay(); setMusicStarted(true); } };

  useEffect(() => {
    const onKey = (e) => { if ((e.ctrlKey || e.metaKey) && e.shiftKey && String(e.key).toLowerCase() === 'a') { e.preventDefault(); setShowAdminPin(true); } };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSecretTap = () => {
    const now = Date.now(); if (now - tapLogoRef.current.ts > 2000) tapLogoRef.current.count = 0;
    tapLogoRef.current.ts = now; tapLogoRef.current.count += 1;
    if (tapLogoRef.current.count >= 5) { tapLogoRef.current.count = 0; setShowAdminPin(true); }
  };

  const resetFamilyWorkspace = useCallback(() => {
    const freshGuest = createEmptyChild('Guest', 2, 'easy');
    childrenRef.current = [];
    guestRef.current = freshGuest;
    setChildren([]);
    setActiveChildId(null);
    setGuestProfile(freshGuest);
  }, []);

  const commitFamily = (e) => {
    if (e) e.preventDefault();
    const cleaned = codeDraft.trim().toUpperCase().slice(0, 64);
    if (!cleaned) return;
    resetFamilyWorkspace();
    setFamilyCode(cleaned);
    setCodeDraft('');
    AmbientMusicEngine.unlockAndPlay('cozy');
    setMusicStarted(true);
    SoundFX.good(soundEnabled);
  };

  // Works for BOTH child profiles AND Guest mode — optimistic UI update + instant Firestore sync
  const updateActiveChild = useCallback((updater) => {
    if (isGuest) {
      const next = normalizeChild(updater(guestRef.current));
      guestRef.current = next;
      setGuestProfile(next);
      saveGuestToCloud(next);
    } else {
      const prevList = childrenRef.current;
      const target = prevList.find((c) => c.id === activeChildId);
      if (!target) return;
      const next = normalizeChild(updater(target));
      const nextList = prevList.map((c) => (c.id === activeChildId ? next : c));
      childrenRef.current = nextList;
      setChildren(nextList);
      saveChildToCloud(next);
    }
  }, [isGuest, activeChildId, saveGuestToCloud, saveChildToCloud]);

  const recordWorldFinish = (worldId, xpGain, coinGain, gemGain, answered, correct, logText) => {
    updateActiveChild((c) => ({
      ...c,
      xp: c.xp + Math.max(0, Math.round(xpGain)),
      coins: c.coins + Math.max(0, Math.round(coinGain)),
      gems: c.gems + Math.max(0, Math.round(gemGain)),
      worldStats: { ...c.worldStats, [worldId]: (c.worldStats[worldId] || 0) + 1 },
      recentActivity: [logText, ...(c.recentActivity || [])].slice(0, 8)
    }));
  };

  const handleEquipShadowGear = (item) => {
    const owned = (activeChild.ownedShadowGear || []).includes(item.id);
    const eqKey = item.slot === 'weapon' ? 'shadowWeapon' : item.slot === 'shield' ? 'shadowShield' : 'shadowRobe';
    if (owned) {
      updateActiveChild((c) => ({ ...c, equipped: { ...c.equipped, [eqKey]: item.id } })); SoundFX.click(soundEnabled);
    } else if (activeChild.coins >= item.coins && activeChild.xp >= item.xp) {
      updateActiveChild((c) => ({ ...c, coins: c.coins - item.coins, ownedShadowGear: [...c.ownedShadowGear, item.id], equipped: { ...c.equipped, [eqKey]: item.id } })); SoundFX.good(soundEnabled);
    }
  };

  const nextLearnQuestion = useCallback((tbl) => {
    const tNum = tbl || learnTable;
    setLearnQ(DynamicQuestionEngine.generateQuestion({ tables: [tNum], difficulty: 'easy', type: 'standard', language }));
    setLearnFeedback(null);
  }, [learnTable, language]);

  const cycleSky = () => { const idx = SKY_PRESETS.indexOf(skyPreset); setSkyPreset(SKY_PRESETS[(idx + 1) % SKY_PRESETS.length]); SoundFX.click(soundEnabled); };

  if (!familyCode) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center p-4" onClick={handleGlobalUnlock}>
        <style>{GLOBAL_STYLES}</style>
        <div className="relative w-full max-w-sm sk-pop-in">
          <div className="relative z-20 mx-auto w-24 h-20 -mb-9 flex items-center justify-center">
            <GlossyGlitterSparkles count={6} />
            <div className="flex items-end gap-1">
              <SvgIcon name="star" className="w-6 h-6 -rotate-12" />
              <div className="w-16 h-16 rounded-2xl border-4 border-white flex items-center justify-center shadow-xl" style={{ background: 'linear-gradient(180deg,#60A5FA 0%,#2563EB 60%,#1D4ED8 100%)', boxShadow: '0 6px 0 #1E3A8A' }}><span className="sk-game-font text-3xl font-bold text-[#FEF08A]">X</span></div>
              <SvgIcon name="star" className="w-6 h-6 rotate-12" />
            </div>
          </div>
          <form onSubmit={commitFamily} className="sk-gloss-card pt-12 pb-6 px-5 text-center space-y-4">
            <div className="pt-1"><span className="sk-ribbon sk-ribbon-blue text-xs sm:text-sm">WELCOME TO SIFIR KLUB!</span></div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-[#8F5B24]">3D Multiplication Adventure Platform</div>
            <div className="sk-gloss-inset p-3.5 text-left space-y-2.5">
              <p className="text-xs font-semibold text-[#5C3206] leading-relaxed">{language === 'bm' ? 'Masukkan Nama atau Kod Keluarga unik supaya profil dan kemajuan anak-anak disimpan & disegerakkan di awan merentas semua peranti.' : 'Choose a unique Family Name or Family Code so your children stay saved and synced in the cloud across all devices.'}</p>
              <label className="block text-[11px] font-bold text-[#7C4A12]">Family Name / Family Code</label>
              <input type="text" value={codeDraft} onChange={(e) => setCodeDraft(e.target.value)} placeholder="e.g. AHMAD-KL or WARISAN-2026" className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#60A5FA] text-[#1E3A8A] font-bold text-sm focus:outline-none focus:border-[#2563EB]" />
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setLanguage((l) => (l === 'en' ? 'bm' : 'en'))} className="sk-candy-btn sk-candy-blue px-4 py-2.5 text-xs">{language === 'en' ? 'BM / EN' : 'EN / BM'}</button>
              <button type="submit" className="sk-candy-btn sk-candy-green flex-1 py-2.5 text-sm"><SvgIcon name="play" className="w-4 h-4" /><span>{language === 'bm' ? 'Mula Ruang Keluarga' : 'Start Family Workspace'}</span></button>
            </div>
            <div className="text-[10px] font-bold text-[#8F5B24]">{FOOTER_TEXT}</div>
          </form>
        </div>
      </div>
    );
  }

  if (playingWorldId) {
    const common = { child: activeChild, language, soundEnabled, timeOverride: skyPreset, onFinish: recordWorldFinish, onExit: () => setPlayingWorldId(null) };
    return (
      <>
        <style>{GLOBAL_STYLES}</style>
        {playingWorldId === 'dash' && <DashWorldGame {...common} />}
        {playingWorldId === 'build' && <BuildCityWorldGame {...common} />}
        {playingWorldId === 'treasure' && <TreasureQuestWorldGame {...common} />}
        {playingWorldId === 'speed' && <SpeedCircuitWorldGame {...common} onUpdateEquipped={(patch) => updateActiveChild((c) => ({ ...c, equipped: { ...c.equipped, ...patch } }))} />}
        {playingWorldId === 'pet' && <PetParadiseWorldGame {...common} />}
        {playingWorldId === 'academy' && <NumberAcademyWorldGame {...common} />}
        {playingWorldId === 'shadow' && <ShadowRealmWorldGame {...common} onEquipGear={handleEquipShadowGear} />}
      </>
    );
  }

  const lvInfo = getLevelInfo(activeChild.xp);
  const selectedWorld = WORLDS.find((w) => w.id === selectedWorldId) || WORLDS[0];
  const skyBadgeLabel = skyPreset === 'auto' ? ('Auto: ' + getSkyMood('auto').label) : getSkyMood(skyPreset).label;

  return (
    <div className="min-h-screen w-full px-3 sm:px-5 pt-3 pb-24" onClick={handleGlobalUnlock}>
      <style>{GLOBAL_STYLES}</style>

      <header className="max-w-6xl mx-auto sk-glass-dark rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 flex-wrap mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <button type="button" onClick={handleSecretTap} className="w-10 h-10 rounded-xl border-2 border-white flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(180deg,#60A5FA 0%,#2563EB 100%)', boxShadow: '0 3px 0 #1E3A8A' }} aria-label="Sifir Klub"><span className="sk-game-font text-xl font-bold text-[#FEF08A]">X</span></button>
          <div className="min-w-0"><div className="sk-game-font text-base sm:text-lg font-bold leading-none">Sifir Klub</div><div className="text-[9px] uppercase tracking-widest text-sky-200 truncate">3D Multiplication Adventure Platform</div></div>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <button type="button" onClick={toggleMusic} className={'sk-candy-btn px-2.5 py-1 text-[11px] ' + (musicOn ? 'sk-candy-green' : 'sk-candy-navy')}>
            {musicOn && musicStarted ? (<span className="flex items-end gap-0.5 h-3.5"><span className="sk-eq-bar" style={{ animationDelay: '0s' }} /><span className="sk-eq-bar" style={{ animationDelay: '0.2s' }} /><span className="sk-eq-bar" style={{ animationDelay: '0.4s' }} /></span>) : null}
            <span>{musicOn ? (musicStarted ? 'Music ON' : 'Tap Music') : 'Music OFF'}</span>
          </button>
          <button type="button" onClick={cycleSky} className="sk-candy-btn sk-candy-navy px-2.5 py-1 text-[11px]">{skyBadgeLabel}</button>
          <button type="button" onClick={() => setSoundEnabled((s) => !s)} className="w-8 h-8 rounded-full bg-white/15 border border-white/30 flex items-center justify-center" aria-label="Toggle SFX"><SvgIcon name={soundEnabled ? 'soundOn' : 'soundOff'} className="w-4 h-4" /></button>
          <button type="button" onClick={() => setLanguage((l) => (l === 'en' ? 'bm' : 'en'))} className="sk-candy-btn sk-candy-blue px-2.5 py-1 text-[11px]">{language.toUpperCase()}</button>
          <button type="button" onClick={() => setActiveTab('avatar')} className="sk-candy-btn sk-candy-gold px-3 py-1 text-[11px]">Avatar Studio</button>
          <button type="button" onClick={() => setActiveTab('parents')} className="sk-candy-btn sk-candy-navy px-3 py-1 text-[11px]">Parents Hub</button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto">
        {activeTab === 'home' && (
          <div className="flex flex-col gap-3 sm:block sm:relative sm:rounded-3xl sm:overflow-hidden sm:border-4 sm:border-[#60A5FA]/50 sm:shadow-2xl sm:h-[60vh] sm:min-h-[400px] sm:max-h-[620px]">
            <div className="relative rounded-3xl overflow-hidden border-4 border-[#60A5FA]/50 shadow-2xl h-[38vh] min-h-[270px] max-h-[340px] sm:h-full sm:min-h-0 sm:max-h-none sm:rounded-none sm:border-0 sm:shadow-none">
              <DioramaWorld3D equipped={activeChild.equipped} companionLevels={activeChild.companionLevels} selectedWorldId={selectedWorldId} timeOverride={skyPreset} onSelectWorld={(id) => { setSelectedWorldId(id); SoundFX.click(soundEnabled); }} />
              <div className="absolute top-2.5 left-2.5 right-2.5 sm:top-3 sm:left-3 sm:right-3 flex items-start justify-between gap-2 pointer-events-none">
                <div className="pointer-events-auto sk-glass-dark rounded-2xl px-2.5 py-1.5 sm:px-3 sm:py-2 flex items-center gap-2 sm:gap-2.5 min-w-0">
                  <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-[#FACC15] border-2 border-white flex items-center justify-center text-[#451A03] sk-game-font text-xs sm:text-base font-bold shrink-0">{lvInfo.level}</div>
                  <div className="min-w-0">
                    <div className="text-[11px] sm:text-xs font-bold truncate">{activeChild.name} <span className="text-[#FDE047]">LV {lvInfo.level}</span></div>
                    <div className="w-16 sm:w-24 h-1.5 sm:h-2 rounded-full bg-white/20 overflow-hidden mt-0.5"><div className="h-full bg-[#4ADE80]" style={{ width: lvInfo.into + '%' }} /></div>
                  </div>
                </div>
                <div className="pointer-events-auto flex flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-1.5 shrink-0">
                  <div className="sk-glass-dark rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1 flex items-center gap-2 text-[11px] sm:text-xs font-bold">
                    <span className="flex items-center gap-1"><SvgIcon name="coin" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />{activeChild.coins}</span>
                    <span className="flex items-center gap-1"><SvgIcon name="gem" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />{activeChild.gems}</span>
                  </div>
                  <button type="button" onClick={() => setShowMissions(true)} className="sk-candy-btn sk-candy-blue px-2.5 py-1 sm:px-3 text-[10px] sm:text-xs whitespace-nowrap">Daily Missions</button>
                </div>
              </div>
            </div>
            <div className="flex flex-col-reverse sm:flex-row sm:items-end justify-between gap-2.5 sm:absolute sm:bottom-3 sm:left-3 sm:right-3 sm:z-10 sm:pointer-events-none">
              <div className="sk-glass-dark rounded-2xl p-3 sm:max-w-sm sm:pointer-events-auto">
                <div className="sk-game-font text-lg font-bold text-[#FEF08A]">{selectedWorld.name}</div>
                <div className="text-[11px] text-sky-100 mt-0.5 mb-2.5">{language === 'bm' ? selectedWorld.descBm : selectedWorld.descEn}</div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setPlayingWorldId(selectedWorld.id)} className="sk-candy-btn sk-candy-green px-4 py-2 text-xs sm:text-sm"><SvgIcon name="play" className="w-4 h-4" /><span>PLAY WORLD</span></button>
                  <button type="button" onClick={() => setHowToWorld(selectedWorld)} className="sk-candy-btn sk-candy-blue px-3.5 py-2 text-xs">{language === 'bm' ? 'Cara Main' : 'How to Play'}</button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 justify-center sm:justify-end sm:max-w-md sm:pointer-events-auto">
                {WORLDS.map((w) => (<button key={w.id} type="button" onClick={() => setSelectedWorldId(w.id)} className={'sk-candy-btn px-2.5 py-1 text-[11px] ' + (selectedWorldId === w.id ? 'sk-candy-gold' : 'sk-candy-navy')}>{w.name}</button>))}
                <button type="button" onClick={() => { setActiveTab('learn'); SoundFX.click(soundEnabled); }} className="sk-candy-btn sk-candy-blue px-3 py-1 text-[11px]"><SvgIcon name="learn" className="w-3.5 h-3.5" /><span>Learn</span></button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'worlds' && (
          <div className="pb-10">
            <GlossyLevelPlaque title={language === 'bm' ? '7 Dunia Tanpa Had' : '7 Endless Worlds'} subtitle={language === 'bm' ? 'PILIH PENGEMBARAAN 3D ANDA' : 'CHOOSE YOUR 3D ADVENTURE'} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {WORLDS.map((w) => (
                <div key={w.id} className="sk-gloss-card p-4 flex flex-col justify-between gap-3">
                  <div>
                    <div className="h-2.5 rounded-full mb-2.5" style={{ background: 'linear-gradient(90deg,' + w.dot + ', ' + w.accent + ')' }} />
                    <div className="flex items-center justify-between gap-2"><div className="sk-game-font text-xl font-bold text-[#3D2508]">{w.name}</div><span className="px-2 py-0.5 rounded-full bg-[#22C55E] text-white text-[10px] font-bold">∞ 3D</span></div>
                    <div className="text-xs font-bold text-[#B45309]">{language === 'bm' ? w.genreBm : w.genreEn}</div>
                    <div className="text-xs font-semibold text-[#5C3206] mt-1">{language === 'bm' ? w.descBm : w.descEn}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setPlayingWorldId(w.id)} className="sk-candy-btn sk-candy-green flex-1 py-2.5 text-xs sm:text-sm"><SvgIcon name="play" className="w-4 h-4" /><span>PLAY WORLD</span></button>
                    <button type="button" onClick={() => setHowToWorld(w)} className="sk-candy-btn sk-candy-blue px-3.5 py-2.5 text-xs"><SvgIcon name="book" className="w-4 h-4" /><span>{language === 'bm' ? 'Cara Main' : 'How to Play'}</span></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'learn' && (
          <div className="space-y-4 pb-10">
            <GlossyLevelPlaque title="Learning Lab" subtitle={(language === 'bm' ? 'CARTA ×' : 'TABLES ×') + learnTable} />
            <div className="sk-gloss-card p-4 space-y-3">
              <div className="flex flex-wrap justify-center gap-1.5">
                {[1,2,3,4,5,6,7,8,9,10,11,12].map((n) => (<button key={n} type="button" onClick={() => { setLearnTable(n); setExploreA(n); nextLearnQuestion(n); SoundFX.click(soundEnabled); }} className={'sk-candy-btn px-3 py-1.5 text-xs ' + (learnTable === n ? 'sk-candy-gold' : 'sk-candy-navy')}>×{n}</button>))}
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <button type="button" onClick={() => setLearnMode('quiz')} className={'sk-candy-btn px-3.5 py-1.5 text-xs ' + (learnMode === 'quiz' ? 'sk-candy-gold' : 'sk-candy-blue')}>3D Interactive Quiz</button>
                <button type="button" onClick={() => setLearnMode('explore')} className={'sk-candy-btn px-3.5 py-1.5 text-xs ' + (learnMode === 'explore' ? 'sk-candy-gold' : 'sk-candy-blue')}>Free 3D Explorer</button>
                <button type="button" onClick={() => setLearnMode('table')} className={'sk-candy-btn px-3.5 py-1.5 text-xs ' + (learnMode === 'table' ? 'sk-candy-gold' : 'sk-candy-purple')}><SvgIcon name="table" className="w-3.5 h-3.5" /><span>{language === 'bm' ? 'Carta Sifir' : 'Multiplication Table'}</span></button>
              </div>
              {learnMode !== 'table' && (
                <>
                  <div className="sk-3d-stage-frame"><div className="sk-3d-stage-inner h-56 sm:h-64"><InteractiveLearnStage3D equipped={activeChild.equipped} companionLevels={activeChild.companionLevels} groups={learnMode === 'explore' ? exploreA : learnQ.a} perGroup={learnMode === 'explore' ? exploreB : learnQ.b} itemKind={learnItem} pulseKey={learnPulse} /></div></div>
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex gap-1.5 flex-wrap">{['diamond', 'coin', 'emerald', 'ruby'].map((k) => (<button key={k} type="button" onClick={() => setLearnItem(k)} className={'sk-candy-btn px-3 py-1 text-xs capitalize ' + (learnItem === k ? 'sk-candy-gold' : 'sk-candy-blue')}>{k === 'coin' ? 'Star Coin' : k}</button>))}</div>
                    <button type="button" onClick={() => { setLearnPulse((p) => p + 1); SoundFX.coin(soundEnabled); }} className="sk-candy-btn sk-candy-green px-4 py-1.5 text-xs">{language === 'bm' ? 'Kira Bersama!' : 'Count Together!'}</button>
                  </div>
                  {learnMode === 'explore' && (
                    <div className="sk-gloss-inset p-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-bold text-[#3D2508]">
                      <label>Groups (1–12): {exploreA}<input type="range" min="1" max="12" value={exploreA} onChange={(e) => setExploreA(Number(e.target.value))} className="w-full" /></label>
                      <label>Items Each (1–12): {exploreB}<input type="range" min="1" max="12" value={exploreB} onChange={(e) => setExploreB(Number(e.target.value))} className="w-full" /></label>
                      <div className="sm:col-span-2 text-center sk-game-font text-lg">{exploreA} × {exploreB} = {exploreA * exploreB}</div>
                    </div>
                  )}
                </>
              )}
            </div>
            {learnMode === 'table' && <SifirTableInteractive table={learnTable} equipped={activeChild.equipped} companionLevels={activeChild.companionLevels} language={language} soundEnabled={soundEnabled} onReward={(xpG, cG, gG, txt) => updateActiveChild((c) => ({ ...c, xp: c.xp + xpG, coins: c.coins + cG, gems: c.gems + gG, lessonsDone: Array.from(new Set([...(c.lessonsDone || []), learnTable])), recentActivity: [txt, ...(c.recentActivity || [])].slice(0, 8) }))} />}
            {learnMode === 'quiz' && (
              <div className="sk-gloss-card p-4 space-y-3">
                <div className="flex items-center justify-between"><span className="sk-ribbon sk-ribbon-blue text-xs px-4 py-1">3D Interactive Quiz</span><span className="px-3 py-1 rounded-full bg-[#FEF08A] text-[#451A03] text-xs font-bold">Streak: {learnStreak}</span></div>
                <div className="sk-gloss-inset p-4 text-center"><div className="sk-game-font text-3xl font-bold text-[#3D2508]">{learnQ.prompt}</div><div className="text-[11px] font-bold text-[#8F5B24] mt-1">{language === 'bm' ? 'Kira kumpulan 3D di atas atau tekan Kira Bersama!' : 'Count the 3D groups above or tap Count Together!'}</div></div>
                <div className="grid grid-cols-2 gap-2.5">
                  {(learnQ.options || []).map((opt, idx) => (
                    <button key={String(opt) + '_' + idx} type="button" disabled={!!learnFeedback} onClick={() => {
                      const ok = String(opt) === String(learnQ.answer);
                      if (ok) { SoundFX.good(soundEnabled); setLearnStreak((s) => s + 1); setLearnFeedback({ ok: true, text: language === 'bm' ? 'Hebat! Betul!' : 'Awesome! Correct!', subText: language === 'bm' ? '+15 XP • +10 Syiling' : 'Great Job! +15 XP • +10 Coins' }); updateActiveChild((c) => ({ ...c, xp: c.xp + 15, coins: c.coins + 10 })); }
                      else { SoundFX.wrong(soundEnabled); setLearnStreak(0); setLearnFeedback({ ok: false, text: language === 'bm' ? 'Cuba Lagi!' : 'Nice Try!', subText: (language === 'bm' ? 'Jawapan: ' : 'Answer: ') + learnQ.displayAnswer + ' • 0 XP' }); }
                      setTimeout(() => nextLearnQuestion(learnTable), 1100);
                    }} className={'sk-candy-btn py-3 text-lg ' + ['sk-candy-red', 'sk-candy-blue', 'sk-candy-green', 'sk-candy-gold'][idx % 4]}>{String(opt)}</button>
                  ))}
                </div>
                {learnFeedback && <GlossyFeedbackBadge ok={learnFeedback.ok} text={learnFeedback.text} subText={learnFeedback.subText} />}
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => nextLearnQuestion(learnTable)} className="sk-candy-btn sk-candy-purple px-4 py-2 text-xs">New Question</button>
                  <button type="button" onClick={() => { SoundFX.good(soundEnabled); updateActiveChild((c) => ({ ...c, xp: c.xp + 20, coins: c.coins + 15, lessonsDone: Array.from(new Set([...(c.lessonsDone || []), learnTable])) })); }} className="sk-candy-btn sk-candy-green flex-1 py-2 text-xs"><SvgIcon name="trophy" className="w-4 h-4" /><span>Complete Lesson (+20 XP)</span></button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'practice' && (
          <div className="pb-10">
            <GlossyLevelPlaque title="Practice Arena" subtitle={language === 'bm' ? '6 PERMAINAN MINI BERBEZA' : '6 UNIQUE ARCADE MINI-GAMES'} />
            {!practiceRun ? (
              <div className="space-y-4">
                <div className="max-w-2xl mx-auto sk-glass-dark rounded-2xl px-4 py-2.5 flex items-center justify-between flex-wrap gap-2 text-xs font-bold">
                  <span className="text-sky-100">
                    {activeChild.name}: <span className="text-[#FDE047]">{formatTablesLabel(activeChild.tables)}</span> • <span className="uppercase">{activeChild.difficulty}</span>
                  </span>
                  <button type="button" onClick={() => setActiveTab('profile')} className="sk-candy-btn sk-candy-gold px-3 py-1 text-[11px]">
                    {language === 'bm' ? 'Tukar Sifir' : 'Edit Tables'}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {PRACTICE_MODES.map((m) => (
                    <div key={m.id} className="rounded-3xl p-4 border-4 border-white/85 shadow-2xl flex flex-col justify-between gap-3 text-white relative overflow-hidden" style={{ background: m.panelBg, boxShadow: '0 8px 0 rgba(15, 23, 42, 0.55), 0 18px 28px rgba(0, 0, 0, 0.42)' }}>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className={'sk-ribbon text-[9px] px-2.5 py-0.5 ' + m.ribbon}>{language === 'bm' ? m.tagBm : m.tagEn}</span>
                          <div className="w-10 h-10 rounded-2xl border-2 border-white/80 bg-white/15 flex items-center justify-center shrink-0">
                            <SvgIcon name={m.icon} className="w-5 h-5 text-[#FEF08A]" />
                          </div>
                        </div>
                        <div className="sk-game-font text-xl font-bold text-[#FEF9C3] leading-tight">{language === 'bm' ? m.nameBm : m.name}</div>
                        <div className="text-xs font-semibold text-white/85 leading-snug">{language === 'bm' ? m.descBm : m.descEn}</div>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="text-[10px] font-bold text-[#FDE047]">{m.count} {language === 'bm' ? 'Cabaran' : 'Challenges'}</span>
                        <button type="button" onClick={() => { SoundFX.click(soundEnabled); setPracticeRun(m); }} className="sk-candy-btn sk-candy-green px-5 py-2 text-xs">
                          <SvgIcon name="play" className="w-3.5 h-3.5" /><span>{language === 'bm' ? 'MAIN' : 'PLAY'}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <PracticeArenaShell
                mode={practiceRun}
                child={activeChild}
                language={language}
                soundEnabled={soundEnabled}
                onFinish={recordWorldFinish}
                onClose={() => setPracticeRun(null)}
              />
            )}
          </div>
        )}

        {activeTab === 'avatar' && (
          <div className="sk-gloss-card p-4 sm:p-5 mb-16 lg:mb-6">
            <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
              <div className="sk-game-font text-2xl font-bold text-[#3D2508]">Avatar Studio</div>
              {isGuest && (
                <span className="px-3 py-1 rounded-full bg-[#DBEAFE] border border-[#60A5FA] text-[10px] font-bold text-[#1E3A8A]">
                  {language === 'bm' ? 'Mod Guest (Simpanan aktif! Tambah profil anak di Parents Hub bila-bila)' : 'Guest Mode (Saves live! Add child profiles in Parents Hub anytime)'}
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
              <div className="min-w-0 space-y-2.5">
                <div className="h-72 sm:h-80 rounded-2xl border-4 border-[#60A5FA] overflow-hidden" style={{ background: 'linear-gradient(180deg,#0F2353 0%,#1E3A8A 100%)' }}>
                  <AvatarPreview3D equipped={activeChild.equipped} companionLevels={activeChild.companionLevels} previewCompId={previewCompId} previewCompLv={previewCompId ? ((activeChild.companionLevels && activeChild.companionLevels[previewCompId]) || 1) : null} />
                </div>
                <div className="sk-gloss-inset px-3 py-2 flex items-center justify-between text-xs font-bold text-[#5C3206]">
                  <span>{previewCompId ? 'PREVIEWING LOCKED COMPANION' : 'Drag to spin 360°'}</span>
                  <span className="flex items-center gap-2">
                    <span className="flex items-center gap-1"><SvgIcon name="coin" className="w-4 h-4" />{activeChild.coins}</span>
                    <span className="flex items-center gap-1"><SvgIcon name="gem" className="w-4 h-4" />{activeChild.gems}</span>
                  </span>
                </div>
              </div>
              <div className="min-w-0 space-y-3">
                <div>
                  <div className="text-[10px] font-bold uppercase text-[#7C4A12] mb-1">Character (Boy / Girl / Minecraft Animals)</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {AVATAR_CHARACTERS.map((ch) => (<button key={ch.id} type="button" onClick={() => { updateActiveChild((c) => ({ ...c, equipped: { ...c.equipped, character: ch.id } })); SoundFX.click(soundEnabled); }} className={'sk-candy-btn py-1.5 text-xs ' + (activeChild.equipped.character === ch.id ? 'sk-candy-gold' : 'sk-candy-blue')}>{ch.label}</button>))}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-[#7C4A12] mb-1">Skin Tone</div>
                  <div className="flex flex-wrap gap-2">
                    {SKIN_TONES.map((sk) => (<button key={sk.id} type="button" onClick={() => { updateActiveChild((c) => ({ ...c, equipped: { ...c.equipped, skin: sk.id } })); SoundFX.click(soundEnabled); }} className={'w-8 h-8 rounded-full border-2 ' + (activeChild.equipped.skin === sk.id ? 'border-[#0F172A] scale-110' : 'border-white')} style={{ background: sk.dot }} title={sk.label} />))}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-[#7C4A12] mb-1">Shirt Color (10 Choices)</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SHIRT_COLORS.map((sh) => {
                      const owned = (activeChild.ownedShirts || []).includes(sh.id) || sh.cost === 0;
                      const sel = activeChild.equipped.shirt === sh.id;
                      return (
                        <button key={sh.id} type="button" disabled={!owned && activeChild.coins < sh.cost} onClick={() => {
                          if (owned) { updateActiveChild((c) => ({ ...c, equipped: { ...c.equipped, shirt: sh.id } })); SoundFX.click(soundEnabled); }
                          else if (activeChild.coins >= sh.cost) { updateActiveChild((c) => ({ ...c, coins: c.coins - sh.cost, ownedShirts: [...c.ownedShirts, sh.id], equipped: { ...c.equipped, shirt: sh.id } })); SoundFX.good(soundEnabled); }
                        }} className={'sk-candy-btn py-1.5 px-2 text-xs ' + (sel ? 'sk-candy-gold' : owned ? 'sk-candy-blue' : 'sk-candy-green')}>
                          <span className="w-3 h-3 rounded-full border border-white shrink-0" style={{ background: sh.dot }} /><span className="truncate">{sh.label + (owned ? '' : (' (' + sh.cost + 'C)'))}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-[#7C4A12] mb-1">Hair & Shoes</div>
                  <div className="flex flex-wrap gap-1.5 mb-2">{HAIR_COLORS.map((h) => (<button key={h.id} type="button" onClick={() => { updateActiveChild((c) => ({ ...c, equipped: { ...c.equipped, hair: h.id } })); SoundFX.click(soundEnabled); }} className={'sk-candy-btn px-3 py-1 text-[11px] ' + (activeChild.equipped.hair === h.id ? 'sk-candy-gold' : 'sk-candy-blue')}>{h.label}</button>))}</div>
                  <div className="flex flex-wrap gap-1.5">{SHOE_COLORS.map((sh) => {
                    const owned = (activeChild.ownedShoes || []).includes(sh.id) || sh.cost === 0;
                    return (<button key={sh.id} type="button" disabled={!owned && activeChild.coins < sh.cost} onClick={() => {
                      if (owned) { updateActiveChild((c) => ({ ...c, equipped: { ...c.equipped, shoes: sh.id } })); SoundFX.click(soundEnabled); }
                      else if (activeChild.coins >= sh.cost) { updateActiveChild((c) => ({ ...c, coins: c.coins - sh.cost, ownedShoes: [...c.ownedShoes, sh.id], equipped: { ...c.equipped, shoes: sh.id } })); SoundFX.good(soundEnabled); }
                    }} className={'sk-candy-btn px-3 py-1 text-[11px] ' + (activeChild.equipped.shoes === sh.id ? 'sk-candy-gold' : owned ? 'sk-candy-blue' : 'sk-candy-green')}>{sh.label + (owned ? '' : (' (' + sh.cost + 'C)'))}</button>);
                  })}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-[#7C4A12] mb-1">Glowing Companions (Coin Unlock & Upgrade Lv 1–3)</div>
                  <div className="space-y-1.5">
                    {COMPANIONS.map((cp) => {
                      const owned = (activeChild.ownedCompanions || []).includes(cp.id);
                      const lv = (activeChild.companionLevels && activeChild.companionLevels[cp.id]) || 1;
                      const upCost = COMPANION_UPGRADE_COSTS[lv];
                      const sel = activeChild.equipped.companion === cp.id && !previewCompId;
                      return (
                        <div key={cp.id} className="sk-gloss-inset px-2.5 py-2 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="sk-game-font text-xs font-bold text-[#3D2508]">{cp.label + (owned ? (' • Lv ' + lv) : (' • ' + cp.cost + 'C'))}</div>
                            <div className="text-[10px] text-[#8F5B24] truncate">{language === 'bm' ? cp.descBm : cp.descEn}</div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {!owned ? (
                              <>
                                <button type="button" onClick={() => { setPreviewCompId(cp.id); SoundFX.click(soundEnabled); }} className={'sk-candy-btn px-2.5 py-1 text-[10px] ' + (previewCompId === cp.id ? 'sk-candy-gold' : 'sk-candy-blue')}>Preview</button>
                                <button type="button" disabled={activeChild.coins < cp.cost} onClick={() => { updateActiveChild((c) => ({ ...c, coins: c.coins - cp.cost, ownedCompanions: [...c.ownedCompanions, cp.id], companionLevels: { ...(c.companionLevels || {}), [cp.id]: 1 }, equipped: { ...c.equipped, companion: cp.id } })); setPreviewCompId(null); SoundFX.good(soundEnabled); }} className="sk-candy-btn sk-candy-green px-2.5 py-1 text-[10px]">Buy {cp.cost}C</button>
                              </>
                            ) : (
                              <>
                                <button type="button" onClick={() => { setPreviewCompId(null); updateActiveChild((c) => ({ ...c, equipped: { ...c.equipped, companion: cp.id } })); SoundFX.click(soundEnabled); }} className={'sk-candy-btn px-2.5 py-1 text-[10px] ' + (sel ? 'sk-candy-gold' : 'sk-candy-blue')}>{sel ? 'Equipped' : 'Equip'}</button>
                                {upCost && <button type="button" disabled={activeChild.coins < upCost} onClick={() => { updateActiveChild((c) => ({ ...c, coins: c.coins - upCost, companionLevels: { ...(c.companionLevels || {}), [cp.id]: lv + 1 } })); SoundFX.good(soundEnabled); }} className="sk-candy-btn sk-candy-purple px-2 py-1 text-[10px]">Up {upCost}C</button>}
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="sk-gloss-card p-4 sm:p-5 mb-10 space-y-4">
            <div className="sk-game-font text-2xl font-bold text-[#3D2508]">Profile & Trophy Room</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="min-w-0 space-y-2">
                <div className="h-64 rounded-2xl border-4 border-[#60A5FA] overflow-hidden" style={{ background: 'linear-gradient(180deg,#0F2353 0%,#1E3A8A 100%)' }}><AvatarPreview3D equipped={activeChild.equipped} companionLevels={activeChild.companionLevels} /></div>
                <div className="rounded-xl bg-[#0F2353] text-white px-3.5 py-2 flex items-center justify-between text-xs font-bold"><span>{activeChild.name} • Year {activeChild.year}</span><span className="text-[#FDE047]">Level {lvInfo.level} ({activeChild.xp} XP)</span></div>
              </div>
              <div className="min-w-0 space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <div className="sk-gloss-inset p-2.5 text-center"><SvgIcon name="coin" className="w-7 h-7 mx-auto" /><div className="sk-game-font text-lg font-bold text-[#3D2508]">{activeChild.coins}</div><div className="text-[10px] font-bold text-[#8F5B24]">Coins</div></div>
                  <div className="sk-gloss-inset p-2.5 text-center"><SvgIcon name="gem" className="w-7 h-7 mx-auto" /><div className="sk-game-font text-lg font-bold text-[#3D2508]">{activeChild.gems}</div><div className="text-[10px] font-bold text-[#8F5B24]">Gems</div></div>
                  <div className="sk-gloss-inset p-2.5 text-center"><SvgIcon name="trophy" className="w-7 h-7 mx-auto" /><div className="sk-game-font text-lg font-bold text-[#3D2508]">{activeChild.lessonsDone.length}</div><div className="text-[10px] font-bold text-[#8F5B24]">Lessons</div></div>
                </div>
                <div>
                  <div className="text-xs font-bold text-[#7C4A12] mb-1.5">Recent Activity</div>
                  <div className="space-y-1.5">
                    {(activeChild.recentActivity || []).length === 0 ? (<div className="sk-gloss-inset p-3 text-xs font-semibold text-[#8F5B24]">Play any of the 7 Endless Worlds to earn trophies!</div>) : activeChild.recentActivity.map((act, i) => (<div key={i} className="sk-gloss-inset px-3 py-1.5 text-xs font-bold text-[#3D2508]">{act}</div>))}
                  </div>
                </div>
              </div>
            </div>
            <div className="sk-gloss-inset p-3.5 sm:p-4 space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="sk-game-font text-base font-bold text-[#3D2508]">
                  {language === 'bm' ? ('Tetapan Sifir & Tahap untuk ' + activeChild.name) : ('Active Sifir Tables & Level for ' + activeChild.name)}
                </div>
                <span className="sk-gloss-pill-badge px-2.5 py-0.5 text-[10px] bg-gradient-to-b from-[#60A5FA] to-[#1D4ED8] text-white">
                  {formatTablesLabel(activeChild.tables)}
                </span>
              </div>
              <TablePickerGrid
                tables={activeChild.tables}
                difficulty={activeChild.difficulty}
                language={language}
                onChangeTables={(nextTables) => { updateActiveChild((c) => ({ ...c, tables: nextTables })); SoundFX.click(soundEnabled); }}
                onChangeDifficulty={(nextDiff) => { updateActiveChild((c) => ({ ...c, difficulty: nextDiff })); SoundFX.click(soundEnabled); }}
              />
            </div>
          </div>
        )}

        {activeTab === 'parents' && (
          <div className="sk-gloss-card p-4 sm:p-5 mb-10 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <div className="sk-game-font text-2xl font-bold text-[#3D2508]">Parents Hub</div>
                <div className="flex items-center gap-2 flex-wrap text-xs font-bold text-[#8F5B24] mt-0.5">
                  <span>Family Code: {familyCode}</span>
                  <span className={'px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white ' + (cloudStatus === 'synced' ? 'bg-[#16A34A]' : cloudStatus === 'saving' || cloudStatus === 'connecting' ? 'bg-[#D97706]' : 'bg-[#64748B]')}>
                    {cloudStatus === 'synced' ? 'Cloud Synced' : cloudStatus === 'saving' ? 'Saving...' : cloudStatus === 'connecting' ? 'Connecting...' : 'Offline Mode'}
                  </span>
                </div>
              </div>
              <button type="button" onClick={() => { resetFamilyWorkspace(); setFamilyCode(''); }} className="sk-candy-btn sk-candy-blue px-3.5 py-1.5 text-xs">Switch Family Code</button>
            </div>
            <div className="sk-gloss-inset p-3.5 space-y-3">
              <div className="text-xs font-bold uppercase text-[#7C4A12]">Add Child Profile</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input type="text" value={childForm.name} onChange={(e) => setChildForm({ ...childForm, name: e.target.value })} placeholder="Child Name" className="sm:col-span-2 px-3 py-2 rounded-xl bg-white border-2 border-[#60A5FA] text-[#1E3A8A] font-bold text-sm" />
                <select value={childForm.year} onChange={(e) => setChildForm({ ...childForm, year: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-white border-2 border-[#60A5FA] text-[#1E3A8A] font-bold text-sm">{[1,2,3,4,5,6].map((y) => <option key={y} value={y}>Year {y}</option>)}</select>
              </div>
              <TablePickerGrid
                tables={childForm.tables}
                difficulty={childForm.difficulty}
                language={language}
                onChangeTables={(nextTables) => setChildForm((f) => ({ ...f, tables: nextTables }))}
                onChangeDifficulty={(nextDiff) => setChildForm((f) => ({ ...f, difficulty: nextDiff }))}
                compact
              />
              <button type="button" onClick={() => {
                if (!childForm.name.trim()) return;
                const nc = createEmptyChild(childForm.name, childForm.year, childForm.difficulty);
                nc.tables = Array.isArray(childForm.tables) && childForm.tables.length > 0 ? [...childForm.tables].sort((a, b) => a - b) : [...ALL_TABLES];
                const nextList = [...childrenRef.current, nc];
                childrenRef.current = nextList;
                setChildren(nextList);
                setActiveChildId(nc.id);
                setChildForm({ name: '', year: 2, difficulty: 'easy', tables: [...ALL_TABLES] });
                saveChildToCloud(nc);
                SoundFX.good(soundEnabled);
              }} className="sk-candy-btn sk-candy-green w-full sm:w-auto px-6 py-2 text-xs">Add Child Profile</button>
            </div>
            <div className="space-y-2">
              {children.length === 0 ? (<div className="sk-gloss-inset p-4 text-center text-xs font-bold text-[#8F5B24]">No child profiles yet. Add your first explorer above!</div>) : children.map((c) => (
                <div key={c.id} className="sk-gloss-inset px-3.5 py-2.5 flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <div className="sk-game-font text-base font-bold text-[#3D2508]">{c.name + (c.id === activeChildId ? ' (Active)' : '')}</div>
                    <div className="text-[11px] font-bold text-[#8F5B24]">Year {c.year} • <span className="capitalize">{c.difficulty}</span> • {formatTablesLabel(c.tables)} • {c.xp} XP • {c.coins}C • {c.gems}G</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => setActiveChildId(c.id)} className="sk-candy-btn sk-candy-gold px-3 py-1 text-xs">Select</button>
                    <button type="button" onClick={() => setEditingChild({ ...c, tables: [...(c.tables || ALL_TABLES)] })} className="sk-candy-btn sk-candy-blue px-3 py-1 text-xs">Edit</button>
                    <button type="button" onClick={() => setConfirmDelete(c)} className="sk-candy-btn sk-candy-red px-3 py-1 text-xs">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <footer className="text-center py-4"><button type="button" onClick={handleSecretTap} className="text-xs text-sky-200/75 hover:text-white cursor-pointer">{FOOTER_TEXT}</button></footer>
      </main>

      <nav className="fixed bottom-2.5 sm:bottom-4 left-1/2 -translate-x-1/2 z-30 sk-glass-dark rounded-full px-2.5 sm:px-3 py-1.5 flex items-center gap-0.5 sm:gap-2">
        {[{ id: 'home', label: 'Home', icon: 'home' }, { id: 'worlds', label: 'Worlds', icon: 'worlds' }, { id: 'learn', label: 'Learn', icon: 'learn' }, { id: 'practice', label: 'Practice', icon: 'practice' }, { id: 'profile', label: 'Profile', icon: 'profile' }].map((tab) => {
          const active = activeTab === tab.id;
          return (<button key={tab.id} type="button" onClick={() => { setActiveTab(tab.id); SoundFX.click(soundEnabled); }} className={'flex flex-col items-center px-3 py-1 rounded-full transition-all ' + (active ? 'bg-[#3B82F6] text-white shadow' : 'text-sky-200')}><SvgIcon name={tab.icon} className="w-4 h-4" /><span className="text-[10px] font-bold">{tab.label}</span></button>);
        })}
      </nav>

      {howToWorld && HOW_TO_PLAY[howToWorld.id] && (
        <GameModalShell ribbon={language === 'bm' ? ('CARA MAIN: ' + howToWorld.name.toUpperCase()) : ('HOW TO PLAY: ' + howToWorld.name.toUpperCase())} ribbonColor="sk-ribbon-blue" onClose={() => setHowToWorld(null)} maxWidth="max-w-md">
          <div className="space-y-3 text-xs font-semibold text-[#3D2508]">
            <div className="sk-gloss-inset p-3 font-bold text-[#1E3A8A]">{language === 'bm' ? HOW_TO_PLAY[howToWorld.id].goalBm : HOW_TO_PLAY[howToWorld.id].goalEn}</div>
            <ul className="space-y-1.5 list-disc pl-5">{(language === 'bm' ? HOW_TO_PLAY[howToWorld.id].stepsBm : HOW_TO_PLAY[howToWorld.id].stepsEn).map((st, idx) => <li key={idx}>{st}</li>)}</ul>
            <div className="sk-gloss-inset p-2.5 text-[#92400E] font-bold">{language === 'bm' ? HOW_TO_PLAY[howToWorld.id].tipBm : HOW_TO_PLAY[howToWorld.id].tipEn}</div>
            <button type="button" onClick={() => { const id = howToWorld.id; setHowToWorld(null); setPlayingWorldId(id); }} className="sk-candy-btn sk-candy-green w-full py-2.5 text-sm"><SvgIcon name="play" className="w-4 h-4" /><span>PLAY WORLD</span></button>
          </div>
        </GameModalShell>
      )}
      {showMissions && (
        <GameModalShell ribbon="DAILY MISSIONS" ribbonColor="sk-ribbon-gold" onClose={() => setShowMissions(false)} maxWidth="max-w-md">
          <div className="space-y-2.5 text-xs font-bold text-[#3D2508]">
            {[
              { id: 'm_world', title: language === 'bm' ? 'Main Mana-Mana Dunia 3D' : 'Play Any 3D World', ok: Object.keys(activeChild.worldStats || {}).length > 0, c: 25, x: 20 },
              { id: 'm_learn', title: language === 'bm' ? 'Siapkan 1 Pelajaran Learn' : 'Complete 1 Learn Lesson', ok: (activeChild.lessonsDone || []).length > 0, c: 30, x: 25 },
              { id: 'm_practice', title: language === 'bm' ? 'Main 1 Game Practice Arena' : 'Play 1 Practice Arena Game', ok: (activeChild.worldStats && activeChild.worldStats.practice) > 0, c: 35, x: 30 }
            ].map((ms) => {
              const claimed = !!(activeChild.dailyDone && activeChild.dailyDone[ms.id]);
              return (
                <div key={ms.id} className="sk-gloss-inset px-3 py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="sk-game-font text-sm">{ms.title}</div>
                    <div className="text-[10px] text-[#8F5B24]">+{ms.c} Coins • +{ms.x} XP</div>
                  </div>
                  <button
                    type="button"
                    disabled={claimed || !ms.ok}
                    onClick={() => {
                      updateActiveChild((c) => ({ ...c, coins: c.coins + ms.c, xp: c.xp + ms.x, dailyDone: { ...(c.dailyDone || {}), [ms.id]: true } }));
                      SoundFX.good(soundEnabled);
                    }}
                    className={'sk-candy-btn px-3 py-1 text-[10px] ' + (claimed ? 'sk-candy-navy' : ms.ok ? 'sk-candy-green' : 'sk-candy-blue')}
                  >
                    {claimed ? 'Claimed' : ms.ok ? 'Claim' : 'In Progress'}
                  </button>
                </div>
              );
            })}
          </div>
        </GameModalShell>
      )}
      {confirmDelete && (
        <GameModalShell ribbon="DELETE PROFILE?" ribbonColor="sk-ribbon-red" onClose={() => setConfirmDelete(null)} maxWidth="max-w-xs">
          <div className="space-y-3 text-center text-xs font-bold text-[#3D2508]">
            <div className="sk-gloss-inset p-3">{language === 'bm' ? ('Padam profil "' + confirmDelete.name + '" secara kekal?') : ('Delete profile "' + confirmDelete.name + '" permanently?')}</div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setConfirmDelete(null)} className="sk-candy-btn sk-candy-blue py-2 text-xs">Cancel</button>
              <button type="button" onClick={() => {
                const targetId = confirmDelete.id;
                const nextList = childrenRef.current.filter((c) => c.id !== targetId);
                childrenRef.current = nextList;
                setChildren(nextList);
                if (activeChildId === targetId) setActiveChildId(nextList[0] ? nextList[0].id : null);
                deleteChildFromCloud(targetId);
                setConfirmDelete(null);
                SoundFX.click(soundEnabled);
              }} className="sk-candy-btn sk-candy-red py-2 text-xs">Delete</button>
            </div>
          </div>
        </GameModalShell>
      )}
      {editingChild && (
        <GameModalShell ribbon="EDIT CHILD PROFILE" ribbonColor="sk-ribbon-blue" onClose={() => setEditingChild(null)} maxWidth="max-w-md">
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input type="text" value={editingChild.name} onChange={(e) => setEditingChild({ ...editingChild, name: e.target.value })} className="sm:col-span-2 px-3 py-2 rounded-xl bg-white border-2 border-[#60A5FA] text-[#1E3A8A] font-bold text-sm" />
              <select value={editingChild.year} onChange={(e) => setEditingChild({ ...editingChild, year: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-white border-2 border-[#60A5FA] text-[#1E3A8A] font-bold text-sm">{[1,2,3,4,5,6].map((y) => <option key={y} value={y}>Year {y}</option>)}</select>
            </div>
            <TablePickerGrid
              tables={editingChild.tables}
              difficulty={editingChild.difficulty}
              language={language}
              onChangeTables={(nextTables) => setEditingChild((ec) => ({ ...ec, tables: nextTables }))}
              onChangeDifficulty={(nextDiff) => setEditingChild((ec) => ({ ...ec, difficulty: nextDiff }))}
              compact
            />
            <button type="button" onClick={() => {
              const norm = normalizeChild(editingChild);
              const nextList = childrenRef.current.map((c) => (c.id === norm.id ? norm : c));
              childrenRef.current = nextList;
              setChildren(nextList);
              saveChildToCloud(norm);
              setEditingChild(null);
            }} className="sk-candy-btn sk-candy-green w-full py-2.5 text-sm">Save Changes</button>
          </div>
        </GameModalShell>
      )}
      {showAdminPin && (
        <GameModalShell ribbon="ADMIN STUDIO PIN" ribbonColor="sk-ribbon-purple" onClose={() => setShowAdminPin(false)} maxWidth="max-w-xs">
          <div className="space-y-3 text-center">
            <input type="password" value={adminPinInput} onChange={(e) => setAdminPinInput(e.target.value)} placeholder="Enter PIN (2026)" className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#9333EA] text-[#1E3A8A] font-bold text-center text-sm" />
            <button type="button" onClick={() => { if (adminPinInput === ADMIN_PIN) { setShowAdminPin(false); setAdminPinInput(''); setShowAdminPanel(true); } }} className="sk-candy-btn sk-candy-purple w-full py-2 text-sm">Unlock</button>
          </div>
        </GameModalShell>
      )}
      {showAdminPanel && (
        <GameModalShell ribbon="ADMIN STUDIO" ribbonColor="sk-ribbon-purple" onClose={() => setShowAdminPanel(false)} maxWidth="max-w-md">
          <div className="space-y-2.5 text-xs font-bold text-[#3D2508]">
            <div className="sk-gloss-inset p-3">Family Workspace: {familyCode} • Profiles: {children.length} • Active Worlds: {WORLDS.length}</div>
            <div className="sk-gloss-inset p-3">Cloud: {cloudStatus} ({USER_FIREBASE_CONFIG.projectId} / {appId})</div>
            <div className="sk-gloss-inset p-3 break-all">Auth UID: {user ? user.uid : 'Signing in...'}</div>
            <div className="sk-gloss-inset p-3">Audio Engine: {musicOn ? 'Active WAV Loops' : 'Muted'} • Sky Preset: {skyPreset}</div>
            <button type="button" onClick={() => { updateActiveChild((c) => ({ ...c, coins: c.coins + 200, gems: c.gems + 5 })); SoundFX.good(soundEnabled); }} className="sk-candy-btn sk-candy-gold w-full py-2 text-xs">Test Grant: +200 Coins & +5 Gems</button>
          </div>
        </GameModalShell>
      )}
    </div>
  );
}

/* ---------- Root Error Boundary with Safe Recovery ---------- */
class AppErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { err: null }; }
  static getDerivedStateFromError(error) { return { err: error }; }
  componentDidCatch(err) { try { console.error('Sifir Klub Boundary:', err); } catch (e) {} }
  render() {
    if (this.state.err) {
      return (
        <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-[#0D224E] text-white text-center gap-4">
          <div className="sk-game-font text-2xl font-bold text-[#F59E0B]">Sifir Klub Recovery</div>
          <div className="text-xs text-sky-200 max-w-md">{String(this.state.err && this.state.err.message ? this.state.err.message : this.state.err)}</div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => this.setState({ err: null })} className="px-4 py-2 rounded-full bg-[#2563EB] text-white font-bold text-xs">Reload View</button>
            <button type="button" onClick={() => window.location.reload()} className="px-4 py-2 rounded-full bg-[#EF4444] text-white font-bold text-xs">Reload App</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  // Pasang atau kemas kini tag favicon pada <head> dokumen apabila aplikasi dimuatkan
  useEffect(() => {
    if (typeof document === 'undefined' || !document.head) return;
    try {
      const iconConfigs = [
        { rel: 'icon', type: 'image/png' },
        { rel: 'shortcut icon', type: 'image/png' },
        { rel: 'apple-touch-icon' }
      ];
      iconConfigs.forEach(({ rel, type }) => {
        let link = document.querySelector('link[rel="' + rel + '"]');
        if (!link) {
          link = document.createElement('link');
          link.setAttribute('rel', rel);
          document.head.appendChild(link);
        }
        if (type) link.setAttribute('type', type);
        link.setAttribute('href', FAVICON_URL);
      });
    } catch (e) {}
  }, []);

  return (
    <AppErrorBoundary>
      <SifirKlubMain />
    </AppErrorBoundary>
  );
}
