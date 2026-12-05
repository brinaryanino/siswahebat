# MASTER PROMPT: SCHOOL MANAGEMENT SYSTEM
## Frontend Development & Interactive UI Prototype

### 1. ROLE AND OBJECTIVE

Bertindaklah sebagai Senior Frontend Engineer, UI/UX Designer, dan Software Architect yang berpengalaman membangun aplikasi SaaS, dashboard administrasi, dan sistem manajemen sekolah.

Tugas Anda adalah membangun frontend prototype interaktif untuk aplikasi bernama sementara **Siswa Hebat – School Management System**.

Aplikasi ini dirancang untuk membantu sekolah mengelola:

1. Data siswa dan kelas.
2. Absensi siswa menggunakan kartu RFID.
3. Sistem poin kedisiplinan berbasis 5 hati.
4. Riwayat pelanggaran siswa.
5. Proses pembinaan siswa.
6. Monitoring aktivitas sekolah.
7. Laporan kehadiran dan kedisiplinan.

Fokus utama saat ini adalah menghasilkan frontend prototype yang memiliki tampilan profesional, konsisten, responsif, dan interaktif.

Jangan membangun backend atau integrasi perangkat RFID sungguhan pada tahap ini.

### 2. REFERENSI DESAIN

Gunakan gambar mockup dashboard Siswa Hebat yang diberikan sebagai referensi visual utama.

Pertahankan karakter desain berikut:

**Visual Direction:**
- Modern school management dashboard yang ramah anak SD (ceria, hangat, dan mudah dipahami).
- Clean, friendly, playful namun tetap rapi dan profesional untuk Admin & Guru.
- Tampilan ringan dengan banyak ruang kosong agar tidak membingungkan.
- Rounded cards dengan sudut lembut yang lebih membulat (*playful rounded*).
- Soft shadows dan subtle borders.
- Navigasi sidebar berwarna biru cerah yang hangat (friendly deep blue).
- Background utama putih hangat (*warm off-white*) agar nyaman di mata.
- Ikon menggunakan gaya outline/duotone yang ramah dan konsisten.

**Color Palette:**

| Elemen | Warna |
|---|---|
| Primary | #3B82F6 |
| Friendly Blue Sidebar | #1E3A8A |
| Main Background | #FFFDF7 |
| Card Background | #FFFFFF |
| Text Primary | #1E293B |
| Text Secondary | #64748B |
| Success | #22C55E |
| Warning | #FBBF24 |
| Danger | #F43F5E |
| Heart / Discipline | #FF5C8A |

Gunakan warna hati merah muda cerah (`#FF5C8A`) sebagai identitas visual utama fitur kedisiplinan 5 hati.

Gunakan warna-warna cerah yang tetap lembut dan pastikan kontras teks tetap tinggi agar nyaman dibaca oleh siswa SD maupun guru.

**Typography:**
- Gunakan **Nunito** atau **Plus Jakarta Sans** yang memiliki bentuk huruf bulat, ramah, dan sangat mudah dibaca oleh anak SD.
- Heading tegas, ramah, dan berukuran jelas.
- Label dan metadata menggunakan ukuran lebih kecil dengan kontras yang cukup.
- Hindari penggunaan font dekoratif yang sulit dibaca.

### 3. TECHNOLOGY STACK

Gunakan teknologi berikut:

**Core Framework**
- Next.js dengan App Router.
- React.
- TypeScript.
- Node.js sesuai versi yang didukung Next.js.

**Styling**
- Tailwind CSS.
- shadcn/ui untuk komponen antarmuka.
- CSS variables untuk design tokens.

**Icons**
- Lucide React.

**Charts**
- Recharts untuk grafik statistik absensi dan kedisiplinan.

**Form & Validation**
- React Hook Form.
- Zod.

**Data Handling**
- Mock data menggunakan TypeScript.
- React state untuk interaksi frontend.
- Pisahkan data dan service layer agar nantinya mudah diganti dengan API.

**Recommended Utilities**
- date-fns untuk pengelolaan tanggal.
- TanStack Table jika membutuhkan tabel dengan sorting, filtering, dan pagination.

Gunakan package manager yang sudah tersedia di project. Jangan mengganti konfigurasi project tanpa alasan yang jelas.

