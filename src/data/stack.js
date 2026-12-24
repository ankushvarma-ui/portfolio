import {
  siReact, siJavascript, siVite, siBootstrap, siNodedotjs, siExpress, siSocketdotio, siJsonwebtokens,
  siMongodb, siMongoose, siRedis, siDocker, siCplusplus, siPython, siGit, siPostman,
} from 'simple-icons';

// move: anime.js properties for each logo's own motion. Only transforms, so it stays on the GPU.
export const layers = [
  {
    name: 'Interface',
    solid: ['gem', '#ff5fa8'],
    text: 'Where a request begins.',
    tools: [
      { icon: siReact, label: 'React', color: '#61dafb', move: { rotate: [0, 360], duration: 2600, ease: 'inOut(3)' } },
      { icon: siJavascript, label: 'JavaScript', color: '#f7df1e', move: { translateY: [0, -12, 0], duration: 900, ease: 'inOut(2)' } },
      { icon: siVite, label: 'Vite', color: '#c0a9ff', move: { translateY: [0, -9, 2, 0], scaleY: [1, 1.14, 0.94, 1], duration: 700, ease: 'inOut(3)' } },
      { icon: siBootstrap, label: 'Bootstrap', color: '#bda6ff', move: { scale: [1, 0.86, 1.08, 1], duration: 1000, ease: 'inOut(3)' } },
    ],
  },
  {
    name: 'Service',
    solid: ['torus', '#8f6bff'],
    text: 'Where it is checked, limited and answered.',
    tools: [
      { icon: siNodedotjs, label: 'Node.js', color: '#f4f5fa', move: { rotateY: [0, 360], duration: 1800, ease: 'inOut(3)' } },
      { icon: siExpress, label: 'Express', color: '#f2f5f5', move: { translateX: [0, 10, -4, 0], skewX: [0, -12, 4, 0], duration: 1100, ease: 'inOut(2)' } },
      { icon: siSocketdotio, label: 'Socket.IO', color: '#f2f5f5', move: { scale: [1, 1.18, 0.96, 1.1, 1], duration: 1300, ease: 'inOut(2)' } },
      { icon: siJsonwebtokens, label: 'JWT', color: '#f2f5f5', move: { rotate: [0, 180], duration: 2200, ease: 'inOut(4)' } },
    ],
  },
  {
    name: 'Data',
    solid: ['cube', '#ff7b3a'],
    text: 'Where it has to be right.',
    tools: [
      { icon: siMongodb, label: 'MongoDB', color: '#f4f5fa', move: { rotate: [0, 14, -12, 6, 0], duration: 2400, ease: 'inOut(2)' } },
      { icon: siMongoose, label: 'Mongoose', color: '#ff8f86', move: { translateX: [0, 7, -7, 0], duration: 1200, ease: 'inOut(2)' } },
      { icon: siRedis, label: 'Redis', color: '#ff6a5e', move: { scaleY: [1, 0.72, 1.1, 1], duration: 900, ease: 'inOut(3)' } },
      { icon: siDocker, label: 'Docker', color: '#5cb4ff', move: { translateY: [0, -6, 3, 0], rotate: [0, -5, 4, 0], duration: 2600, ease: 'inOut(2)' } },
    ],
  },
  {
    name: 'Foundations',
    solid: ['ico', '#e9deff'],
    text: 'What the rest stands on.',
    tools: [
      { icon: siCplusplus, label: 'C++', color: '#7cc0f7', move: { rotateX: [0, 360], duration: 1700, ease: 'inOut(3)' } },
      { icon: siPython, label: 'Python', color: '#6fa8e0', move: { rotate: [0, 360], duration: 1900, ease: 'inOut(4)' } },
      { icon: siGit, label: 'Git', color: '#ff7a5c', move: { rotate: [0, -20, 90], duration: 1500, ease: 'inOut(3)' }, back: true },
      { icon: siPostman, label: 'Postman', color: '#ff6c37', move: { translateX: [0, 12, 0], translateY: [0, -8, 0], duration: 1100, ease: 'inOut(2)' } },
    ],
  },
];
