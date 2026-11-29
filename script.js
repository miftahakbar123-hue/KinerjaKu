
/* ==========================================
   KINERJAKU - FUZZY LOGIC MAMDANI
   Versi perbaikan:
   - Tombol silang hapus karyawan berfungsi
   - Modal hapus custom
   - Tampilan hasil memakai desain kartu lama
   - Tanggal dan jam penilaian ditampilkan
   - Hasil karyawan muncul di halaman Beranda
========================================== */

const KEY_AKUN = "kinerjaku_akun";
const KEY_HASIL = "kinerjaku_hasil";
const KEY_SESSION = "kinerjaku_session";

let roleAktif = "admin";
let akunAktif = null;
let usernameAkanDihapus = null;

/* ==========================================
   PENYIMPANAN DATA
========================================== */

function ambilAkun() {
    try {
        return JSON.parse(localStorage.getItem(KEY_AKUN)) || [];
    } catch {
        return [];
    }
}

function simpanAkun(data) {
    localStorage.setItem(KEY_AKUN, JSON.stringify(data));
}

function ambilHasil() {
    try {
        return JSON.parse(localStorage.getItem(KEY_HASIL)) || [];
    } catch {
        return [];
    }
}

function simpanHasil(data) {
    localStorage.setItem(KEY_HASIL, JSON.stringify(data));
}

function simpanSession(data) {
    sessionStorage.setItem(KEY_SESSION, JSON.stringify(data));
}

function ambilSession() {
    try {
        return JSON.parse(sessionStorage.getItem(KEY_SESSION));
    } catch {
        return null;
    }
}

/* ==========================================
   FORMAT TANGGAL DAN JAM
========================================== */

function formatTanggal(tanggal) {
    if (!tanggal) return "-";

    const date = new Date(tanggal);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}

function formatJam(item) {
    if (item.waktu) return item.waktu;

    if (item.tanggal) {
        const date = new Date(item.tanggal);

        if (!Number.isNaN(date.getTime())) {
            return date.toLocaleTimeString("id-ID", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: false
            });
        }
    }

    return "-";
}

/* ==========================================
   NOTIFIKASI
========================================== */

function tampilkanNotifikasi(pesan) {
    const notifikasi = document.getElementById("notifikasi");
    if (!notifikasi) return;

    notifikasi.textContent = pesan;
    notifikasi.classList.add("show");

    clearTimeout(window.timerNotifikasi);

    window.timerNotifikasi = setTimeout(() => {
        notifikasi.classList.remove("show");
    }, 2500);
}

/* ==========================================
   LOGIN DAN REGISTRASI
========================================== */

function pilihRole(role) {
    roleAktif = role;

    document.querySelectorAll(".role-option").forEach(tombol => {
        tombol.classList.toggle(
            "active",
            tombol.dataset.role === role
        );
    });

    const bagianLogin = document.getElementById("bagianLogin");
    const bagianRegistrasi = document.getElementById("bagianRegistrasi");
    const tautanDaftar = document.getElementById("tautanDaftar");
    const pesanLogin = document.getElementById("pesanLogin");

    bagianLogin?.classList.remove("hidden");
    bagianRegistrasi?.classList.add("hidden");

    if (tautanDaftar) {
        tautanDaftar.classList.toggle("hidden", role !== "karyawan");
    }

    if (pesanLogin) pesanLogin.textContent = "";
}

function prosesLogin(event) {
    event.preventDefault();

    const username = document.getElementById("usernameLogin").value.trim();
    const password = document.getElementById("passwordLogin").value;
    const pesan = document.getElementById("pesanLogin");

    if (!username || !password) {
        pesan.textContent = "Username dan password wajib diisi.";
        return;
    }

    if (
        roleAktif === "admin" &&
        username === "admin" &&
        password === "12345"
    ) {
        akunAktif = {
            nama: "Administrator",
            username: "admin",
            role: "admin"
        };

        simpanSession(akunAktif);
        masukDashboard();
        return;
    }

    if (roleAktif === "karyawan") {
        const akun = ambilAkun().find(item =>
            item.username === username &&
            item.password === password
        );

        if (akun) {
            akunAktif = {
                nama: akun.nama,
                username: akun.username,
                role: "karyawan"
            };

            simpanSession(akunAktif);
            masukDashboard();
            return;
        }
    }

    pesan.textContent = "Username atau password tidak sesuai.";
}

