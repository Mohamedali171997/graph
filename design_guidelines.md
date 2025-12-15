# Design Guidelines: MPM/PERT Project Scheduling Application

## Design Approach
**System-Based: Material Design** adapted for technical/educational context. Drawing additional inspiration from Linear's precision and Notion's clarity for data-heavy interfaces.

### Core Principle
Precision-first design emphasizing data clarity, calculation accuracy, and graph legibility. This is a professional tool requiring confidence and trustworthiness in its presentation.

---

## Typography

**Primary Font:** Inter (Google Fonts)
- Headings: 600 weight, sizes 24px-32px
- Body text: 400 weight, 14-16px
- Data/Numbers: 500 weight (tabular-nums), 14px
- Labels: 500 weight, 12px uppercase tracking-wide

**Secondary Font:** JetBrains Mono (for task IDs, calculations)
- Monospaced data: 400 weight, 13px

---

## Layout System

**Spacing Scale:** Tailwind units 2, 4, 6, 8, 12, 16
- Component padding: p-6
- Section gaps: gap-8
- Card spacing: p-4
- Tight spacing (tables): p-2
- Page margins: px-6 md:px-12

**Container Strategy:**
- Max-width: max-w-7xl
- Full-width graphs: w-full with controlled aspect ratios
- Forms/tables: max-w-4xl

---

## Component Library

### 1. Application Shell
**Header:**
- Fixed top navigation (h-16)
- Application title (text-xl font-semibold) + version tag
- Right-aligned action buttons (Export PDF, Clear Project)
- Subtle bottom border for definition

**Main Content Area:**
- Two-column responsive layout: lg:grid-cols-[400px_1fr]
- Left: Input panel (scrollable)
- Right: Results/visualization (scrollable independently)
- Mobile: Single column stack

### 2. Task Input Panel
**Dynamic Table:**
- Sticky header row (bg-gray-50)
- Column structure: Task Name | Duration | Predecessors | Actions
- Input fields with inline validation indicators
- Add row button (+ Ajouter une tâche) at bottom
- Delete row icon (trash) per row
- Compact spacing (py-2) for density

**Validation Messages:**
- Inline error states (red border + text-sm text-red-600)
- Success states (green checkmark icons)
- Warning states (yellow border for cycles/orphans)

### 3. Control Panel
**Action Buttons Row:**
- Primary: "Calculer MPM" and "Calculer PERT" (w-full sm:w-auto)
- Secondary: "Réinitialiser" (outline variant)
- Spacing: gap-4, flex-wrap
- Fixed position at bottom of input panel or below table

### 4. Results Display

**Summary Table:**
- Clean bordered table (border-collapse)
- Headers: Tâche | Durée | ES | LS | MT | Critique
- Alternating row backgrounds (even:bg-gray-50)
- Critical path rows: font-semibold with subtle red accent (border-l-4 border-red-500)
- Right-align numeric columns
- Compact cell padding (px-4 py-2)

**Graph Containers:**
- Bordered cards (border rounded-lg)
- Tab switching between MPM/PERT views
- Controls bar: Zoom buttons + Reset + Export (absolute top-right)
- SVG canvas: min-h-[500px], responsive height

### 5. Graph Visualizations

**MPM Graph Nodes:**
- Rectangles with rounded corners (rx="8")
- Divided into quadrants showing ES/LS/Duration
- Critical path: stroke-width="3" stroke="red"
- Node dimensions: 120x80px minimum
- Labels: font-size 12-14px

**PERT Graph Nodes:**
- Circles (r="30")
- Event numbers centered (font-size 16px bold)
- Critical events: filled red background
- Arcs: curved paths with duration labels
- Fictive arcs: stroke-dasharray="5,5"

**Graph Interactions:**
- Pan: cursor-grab when dragging
- Zoom: scale transform with smooth transitions
- Hover states: slight scale increase + shadow

### 6. Export Features
**Export Panel (Modal or Slide-over):**
- Format selection: PDF / PNG / SVG
- Include options checkboxes (Graphe, Tableau, Tous)
- Preview thumbnail
- Download button (primary variant)

---

## Navigation Pattern
Single-page application with state-based views:
1. Input mode (default)
2. MPM results view
3. PERT results view

Toggle between views using tabs or segmented control above visualization area.

---

## Responsive Behavior

**Desktop (lg+):** Side-by-side input and results
**Tablet (md):** Single column, input above results
**Mobile:** Stacked, horizontal scroll for tables

---

## Accessibility
- Clear focus indicators (ring-2 ring-blue-500)
- ARIA labels for graph elements
- Keyboard navigation for table inputs (Tab, Enter to add row)
- Color-blind safe critical path indication (pattern + color)

---

## Special Considerations

**No Hero Section:** This is a functional tool - launch directly into the task input interface.

**Data Precision:** All numeric displays use tabular figures for alignment.

**Graph Clarity:** Generous spacing between nodes (minimum 40px), anti-aliased lines, clear arrow markers.

**Professional Aesthetic:** Clean, minimal UI that doesn't compete with data. Let calculations and visualizations be the visual focus.