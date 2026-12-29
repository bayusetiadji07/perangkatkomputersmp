import {
  MissionMeta,
  Mission1Item,
  IoDeviceItem,
  InternalMatchPrompt,
  SimStep,
  TechCase,
} from '../types/lab';

export const MISSIONS: MissionMeta[] = [
  {
    id: 1,
    pageId: 'mission-1',
    code: 'Misi 01',
    title: 'Hardware Explorer',
    subtitle: 'Mengenal Perangkat Keras',
    theme: 'Perangkat internal, eksternal, dan bedanya dengan non-hardware.',
    briefing:
      'Selamat datang di ruang eksplorasi pertama! Sebelum merakit atau memperbaiki komputer, seorang teknisi harus bisa membedakan mana yang benar-benar perangkat keras (hardware) serta membedakan komponen internal dan eksternal.',
    objectives: [
      'Memahami pengertian perangkat keras (hardware).',
      'Membedakan komponen internal (di dalam casing) dan eksternal (periferal).',
      'Meluruskan miskonsepsi bahwa CPU bukan kotak casing komputer.',
    ],
    xpReward: 100,
    badgeId: 'badge-explorer',
    imagePath: '/src/assets/images/mission_hardware_station_1798514059993.jpg',
    estimatedMinutes: 5,
  },
  {
    id: 2,
    pageId: 'mission-2',
    code: 'Misi 02',
    title: 'Input & Output Station',
    subtitle: 'Gerbang Masukan & Keluaran',
    theme: 'Mengelompokkan 12 perangkat menjadi INPUT atau OUTPUT.',
    briefing:
      'Di stasiun ini kamu akan menguji apakah suatu perangkat bertugas memasukkan data ke komputer (INPUT) atau menampilkan/mengeluarkan hasil ke pengguna (OUTPUT). Kelompokkan minimal 10 perangkat dengan benar!',
    objectives: [
      'Mengenali perangkat input: keyboard, mouse, scanner, mikrofon, webcam, joystick.',
      'Mengenali perangkat output: monitor, printer, speaker, proyektor, headphone.',
      'Memastikan monitor dipahami sebagai output, bukan input.',
    ],
    xpReward: 120,
    badgeId: 'badge-io',
    imagePath: '/src/assets/images/mission_hardware_station_1798514059993.jpg',
    estimatedMinutes: 6,
  },
  {
    id: 3,
    pageId: 'mission-3',
    code: 'Misi 03',
    title: 'Inside Computer Lab',
    subtitle: 'Eksplorasi 3D Bagian Dalam PC',
    theme: 'Mengenali 8 komponen internal lewat tampilan 3D interaktif.',
    briefing:
      'Buka casing komputer virtual dalam mode 3D Exploded View! Putar sudut pandang, pisahkan lapisannya, klik komponen untuk mempelajari fungsinya, lalu selesaikan tantangan mencocokkan komponen dengan fungsinya.',
    objectives: [
      'Mengeksplorasi CPU, Motherboard, RAM, HDD, SSD, GPU, PSU, dan Sistem Pendingin.',
      'Membedakan fungsi RAM (sementara) dengan SSD/HDD (permanen).',
      'Mencocokkan seluruh 8 komponen internal dengan fungsi yang tepat.',
    ],
    xpReward: 150,
    badgeId: 'badge-engineer',
    imagePath: '/src/assets/images/mission_internal_blueprint_1798514061024.jpg',
    estimatedMinutes: 8,
  },
  {
    id: 4,
    pageId: 'mission-4',
    code: 'Misi 04',
    title: 'Computer Working System',
    subtitle: 'Simulasi Cara Kerja Komputer',
    theme: 'Alur konseptual Input, Process, Memory, Storage, dan Output.',
    briefing:
      'Amati studi kasus: seorang siswa mengetik tugas, menyimpannya, lalu mencetak dokumen tersebut. Jalankan simulasi aliran data, baca penjelasan tiap tahap, dan pahami bagaimana komponen saling bekerja sama.',
    objectives: [
      'Memahami hubungan antara Keyboard, CPU, RAM, SSD/HDD, Monitor, dan Printer.',
      'Menjalankan simulasi dengan kontrol Putar, Jeda, dan Reset.',
      'Menyadari bahwa proses komputer nyata berlangsung saling tumpang tindih dan serentak.',
    ],
    xpReward: 130,
    badgeId: 'badge-analyst',
    imagePath: '/src/assets/images/hero_komputer_lab_1798514070004.jpg',
    estimatedMinutes: 6,
  },
  {
    id: 5,
    pageId: 'mission-5',
    code: 'Misi 05',
    title: 'Computer Technician Challenge',
    subtitle: 'Tantangan Teknisi Junior',
    theme: 'Menganalisis 5 kasus gangguan dan kebutuhan perangkat keras.',
    briefing:
      'Ujian akhir untuk meraih sertifikat Junior Computer Technician! Kamu akan menghadapi 5 kasus nyata. Pilih komponen yang paling relevan untuk diperiksa — ingat, satu gejala dapat memiliki beberapa kemungkinan penyebab.',
    objectives: [
      'Menganalisis gejala masalah perangkat keras secara logis.',
      'Memilih perangkat yang sesuai dengan kebutuhan pengguna.',
      'Memahami pentingnya memeriksa beberapa kemungkinan penyebab sebelum menyimpulkan.',
    ],
    xpReward: 180,
    badgeId: 'badge-technician',
    imagePath: '/src/assets/images/mission_technician_desk_1798514085255.jpg',
    estimatedMinutes: 8,
  },
];