function prosesRegistrasi(event) {
    event.preventDefault();

    const nama = document.getElementById("namaRegistrasi").value.trim();
    const username = document.getElementById("usernameRegistrasi").value.trim();
    const password = document.getElementById("passwordRegistrasi").value;
    const pesan = document.getElementById("pesanRegistrasi");

    pesan.style.color = "#d34c5a";

    if (!nama || !username || !password) {
        pesan.textContent = "Semua kolom wajib diisi.";
        return;
    }

    if (username.toLowerCase() === "admin") {
        pesan.textContent = "Username tersebut tidak dapat digunakan.";
        return;
    }

    const akun = ambilAkun();

    if (akun.some(item =>
        item.username.toLowerCase() === username.toLowerCase()
    )) {
        pesan.textContent = "Username sudah digunakan.";
        return;
    }

    akun.push({
        id: Date.now().toString(),
        nama,
        username,
        password
    });

    simpanAkun(akun);

    pesan.style.color = "#21845f";
    pesan.textContent = "Registrasi berhasil. Silakan login.";

    document.getElementById("formRegistrasi").reset();

    setTimeout(() => {
        document.getElementById("bagianRegistrasi").classList.add("hidden");
        document.getElementById("bagianLogin").classList.remove("hidden");
        pesan.textContent = "";
        pesan.style.color = "";
    }, 1200);
}

/* ==========================================
   DASHBOARD
========================================== */

function masukDashboard() {
    document.getElementById("halamanLogin").classList.add("hidden");
    document.getElementById("halamanDashboard").classList.remove("hidden");

    document.getElementById("namaPengguna").textContent = akunAktif.nama;
    document.getElementById("rolePengguna").textContent =
        akunAktif.role === "admin" ? "Administrator" : "Karyawan";

    document.getElementById("avatarPengguna").textContent =
        akunAktif.nama.charAt(0).toUpperCase();

    document.getElementById("namaSapaan").textContent = akunAktif.nama;

    document.getElementById("roleTopbar").textContent =
        akunAktif.role === "admin" ? "ADMIN" : "KARYAWAN";

    document.querySelectorAll(".admin-only").forEach(elemen => {
        elemen.classList.toggle(
            "hidden",
            akunAktif.role !== "admin"
        );
    });

    isiPilihanKaryawan();
    perbaruiStatistik();
    tampilkanHasil();
    tampilkanHasilBerandaKaryawan();

    bukaHalaman("beranda");
}

function bukaHalaman(namaHalaman) {
    const halamanAdmin = ["penilaian", "tentang"];

    if (
        akunAktif?.role === "karyawan" &&
        halamanAdmin.includes(namaHalaman)
    ) {
        namaHalaman = "beranda";
    }

    document.querySelectorAll(".content-section").forEach(bagian => {
        bagian.classList.remove("active-section");
    });

    const halaman = document.getElementById(namaHalaman);
    if (halaman) halaman.classList.add("active-section");

    document.querySelectorAll(".menu-item").forEach(menu => {
        menu.classList.toggle(
            "active",
            menu.dataset.page === namaHalaman
        );
    });

    const daftarJudul = {
        beranda: "Beranda",
        penilaian: "Input Penilaian",
        hasil: "Hasil Penilaian",
        tentang: "Tentang Sistem"
    };

    document.getElementById("judulHalaman").textContent =
        daftarJudul[namaHalaman] || "KinerjaKu";

    if (namaHalaman === "hasil") {
        tampilkanHasil();
    }

    if (namaHalaman === "beranda") {
        if (akunAktif?.role === "karyawan") {
            tampilkanHasilBerandaKaryawan();
        } else {
            perbaruiStatistik();
        }
    }
}

