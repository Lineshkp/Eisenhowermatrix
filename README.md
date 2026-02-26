# ⚡ Eisenhower Matrix — Priority Planner

A beautiful, fully interactive **Eisenhower Matrix** task manager built with pure HTML, CSS, and JavaScript. No frameworks, no dependencies, no build step — just open and use.

![Eisenhower Matrix Preview](https://img.shields.io/badge/Status-Ready%20to%20Use-brightgreen?style=flat-square) ![Tech](https://img.shields.io/badge/Stack-HTML%20%7C%20CSS%20%7C%20JS-blue?style=flat-square) ![No Dependencies](https://img.shields.io/badge/Dependencies-None-orange?style=flat-square)

---

## 🚀 How to Run (No Installation Needed)

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/eisenhower-matrix.git

# 2. Open the folder
cd eisenhower-matrix

# 3. Open index.html in your browser
#    - Double-click index.html, OR
#    - Drag it into any browser window
```

That's it! ✅ No `npm install`, no build tools, no server required.

---

## ✨ Features

| Feature | Details |
|---------|---------|
| 📋 **4 Quadrants** | Do First · Schedule · Delegate · Eliminate |
| ➕ **Add / Edit / Delete** | Full task management per quadrant |
| 🖱️ **Drag & Drop** | Move tasks between quadrants |
| ☑️ **Complete Tasks** | Animated checkbox with progress tracking |
| 📅 **Due Dates** | With overdue highlighting |
| 🏷️ **Priority Tags** | High / Medium / Low color-coded labels |
| 📝 **Task Notes** | Add context to any task |
| 📊 **Progress Bar** | Visual completion tracker in header |
| 💾 **Local Storage** | Tasks persist across browser sessions |
| 🧹 **Clear Done** | One-click sweep of completed tasks |
| 🌑 **Dark Mode UI** | Premium glassmorphism design |

---

## 📁 File Structure

```
eisenhower-matrix/
├── index.html   ← Main app (open this)
├── style.css    ← All styles & animations
├── app.js       ← All logic (tasks, drag & drop, storage)
└── README.md    ← This file
```

---

## 💾 About Local Storage

Tasks are saved in your **browser's localStorage** — this means:

- ✅ Tasks survive page refreshes and browser restarts
- ✅ Works completely offline
- ❌ Tasks are **per-device / per-browser** — they don't sync between teammates
- ❌ Clearing browser data will erase tasks

> 💡 **Tip for teams:** Each person runs their own copy and manages their own task list. For shared/synced tasks, a backend would be needed.

---

## 🖥️ Browser Compatibility

Works in all modern browsers:

| Chrome | Firefox | Edge | Safari |
|--------|---------|------|--------|
| ✅ | ✅ | ✅ | ✅ |

---

## 📖 The Eisenhower Matrix Explained

> *"What is important is seldom urgent, and what is urgent is seldom important."* — Dwight D. Eisenhower

|  | **Urgent** | **Not Urgent** |
|--|-----------|----------------|
| **Important** | 🔥 **Do First** — Crisis tasks, deadlines | 📅 **Schedule** — Planning, growth, learning |
| **Not Important** | 🤝 **Delegate** — Interruptions, some meetings | 🗑️ **Eliminate** — Time wasters, distractions |

---

## 🛠️ Customization

All styling is in `style.css` using CSS custom properties. Edit the `:root` variables to change the color theme:

```css
:root {
  --q1: #ff4d6d;   /* Do First  — Red   */
  --q2: #4f8eff;   /* Schedule  — Blue  */
  --q3: #ffb547;   /* Delegate  — Amber */
  --q4: #6e7bff;   /* Eliminate — Purple */
}
```

---

## 📄 License

MIT — free to use, modify, and share.
