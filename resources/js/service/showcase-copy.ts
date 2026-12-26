import type { Locale } from "./i18n";

export const storyIds = [
    "service",
    "cafe",
    "beauty",
    "education",
    "hospitality",
    "logistics",
    "manufacturing",
] as const;

export const educationProjects = [
    { id: "orrery", name: "Orrery" },
    { id: "omniscale", name: "OmniScale" },
] as const;
export type EducationProject = (typeof educationProjects)[number]["id"];

export type Story = (typeof storyIds)[number];
type Scene = [title: string, detail: string, caption: string];
type StoryCopy = { name: string; title: string; scenes: Scene[] };
type ShowcaseCopy = {
    heading: string;
    description: string;
    watch: string;
    workflows: string;
    working: string;
    concept: string;
    videoUnavailable: string;
    play: string;
    pause: string;
    captions: string;
    stages: string;
    account: string;
    education: {
        label: string;
        invitation: string;
        switcher: string;
        chapters: string;
        open: string;
        openOmni: string;
        credits: string;
        omniscale: Pick<StoryCopy, "title" | "scenes">;
    };
    stories: Record<Story, StoryCopy>;
};

export const showcaseCopy: Record<Locale, ShowcaseCopy> = {
    en: {
        heading: "See our software in action.",
        description:
            "See how teams handle bookings and shift handovers, or explore the solar system and the world of atoms for free.",
        education: {
            label: "Free Education Projects",
            invitation: "Explore for free",
            switcher: "Education projects",
            chapters: "Explore by topic",
            open: "Open Orrery for free",
            openOmni: "Explore OmniScale for free",
            credits: "Planet and sky textures adapted from",
            omniscale: {
                title: "OmniScale · From atoms to the Milky Way",
                scenes: [
                    [
                        "Inspect a molecule",
                        "Interactive models",
                        "Open the water molecule in inspection mode to reveal its labelled parts.",
                    ],
                    [
                        "Select an atom",
                        "Linked labels",
                        "Zoom in and select a hydrogen atom. The model and information panel highlight it together.",
                    ],
                    [
                        "Change scale",
                        "Scale navigation",
                        "Return to the scale view and travel from a water molecule to a single hydrogen atom.",
                    ],
                    [
                        "Explore hydrogen",
                        "Scientific visualisation",
                        "Inspect the cloud of points that illustrates where the electron is likely to be.",
                    ],
                    [
                        "Inside the heart",
                        "Anatomy in 3D",
                        "Switch to a cutaway of the heart, zoom in and select the right ventricle.",
                    ],
                    [
                        "Blue whale",
                        "Animal anatomy",
                        "Select the tail flukes, then rotate the whale to see how wide they are.",
                    ],
                    [
                        "Sagittarius A*",
                        "Black hole model",
                        "Select the shadow and rotate the model to see the glowing disc from another angle.",
                    ],
                    [
                        "Milky Way",
                        "Our place in the galaxy",
                        "Zoom into the spiral and select the marker for our solar neighbourhood.",
                    ],
                ],
            },
        },
        watch: "Watch workflows",
        workflows: "Industry workflows",
        working: "Working product",
        concept: "Prototype walkthrough",
        videoUnavailable:
            "The video could not load. You can still read the chapter captions.",
        play: "Play",
        pause: "Pause",
        captions: "Subtitles",
        stages: "Workflow stages",
        account: "Sign in to Lynclave Service",
        stories: {
            service: {
                name: "Field service",
                title: "From work order to service report",
                scenes: [
                    [
                        "Create a work order",
                        "Enter the job title, service site and category.",
                        "The dispatcher creates a work order for office air-conditioning service.",
                    ],
                    [
                        "Schedule and assign",
                        "Give the visit a time and a technician.",
                        "A scheduled visit is assigned to a technician.",
                    ],
                    [
                        "Complete the checklist",
                        "Record the work and attach sample evidence.",
                        "The technician completes the service checklist and records the work.",
                    ],
                    [
                        "Prepare the report",
                        "Generate a downloadable PDF.",
                        "The completed visit is available as a PDF service report.",
                    ],
                ],
            },
            cafe: {
                name: "Cafés & retail",
                title: "From low stock to approved reorder",
                scenes: [
                    [
                        "Count stock",
                        "Oat milk · 4 cartons remaining",
                        "A café checks the remaining stock before opening.",
                    ],
                    [
                        "Flag a shortage",
                        "Recommended minimum · 8 cartons",
                        "The count drops below the minimum and the item is flagged.",
                    ],
                    [
                        "Review the reorder",
                        "Oat milk · 12 cartons requested",
                        "The manager reviews the suggested reorder.",
                    ],
                    [
                        "Approve the request",
                        "Approved · ready to order",
                        "The approved request is ready for staff to place with a supplier.",
                    ],
                ],
            },
            beauty: {
                name: "Beauty & leisure",
                title: "From cancellation to a filled slot",
                scenes: [
                    [
                        "Open a cancelled slot",
                        "Today, 3:30 PM · 30 minutes",
                        "A cancellation opens a slot in the salon schedule.",
                    ],
                    [
                        "Review the waitlist",
                        "Two guests are waiting for an appointment.",
                        "The receptionist checks who is waiting for an appointment.",
                    ],
                    [
                        "Choose a guest",
                        "Mei Tan · available this afternoon",
                        "Mei is selected for the newly available time.",
                    ],
                    [
                        "Update the schedule",
                        "3:30 PM · booked for Mei Tan",
                        "The appointment is back on the schedule with the new guest.",
                    ],
                ],
            },
            education: {
                name: "Education & training",
                title: "Orrery · The solar system in 3D",
                scenes: [
                    [
                        "Find Saturn",
                        "Interactive orbit map",
                        "Select Saturn to fly from a view of the solar system to a close-up of its rings.",
                    ],
                    [
                        "Read live data",
                        "Linked data panel",
                        "Saturn’s distance and orbital speed update as the simulation runs.",
                    ],
                    [
                        "Orbit the planet",
                        "3D camera controls",
                        "Drag to view the rings from another angle, then return to the whole solar system.",
                    ],
                    [
                        "Speed up time",
                        "Time controls",
                        "Advance the timeline faster to see the planets move along their orbits.",
                    ],
                    [
                        "Halley’s comet",
                        "Perihelion · July 2061",
                        "Watch Halley pass closest to the Sun. Hide the labels to see its blue ion tail and golden dust tail.",
                    ],
                    [
                        "Comet NEOWISE",
                        "Perihelion · July 2020",
                        "Rotate the view as NEOWISE passes perihelion to see the curved dust tail beside the straighter ion tail.",
                    ],
                ],
            },
            hospitality: {
                name: "Hotels & tourism",
                title: "From guest request to room ready",
                scenes: [
                    [
                        "Log the request",
                        "Early arrival · room preparation",
                        "The front desk records an early check-in request and the guest’s arrival time.",
                    ],
                    [
                        "Assign preparation",
                        "Housekeeping · priority task",
                        "The supervisor assigns the room preparation to housekeeping.",
                    ],
                    [
                        "Confirm readiness",
                        "Room inspected · ready",
                        "Housekeeping confirms the room is ready after the final inspection.",
                    ],
                    [
                        "Notify the front desk",
                        "Ready for guest arrival",
                        "The front desk can confirm the room when the guest arrives.",
                    ],
                ],
            },
            logistics: {
                name: "Logistics & delivery",
                title: "From dispatch to proof of delivery",
                scenes: [
                    [
                        "Review orders",
                        "Three deliveries · one route",
                        "The dispatcher groups orders for the same delivery area.",
                    ],
                    [
                        "Assign the route",
                        "Driver assigned · afternoon run",
                        "The driver receives the stop list and delivery notes.",
                    ],
                    [
                        "Record delivery",
                        "Delivered · receipt captured",
                        "The driver records the delivery and attaches the receipt.",
                    ],
                    [
                        "Close the shipment",
                        "Delivery record ready",
                        "The operations team can view the delivery time and receipt together.",
                    ],
                ],
            },
            manufacturing: {
                name: "Manufacturing",
                title: "From line issue to shift handover",
                scenes: [
                    [
                        "Log an issue",
                        "Line 2 · label alignment",
                        "An operator records a label alignment issue at the packing station.",
                    ],
                    [
                        "Assign a check",
                        "Maintenance · inspection requested",
                        "The shift lead assigns the inspection and notes the affected batch.",
                    ],
                    [
                        "Record the fix",
                        "Guide adjusted · sample verified",
                        "The technician records the adjustment and confirms the sample passed.",
                    ],
                    [
                        "Hand over the shift",
                        "Issue and action in the shift log",
                        "The incoming lead can see what happened, what changed, and what to monitor.",
                    ],
                ],
            },
        },
    },
    ms: {
        heading: "Lihat cara perisian kami berfungsi.",
        description:
            "Lihat cara pasukan mengurus tempahan dan serahan syif, atau terokai sistem suria dan dunia atom secara percuma.",
        education: {
            label: "Projek Pendidikan Percuma",
            invitation: "Terokai secara percuma",
            switcher: "Projek pendidikan",
            chapters: "Terokai mengikut topik",
            open: "Buka Orrery secara percuma",
            openOmni: "Terokai OmniScale secara percuma",
            credits: "Tekstur planet dan langit diadaptasi daripada",
            omniscale: {
                title: "OmniScale · Daripada atom hingga ke Bima Sakti",
                scenes: [
                    [
                        "Periksa molekul",
                        "Model interaktif",
                        "Buka mod pemeriksaan untuk melihat label pada bahagian molekul air.",
                    ],
                    [
                        "Pilih atom",
                        "Label interaktif",
                        "Zum masuk dan pilih satu atom hidrogen. Model dan panel maklumat menyerlahkannya serentak.",
                    ],
                    [
                        "Tukar skala",
                        "Navigasi skala",
                        "Kembali ke paparan skala dan beralih daripada molekul air kepada satu atom hidrogen.",
                    ],
                    [
                        "Terokai hidrogen",
                        "Visualisasi sains",
                        "Perhatikan awan titik yang menggambarkan kawasan yang berkemungkinan mengandungi elektron.",
                    ],
                    [
                        "Anatomi jantung",
                        "Anatomi 3D",
                        "Buka keratan rentas jantung, zum masuk dan pilih ventrikel kanan.",
                    ],
                    [
                        "Paus biru",
                        "Anatomi haiwan",
                        "Pilih sirip ekor, kemudian putar paus untuk melihat lebar siripnya.",
                    ],
                    [
                        "Sagittarius A*",
                        "Model lohong hitam",
                        "Pilih bayang lohong hitam dan putar model untuk melihat cakera bercahaya dari sudut lain.",
                    ],
                    [
                        "Bima Sakti",
                        "Kedudukan kita dalam galaksi",
                        "Zum masuk ke galaksi berpilin dan pilih penanda kawasan sekitar Matahari.",
                    ],
                ],
            },
        },
        watch: "Tonton aliran kerja",
        workflows: "Aliran kerja industri",
        working: "Produk berfungsi",
        concept: "Panduan prototaip",
        videoUnavailable:
            "Video tidak dapat dimuatkan. Anda masih boleh membaca sari kata setiap peringkat.",
        play: "Mainkan",
        pause: "Jeda",
        captions: "Sari kata",
        stages: "Peringkat aliran kerja",
        account: "Log masuk ke Lynclave Service",
        stories: {
            service: {
                name: "Servis lapangan",
                title: "Daripada arahan kerja kepada laporan servis",
                scenes: [
                    [
                        "Buat arahan kerja",
                        "Masukkan tajuk, lokasi dan kategori servis.",
                        "Penyelaras membuat arahan kerja untuk servis penyaman udara pejabat.",
                    ],
                    [
                        "Jadualkan dan tugaskan",
                        "Tetapkan masa dan juruteknik bagi lawatan.",
                        "Lawatan berjadual ditugaskan kepada seorang juruteknik.",
                    ],
                    [
                        "Lengkapkan senarai semak",
                        "Rekod kerja dan lampirkan bukti contoh.",
                        "Juruteknik melengkapkan senarai semak dan merekodkan kerja servis.",
                    ],
                    [
                        "Sediakan laporan",
                        "Jana PDF yang boleh dimuat turun.",
                        "Laporan servis PDF tersedia selepas lawatan selesai.",
                    ],
                ],
            },
            cafe: {
                name: "Kafe & runcit",
                title: "Daripada stok rendah kepada pesanan diluluskan",
                scenes: [
                    [
                        "Kira stok",
                        "Susu oat · tinggal 4 kotak",
                        "Kafe menyemak baki stok sebelum dibuka.",
                    ],
                    [
                        "Tandakan kekurangan",
                        "Paras minimum disyorkan · 8 kotak",
                        "Baki jatuh di bawah paras minimum dan item ditandakan.",
                    ],
                    [
                        "Semak pesanan semula",
                        "Susu oat · 12 kotak diminta",
                        "Pengurus menyemak cadangan pesanan semula.",
                    ],
                    [
                        "Luluskan permintaan",
                        "Diluluskan · sedia dipesan",
                        "Kakitangan boleh membuat pesanan yang diluluskan kepada pembekal.",
                    ],
                ],
            },
            beauty: {
                name: "Kecantikan & rekreasi",
                title: "Daripada pembatalan kepada slot yang diisi",
                scenes: [
                    [
                        "Buka slot dibatalkan",
                        "Hari ini, 3:30 petang · 30 minit",
                        "Pembatalan membuka satu slot dalam jadual salun.",
                    ],
                    [
                        "Semak senarai menunggu",
                        "Dua pelanggan menunggu janji temu.",
                        "Penyambut tetamu menyemak pelanggan dalam senarai menunggu.",
                    ],
                    [
                        "Pilih pelanggan",
                        "Mei Tan · tersedia petang ini",
                        "Mei dipilih untuk mengisi slot yang baru dibuka.",
                    ],
                    [
                        "Kemas kini jadual",
                        "3:30 petang · ditempah untuk Mei Tan",
                        "Janji temu kembali dalam jadual dengan pelanggan baharu.",
                    ],
                ],
            },
            education: {
                name: "Pendidikan & latihan",
                title: "Orrery · Sistem suria dalam 3D",
                scenes: [
                    [
                        "Cari Zuhal",
                        "Peta orbit interaktif",
                        "Pilih Zuhal untuk beralih daripada paparan sistem suria kepada pandangan dekat cincinnya.",
                    ],
                    [
                        "Lihat data semasa",
                        "Panel data",
                        "Jarak dan kelajuan orbit Zuhal dikemas kini semasa simulasi berjalan.",
                    ],
                    [
                        "Putar pandangan",
                        "Kawalan kamera 3D",
                        "Seret untuk melihat cincin Zuhal dari sudut lain, kemudian kembali ke paparan sistem suria.",
                    ],
                    [
                        "Percepat masa",
                        "Kawalan masa",
                        "Percepat masa untuk melihat planet bergerak mengikut orbit masing-masing.",
                    ],
                    [
                        "Komet Halley",
                        "Perihelion · Julai 2061",
                        "Ketika Halley paling dekat dengan Matahari, sembunyikan label untuk melihat ekor ion biru dan ekor debu keemasan.",
                    ],
                    [
                        "Komet NEOWISE",
                        "Perihelion · Julai 2020",
                        "Putar pandangan ketika NEOWISE melalui perihelion untuk melihat ekor debu yang melengkung di sebelah ekor ion yang lebih lurus.",
                    ],
                ],
            },
            hospitality: {
                name: "Hotel & pelancongan",
                title: "Daripada permintaan tetamu hingga bilik sedia",
                scenes: [
                    [
                        "Rekod permintaan",
                        "Ketibaan awal · persediaan bilik",
                        "Kaunter hadapan merekodkan permintaan daftar masuk awal dan waktu ketibaan tetamu.",
                    ],
                    [
                        "Tugaskan persediaan",
                        "Pengemasan · tugas keutamaan",
                        "Penyelia menugaskan pasukan pengemasan untuk menyediakan bilik.",
                    ],
                    [
                        "Sahkan bilik sedia",
                        "Bilik diperiksa · sedia",
                        "Pasukan pengemasan mengesahkan bilik sedia selepas pemeriksaan akhir.",
                    ],
                    [
                        "Maklumkan kaunter",
                        "Sedia menerima tetamu",
                        "Kaunter hadapan boleh mengesahkan bilik apabila tetamu tiba.",
                    ],
                ],
            },
            logistics: {
                name: "Logistik & penghantaran",
                title: "Daripada pelepasan hingga bukti penghantaran",
                scenes: [
                    [
                        "Semak pesanan",
                        "Tiga penghantaran · satu laluan",
                        "Penyelaras mengumpulkan pesanan dalam kawasan penghantaran yang sama.",
                    ],
                    [
                        "Tugaskan laluan",
                        "Pemandu ditugaskan · perjalanan petang",
                        "Pemandu menerima senarai hentian dan nota penghantaran.",
                    ],
                    [
                        "Rekod penghantaran",
                        "Dihantar · resit direkodkan",
                        "Pemandu merekodkan penghantaran dan melampirkan resit.",
                    ],
                    [
                        "Tutup penghantaran",
                        "Rekod penghantaran tersedia",
                        "Pasukan operasi boleh melihat waktu penghantaran dan resit bersama-sama.",
                    ],
                ],
            },
            manufacturing: {
                name: "Pembuatan",
                title: "Daripada isu barisan pengeluaran ke serahan syif",
                scenes: [
                    [
                        "Rekod isu",
                        "Barisan 2 · kedudukan label",
                        "Operator merekodkan masalah kedudukan label di stesen pembungkusan.",
                    ],
                    [
                        "Tugaskan pemeriksaan",
                        "Penyelenggaraan · pemeriksaan diminta",
                        "Ketua syif menugaskan pemeriksaan dan merekodkan kelompok yang terjejas.",
                    ],
                    [
                        "Rekod pembaikan",
                        "Panduan dilaraskan · sampel lulus",
                        "Juruteknik merekodkan pelarasan dan mengesahkan sampel lulus pemeriksaan.",
                    ],
                    [
                        "Serahkan syif",
                        "Isu dan tindakan dalam log syif",
                        "Ketua syif seterusnya boleh menyemak isu, tindakan dan perkara yang perlu dipantau.",
                    ],
                ],
            },
        },
    },
    "zh-Hans": {
        heading: "看看我们的软件如何运作。",
        description:
            "了解团队如何管理预约和交接班，或免费探索太阳系和微观的原子世界。",
        education: {
            label: "免费教育探索项目",
            invitation: "免费探索",
            switcher: "教育项目",
            chapters: "按主题探索",
            open: "免费打开 Orrery",
            openOmni: "免费探索 OmniScale",
            credits: "行星和星空纹理改编自",
            omniscale: {
                title: "OmniScale · 从原子到银河系",
                scenes: [
                    [
                        "观察水分子",
                        "互动模型",
                        "进入观察模式，查看水分子各部分的标注。",
                    ],
                    [
                        "选择原子",
                        "联动标注",
                        "放大模型并选中氢原子，模型和信息面板会同步高亮显示。",
                    ],
                    [
                        "切换尺度",
                        "尺度导航",
                        "返回尺度视图，从水分子切换到单个氢原子。",
                    ],
                    [
                        "探索氢原子",
                        "科学可视化",
                        "观察点云，了解电子可能出现的位置。",
                    ],
                    [
                        "心脏内部",
                        "三维解剖模型",
                        "切换至心脏剖面视图，放大模型并选中右心室。",
                    ],
                    [
                        "蓝鲸",
                        "动物结构",
                        "选中尾鳍，再转动蓝鲸模型，观察尾鳍的宽度。",
                    ],
                    [
                        "人马座 A*",
                        "黑洞模型",
                        "选中黑洞阴影，旋转模型，从不同角度观察发光的吸积盘。",
                    ],
                    [
                        "银河系",
                        "我们在银河系中的位置",
                        "放大银河系的旋臂，选中标记，找到太阳所在的区域。",
                    ],
                ],
            },
        },
        watch: "观看工作流程",
        workflows: "行业工作流程",
        working: "实际产品",
        concept: "原型演示",
        videoUnavailable: "视频无法加载。您仍可阅读各章节的字幕。",
        play: "播放",
        pause: "暂停",
        captions: "字幕",
        stages: "流程步骤",
        account: "登录 Lynclave Service",
        stories: {
            service: {
                name: "上门服务",
                title: "从工单到服务报告",
                scenes: [
                    [
                        "创建工单",
                        "填写工作标题、服务地点和类别。",
                        "调度员为办公室空调维护创建工单。",
                    ],
                    [
                        "安排并指派",
                        "为上门服务指定时间和技术员。",
                        "调度员把已安排的服务指派给技术员。",
                    ],
                    [
                        "完成检查清单",
                        "记录工作并附上示例凭证。",
                        "技术员完成服务检查清单并记录工作。",
                    ],
                    [
                        "准备服务报告",
                        "生成可下载的 PDF。",
                        "上门服务完成后，即可生成 PDF 服务报告。",
                    ],
                ],
            },
            cafe: {
                name: "咖啡馆与零售",
                title: "从库存不足到补货获批",
                scenes: [
                    [
                        "盘点库存",
                        "燕麦奶 · 剩余 4 盒",
                        "咖啡馆在开门前查看剩余库存。",
                    ],
                    [
                        "标记库存不足",
                        "建议最低库存 · 8 盒",
                        "库存低于最低水平，系统标记该商品。",
                    ],
                    [
                        "审核补货申请",
                        "燕麦奶 · 申请 12 盒",
                        "店长审核补货建议。",
                    ],
                    [
                        "批准申请",
                        "已批准 · 可下单",
                        "员工可根据已批准的申请向供应商下单。",
                    ],
                ],
            },
            beauty: {
                name: "美容与休闲",
                title: "从预约取消到时段补满",
                scenes: [
                    [
                        "释放取消的时段",
                        "今天下午 3:30 · 30 分钟",
                        "一位顾客取消预约，美容店空出一个时段。",
                    ],
                    [
                        "查看候补名单",
                        "两位顾客正在等待预约。",
                        "接待员查看候补名单。",
                    ],
                    [
                        "选择顾客",
                        "Mei Tan · 今天下午有空",
                        "Mei 被安排到新空出的时段。",
                    ],
                    [
                        "更新日程",
                        "下午 3:30 · 已预约给 Mei Tan",
                        "日程已更新，新顾客的预约已排定。",
                    ],
                ],
            },
            education: {
                name: "教育与培训",
                title: "Orrery · 三维太阳系",
                scenes: [
                    [
                        "寻找土星",
                        "交互式轨道图",
                        "选中土星，镜头便从太阳系全景拉近，展示土星环。",
                    ],
                    [
                        "查看动态数据",
                        "数据面板",
                        "随着模拟时间推进，面板会更新土星的距离和公转速度。",
                    ],
                    [
                        "旋转视角",
                        "三维镜头控制",
                        "拖动鼠标从不同角度观察土星环，再返回太阳系全景。",
                    ],
                    [
                        "加快时间",
                        "时间控制",
                        "加快模拟时间，观察行星沿各自的轨道运行。",
                    ],
                    [
                        "哈雷彗星",
                        "近日点 · 2061 年 7 月",
                        "哈雷彗星经过近日点时，隐藏标签，观察蓝色的离子尾和金色的尘埃尾。",
                    ],
                    [
                        "NEOWISE 彗星",
                        "近日点 · 2020 年 7 月",
                        "旋转视角，观察 NEOWISE 彗星经过近日点时弯曲的尘埃尾和较直的离子尾。",
                    ],
                ],
            },
            hospitality: {
                name: "酒店与旅游",
                title: "从住客提出请求到客房就绪",
                scenes: [
                    [
                        "登记请求",
                        "提前到达 · 准备客房",
                        "前台记录提前入住的请求和住客预计到达的时间。",
                    ],
                    [
                        "分派清洁任务",
                        "客房部 · 优先任务",
                        "主管安排客房部优先准备房间。",
                    ],
                    [
                        "确认客房就绪",
                        "客房已检查 · 可入住",
                        "客房部完成最后检查，确认房间可以入住。",
                    ],
                    [
                        "通知前台",
                        "已准备迎接住客",
                        "住客到达时，前台可以确认客房已准备就绪。",
                    ],
                ],
            },
            logistics: {
                name: "物流与配送",
                title: "从派单到签收凭证",
                scenes: [
                    [
                        "查看订单",
                        "三笔配送 · 一条路线",
                        "调度员将同一配送区域的订单归到一条路线。",
                    ],
                    [
                        "分派路线",
                        "已指派司机 · 下午配送",
                        "司机收到停靠点清单和配送备注。",
                    ],
                    [
                        "记录签收",
                        "已送达 · 已上传凭证",
                        "司机记录送达并附上签收凭证。",
                    ],
                    [
                        "完成配送单",
                        "配送记录已就绪",
                        "运营团队可以一并查看送达时间和签收凭证。",
                    ],
                ],
            },
            manufacturing: {
                name: "制造业",
                title: "从生产线异常到班次交接",
                scenes: [
                    [
                        "登记异常",
                        "2 号生产线 · 标签偏移",
                        "操作员记录包装工位的标签偏移问题。",
                    ],
                    [
                        "安排检查",
                        "维修组 · 已请求检查",
                        "班组长指派检查任务，并记录受影响的批次。",
                    ],
                    [
                        "记录修复",
                        "导向件已调整 · 样品通过检查",
                        "维修人员记录调整内容，并确认样品通过检查。",
                    ],
                    [
                        "交接班次",
                        "班次日志已记录异常和处理措施",
                        "接班负责人可以查看问题、已采取的措施以及需要继续观察的事项。",
                    ],
                ],
            },
        },
    },
};
