import {
  siReact, siJavascript, siVite, siBootstrap, siNodedotjs, siExpress, siSocketdotio, siJsonwebtokens,
  siMongodb, siMongoose, siRedis, siDocker, siCplusplus, siPython, siGit, siPostman,
} from 'simple-icons';

// color: each logo in its own brand colour, picked to read on a white ground.
export const layers = [
  {
    name: 'Interface',
    text: 'Where a request begins.',
    tools: [
      { icon: siReact, label: 'React', color: '#087ea4' },
      { icon: siJavascript, label: 'JavaScript', color: '#e8b900' },
      { icon: siVite, label: 'Vite', color: '#646cff' },
      { icon: siBootstrap, label: 'Bootstrap', color: '#7952b3' },
    ],
  },
  {
    name: 'Service',
    text: 'Where it is checked, limited and answered.',
    tools: [
      { icon: siNodedotjs, label: 'Node.js', color: '#5fa04e' },
      { icon: siExpress, label: 'Express', color: '#1c1c1c' },
      { icon: siSocketdotio, label: 'Socket.IO', color: '#1c1c1c' },
      { icon: siJsonwebtokens, label: 'JWT', color: '#d63aff' },
    ],
  },
  {
    name: 'Data',
    text: 'Where it has to be right.',
    tools: [
      { icon: siMongodb, label: 'MongoDB', color: '#47a248' },
      { icon: siMongoose, label: 'Mongoose', color: '#880000' },
      { icon: siRedis, label: 'Redis', color: '#ff4438' },
      { icon: siDocker, label: 'Docker', color: '#2496ed' },
    ],
  },
  {
    name: 'Foundations',
    text: 'What the rest stands on.',
    tools: [
      { icon: siCplusplus, label: 'C++', color: '#00599c' },
      { icon: siPython, label: 'Python', color: '#3776ab' },
      { icon: siGit, label: 'Git', color: '#f05032' },
      { icon: siPostman, label: 'Postman', color: '#ff6c37' },
    ],
  },
];