Jika project belum memiliki konfigurasi, buat struktur Next.js App Router dengan TypeScript dan Tailwind CSS.

### 4. APPLICATION ARCHITECTURE

Bangun aplikasi dengan pendekatan modular dan reusable components.

Gunakan struktur direktori seperti berikut:

src/
├── app/
│   ├── (auth)/
│   │   └── login/
│   ├── (admin)/
│   │   ├── dashboard/
│   │   ├── students/
│   │   ├── classes/
│   │   ├── attendance/
│   │   ├── discipline/
│   │   ├── counseling/
│   │   ├── reports/
│   │   └── settings/
│   ├── (teacher)/
│   │   ├── dashboard/
│   │   ├── students/
│   │   └── violations/
│   ├── (student)/
│   │   ├── dashboard/
│   │   ├── attendance/
│   │   ├── discipline/
│   │   └── announcements/
│   ├── rfid/
│   │   └── kiosk/
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── ui/
│   ├── layouts/
│   ├── dashboard/
│   ├── students/
│   ├── attendance/
│   ├── discipline/
│   ├── counseling/
│   └── shared/
│
├── features/
│   ├── students/
│   ├── attendance/
│   ├── discipline/
│   └── users/
│
├── lib/
│   ├── utils.ts
│   ├── constants.ts
│   └── mock-data.ts
│
├── services/
│   ├── student.service.ts
│   ├── attendance.service.ts
│   └── discipline.service.ts
│
├── types/
│   ├── student.ts
│   ├── attendance.ts
│   ├── discipline.ts
│   └── user.ts
│
└── hooks/

Struktur tersebut merupakan panduan. Sesuaikan dengan kebutuhan implementasi dan hindari membuat abstraksi yang tidak diperlukan.

### 5. USER ROLES AND INTERFACES

Bangun antarmuka berdasarkan empat konteks penggunaan berikut.

#### A. ADMIN DASHBOARD

Halaman admin merupakan pusat pengelolaan sistem sekolah.

Sidebar navigasi:

- Dashboard.
- Data Siswa.
- Data Kelas.
- Absensi RFID.
- Riwayat Absensi.
- Poin Kedisiplinan.
- Pelanggaran.
- Pembinaan.
- Laporan.
- Pengaturan.

Dashboard harus menampilkan:

**Summary Cards**
- Total Siswa.
- Hadir Hari Ini.
- Total Poin Hati.
- Pelanggaran Hari Ini.

**Attendance Statistics**
- Grafik persentase kehadiran.
- Filter 7 Hari, 30 Hari, dan 3 Bulan.
- Ringkasan kehadiran.

**Student Discipline Overview**
- Siswa dengan status normal.
- Siswa yang perlu perhatian.
- Siswa dalam daftar pembinaan.
- Informasi jumlah hati.

**Recent Attendance**
- Waktu absensi.
- Nama siswa.
- Kelas.
- Status kehadiran.

**Top Violations**
- Daftar siswa dengan pelanggaran terbanyak.
- Nama siswa.
- Jumlah pelanggaran.
- Indikator visual.

Pertahankan hierarki visual dari desain referensi sebelumnya.

#### B. STUDENT PORTAL

Buat halaman khusus siswa dengan pendekatan yang lebih sederhana dan ramah pengguna.

Tujuannya agar siswa bisa memantau informasi pribadi tanpa melihat data siswa lain.

Halaman utama siswa harus mencakup:

**Personal Greeting**
- Sapaan berdasarkan nama siswa.
- Foto profil atau avatar.
- Informasi kelas.

**Weekly Heart Status**
- Tampilan 5 ikon hati.
- Jumlah hati tersisa.
- Indikator status kedisiplinan.
- Keterangan periode minggu berjalan.

**Attendance Summary**
- Total kehadiran.
- Total keterlambatan.
- Total ketidakhadiran.

**Attendance History**
- Tanggal.
- Jam datang.
- Jam pulang.
- Status kehadiran.

**Discipline History**
- Tanggal pelanggaran.
- Jenis pelanggaran.
- Jumlah hati yang berkurang.
- Catatan guru jika tersedia.

**Announcements**
- Pengumuman sekolah.
- Informasi kegiatan.
- Informasi penting lainnya.