export const MISSION_1_ITEMS: Mission1Item[] = [
  {
    id: 'm1-keyboard',
    name: 'Keyboard',
    isHardware: true,
    categoryLabel: 'Hardware · Eksternal',
    reason: 'Keyboard berwujud fisik dan bisa disentuh. Ia berfungsi sebagai perangkat input teks.',
    iconId: 'keyboard',
  },
  {
    id: 'm1-ram',
    name: 'RAM',
    isHardware: true,
    categoryLabel: 'Hardware · Internal',
    reason: 'RAM adalah modul fisik di dalam casing komputer yang menyimpan data sementara saat aplikasi berjalan.',
    iconId: 'ram',
  },
  {
    id: 'm1-monitor',
    name: 'Monitor',
    isHardware: true,
    categoryLabel: 'Hardware · Eksternal',
    reason: 'Monitor adalah perangkat fisik keluaran (output) yang menampilkan teks, gambar, dan video.',
    iconId: 'monitor',
  },
  {
    id: 'm1-word',
    name: 'Aplikasi Pengolah Kata',
    isHardware: false,
    categoryLabel: 'Software (Perangkat Lunak)',
    reason: 'Aplikasi pengolah kata berupa program digital (software), bukan benda fisik yang bisa dipegang.',
    iconId: 'software',
  },
  {
    id: 'm1-ssd',
    name: 'SSD',
    isHardware: true,
    categoryLabel: 'Hardware · Internal',
    reason: 'SSD adalah media penyimpanan fisik jangka panjang berbasis chip memori flash di dalam komputer.',
    iconId: 'ssd',
  },
  {
    id: 'm1-browser',
    name: 'Peramban Web (Browser)',
    isHardware: false,
    categoryLabel: 'Software (Perangkat Lunak)',
    reason: 'Browser seperti aplikasi penjelajah internet adalah perangkat lunak (software), bukan perangkat keras.',
    iconId: 'software',
  },
  {
    id: 'm1-printer',
    name: 'Printer',
    isHardware: true,
    categoryLabel: 'Hardware · Eksternal',
    reason: 'Printer adalah periferal fisik eksternal untuk mencetak dokumen digital ke kertas.',
    iconId: 'printer',
  },
  {
    id: 'm1-os',
    name: 'Sistem Operasi',
    isHardware: false,
    categoryLabel: 'Software (Perangkat Lunak)',
    reason: 'Sistem operasi mengatur kerja komputer lewat instruksi program — termasuk software, bukan hardware.',
    iconId: 'software',
  },
  {
    id: 'm1-mouse',
    name: 'Mouse',
    isHardware: true,
    categoryLabel: 'Hardware · Eksternal',
    reason: 'Mouse adalah perangkat keras eksternal untuk menggerakkan kursor dan memilih menu di layar.',
    iconId: 'mouse',
  },
  {
    id: 'm1-cpu',
    name: 'CPU / Prosesor',
    isHardware: true,
    categoryLabel: 'Hardware · Internal',
    reason: 'CPU adalah chip prosesor fisik berukuran kecil di atas motherboard yang mengolah instruksi komputer.',
    iconId: 'cpu',
  },
];

