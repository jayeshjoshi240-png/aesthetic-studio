# Aesthetic Studio 🎨 | Advanced Image Analytics Dashboard

![HTML5](https://img.shields.io/badge/html5-%23E34F26.svg?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/css3-%231572B6.svg?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/javascript-%23323330.svg?style=for-the-badge&logo=javascript&logoColor=%23F7DF1E)
![Java](https://img.shields.io/badge/java-%23ED8B00.svg?style=for-the-badge&logo=openjdk&logoColor=white)

A high-performance, browser-based image processing and analytics dashboard. Built entirely without external frameworks, this project utilizes **Vanilla JavaScript** and the **HTML5 Canvas API** to perform real-time pixel manipulation, matrix transformations, and advanced data visualization directly on the client side.

[**View Live Demo**](link-to-your-github-pages-here) ---

## 🚀 Key Features

* **Real-Time Image Processing:** Live manipulation of brightness, contrast, and saturation using hardware-accelerated CSS filters and Canvas API rendering.
* **Algorithmic Analytics Engine:** * Extracts exact image metadata (Resolution, Megapixel count).
  * Automatically calculates and generates a 5-swatch **Dominant Color Palette** by sampling distinct pixel regions.
  * Renders a real-time **RGB Curve Histogram**, reading byte arrays to plot exact color distributions with screen-blend compositing.
* **Professional UI/UX:** Features a sleek, dark-mode CSS Grid layout with native **Drag & Drop** file handling.
* **State Management:** Implements an internal data structure (Stacks) to support a robust **Undo/Redo History** mechanism, capping memory usage to prevent leaks.
* **Privacy First:** 100% client-side execution. Images are never uploaded to a server.

---

## 🛠️ Architecture & Tech Stack

This project deliberately avoids heavy frontend frameworks (like React or Vue) to demonstrate a deep, fundamental understanding of the Document Object Model (DOM) and browser APIs.

* **Frontend Structure:** HTML5 Semantic Elements.
* **Styling:** CSS3 (CSS Grid, Flexbox, Custom Properties/Variables).
* **Logic:** Vanilla JavaScript (ES6+).
* **Rendering Engine:** `CanvasRenderingContext2D`.
* **Bonus Backend Script:** Includes a standalone **Java** script (`AestheticImageProcessor.java`) demonstrating how to perform bitwise RGB manipulation (Noir filter application) on the server/desktop side using `BufferedImage`.

---

## 📂 Project Structure

```text
📦 aesthetic-studio
 ┣ 📜 index.html                 # Core dashboard structure and layout
 ┣ 📜 style.css                  # UI styling, responsive grid, and dark theme
 ┣ 📜 app.js                     # Core application state, Canvas logic, and analytics
 ┣ 📜 AestheticImageProcessor.java # Standalone Java script for bitwise pixel manipulation
 ┗ 📜 README.md
