export type ToolItem = {
  name: string;
  icon: string;
  note: string;
  image?: string;
};

export type ToolGroup = {
  title: string;
  items: ToolItem[];
};

// ▼▼▼ SALIN DARI SINI (1 tool = 1 blok) ▼▼▼
// { name: "Nama Tool", icon: "SiNamaIkon", note: "Dipakai untuk apa (1 kalimat)" },
// // icon = nama ikon dari react-icons/si (contoh "SiFigma"), atau "Brush" untuk ikon kuas bawaan
// // image (opsional) = file logo sendiri di /public/images/tools/ (menggantikan icon)
// ▲▼▲ SAMPAI DI SINI ▲▲▲
// ╔══════════════════════════════════════════════╗
// ║ ⬇⬇ TEMPEL TOOL BARU TEPAT DI BAWAH INI ⬇⬇  ║
// ╚══════════════════════════════════════════════╝

export const toolGroups: ToolGroup[] = [
  {
    title: "Design & Illustration",
    items: [
      { name: "Canva", icon: "SiCanva", note: "Poster, slide, dan brand guideline" },
      { name: "Ibis Paint X", icon: "Brush", image: "tools/ibis-paint.svg", note: "Ilustrasi dan sketsa digital" },
    ],
  },
  {
    title: "Basic Code",
    items: [
      { name: "HTML", icon: "SiHtml5", note: "Struktur halaman web" },
      { name: "CSS", icon: "SiCss3", note: "Gaya dan tata letak halaman" },
      { name: "JavaScript", icon: "SiJavascript", note: "Interaksi dasar" },
      { name: "PHP", icon: "SiPhp", note: "Logika web dasar" },
    ],
  },
];