export const IO_DEVICE_ITEMS: IoDeviceItem[] = [
  {
    id: 'keyboard',
    name: 'Keyboard',
    correctType: 'input',
    hint: 'Apakah tombol-tombol ini mengirim data ke dalam komputer atau mengeluarkan hasil?',
    explanation: 'Keyboard adalah INPUT karena memasukkan karakter, angka, dan perintah ke dalam komputer.',
  },
  {
    id: 'monitor',
    name: 'Monitor',
    correctType: 'output',
    hint: 'Monitor memperlihatkan hasil kerja komputer ke mata kita.',
    explanation: 'Monitor adalah OUTPUT karena menampilkan informasi visual hasil olahan komputer.',
  },
  {
    id: 'mouse',
    name: 'Mouse',
    correctType: 'input',
    hint: 'Gerakan tangan dan klik dikirim menuju sistem komputer.',
    explanation: 'Mouse adalah INPUT karena menerjemahkan gerakan dan klik pengguna menjadi sinyal perintah.',
  },
  {
    id: 'printer',
    name: 'Printer',
    correctType: 'output',
    hint: 'Dokumen keluar dalam bentuk lembaran kertas.',
    explanation: 'Printer adalah OUTPUT karena mencetak dokumen digital menjadi salinan fisik.',
  },
  {
    id: 'scanner',
    name: 'Scanner',
    correctType: 'input',
    hint: 'Kertas diubah menjadi file gambar yang masuk ke komputer.',
    explanation: 'Scanner adalah INPUT karena memindai dokumen fisik menjadi data digital di komputer.',
  },
  {
    id: 'speaker',
    name: 'Speaker',
    correctType: 'output',
    hint: 'Suara dipancarkan keluar dari komputer ke ruangan.',
    explanation: 'Speaker adalah OUTPUT karena mengubah sinyal digital menjadi suara yang bisa didengar.',
  },
  {
    id: 'microphone',
    name: 'Mikrofon',
    correctType: 'input',
    hint: 'Alat ini menangkap suaramu untuk direkam di komputer.',
    explanation: 'Mikrofon adalah INPUT karena memasukkan gelombang suara ke sistem komputer.',
  },
  {
    id: 'projector',
    name: 'Proyektor',
    correctType: 'output',
    hint: 'Presentasi ditampilkan besar di dinding kelas.',
    explanation: 'Proyektor adalah OUTPUT karena memancarkan tampilan layar komputer ke permukaan lebar.',
  },
  {
    id: 'webcam',
    name: 'Webcam',
    correctType: 'input',
    hint: 'Lensa kamera menangkap wajahmu lalu mengirimnya ke aplikasi rapat.',
    explanation: 'Webcam adalah INPUT karena menangkap gambar dan video lalu memasukkannya ke komputer.',
  },
  {
    id: 'headphone',
    name: 'Headphone',
    correctType: 'output',
    hint: 'Dipasang di telinga untuk mendengarkan hasil audio dari komputer.',
    explanation: 'Headphone adalah OUTPUT karena mengeluarkan suara dari komputer langsung ke telinga pengguna.',
  },
  {
    id: 'joystick',
    name: 'Joystick',
    correctType: 'input',
    hint: 'Pemain mendorong tuas untuk memberi perintah arah ke gim.',
    explanation: 'Joystick adalah INPUT karena mengirim perintah arah dan tombol ke komputer.',
  },
  {
    id: 'speaker-lab',
    name: 'Speaker Kelas',
    correctType: 'output',
    hint: 'Sama seperti speaker biasa, alat ini memperdengarkan audio ke satu ruangan.',
    explanation: 'Speaker Kelas adalah OUTPUT karena menyajikan suara hasil pengolahan komputer ke pendengar.',
  },
];

