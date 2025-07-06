# Websim City Simulation: Step-by-Step Roadmap

Below is an incremental plan to transform the engine template into a top-down city simulator powered by Websim project metadata.

- [x] **1. Full-Page Canvas & Clean Slate**  
   - Update `index.html` to make the `<canvas>` fill the viewport.  
   - Remove or hide existing UI overlays (stats, controls legend, player hub, modals, notifications).  
   - Add a new root `<div id="city-container">` around the canvas for future DOM overlays.

- [x] **2. Camera & Controls System**  
   - Create a `CameraSystem` that tracks an (x,y) offset and zoom level.  
   - Map `WASD` (or arrow keys) to pan the camera smoothly.  
   - Hook camera transforms into the render pipeline: translate and scale the canvas context before drawing.

- [x] **3. Websim Metadata Integration**  
   - Build a `WebsimApiService` to fetch the trending feed via `/api/v1/feed/trending`.  
   - Normalize each feed item into `{ projectId, likes, commentsCount, thumbnailUrl }`.

- [x] **4. Building Component & System**  
   - Define a `Building` component with properties: `projectId`, `height`, `x, y` on a grid cell.  
   - After fetching metadata, lay out buildings on a 2D grid (e.g., 20×20 cells).  
   - Set `height = baseHeight + likes * heightFactor`.  
   - Store comment counts for resident population.

- [x] **5. Shadow & Lighting Placeholder**  
   - In the render system, draw each building as a rectangle with height-based shading.  
   - Reserve a `dayNight` parameter for future light/shadow effects.

- [x] **6. Resident Entity & AI Routine**  
   - Create a `Resident` component and `ResidentSystem`.  
   - For each building, spawn `commentsCount` residents at its base location.  
   - Implement a simple routine: leave building, wander around within a radius, then return on a timer.  
   - Use `Automated` logic or a new `Routine` component to govern state (leaving, roaming, returning).

- [x] **7. Click-to-Control Mechanic**  
   - Extend `InputHandler` to detect mouse clicks and translate screen → world coords.  
   - On click, query which resident entity (circle hit test) was clicked.  
   - If clicked, switch camera target to that entity and enable fine movement control (override AI).

- [ ] **8. Zoom & Follow Mode**  
   - Add camera zoom levels (e.g., city view vs. close-up).  
   - When controlling a resident, smoothly interpolate zoom and pan to center on its position each frame.

- [ ] **9. UI Reintroduction: Minimal HUD**  
   - Show current control mode (“Free Camera” or “Controlling: [Entity ID]”).  
   - Display a simple minimap or legend in a corner (optional placeholder).

- [ ] **10. Performance & Culling**  
   - Implement basic frustum culling: only render buildings/residents in camera view.  
   - Batch render residents as circles; avoid per-entity DOM operations.

- [ ] **11. Polish & Extensibility**  
   - Refactor rendering of buildings into its own system for day/night shadows.  
   - Allow clicking on buildings to show project info (title, thumbnail) via a lightweight modal.  
   - Document new components, systems, and API usage in `README.md`.

- [ ] **12. Next Steps**  
   - Replace stub lighting with dynamic day/night cycle.  
   - Add traffic or vehicle entities linked to road networks.  
   - Introduce events (e.g., festivals) triggered by project “trending” spikes.

---

Follow these steps one at a time, verifying functionality and performance before moving to the next. This roadmap will help transform the template into a lively, data-driven city simulation.