/* ==========================================
   PILIHAN DAN HAPUS KARYAWAN
========================================== */

function isiPilihanKaryawan() {
    const wadah = document.getElementById("daftarKaryawan");
    const inputAkun = document.getElementById("akunKaryawan");

    if (!wadah) return;

    wadah.innerHTML = "";

    const akun = ambilAkun();

    if (akun.length === 0) {
        wadah.innerHTML = `
            <p class="empty-employee">
                Belum ada akun karyawan yang terdaftar.
            </p>
        `;

        if (inputAkun) inputAkun.value = "";
        return;
    }

    akun.forEach(karyawan => {
        const bubble = document.createElement("div");
        bubble.className = "employee-bubble";
        bubble.dataset.username = karyawan.username;

        const nama = document.createElement("span");
        nama.className = "employee-name";
        nama.textContent = karyawan.nama;

        const tombolHapus = document.createElement("button");
        tombolHapus.type = "button";
        tombolHapus.className = "hapus-karyawan";
        tombolHapus.textContent = "×";
        tombolHapus.title = "Hapus karyawan";
        tombolHapus.setAttribute("aria-label", "Hapus " + karyawan.nama);

        bubble.appendChild(nama);
        bubble.appendChild(tombolHapus);
        wadah.appendChild(bubble);
    });

    // Mengosongkan pilihan jika akun yang dipilih sudah tidak ada.
    if (
        inputAkun &&
        !akun.some(item => item.username === inputAkun.value)
    ) {
        inputAkun.value = "";
    }

    tandaiKaryawanTerpilih();
}

function tandaiKaryawanTerpilih() {
    const usernameTerpilih =
        document.getElementById("akunKaryawan")?.value;

    document.querySelectorAll(".employee-bubble").forEach(bubble => {
        bubble.classList.toggle(
            "selected",
            bubble.dataset.username === usernameTerpilih
        );
    });
}

function bukaKonfirmasiHapus(username, nama) {
    if (akunAktif?.role !== "admin") return;

    usernameAkanDihapus = username;

    document.getElementById("pesanHapusKaryawan").textContent =
        `Akun ${nama} beserta hasil penilaiannya akan dihapus.`;

    const modal = document.getElementById("modalHapusKaryawan");

    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
}

function tutupKonfirmasiHapus() {
    const modal = document.getElementById("modalHapusKaryawan");

    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");

    usernameAkanDihapus = null;
}

function konfirmasiHapusKaryawan() {
    if (!usernameAkanDihapus || akunAktif?.role !== "admin") return;

    const username = usernameAkanDihapus;

    const akunBaru = ambilAkun().filter(item =>
        item.username !== username
    );

    const hasilBaru = ambilHasil().filter(item =>
        item.username !== username
    );

    simpanAkun(akunBaru);
    simpanHasil(hasilBaru);

    const inputAkun = document.getElementById("akunKaryawan");

    if (inputAkun?.value === username) {
        inputAkun.value = "";
    }

    tutupKonfirmasiHapus();

    isiPilihanKaryawan();
    perbaruiStatistik();
    tampilkanHasil();

    tampilkanNotifikasi("Akun karyawan berhasil dihapus.");
}

/* ==========================================
   FUNGSI KEANGGOTAAN FUZZY
========================================== */

function rendah(x) {
    if (x <= 30) return 1;
    if (x < 50) return (50 - x) / 20;
    return 0;
}

function sedang(x) {
    if (x <= 30 || x >= 70) return 0;
    if (x <= 50) return (x - 30) / 20;
    return (70 - x) / 20;
}

function tinggi(x) {
    if (x <= 50) return 0;
    if (x < 70) return (x - 50) / 20;
    return 1;
}

function fungsiBuruk(z) {
    if (z <= 30) return 1;
    if (z < 50) return (50 - z) / 20;
    return 0;
}

function fungsiCukup(z) {
    if (z <= 30 || z >= 70) return 0;
    if (z <= 50) return (z - 30) / 20;
    return (70 - z) / 20;
}