export const INTERNAL_MATCH_PROMPTS: InternalMatchPrompt[] = [
  {
    componentId: 'cpu',
    name: 'CPU / Prosesor',
    functionClue: 'Menjalankan instruksi program dan melakukan perhitungan logika utama.',
  },
  {
    componentId: 'motherboard',
    name: 'Motherboard',
    functionClue: 'Papan sirkuit utama yang menghubungkan dan menyediakan jalur komunikasi antar komponen.',
  },
  {
    componentId: 'ram',
    name: 'RAM',
    functionClue: 'Menyimpan sementara data aplikasi yang sedang aktif dan hilang saat listrik mati.',
  },
  {
    componentId: 'ssd',
    name: 'SSD',
    functionClue: 'Penyimpanan jangka panjang berbasis chip memori flash tanpa piringan berputar.',
  },
  {
    componentId: 'hdd',
    name: 'HDD',
    functionClue: 'Penyimpanan jangka panjang berkapasitas besar menggunakan piringan magnetik berputar.',
  },
  {
    componentId: 'gpu',
    name: 'GPU',
    functionClue: 'Mengolah grafis, gambar, animasi, dan tampilan 3D (bisa terintegrasi atau terpisah).',
  },
  {
    componentId: 'psu',
    name: 'Power Supply Unit (PSU)',
    functionClue: 'Mengubah dan menyalurkan daya listrik yang stabil ke seluruh komponen komputer.',
  },
  {
    componentId: 'cooling',
    name: 'Sistem Pendingin',
    functionClue: 'Membuang panas berlebih dari prosesor agar suhu kerja komputer tetap aman.',
  },
];

export const SIMULATION_STEPS: SimStep[] = [
  {
    stepNumber: 1,
    id: 'step-input',
    title: 'Keyboard Menerima Input',
    stage: 'INPUT',
    deviceIds: ['keyboard'],
    summary: 'Siswa menekan tombol huruf saat mengetik tugas sekolah.',
    detail:
      'Setiap tombol yang ditekan diubah oleh keyboard menjadi kode sinyal listrik/digital yang dikirim menuju papan induk (motherboard) untuk diteruskan ke sistem.',
    exampleData: 'Teks: "Laporan IPA Kelas VII"',
    fromNode: 'keyboard',
    toNode: 'cpu',
  },
  {
    stepNumber: 2,
    id: 'step-process',
    title: 'CPU Mengolah Instruksi',
    stage: 'PROCESS',
    deviceIds: ['cpu', 'motherboard'],
    summary: 'Prosesor membaca sinyal tombol dan menjalankan perintah aplikasi.',
    detail:
      'Melalui jalur komunikasi motherboard, CPU memproses karakter yang ditekan, menafsirkan perintah (seperti huruf tebal, spasi, atau tombol Simpan), dan mengoordinasikan langkah berikutnya.',
    exampleData: 'Instruksi: Tambah karakter & tata paragraf',
    fromNode: 'cpu',
    toNode: 'ram',
  },
  {
    stepNumber: 3,
    id: 'step-ram',
    title: 'RAM Menyimpan Sementara',
    stage: 'MEMORY',
    deviceIds: ['ram'],
    summary: 'Ruang kerja sementara bagi program dan teks yang sedang terbuka.',
    detail:
      'Aplikasi pengolah kata dan dokumen yang belum disimpan ditampung sementara di RAM agar dapat dibaca dan diubah dengan sangat cepat oleh CPU. Jika listrik padam sebelum disimpan, isi di RAM akan hilang.',
    exampleData: 'Buffer aktif: dokumen sedang diedit',
    fromNode: 'ram',
    toNode: 'cpu',
  },
  {
    stepNumber: 4,
    id: 'step-storage',
    title: 'SSD / HDD Menyimpan Permanen',
    stage: 'STORAGE',
    deviceIds: ['ssd', 'hdd'],
    summary: 'Ketika siswa menekan Simpan, dokumen direkam ke penyimpanan jangka panjang.',
    detail:
      'Data disalin dari RAM ke SSD atau HDD sebagai file permanen (non-volatile). Berbeda dari RAM, dokumen tetap aman tersimpan walaupun komputer dimatikan. Saat nanti dibuka kembali, data dibaca lagi melalui RAM/CPU sebelum ditampilkan.',
    exampleData: 'File: laporan_ipa.docx (tersimpan permanen)',
    fromNode: 'ram',
    toNode: 'storage',
  },
  {
    stepNumber: 5,
    id: 'step-monitor',
    title: 'Monitor Menampilkan Hasil',
    stage: 'OUTPUT',
    deviceIds: ['monitor', 'gpu'],
    summary: 'Huruf dan tata letak dokumen muncul jelas di layar monitor.',
    detail:
      'Data visual diolah oleh GPU (terintegrasi atau kartu terpisah), lalu dikirim ke monitor sehingga siswa bisa membaca dan memeriksa isi tugasnya sebelum dicetak.',
    exampleData: 'Tampilan halaman dokumen pada layar',
    fromNode: 'cpu',
    toNode: 'monitor',
  },
  {
    stepNumber: 6,
    id: 'step-printer',
    title: 'Printer Mencetak Dokumen',
    stage: 'OUTPUT',
    deviceIds: ['printer'],
    summary: 'Siswa menekan Cetak, lalu printer menghasilkan tugas dalam bentuk kertas.',
    detail:
      'Perintah cetak dikirim ke printer. Printer menerjemahkan data digital menjadi pola tinta atau toner di atas kertas sehingga menghasilkan salinan fisik (hard copy).',
    exampleData: 'Hasil cetak: 2 lembar kertas tugas',
    fromNode: 'cpu',
    toNode: 'printer',
  },
];

