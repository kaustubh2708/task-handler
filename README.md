# Task Handler - Task Management App

A modern, responsive task management application built with React, TypeScript, and Tailwind CSS. Features drag-and-drop functionality to organize tasks across different columns (To Do, In Progress, Done).

## Features

- 🎯 **Drag & Drop**: Intuitive task management with @dnd-kit
- 📱 **Responsive Design**: Works seamlessly on desktop and mobile devices
- 🎨 **Modern UI**: Clean interface built with Tailwind CSS
- ⚡ **Fast Performance**: Built with Vite for optimal development and build experience
- 🔧 **TypeScript**: Full type safety throughout the application
- 📝 **Task Creation**: Easy-to-use form for adding new tasks
- 🏷️ **Priority Levels**: Organize tasks by priority (Low, Medium, High)
- 📅 **Date Tracking**: Automatic creation date tracking for tasks

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **@dnd-kit** - Drag and drop functionality
- **Lucide React** - Icons

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/kaustubh2708/task-handler.git
   cd task-handler
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`

## Deployment

### Deploy to Vercel

This project is optimized for Vercel deployment:

1. **Quick Deploy**: 
   [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/kaustubh2708/task-handler.git)

2. **Manual Deployment**:
   ```bash
   # Install Vercel CLI
   npm i -g vercel
   
   # Deploy
   vercel
   ```

3. **GitHub Integration**:
   - Connect your GitHub repository to Vercel
   - Automatic deployments on every push to main branch
   - Preview deployments for pull requests

### Build Configuration

The project includes:
- `vercel.json` - Vercel deployment configuration
- `.vercelignore` - Files to exclude from deployment
- Optimized Vite build settings for production

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Project Structure

```
src/
├── components/          # React components
│   ├── Task.tsx        # Individual task component
│   ├── Column.tsx      # Column component for task lists
│   └── AddTaskForm.tsx # Form for creating new tasks
├── data/
│   └── initialData.ts  # Initial application data
├── types.ts            # TypeScript type definitions
├── App.tsx             # Main application component
├── main.tsx           # Application entry point
└── index.css          # Global styles
```

## Usage

1. **Adding Tasks**: Click the "Add new task" button to create a new task
2. **Moving Tasks**: Drag and drop tasks between columns to change their status
3. **Task Priority**: Set priority levels when creating tasks (Low, Medium, High)
4. **Visual Feedback**: Tasks show priority indicators and creation dates

## Customization

### Adding New Columns

To add new columns, modify the `initialData.ts` file:

```typescript
columns: {
  'column-4': {
    id: 'column-4',
    title: 'Review',
    taskIds: [],
  },
}
```

### Styling

The app uses Tailwind CSS for styling. You can customize colors, spacing, and other design elements by modifying the Tailwind classes in the components.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is open source and available under the [MIT License](LICENSE).