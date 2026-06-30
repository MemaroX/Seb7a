# 🕋 السبحة الإلكترونية | Digital Tasbeeh

A premium, interactive web-based Seb7a (prayer counter) designed with elegant Islamic aesthetics, advanced sound synthesis, haptic feedback, and a smart local storage database to track daily habits and streaks.

---

## ✨ Features & Visual Aesthetics

- **Rich Islamic Aesthetics**: Built with a deep emerald green and glowing gold color theme, featuring traditional geometric accents, clean typography (using Amiri & Reem Kufi Google fonts), and fluid transition animations.
- **Dynamic Theme Switcher**: Toggle between a **Deep Emerald & Gold Theme** and an alternative **Kaaba Velvet Cream & Gold Theme** for day/night comfort.
- **Audio Feedback Engine**: Renders mechanical click sounds, phase-transition chimes, and a triumphant multi-tonal arpeggio for the final Shahada using the **Web Audio API** (requires no external audio files and works fully offline).
- **Haptic Vibration**: Integrates the HTML5 Vibration API to provide tactile key click sensations on mobile devices.
- **Daily Progress Dashboard**: Keeps track of daily completed sets, absolute total counts, and daily streaks via `localStorage`.

---

## 📂 File Structure

The project has been initialized in the workspace directory [D:/Maher-Lab/Seb7a](file:///D:/Maher-Lab/Seb7a) with the following files:

1. [index.html](file:///D:/Maher-Lab/Seb7a/index.html) — Contains the structured semantic layout, SVGs for the progress ring, calligraphic containers, stats cards, and a hidden Shahada overlay.
2. [style.css](file:///D:/Maher-Lab/Seb7a/style.css) — Custom styles containing layout variables, glassmorphic structures, gold gradient text overlays, responsive scaling, and keypress ripples.
3. [script.js](file:///D:/Maher-Lab/Seb7a/script.js) — The application logic, including the synth sound engine, keyboard routing, stats database, and UI bindings.

---

## ⌨️ Interactive Controls & Shortcuts

You can interact with the app via touch/click or through keypads and keyboards:

| Action | Control (Mouse/Touch) | Keyboard / Keypad Shortcut |
|:---|:---|:---|
| **Increment Bead (Tasbeeh)** | Tap/Click the central circle | `Any Key` (e.g., Spacebar, Numbers, Arrows, Letter keys) |
| **Open Shahada Overlay** | Click the bottom alert banner (active at 99) | `Enter` (or Keypad Enter) when count reaches 99 |
| **Confirm Shahada (Finish 100)** | Click "الحمد لله، أتممت الذكر" button | `Enter` (or Keypad Enter) inside the overlay |
| **Reset Counter** | Click the refresh icon (<i class="fa-solid fa-rotate-left"></i>) | `R` or `r` key |
| **Close Shahada Overlay** | Click outside or cancel | `Escape` key |
| **Mute/Unmute Sounds** | Click the volume icon (<i class="fa-solid fa-volume-high"></i>) | — |
| **Toggle Theme** | Click the moon/sun icon (<i class="fa-solid fa-moon"></i>) | — |

---

## 🔄 Tasbeeh Lifecycle

```mermaid
graph TD
    A[Start: Count 0] --> B[Phase 1: سبحان الله]
    B -->|Click / Any Key| B
    B -->|Reaches 33| C[Chime + Phase 2: الحمد لله]
    C -->|Click / Any Key| C
    C -->|Reaches 66| D[Chime + Phase 3: الله أكبر]
    D -->|Click / Any Key| D
    D -->|Reaches 99| E[Show Banner: Enter required]
    E -->|Press Enter / Keypad Enter| F[Overlay: لا إله إلا الله...]
    F -->|Press Enter / Click Button| G[Chime + Set Complete 100]
    G -->|Update Stats & Streak| H[Auto-reset to Count 0]
    H --> A
```

---

> [!TIP]
> **Mobile Compatibility**: Add this page to your phone's home screen! It is fully responsive and supports touch ripples and haptic vibrations for a physical bead experience.