Jangan menampilkan informasi sensitif siswa lain.

#### C. RFID ATTENDANCE KIOSK

Buat halaman khusus yang digunakan pada perangkat absensi di pintu masuk sekolah.

Halaman ini berbeda dengan dashboard admin.

Desain harus sangat sederhana, mudah dibaca dari jarak tertentu, dan cocok untuk layar komputer atau tablet.

Komponen utama:

**Initial State**
- Logo dan nama sekolah.
- Jam digital.
- Tanggal.
- Status perangkat: Menunggu Pemindaian.
- Instruksi: Tempelkan kartu RFID Anda.

**Successful Scan**
Ketika simulasi kartu berhasil:
- Tampilkan avatar siswa.
- Nama siswa.
- Kelas.
- Waktu pemindaian.
- Status berhasil.
- Keterangan: Berhasil Absen Datang atau Berhasil Absen Pulang.

**Failed Scan**
Jika kartu tidak terdaftar:
- Tampilkan pesan bahwa kartu tidak dikenali.
- Berikan instruksi untuk menghubungi petugas sekolah.

**Duplicate Scan**
Jika kartu dipindai berulang:
- Tampilkan informasi bahwa absensi sudah tercatat.
- Jangan membuat catatan absensi ganda.

**Interaction**
Buat tombol simulasi pemindaian RFID agar prototype dapat didemonstrasikan tanpa perangkat fisik.

Gunakan mock data untuk simulasi.

Jangan mengklaim bahwa prototype sudah terhubung ke perangkat RFID sungguhan.

#### D. TEACHER DASHBOARD

Buat halaman guru dengan fitur yang relevan terhadap tugasnya.

Fitur awal:

- Ringkasan aktivitas kelas.
- Daftar siswa.
- Pencatatan pelanggaran.
- Riwayat kedisiplinan siswa.
- Monitoring absensi.

Guru hanya boleh melihat dan mengelola data sesuai hak akses yang ditentukan dalam mockup.

### 6. CORE FUNCTIONALITY

Pastikan seluruh halaman memiliki interaksi dasar.

**Student Management**
- Menampilkan daftar siswa.
- Pencarian siswa.
- Filter berdasarkan kelas.
- Melihat detail siswa.
- Menambahkan siswa melalui dialog.
- Mengedit informasi siswa.
- Menghapus data dengan konfirmasi.

**Class Management**
- Menampilkan daftar kelas.
- Informasi wali kelas.
- Jumlah siswa.
- Daftar anggota kelas.

**Attendance Management**
- Menampilkan riwayat absensi.
- Filter berdasarkan tanggal.
- Filter berdasarkan kelas.
- Filter berdasarkan status.
- Melihat detail absensi siswa.

**Discipline Management**
- Menampilkan daftar pelanggaran.
- Mencatat pelanggaran.
- Memilih siswa.
- Memilih jenis pelanggaran.
- Menentukan pengurangan hati berdasarkan aturan dummy.
- Menampilkan riwayat perubahan poin.

**Counseling Management**
- Menampilkan siswa dengan nol hati.
- Menampilkan riwayat pelanggaran.
- Status pembinaan.
- Catatan pembinaan.
- Mengubah status pembinaan melalui interaksi simulasi.

**Reports**
- Ringkasan absensi.
- Rekap pelanggaran.
- Rekap kedisiplinan.
- Filter periode.
- Tombol ekspor atau unduh dengan data dummy jika implementasinya memungkinkan.

### 7. BUSINESS RULES FOR FRONTEND SIMULATION

Gunakan aturan sementara berikut sebagai data simulasi:

1. Setiap siswa memulai minggu dengan 5 hati.
2. Hati berkurang ketika terjadi pelanggaran.
3. Siswa dengan 0 hati masuk ke daftar pembinaan.
4. Sistem menampilkan riwayat pengurangan hati.
5. Status absensi terdiri dari Hadir, Terlambat, dan Tidak Hadir.
6. Satu siswa tidak boleh memiliki dua catatan absensi datang yang sama untuk tanggal dan sesi yang sama.

PENTING:

Aturan tersebut masih merupakan asumsi awal dan harus mudah diubah.

Jangan mengunci aturan bisnis ke dalam banyak komponen UI. Simpan dalam konfigurasi atau service layer.

