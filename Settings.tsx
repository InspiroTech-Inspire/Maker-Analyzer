@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root.dark {
    --background: 222 47% 6%;
    --foreground: 210 40% 98%;
    --card: 222 40% 9%;
    --card-foreground: 210 40% 98%;
    --primary: 217 91% 60%;
    --primary-foreground: 222 47% 6%;
    --secondary: 222 30% 16%;
    --secondary-foreground: 210 40% 98%;
    --muted: 222 30% 14%;
    --muted-foreground: 215 20% 65%;
    --accent: 222 30% 18%;
    --accent-foreground: 210 40% 98%;
    --border: 222 30% 18%;
    --input: 222 30% 18%;
    --ring: 217 91% 60%;
    --radius: 0.5rem;
  }

  * {
    @apply border-border;
  }

  body {
    @apply bg-background text-foreground antialiased;
    font-feature-settings: "cv02", "cv03", "cv04", "cv11";
  }
}

@layer utilities {
  .scrollbar-thin::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }
  .scrollbar-thin::-webkit-scrollbar-thumb {
    @apply bg-secondary rounded-full;
  }
  .scrollbar-thin::-webkit-scrollbar-track {
    @apply bg-transparent;
  }
}
