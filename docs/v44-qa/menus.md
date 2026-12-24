# V44 menu redesign
The stage selector now shows a scrollable photograph-led index and focused event briefing with genuine native-rendered scene photos, an oriented route trace preserving actual map geometry, an elevation graph, distance, conditions, surface, event information and the existing local personal-best time. Only the selected stage's driving pack loads on confirmation. Touch, keyboard and gamepad retain selection/focus and the current stage is clearly distinguished. There are 16 fingerprinted WebPs (8 previews plus cropped thumbnails).

![Route book desktop](route-book-desktop.jpg)
![Route book mobile](route-book-mobile.jpg)

The pause page puts all actionable session controls, setup and handling sliders in the left column and organizes the keyboard/controller command reference in the right column. It fits without vertical scrolling at tested desktop viewport sizes of 1366×768, 1291×1282 and 1830×1089. Smaller mobile displays allow the remaining guide rows to scroll rather than making interactive controls unreadable.

![Pause menu desktop](pause-desktop.jpg)
![Compact landscape](pause-landscape.jpg)

Screenshots are browser renders of production menu source and markup in an isolated preview (managed browser could not initialize WebGL2); stage photo images are actual native engine renders. The underlying release entry was independently instrumented to verify all stages, selection and controller flows. No claim of physical handset behavior or FPS.
