# OVERLOAD — Tactical 3D FPS (Haven)

A browser-based, mobile-first 3D tactical FPS built with **Three.js r128** and **PeerJS 1.5.5**, designed to run smoothly on **iPhone Safari (landscape)** and deploy directly on **GitHub Pages** with zero build step.

## Features
- **Stylized 3-Site Haven Map:** Airtight 38×42 grid layout (`A`, `B`, `C`, `Mid`, `Garage`, `C Window`, `A Tower`, `A Garden`, `C Cubby`) with procedural PBR textures and batched static geometry (~25–35 draw calls).
- **Offline & Online Modes:** `Bots 5v5`, `4v4`, `3v3`, `1v1`, and Free-For-All `Deathmatch` (pure gunplay, instant respawn, first to 20 kills or 3:00).
- **PeerJS Link Rooms:** Create an online room, copy the `?room=OVL-XXXX` invite link, let friends enter their name and pick Team A / Team B, and fill empty slots with AI bots.
- **Mobile-First Controls:** Left-thumb joystick, smoothed right-thumb aim, radial swipe weapon wheel (Up = Rifle, Down = Pistol, Left = Knife, Right = Sniper), tappable ability bar, and live `GFX: HIGH / 60 FPS` toggle.

## Deploy on GitHub Pages
1. Push `index.html`, `AGENTS.md`, and `README.md` to your repository's `main` branch.
2. Go to **Settings → Pages → Source: Deploy from a branch → `main` / `(root)`**.
3. Open your live GitHub Pages URL on mobile Safari (landscape) or desktop.