function fungsiBaik(z) {
    if (z <= 50) return 0;
    if (z < 70) return (z - 50) / 20;
    return 1;
}

/* ==========================================
   PERHITUNGAN FUZZY MAMDANI
========================================== */

function hitungMamdani(disiplin, produktivitas, tanggungJawab) {
    const nilaiInput = [
        [rendah(disiplin), sedang(disiplin), tinggi(disiplin)],
        [rendah(produktivitas), sedang(produktivitas), tinggi(produktivitas)],
        [rendah(tanggungJawab), sedang(tanggungJawab), tinggi(tanggungJawab)]
    ];

    const aturan = [];

    for (let a = 0; a < 3; a++) {
        for (let b = 0; b < 3; b++) {
            for (let c = 0; c < 3; c++) {
                const alpha = Math.min(
                    nilaiInput[0][a],
                    nilaiInput[1][b],
                    nilaiInput[2][c]
                );

                const jumlah = a + b + c;

                let keluaran;

                if (jumlah <= 2) {
                    keluaran = "buruk";
                } else if (jumlah <= 4) {
                    keluaran = "cukup";
                } else {
                    keluaran = "baik";
                }

                aturan.push({ alpha, keluaran });
            }
        }
    }

    let pembilang = 0;
    let penyebut = 0;

    for (let z = 0; z <= 100; z += 0.5) {
        let gabungan = 0;

        aturan.forEach(item => {
            let derajat = 0;

            if (item.keluaran === "buruk") {
                derajat = Math.min(item.alpha, fungsiBuruk(z));
            } else if (item.keluaran === "cukup") {
                derajat = Math.min(item.alpha, fungsiCukup(z));
            } else {
                derajat = Math.min(item.alpha, fungsiBaik(z));
            }

            gabungan = Math.max(gabungan, derajat);
        });

        pembilang += z * gabungan;
        penyebut += gabungan;
    }

    const nilaiAkhir = penyebut === 0
        ? 0
        : pembilang / penyebut;

    let kategori = "Baik";

    if (nilaiAkhir < 40) {
        kategori = "Buruk";
    } else if (nilaiAkhir < 70) {
        kategori = "Cukup";
    }

    return {
        nilaiAkhir: Number(nilaiAkhir.toFixed(2)),
        kategori
    };
}

/* ==========================================
   PROSES PENILAIAN ADMIN
========================================== */

function prosesPenilaian(event) {
    event.preventDefault();

    if (akunAktif?.role !== "admin") return;

    const username = document.getElementById("akunKaryawan").value;

    const inputDisiplin = document.getElementById("disiplin").value;
    const inputProduktivitas = document.getElementById("produktivitas").value;
    const inputTanggungJawab = document.getElementById("tanggungJawab").value;

    const pesan = document.getElementById("pesanPenilaian");

    pesan.className = "toast-message";
    pesan.textContent = "";

    if (!username) {
        pesan.textContent = "Pilih karyawan terlebih dahulu.";
        pesan.classList.add("error");
        return;
    }

    if (
        inputDisiplin === "" ||
        inputProduktivitas === "" ||
        inputTanggungJawab === ""
    ) {
        pesan.textContent = "Semua nilai harus diisi.";
        pesan.classList.add("error");
        return;
    }

    const disiplin = Number(inputDisiplin);
    const produktivitas = Number(inputProduktivitas);
    const tanggungJawab = Number(inputTanggungJawab);

    const nilai = [disiplin, produktivitas, tanggungJawab];

    if (nilai.some(item =>
        !Number.isFinite(item) || item < 0 || item > 100
    )) {
        pesan.textContent = "Masukkan nilai dari 0 sampai 100.";
        pesan.classList.add("error");
        return;
    }

    const karyawan = ambilAkun().find(item =>
        item.username === username
    );

    if (!karyawan) {
        pesan.textContent = "Karyawan tidak ditemukan.";
        pesan.classList.add("error");
        return;
    }

    const hasilFuzzy = hitungMamdani(
        disiplin,
        produktivitas,
        tanggungJawab
    );

    const sekarang = new Date();

    const hasilBaru = {
        id: Date.now().toString(),
        nama: karyawan.nama,
        username: karyawan.username,
        disiplin,
        produktivitas,
        tanggungJawab,
        nilaiAkhir: hasilFuzzy.nilaiAkhir,
        kategori: hasilFuzzy.kategori,
        tanggal: sekarang.toISOString(),
        waktu: sekarang.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false
        })
    };

    // Satu hasil terbaru untuk setiap karyawan.
    const semuaHasil = ambilHasil().filter(item =>
        item.username !== username
    );

    semuaHasil.push(hasilBaru);
    simpanHasil(semuaHasil);

    document.getElementById("formPenilaian").reset();
    document.getElementById("akunKaryawan").value = "";

    tandaiKaryawanTerpilih();

    pesan.textContent = "";
    pesan.className = "toast-message";

    perbaruiStatistik();
    tampilkanHasil();
    tampilkanHasilBerandaKaryawan();

    tampilkanNotifikasi("Penilaian berhasil disimpan.");
}

