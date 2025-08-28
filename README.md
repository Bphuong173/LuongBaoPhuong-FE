# Data Table Editor with React and Material-UI

This project implements a dynamic and interactive data table application using React and Material-UI. It features infinite scrolling, inline editing, local data caching, sorting, searching, and a user-friendly interface designed to match specific mockups.

## Table of Contents

- [Features](#features)
- [Setup and Run Instructions](#setup-and-run-instructions)
- [Key Decisions and Trade-offs](#key-decisions-and-trade-offs)

## Features

-   **Infinite Scrolling (Lazy Loading)**: Efficiently loads data from a public JSON API as the user scrolls, improving performance for large datasets.
-   **Local Cache for Edited Data**: Persists user edits across sessions using `localStorage`.
-   **Inline Cell Editing**: Click to edit cells, press `Enter` to save, `Esc` to cancel, with basic input validation.
-   **Add New Rows**: Easily add new rows via a toolbar button, with temporary IDs and default values.
-   **Single-Column Sorting**: Sort data by clicking on column headers.
-   **Simple Search**: Filter table data across visible columns with a toggleable search input.
-   **Responsive and User-Friendly UI**: Implemented with Material-UI to closely match provided design specifications, including custom toolbar actions and table footer.
-   **Data Simulation for UI Matching**: Generates specific data for `version`, `state_code`, `display_id`, `is_primary`, and `primary_bio` fields to fit UI requirements, as the raw API data did not provide these exactly.

## Setup and Run Instructions

To get this project up and running on your local machine, follow these steps:

1.  **Clone the repository (if not already cloned):**
    ```bash
    git clone <your-repository-url>
    cd react-data-table-editor
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Start the development server:**
    ```bash
    npm run dev
    ```

4.  **Open in browser:**
    The application will typically open in your browser at `http://localhost:5173/` (or another port if 5173 is in use).

## Key Decisions and Trade-offs

-   **Frontend Framework (React)**: Chosen for its component-based architecture, which facilitates building complex UIs like data tables and managing interactive states efficiently.

-   **UI Library (Material-UI - MUI)**: Selected to quickly develop a visually appealing and responsive interface that closely adheres to the provided design mockups. MUI offers a rich set of pre-built components (Table, TextField, Buttons, Chips) that significantly sped up development and ensured consistency.

-   **Data Fetching Strategy (Public JSON API)**: Utilizes a large public JSON dataset (`https://microsoftedge.github.io/Demos/json-dummy-data/5MB.json`) to demonstrate infinite scrolling and handling of substantial data volumes.

-   **Infinite Scrolling Implementation (`IntersectionObserver`)**: `IntersectionObserver` was used for lazy loading to efficiently detect when the user scrolls near the end of the table. This is a performant approach that avoids continuous polling and excessive re-renders.

-   **Local Data Caching (`localStorage`)**: Implemented to provide a seamless user experience by persisting edited data even after refreshing the page. This is a simple and effective solution for client-side caching in this context.

-   **Inline Editing (`MUI TextField` and Event Handlers)**: Leverages MUI's `TextField` components within table cells, combined with `onBlur`, `onKeyDown` (for Enter/Escape), and `useState` to manage the editing state. This provides a direct and intuitive editing experience.

-   **Data Simulation for UI Specifics**: The original JSON API did not provide all fields (`version`, `state_code`, `display_id`, `is_primary`, `primary_bio` as addresses) in the exact format or with the desired semantic values required by the design. A trade-off was made to generate these fields randomly or map existing data to new fields (e.g., `primary_bio` now contains generated address strings, `version` contains state-like text, `state_code` contains state abbreviations) to perfectly match the UI screenshots, ensuring a faithful reproduction of the mockups.

-   **Styling (MUI `sx` prop and Inline Styles)**: Extensive use of MUI's `sx` prop and some inline styles was necessary for granular control over component appearance to precisely match the pixel-perfect requirements of the design mockups, especially for unique elements like colored chips and toolbar button layouts.