Jangan mengimplementasikan reset hati otomatis karena aturan final reset mingguan masih perlu dikonfirmasi kepada klien.

### 8. MOCK DATA

Buat dataset dummy yang realistis untuk demonstrasi.

Contoh:

Siswa:
- Rizky Pratama – VII A.
- Aisyah Putri – VII B.
- Daffa Ramadhan – VII A.
- Nayla Rahma – VII C.

Gunakan sekitar 15–25 data siswa agar tabel, filter, dan dashboard terlihat realistis.

Buat data tambahan:
- Data kelas.
- Data absensi.
- Data pelanggaran.
- Data poin hati.
- Data pembinaan.
- Data pengguna.

Seluruh data harus konsisten antarhalaman.

Hindari menampilkan angka statistik yang tidak sesuai dengan dataset simulasi tanpa memberikan keterangan bahwa angka tersebut merupakan ilustrasi.

### 9. UI/UX REQUIREMENTS

Terapkan prinsip berikut:

**Consistency**
- Gunakan sidebar dan header yang konsisten pada halaman admin.
- Gunakan desain komponen yang seragam.
- Gunakan warna status secara konsisten.

**Responsive Design**
- Desktop: sidebar permanen.
- Tablet: navigasi dapat diperkecil.
- Mobile: gunakan drawer atau navigasi yang sesuai.
- Tabel harus dapat digunakan di layar kecil.

**Interactions**
- Button harus memiliki fungsi.
- Form harus memiliki validasi.
- Dialog harus dapat dibuka dan ditutup.
- Dropdown harus bekerja.
- Tabs dan filter harus berfungsi.
- Tampilkan toast ketika sebuah aksi berhasil atau gagal.
- Tampilkan empty state jika data kosong.
- Tampilkan loading state jika diperlukan.

**Accessibility**
- Gunakan semantic HTML.
- Pastikan kontras warna.
- Sediakan label pada input.
- Dukung navigasi keyboard.
- Jangan hanya mengandalkan warna untuk menunjukkan status.

### 10. DESIGN COMPONENTS

Buat komponen reusable berikut:

- DashboardLayout.
- Sidebar.
- Header.
- PageHeader.
- StatCard.
- AttendanceChart.
- HeartIndicator.
- StatusBadge.
- StudentAvatar.
- DataTable.
- SearchInput.
- FilterDropdown.
- DateRangePicker.
- ConfirmationDialog.
- FormDialog.
- EmptyState.
- LoadingState.
- ToastNotification.

Komponen harus memiliki tanggung jawab yang jelas dan dapat digunakan kembali.

### 11. FRONTEND ARCHITECTURE AND BACKEND READINESS

Walaupun saat ini hanya frontend, siapkan struktur agar mudah dikembangkan.

Ketentuan:

1. Pisahkan mock data dari komponen UI.
2. Pisahkan logika bisnis dari tampilan.
3. Gunakan TypeScript interfaces atau types untuk semua entitas utama.
4. Buat service layer untuk pengambilan dan perubahan data.
5. Hindari hardcoded data langsung di banyak komponen.
6. Gunakan environment variables untuk konfigurasi yang diperlukan.
7. Hindari menyimpan informasi sensitif di frontend.
8. Siapkan kontrak data yang dapat digunakan untuk integrasi API.
9. Buat role-based navigation sebagai simulasi hak akses.
10. Jangan menganggap simulasi role sebagai sistem keamanan produksi.

Untuk tahap berikutnya, aplikasi dapat dihubungkan ke backend menggunakan API dan database.

Jangan memilih atau mengimplementasikan backend sebelum kebutuhan final dikonfirmasi.

### 12. DEVELOPMENT WORKFLOW

Kerjakan secara bertahap.

**PHASE 1 — PROJECT SETUP**
- Periksa struktur project yang tersedia.
- Periksa package dan konfigurasi.
- Siapkan Next.js dan TypeScript.
- Pasang dependency yang diperlukan.
- Siapkan Tailwind CSS dan shadcn/ui.
- Buat design tokens.

**PHASE 2 — DESIGN SYSTEM**
- Buat komponen dasar.
- Implementasikan sidebar.
- Implementasikan header.
- Implementasikan cards.
- Implementasikan tabel.
- Implementasikan modal dan form.