/* ==========================================
   TAMPILAN HASIL PENILAIAN
   Menggunakan class CSS hasil lama
========================================== */

function buatTampilanHasil(item) {
    const kartu = document.createElement("div");
    kartu.className = "result-card";

    const kepala = document.createElement("div");
    kepala.className = "result-header";

    const identitas = document.createElement("div");
    identitas.className = "result-employee";

    const nama = document.createElement("h3");
    nama.textContent = item.nama || "Nama Karyawan";

    const username = document.createElement("p");
    username.textContent = "Hasil penilaian kinerja karyawan";

    identitas.appendChild(nama);
    identitas.appendChild(username);

    const tanggal = document.createElement("div");
    tanggal.className = "result-date";
    tanggal.textContent =
        `${formatTanggal(item.tanggal)} • ${formatJam(item)} WIB`;

    kepala.appendChild(identitas);
    kepala.appendChild(tanggal);

    const garis = document.createElement("div");
    garis.className = "result-divider";

    const rincian = document.createElement("div");
    rincian.className = "result-inputs";

    const daftarNilai = [
        ["Kedisiplinan", item.disiplin],
        ["Produktivitas", item.produktivitas],
        ["Tanggung Jawab", item.tanggungJawab]
    ];

    daftarNilai.forEach(([label, nilai]) => {
        const kotak = document.createElement("div");
        kotak.className = "result-input-row";

        const teks = document.createElement("span");
        teks.textContent = label;

        const angka = document.createElement("strong");
        angka.textContent = nilai ?? "-";

        kotak.appendChild(teks);
        kotak.appendChild(angka);
        rincian.appendChild(kotak);
    });

    const akhir = document.createElement("div");
    akhir.className = "result-final";

    const labelAkhir = document.createElement("span");
    labelAkhir.textContent = "Nilai Akhir";

    const nilaiAkhir = document.createElement("strong");
    nilaiAkhir.textContent = item.nilaiAkhir ?? "-";

    akhir.appendChild(labelAkhir);
    akhir.appendChild(nilaiAkhir);

    const kategori = document.createElement("span");
    kategori.className = "result-category";

    const kategoriTeks = String(item.kategori || "").toLowerCase();
    kategori.classList.add(
        ["buruk", "cukup", "baik"].includes(kategoriTeks)
            ? kategoriTeks
            : "cukup"
    );

    kategori.textContent = "Kategori Kinerja: " + (item.kategori || "-");

    kartu.appendChild(kepala);
    kartu.appendChild(garis);
    kartu.appendChild(rincian);
    kartu.appendChild(akhir);
    kartu.appendChild(kategori);

    return kartu;
}

function ambilHasilTerurut() {
    return ambilHasil().sort((a, b) => {
        const tanggalA = new Date(a.tanggal || 0).getTime();
        const tanggalB = new Date(b.tanggal || 0).getTime();

        return tanggalB - tanggalA;
    });
}

