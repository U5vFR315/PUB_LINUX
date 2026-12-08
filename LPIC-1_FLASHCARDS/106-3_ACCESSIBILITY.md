# 106.3 — Accessibility

**Certification:** LPIC-1 | **Exam:** 102-500 | **Objective weight:** 1 | **Flashcards:** 18

## Contents

- [Visual accessibility](#visual-accessibility)
- [Assistive output and alternative input](#assistive-output-and-alternative-input)
- [Keyboard and pointer accessibility](#keyboard-and-pointer-accessibility)

---

## Visual accessibility

### 106.3.01 — What is the purpose of accessibility features in a Linux desktop?

<details>
<summary>Show answer</summary>

**Answer:** They enable users with different visual, hearing, motor or other accessibility needs to interact with the system.

**Explanation:** Common categories include visual appearance, assistive output, keyboard input, pointer control and alternative input methods. Settings are commonly available in the desktop accessibility or universal access panel.

</details>

### 106.3.02 — What does a high-contrast desktop theme do?

<details>
<summary>Show answer</summary>

**Answer:** It increases visual separation between interface elements, text and backgrounds.

**Explanation:** High contrast can improve readability for users with reduced vision. It is not necessarily a dark theme or a screen magnifier.

</details>

### 106.3.03 — What is a large-print desktop theme?

<details>
<summary>Show answer</summary>

**Answer:** A theme or text setting that increases the size of displayed text and, depending on the desktop, interface elements.

**Explanation:** Font scaling can improve legibility without magnifying the entire screen.

</details>

### 106.3.04 — What is a screen magnifier?

<details>
<summary>Show answer</summary>

**Answer:** A tool that enlarges part or all of the screen.

**Explanation:** It can follow the pointer or focus to help users read small interface elements. GNOME Zoom is one example. Unlike a screen reader, it provides enlarged visual output rather than spoken text.

</details>

---

## Assistive output and alternative input

### 106.3.05 — What is a screen reader and which Linux example should you recognize?

<details>
<summary>Show answer</summary>

**Answer:** A screen reader converts accessible interface information into speech or Braille output. Orca is a widely used Linux screen reader.

**Explanation:** It can announce text, focused controls and interface changes. Screen readers rely on accessibility information exposed by applications, for example through AT-SPI.

</details>

### 106.3.06 — What is a refreshable Braille display?

<details>
<summary>Show answer</summary>

**Answer:** A hardware device that presents text as tactile Braille cells whose raised pins change electronically.

**Explanation:** A user can read changing screen content through touch. BRLTTY is commonly used for Braille terminal access; Orca can also support Braille output through BRLTTY.

</details>

### 106.3.07 — What is an on-screen keyboard?

<details>
<summary>Show answer</summary>

**Answer:** A graphical keyboard used to enter text through a pointer, touch screen or other input device.

**Explanation:** It can help when a physical keyboard is unavailable or difficult to operate. GNOME provides an integrated screen keyboard; Onboard is another example on supported desktops.

</details>

### 106.3.08 — How does voice recognition assist desktop users?

<details>
<summary>Show answer</summary>

**Answer:** It converts spoken input into text or commands.

**Explanation:** Speech recognition can support dictation and hands-free control. Text-to-speech does the opposite: it converts text into audible output.

</details>

### 106.3.09 — What are gestures in the context of accessibility?

<details>
<summary>Show answer</summary>

**Answer:** Recognized touch, pointer or other input movements that trigger actions.

**Explanation:** Depending on the desktop, gestures can open accessibility controls, navigate or activate commands without conventional keyboard shortcuts. Availability varies by session and device.

</details>

### 106.3.10 — How can visual alerts help a user who cannot hear system sounds?

<details>
<summary>Show answer</summary>

**Answer:** They provide visual feedback, such as a screen or window flash, instead of or alongside an audible alert.

**Explanation:** This is a supplementary accessibility feature, not a substitute for screen reading or speech recognition.

</details>

---

## Keyboard and pointer accessibility

### 106.3.11 — What are Sticky Keys?

<details>
<summary>Show answer</summary>

**Answer:** They let users enter key combinations one key at a time instead of holding multiple keys simultaneously.

**Explanation:** For example, pressing Ctrl and then S can activate Ctrl+S. Modifier keys are latched or locked according to the desktop settings.

**Exam Tip:** Sticky Keys are unrelated to the filesystem sticky bit.

</details>

### 106.3.12 — What are Repeat Keys?

<details>
<summary>Show answer</summary>

**Answer:** Settings that control whether and how a held key generates repeated keystrokes.

**Explanation:** Adjust the delay before repetition and the repetition rate, or disable automatic repetition entirely.

</details>

### 106.3.13 — What are Slow Keys?

<details>
<summary>Show answer</summary>

**Answer:** They require a key to be held for a configured time before its press is accepted.

**Explanation:** This filters accidental brief key presses. It does not specifically filter repeated presses of the same key.

</details>

### 106.3.14 — What are Bounce Keys?

<details>
<summary>Show answer</summary>

**Answer:** They ignore rapidly repeated presses of the same key within a configured interval.

**Explanation:** This helps prevent accidental duplicate characters. Unlike Slow Keys, it targets repeated presses rather than the duration of a single press.

</details>

### 106.3.15 — What are Toggle Keys?

<details>
<summary>Show answer</summary>

**Answer:** They provide feedback when lock keys such as Caps Lock, Num Lock or Scroll Lock are switched.

**Explanation:** Feedback is commonly audible; implementation and available feedback vary by desktop. The feature makes lock-state changes easier to recognize.

</details>

### 106.3.16 — What are Mouse Keys?

<details>
<summary>Show answer</summary>

**Answer:** They allow the keyboard, typically the numeric keypad, to move the pointer and perform mouse actions.

**Explanation:** They are useful when a conventional mouse is difficult to use. They do not refer to mouse button remapping.

</details>

### 106.3.17 — Which accessibility features address these four input problems: simultaneous shortcuts, accidental brief presses, duplicate taps and a difficult-to-use mouse?

<details>
<summary>Show answer</summary>

**Answer:** Sticky Keys, Slow Keys, Bounce Keys and Mouse Keys, respectively.

**Explanation:** For unwanted repetition while holding a key, adjust Repeat Keys instead. For feedback when a lock key changes state, use Toggle Keys.

</details>

### 106.3.18 — Where can keyboard accessibility features be configured?

<details>
<summary>Show answer</summary>

**Answer:** In the desktop accessibility settings; X11 also provides keyboard accessibility features through XKB/AccessX.

**Explanation:** For example, GNOME and KDE Plasma provide accessibility panels. Native Wayland sessions rely on desktop or compositor implementations. Exact menu labels and shortcuts vary by release.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/106-3_ACCESSIBILITY.md#1063--accessibility)
