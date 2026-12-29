import { BadgeDef, LevelDef } from '../types/lab';

export const BADGES: BadgeDef[] = [
  {
    id: 'badge-explorer',
    title: 'Hardware Explorer',
    missionId: 1,
    description: 'Berhasil mengenali perangkat keras serta membedakan komponen internal dan eksternal.',
    accent: '#22D3EE',
  },
  {
    id: 'badge-io',
    title: 'Input Output Specialist',
    missionId: 2,
    description: 'Terampil mengelompokkan perangkat masukan (INPUT) dan keluaran (OUTPUT) dengan tepat.',
    accent: '#0D9488',
  },
  {
    id: 'badge-engineer',
    title: 'Computer Engineer',
    missionId: 3,
    description: 'Menjelajahi 3D isi komputer dan mencocokkan fungsi 8 komponen internal utama.',
    accent: '#2563EB',
  },
  {
    id: 'badge-analyst',
    title: 'System Analyst',
    missionId: 4,
    description: 'Memahami alur kerja sistem komputer antara Input, Process, Memory, Storage, dan Output.',
    accent: '#22D3EE',
  },
  {
    id: 'badge-technician',
    title: 'Junior Technician',
    missionId: 5,
    description: 'Menyelesaikan 5 studi kasus diagnosis perangkat keras komputer dengan logis.',
    accent: '#F59E0B',
  },
];

export const LEVELS: LevelDef[] = [
  {
    level: 1,
    title: 'Computer Beginner',
    minXp: 0,
    maxXp: 199,
    description: 'Baru memulai perjalanan di laboratorium perangkat keras komputer.',
  },
  {
    level: 2,
    title: 'Hardware Explorer',
    minXp: 200,
    maxXp: 399,
    description: 'Sudah mengenal perbedaan hardware, input, dan output dengan baik.',
  },
  {
    level: 3,
    title: 'Computer Specialist',
    minXp: 400,
    maxXp: 649,
    description: 'Menguasai komponen internal dan cara kerja sistem komputer.',
  },
  {
    level: 4,
    title: 'Junior Technician',
    minXp: 650,
    maxXp: 9999,
    description: 'Siap menganalisis masalah perangkat keras sederhana secara mandiri!',
  },
];