function tampilkanHasil() {
    const wadah = document.getElementById("hasilPenilaian");
    if (!wadah) return;

    wadah.innerHTML = "";

    let hasil = ambilHasilTerurut();

    if (akunAktif?.role === "karyawan") {
        hasil = hasil.filter(item =>
            item.username === akunAktif.username
        );
    }

    if (hasil.length === 0) {
        wadah.innerHTML = `
            <div class="empty-state">
                <div>▤</div>
                <h3>Belum Ada Penilaian</h3>
                <p>Hasil penilaian akan ditampilkan di sini.</p>
            </div>
        `;
        return;
    }

    hasil.forEach(item => {
        wadah.appendChild(buatTampilanHasil(item));
    });
}

/* ==========================================
   HASIL DI BERANDA KHUSUS KARYAWAN
========================================== */

function tampilkanHasilBerandaKaryawan() {
    if (akunAktif?.role !== "karyawan") return;

    const beranda = document.getElementById("beranda");
    if (!beranda) return;

    let wadah = document.getElementById("hasilBerandaKaryawan");

    if (!wadah) {
        wadah = document.createElement("div");
        wadah.id = "hasilBerandaKaryawan";
        wadah.className = "hasil-beranda-karyawan";
        beranda.appendChild(wadah);
    }

    const hasil = ambilHasilTerurut().filter(item =>
        item.username === akunAktif.username
    );

    wadah.innerHTML = `
        <div class="hasil-beranda-heading">
            <h2>Hasil Penilaian Saya</h2>
            <p>Berikut hasil penilaian kinerja terbaru Anda.</p>
        </div>
    `;

    if (hasil.length === 0) {
        const kosong = document.createElement("div");
        kosong.className = "empty-state";
        kosong.innerHTML = `
            <div>▤</div>
            <h3>Belum Ada Penilaian</h3>
            <p>Hasil akan muncul setelah Admin melakukan penilaian.</p>
        `;

        wadah.appendChild(kosong);
        return;
    }

    // Karyawan hanya melihat hasil miliknya sendiri.
    wadah.appendChild(buatTampilanHasil(hasil[0]));
}

/* ==========================================
   STATISTIK ADMIN
========================================== */

function perbaruiStatistik() {
    if (akunAktif?.role !== "admin") return;

    const akun = ambilAkun();
    const hasil = ambilHasil();

    const statistik = {
        totalKaryawan: akun.length,
        totalPenilaian: hasil.length,
        totalBaik: hasil.filter(item => item.kategori === "Baik").length,
        jumlahBuruk: hasil.filter(item => item.kategori === "Buruk").length,
        jumlahCukup: hasil.filter(item => item.kategori === "Cukup").length,
        jumlahBaik: hasil.filter(item => item.kategori === "Baik").length
    };

    Object.entries(statistik).forEach(([id, jumlah]) => {
        const elemen = document.getElementById(id);

        if (elemen) {
            if (id.startsWith("jumlah")) {
                elemen.textContent = jumlah + " Karyawan";
            } else {
                elemen.textContent = jumlah;
            }
        }
    });
}

/* ==========================================
   LOGOUT
========================================== */

function bukaModalLogout() {
    document.getElementById("modalLogout").classList.remove("hidden");
}

function tutupModalLogout() {
    document.getElementById("modalLogout").classList.add("hidden");
}

function prosesLogout() {
    sessionStorage.removeItem(KEY_SESSION);

    akunAktif = null;
    roleAktif = "admin";
    usernameAkanDihapus = null;

    tutupModalLogout();

    document.getElementById("halamanDashboard").classList.add("hidden");
    document.getElementById("halamanLogin").classList.remove("hidden");

    document.getElementById("formLogin").reset();
    document.getElementById("formRegistrasi").reset();

    document.getElementById("bagianRegistrasi").classList.add("hidden");
    document.getElementById("bagianLogin").classList.remove("hidden");

    document.getElementById("pesanLogin").textContent = "";
    document.getElementById("pesanRegistrasi").textContent = "";

    document.querySelectorAll(".admin-only").forEach(elemen => {
        elemen.classList.remove("hidden");
    });

    pilihRole("admin");
}

/* ==========================================
   EVENT LISTENER
========================================== */

