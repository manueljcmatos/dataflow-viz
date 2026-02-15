```
 ____        _        _____ _                __     ___
|  _ \  __ _| |_ __ _|  ___| | _____      __\ \   / (_)____
| | | |/ _` | __/ _` | |_  | |/ _ \ \ /\ / / \ \ / /| |_  /
| |_| | (_| | || (_| |  _| | | (_) \ V  V /   \ V / | |/ /
|____/ \__,_|\__\__,_|_|   |_|\___/ \_/\_/     \_/  |_/___|
```

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/D3.js-F9A03C?style=for-the-badge&logo=d3.js&logoColor=white" alt="D3.js" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="MIT License" />
</p>

<p align="center">
  <strong>A stunning interactive visualization tool for data pipelines.</strong><br/>
  Drag-and-drop nodes, connect them with animated edges, monitor real-time data flow, and export your pipeline configurations. Built with React, TypeScript, and D3.js.
</p>

---

## Features

- **Drag-and-Drop Node Editor** -- Intuitively build pipelines by dragging node types onto the canvas
- **Animated Data Flow Visualization** -- Watch data flow through your pipeline with animated edge paths
- **Real-Time Pipeline Monitoring** -- Simulate pipeline execution and monitor throughput per node
- **Custom Node Types** -- Source, Transform, Filter, Sink, Merge, and Split nodes with unique styling
- **Zoom & Pan Canvas** -- Navigate large pipelines with smooth zoom and pan controls powered by D3
- **Import/Export Pipeline as JSON** -- Save and load your pipeline configurations
- **Dark/Light Themes** -- Toggle between dark and light mode for comfortable viewing
- **Mini-Map Navigation** -- Birds-eye overview of your entire pipeline for quick navigation
- **Undo/Redo** -- Full history support so you never lose work
- **Responsive Design** -- Works across screen sizes with a flexible layout

## Tech Stack

| Layer        | Technology                     |
| ------------ | ------------------------------ |
| UI Framework | React 18 + TypeScript          |
| Visualization| D3.js 7                        |
| State        | Zustand                        |
| Styling      | Tailwind CSS 3                 |
| Icons        | Lucide React                   |
| Build        | Vite 5                         |
| Testing      | Vitest                         |

## Quick Start

```bash
# Clone the repository
git clone https://github.com/yourusername/dataflow-viz.git
cd dataflow-viz

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Screenshots

<p align="center">
  <em>Screenshots coming soon -- run the project locally to see it in action!</em>
</p>

## Usage

1. **Add Nodes** -- Drag node types from the left sidebar onto the canvas
2. **Connect Nodes** -- Click an output port and drag to an input port to create an edge
3. **Configure** -- Select a node to edit its properties in the sidebar
4. **Simulate** -- Click the play button to watch data flow through your pipeline
5. **Export** -- Save your pipeline as JSON for later use

## Project Structure

```
src/
  components/
    Canvas.tsx       # Main D3-powered SVG canvas
    Node.tsx         # Individual pipeline node component
    Toolbar.tsx      # Top action bar
    Sidebar.tsx      # Node palette & properties panel
    MiniMap.tsx      # Mini-map navigation overlay
  store/
    index.ts         # Zustand state management
  styles/
    globals.css      # Tailwind + custom styles
  App.tsx            # Root application component
  main.tsx           # Entry point
```

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

<p align="center">
  Built with care using React, TypeScript, and D3.js
</p>