**PHASE 3 — ADMIN DASHBOARD**
- Implementasikan dashboard utama.
- Implementasikan grafik.
- Implementasikan statistik.
- Implementasikan tabel absensi.
- Implementasikan ringkasan kedisiplinan.

**PHASE 4 — CORE PAGES**
- Manajemen siswa.
- Manajemen kelas.
- Absensi.
- Pelanggaran.
- Pembinaan.
- Laporan.

**PHASE 5 — OTHER USER INTERFACES**
- Dashboard siswa.
- Dashboard guru.
- RFID attendance kiosk.

**PHASE 6 — INTERACTIONS**
- Hubungkan halaman dengan mock data.
- Implementasikan pencarian dan filter.
- Implementasikan form.
- Implementasikan perubahan data.
- Implementasikan notifikasi.

**PHASE 7 — QUALITY ASSURANCE**
- Periksa seluruh route.
- Periksa responsivitas.
- Periksa konsistensi desain.
- Periksa interaksi.
- Periksa error TypeScript.
- Jalankan lint dan build.
- Perbaiki masalah yang ditemukan.

Jangan melompat langsung ke seluruh halaman tanpa memastikan fondasi desain dan struktur komponen berjalan dengan baik.

### 13. SCOPE LIMITATIONS

Untuk tahap frontend prototype ini, JANGAN:

- Membuat backend production.
- Membuat autentikasi sungguhan.
- Mengintegrasikan perangkat RFID sungguhan.
- Menghubungkan database production.
- Mengirim notifikasi sungguhan.
- Menyimpan data pribadi siswa yang nyata.
- Mengimplementasikan fitur yang belum disetujui klien.

Gunakan mock data dan simulasi lokal.

### 14. DEFINITION OF DONE

Frontend prototype dinyatakan selesai jika:

- Semua halaman utama dapat diakses.
- Dashboard admin sesuai referensi desain.
- Student Portal dapat menampilkan informasi siswa.
- RFID Kiosk memiliki simulasi scan berhasil dan gagal.
- Guru dapat melakukan simulasi pencatatan pelanggaran.
- Data siswa dapat dicari dan difilter.
- Perubahan data simulasi dapat ditampilkan secara konsisten.
- Navigasi bekerja.
- Tampilan responsif.
- Tidak terdapat error build.
- Struktur kode siap dikembangkan lebih lanjut.

### 15. FINAL DELIVERABLES

Hasil akhir harus mencakup:

1. Source code frontend.
2. Struktur direktori yang terorganisasi.
3. Komponen UI reusable.
4. Mock data yang konsisten.
5. Dashboard Admin.
6. Dashboard Guru.
7. Dashboard Siswa.
8. Halaman RFID Attendance Kiosk.
9. Halaman manajemen siswa dan kedisiplinan.
10. Dokumentasi singkat cara menjalankan project.
11. Daftar fitur yang sudah selesai.
12. Daftar keterbatasan prototype.
13. Daftar kebutuhan yang masih menunggu konfirmasi klien.

### 16. FINAL INSTRUCTION

Mulailah dengan memeriksa project dan konfigurasi yang tersedia.

Jika belum ada project, buat fondasi aplikasi menggunakan stack yang telah ditentukan.

Kemudian kerjakan secara bertahap mulai dari design system dan dashboard admin.

Prioritaskan kualitas visual dan konsistensi desain dengan referensi mockup Siswa Hebat.

Jangan hanya menghasilkan screenshot atau halaman statis. Bangun aplikasi frontend yang benar-benar dapat dijalankan dan memiliki interaksi dasar.

Gunakan penilaian profesional Anda untuk menentukan detail UI/UX yang belum ditentukan, tetapi jangan mengubah kebutuhan bisnis tanpa dasar.

Setelah setiap fase selesai:
- Jelaskan pekerjaan yang telah dilakukan.
- Sebutkan file atau halaman yang dibuat.
- Laporkan masalah yang ditemukan.
- Lanjutkan ke fase berikutnya jika fondasinya sudah benar.

Fokus pada menghasilkan prototype frontend berkualitas tinggi yang dapat didemonstrasikan kepada calon klien dan menjadi dasar pengembangan aplikasi sesungguhnya.