function pasangEvent() {
    // Pilihan role login.
    document.querySelectorAll(".role-option").forEach(tombol => {
        tombol.addEventListener("click", () => {
            pilihRole(tombol.dataset.role);
        });
    });

    // Login dan registrasi.
    document.getElementById("formLogin").addEventListener(
        "submit",
        prosesLogin
    );

    document.getElementById("formRegistrasi").addEventListener(
        "submit",
        prosesRegistrasi
    );

    document.getElementById("linkDaftar").addEventListener("click", event => {
        event.preventDefault();
        document.getElementById("bagianLogin").classList.add("hidden");
        document.getElementById("bagianRegistrasi").classList.remove("hidden");
    });

    document.getElementById("linkLogin").addEventListener("click", event => {
        event.preventDefault();
        document.getElementById("bagianRegistrasi").classList.add("hidden");
        document.getElementById("bagianLogin").classList.remove("hidden");
    });

    // Navigasi menu.
    document.querySelector(".sidebar-menu").addEventListener("click", event => {
        const menu = event.target.closest(".menu-item");
        if (!menu) return;

        event.preventDefault();
        bukaHalaman(menu.dataset.page);
    });

    // Event delegation untuk bubble dan tombol silang.
    // Listener dipasang pada wadah, bukan pada elemen yang dibuat ulang.
    document.getElementById("daftarKaryawan").addEventListener("click", event => {
        const tombolHapus = event.target.closest(".hapus-karyawan");

        if (tombolHapus) {
            event.preventDefault();
            event.stopPropagation();

            const bubble = tombolHapus.closest(".employee-bubble");
            if (!bubble) return;

            const username = bubble.dataset.username;
            const karyawan = ambilAkun().find(item =>
                item.username === username
            );

            if (karyawan) {
                bukaKonfirmasiHapus(karyawan.username, karyawan.nama);
            }

            return;
        }

        const bubble = event.target.closest(".employee-bubble");

        if (bubble) {
            const username = bubble.dataset.username;

            document.getElementById("akunKaryawan").value = username;
            tandaiKaryawanTerpilih();
        }
    });

    // Modal hapus karyawan.
    document.getElementById("batalHapusKaryawan").addEventListener(
        "click",
        tutupKonfirmasiHapus
    );

    document.getElementById("konfirmasiHapusKaryawan").addEventListener(
        "click",
        konfirmasiHapusKaryawan
    );

    document.getElementById("modalHapusKaryawan").addEventListener("click", event => {
        if (event.target.id === "modalHapusKaryawan") {
            tutupKonfirmasiHapus();
        }
    });

    // Form penilaian.
    document.getElementById("formPenilaian").addEventListener(
        "submit",
        prosesPenilaian
    );

    // Logout.
    document.getElementById("tombolLogout").addEventListener(
        "click",
        bukaModalLogout
    );

    document.getElementById("batalLogout").addEventListener(
        "click",
        tutupModalLogout
    );

    document.getElementById("konfirmasiLogout").addEventListener(
        "click",
        prosesLogout
    );

    document.getElementById("modalLogout").addEventListener("click", event => {
        if (event.target.id === "modalLogout") {
            tutupModalLogout();
        }
    });
}

/* ==========================================
   MULAI APLIKASI
========================================== */

function mulaiKinerjaKu() {
    pasangEvent();

    const session = ambilSession();

    if (session && session.username) {
        if (
            session.role === "admin" &&
            session.username === "admin"
        ) {
            akunAktif = session;
            masukDashboard();
            return;
        }

        const akun = ambilAkun().find(item =>
            item.username === session.username
        );

        if (akun) {
            akunAktif = {
                nama: akun.nama,
                username: akun.username,
                role: "karyawan"
            };

            masukDashboard();
            return;
        }

        sessionStorage.removeItem(KEY_SESSION);
    }

    document.getElementById("halamanLogin").classList.remove("hidden");
    document.getElementById("halamanDashboard").classList.add("hidden");

    pilihRole("admin");
}

mulaiKinerjaKu();
