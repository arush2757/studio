# **App Name**: EcoBlock Builder

## Core Features:

- 3D Grid System: Implement an 8x8 grid map rendered in 3D using Three.js, displaying individual plots for building placement.
- Building Asset Representation: Create and render distinct 3D representations for Solar Farms, Parks, and High-Density Housing.
- Building Placement Logic: Enable players to select a building type and place it on a vacant grid cell via UI buttons. Placement is permanent.
- Scoring System: Set up and manage Energy, Happiness, and Air Quality scores based on building placements and proximity rules, starting from zero and managed in Firestore.
- Proximity Effects Engine: Implement game rules whereby buildings impact on scores based on which buildings are next to them
- Game Flow Manager: Control the game flow with a maximum of 15 turns. Display current scores and win/loss conditions in the UI based on Firestore data.
- Firestore Integration: Persist game state, scores, and grid data in Cloud Firestore.

## Style Guidelines:

- Primary color: Forest green (#388E3C) to evoke nature and sustainability.
- Background color: Light beige (#F5F5DC), providing a neutral backdrop.
- Accent color: Sky blue (#3F51B5) to highlight interactive elements.
- Body and headline font: 'Inter', a grotesque-style sans-serif, is suitable for the game.
- Use clean, minimalist icons to represent building types and scoring metrics.
- Maintain a clean and organized layout with clear separation of the 3D grid and UI elements.
- Incorporate subtle animations for building placement and score updates to enhance user engagement.