export const TECH_CASES: TechCase[] = [
  {
    id: 'case-1',
    number: 1,
    title: 'Layar Tidak Menampilkan Gambar',
    symptom: 'Komputer menyala (lampu indikator & kipas hidup), tetapi layar tetap gelap.',
    scenario:
      'Seorang siswa menyalakan komputer laboratorium. Kipas berputar normal, namun monitor tidak menampilkan gambar sama sekali.',
    options: [
      { id: 'monitor', label: 'Monitor & Kabel Layar', iconId: 'monitor' },
      { id: 'gpu', label: 'GPU / Kartu Grafis', iconId: 'gpu' },
      { id: 'printer', label: 'Printer', iconId: 'printer' },
      { id: 'speaker', label: 'Speaker', iconId: 'speaker' },
    ],
    correctOptionIds: ['monitor', 'gpu'],
    bestPrimaryId: 'monitor',
    explanation:
      'Monitor dan kabel tampilannya adalah komponen output visual yang paling dekat untuk diperiksa lebih dulu, disusul oleh GPU (pengolah grafis).',
    otherCausesNote:
      'Satu gejala bisa punya beberapa penyebab: selain monitor/kabel atau GPU, masalah juga kadang dipicu oleh RAM yang longgar, pengaturan sumber input layar (HDMI), atau daya monitor belum menyala.',
    hint: 'Cari perangkat yang bertugas mengolah dan menampilkan gambar ke layar.',
  },
  {
    id: 'case-2',
    number: 2,
    title: 'Komputer Lambat Saat Multitasking',
    symptom: 'Komputer terasa berat dan lambat ketika membuka banyak tab dan aplikasi sekaligus.',
    scenario:
      'Saat mengerjakan presentasi sambil membuka beberapa tab peramban dan aplikasi gambar, komputer mulai tersendat ketika berpindah jendela.',
    options: [
      { id: 'ram', label: 'RAM (Memori Sementara)', iconId: 'ram' },
      { id: 'webcam', label: 'Webcam', iconId: 'webcam' },
      { id: 'headphone', label: 'Headphone', iconId: 'headphone' },
      { id: 'joystick', label: 'Joystick', iconId: 'joystick' },
    ],
    correctOptionIds: ['ram'],
    bestPrimaryId: 'ram',
    explanation:
      'RAM menyediakan ruang kerja sementara untuk aplikasi aktif. Jika kapasitas RAM penuh saat banyak aplikasi terbuka, komputer harus bekerja jauh lebih lambat.',
    otherCausesNote:
      'Selain kapasitas RAM yang terbatas, komputer lambat juga dapat dipengaruhi oleh beban kerja CPU tinggi, penyimpanan (HDD) yang hampir penuh, suhu berlebih, atau terlalu banyak aplikasi berjalan di latar belakang.',
    hint: 'Komponen mana yang menjadi "meja kerja sementara" bagi aplikasi yang sedang terbuka?',
  },
  {
    id: 'case-3',
    number: 3,
    title: 'Menyimpan Banyak Dokumen & Video',
    symptom: 'Pengguna membutuhkan ruang lebih besar untuk menyimpan arsip tugas, foto, dan video.',
    scenario:
      'Klub jurnalistik sekolah ingin menyimpan ratusan video kegiatan dan dokumentasi agar tetap aman meskipun komputer dimatikan setiap sore.',
    options: [
      { id: 'ssd', label: 'SSD / HDD (Penyimpanan)', iconId: 'ssd' },
      { id: 'ram', label: 'RAM', iconId: 'ram' },
      { id: 'microphone', label: 'Mikrofon', iconId: 'microphone' },
      { id: 'projector', label: 'Proyektor', iconId: 'projector' },
    ],
    correctOptionIds: ['ssd'],
    bestPrimaryId: 'ssd',
    explanation:
      'SSD atau HDD adalah media penyimpanan permanen (non-volatile) sehingga file dokumen dan video tetap aman meskipun komputer dimatikan.',
    otherCausesNote:
      'Jangan tertukar dengan RAM: data di RAM akan hilang saat listrik padam. Pilihan antara SSD (lebih cepat & tahan guncangan) dan HDD (kapasitas besar lebih ekonomis) dapat disesuaikan dengan kebutuhan.',
    hint: 'Pilih media penyimpanan jangka panjang yang tidak kehilangan data saat listrik mati.',
  },
  {
    id: 'case-4',
    number: 4,
    title: 'Komputer Tidak Mengeluarkan Suara',
    symptom: 'Video pembelajaran sudah diputar normal di layar, tetapi tidak terdengar suara apa pun.',
    scenario:
      'Guru memutar video penjelasan materi. Gambar berjalan lancar, namun satu kelas tidak dapat mendengar narasi video.',
    options: [
      { id: 'speaker', label: 'Speaker / Headphone', iconId: 'speaker' },
      { id: 'scanner', label: 'Scanner', iconId: 'scanner' },
      { id: 'mouse', label: 'Mouse', iconId: 'mouse' },
      { id: 'ssd', label: 'SSD', iconId: 'ssd' },
    ],
    correctOptionIds: ['speaker'],
    bestPrimaryId: 'speaker',
    explanation:
      'Speaker atau headphone adalah perangkat output audio. Periksa kabel, daya speaker, serta sambungannya ke port audio komputer.',
    otherCausesNote:
      'Tidak keluarnya suara juga bisa disebabkan pengaturan volume yang dibisukan (mute), pilihan perangkat output audio di sistem operasi yang salah, atau file video itu sendiri tidak bersuara.',
    hint: 'Perangkat apa yang bertugas mengeluarkan bunyi agar dapat didengar?',
  },
  {
    id: 'case-5',
    number: 5,
    title: 'Kebutuhan Konferensi Video',
    symptom: 'Siswa ingin berbicara dan menampilkan wajah saat diskusi daring antarkelas.',
    scenario:
      'Sekolah mengadakan diskusi daring bersama SMP lain. Komputer desktop saat ini baru dilengkapi monitor, keyboard, mouse, dan speaker.',
    options: [
      { id: 'webcam', label: 'Webcam & Mikrofon', iconId: 'webcam' },
      { id: 'printer', label: 'Printer', iconId: 'printer' },
      { id: 'psu', label: 'Power Supply Unit', iconId: 'psu' },
      { id: 'hdd', label: 'HDD', iconId: 'hdd' },
    ],
    correctOptionIds: ['webcam'],
    bestPrimaryId: 'webcam',
    explanation:
      'Agar bisa dilihat dan didengar lawan bicara, komputer membutuhkan webcam (input video) dan mikrofon (input suara). Speaker sudah ada untuk mendengar suara balik.',
    otherCausesNote:
      'Sebagian webcam modern sudah memiliki mikrofon bawaan, tetapi kualitas suara sering lebih jernih jika memakai mikrofon terpisah atau headset. Pastikan pula koneksi internet memadai.',
    hint: 'Komponen input apa yang menangkap wajah dan suara pengguna?',
  },
];
