export const site = {
  name: 'Ulises Aragon',
  url: 'https://ulisesaragon.dev',
  email: 'ulises@ulisesaragon.dev',
  discord: 'ulisesaragon',
  github: 'https://github.com/ulises-aragon',
  media: 'https://media.ulisesaragon.dev',
};

export const heroPlanet: { image: string | null; video?: string } = {
  image: '/media/rat.webp',
  video: '/media/rat.mp4',
};

export type Skill = {
  name: string;
  icon?: string;
  orbit?: boolean;
};

export const skills: Skill[] = [
  // languages
  { name: 'TypeScript', icon: 'typescript.svg', orbit: true },
  { name: 'JavaScript', icon: 'javascript.svg', orbit: true },
  { name: 'Java', icon: 'java.svg', orbit: true },
  { name: 'C#', icon: 'c-sharp.svg', orbit: true },
  { name: 'Python', icon: 'python.svg', orbit: true },
  { name: 'Luau', icon: 'luau.svg', orbit: true },
  { name: 'Lua', icon: 'lua.svg' },
  { name: 'SQL', icon: 'sql.svg' },
  { name: 'HTML', icon: 'html-5.svg' },
  { name: 'CSS', icon: 'css.svg' },
  // web
  { name: 'React', icon: 'react.svg', orbit: true },
  { name: 'Next.js', icon: 'nextjs.svg' },
  { name: 'Angular', icon: 'angular.svg' },
  { name: 'Vue', icon: 'vue.svg' },
  { name: 'Astro', icon: 'astro.svg' },
  // backend, data and mobile
  { name: 'Node.js', icon: 'nodejs.svg' },
  { name: 'Spring Boot', icon: 'spring.svg', orbit: true },
  { name: '.NET', icon: 'dotnet.svg', orbit: true },
  { name: 'MySQL', icon: 'mysql.svg' },
  { name: 'PostgreSQL', icon: 'postgres.svg' },
  { name: 'Firebase', icon: 'firebase.svg' },
  { name: 'Android apps', icon: 'android.svg' },
  // games
  { name: 'Roblox Studio', icon: 'robloxstudio.svg' },
  { name: 'roblox-ts', icon: 'roblox-ts.svg' },
  { name: 'Rojo', icon: 'rojo.png' },
  { name: 'Knit' },
  { name: 'Flamework', icon: 'flamework.png' },
  { name: 'Godot', icon: 'godot.svg' },
  // tools
  { name: 'Git', icon: 'git-icon.svg' },
  { name: 'GitHub', icon: 'github.svg' },
  { name: 'VS Code', icon: 'visual-studio-code.svg' },
];
