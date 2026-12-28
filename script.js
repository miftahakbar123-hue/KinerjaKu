const KUNCI_AKUN = "kinerjaku_akun";
const KUNCI_HASIL = "kinerjaku_hasil";
const KUNCI_SESSION = "kinerjaku_session";

let roleLogin = "admin";
let akunTerpilih = "";
let akunAkanDihapus = "";
let waktuToast;

function ambilAkun() {
    return JSON.parse(localStorage.getItem(KUNCI_AKUN) || "[]");
}

function simpanAkun(data) {
    localStorage.setItem(KUNCI_AKUN, JSON.stringify(data));
}

function ambilHasil() {
    return JSON.parse(localStorage.getItem(KUNCI_HASIL) || "[]");
}

function simpanHasil(data) {
    localStorage.setItem(KUNCI_HASIL, JSON.stringify(data));
}

function ambilSession() {
    return JSON.parse(sessionStorage.getItem(KUNCI_SESSION) || "null");
}

function tampilkanPesan(id, pesan, warna = "#d14c5b") {
    const elemen = document.getElementById(id);
    if (!elemen) return;
    elemen.textContent = pesan;
    elemen.style.color = warna;
}

function tampilkanToast(pesan) {
    const toast = document.getElementById("notifikasi");
    if (!toast) return;

    toast.textContent = pesan;
    toast.classList.add("show");

    clearTimeout(waktuToast);
    waktuToast = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

function formatNilai(nilai) {
    return Number(nilai).toFixed(2).replace(".", ",");
}

function tentukanKategori(nilai) {
    if (nilai < 40) return "Buruk";
    if (nilai < 70) return "Cukup";
    return "Baik";
}

/* =========================
   LOGIN DAN REGISTRASI
========================= */

document.querySelectorAll(".role-option").forEach(tombol => {
    tombol.addEventListener("click", () => {
        document.querySelectorAll(".role-option").forEach(item => {
            item.classList.remove("active");
        });

        tombol.classList.add("active");
        roleLogin = tombol.dataset.role;
        document.getElementById("pesanLogin").textContent = "";
    });
});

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

document.getElementById("formRegistrasi").addEventListener("submit", event => {
    event.preventDefault();

    const nama = document.getElementById("namaRegistrasi").value.trim();
    const username = document.getElementById("usernameRegistrasi").value.trim();
    const password = document.getElementById("passwordRegistrasi").value;

    if (!nama || !username || !password) {
        tampilkanPesan("pesanRegistrasi", "Semua kolom harus diisi.");
        return;
    }

    if (username.toLowerCase() === "admin") {
        tampilkanPesan("pesanRegistrasi", "Username tersebut tidak dapat digunakan.");
        return;
    }

    const akun = ambilAkun();

    if (akun.some(item => item.username.toLowerCase() === username.toLowerCase())) {
        tampilkanPesan("pesanRegistrasi", "Username sudah digunakan.");
        return;
    }

    akun.push({ nama, username, password, role: "karyawan" });

    simpanAkun(akun);
    document.getElementById("formRegistrasi").reset();

    tampilkanPesan("pesanRegistrasi", "Pendaftaran berhasil. Silakan masuk.", "#26966b");
});

document.getElementById("formLogin").addEventListener("submit", event => {
    event.preventDefault();

    const username = document.getElementById("usernameLogin").value.trim();
    const password = document.getElementById("passwordLogin").value;

    if (roleLogin === "admin") {
        if (username === "admin" && password === "12345") {
            const admin = { nama: "Admin", username: "admin", role: "admin" };

            sessionStorage.setItem(KUNCI_SESSION, JSON.stringify(admin));
            masukDashboard(admin);
        } else {
            tampilkanPesan("pesanLogin", "Username atau password admin salah.");
        }

        return;
    }

    const karyawan = ambilAkun().find(item =>
        item.username === username &&
        item.password === password &&
        item.role === "karyawan"
    );

    if (!karyawan) {
        tampilkanPesan("pesanLogin", "Username atau password karyawan salah.");
        return;
    }

    const session = {
        nama: karyawan.nama,
        username: karyawan.username,
        role: "karyawan"
    };

    sessionStorage.setItem(KUNCI_SESSION, JSON.stringify(session));
    masukDashboard(session);
});

/* =========================
   DASHBOARD DAN NAVIGASI
========================= */

function masukDashboard(user) {
    document.getElementById("halamanLogin").classList.add("hidden");
    document.getElementById("halamanDashboard").classList.remove("hidden");

    const namaTampilan = user.role === "admin" ? "Admin" : user.nama;
    const namaRole = user.role === "admin" ? "Admin" : "Karyawan";

    document.getElementById("namaPengguna").textContent = namaTampilan;
    document.getElementById("namaSapaan").textContent = namaTampilan;
    document.getElementById("rolePengguna").textContent = namaRole;
    document.getElementById("roleTopbar").textContent = namaRole;

    const huruf = namaTampilan.charAt(0).toUpperCase();

    document.getElementById("avatarPengguna").textContent = huruf;
    document.getElementById("avatarTopbar").textContent = huruf;

    document.querySelectorAll(".admin-only").forEach(elemen => {
        elemen.classList.toggle("hidden", user.role !== "admin");
    });

    document.getElementById("berandaKaryawan").classList.toggle("hidden", user.role !== "karyawan");

    if (user.role === "admin") {
        renderDaftarKaryawan();
        perbaruiStatistik();
        bukaHalaman("beranda");
    } else {
        bukaHalaman("beranda");
        renderRingkasanKaryawan();
    }
}

document.querySelectorAll(".menu-item").forEach(tombol => {
    tombol.addEventListener("click", () => {
        const user = ambilSession();
        if (!user) return;

        const halaman = tombol.dataset.page;

        if (user.role === "karyawan" && halaman !== "beranda" && halaman !== "hasil") {
            bukaHalaman("beranda");
            return;
        }

        bukaHalaman(halaman);
    });
});

function bukaHalaman(namaHalaman) {
    const user = ambilSession();
    if (!user) return;

    if (user.role === "karyawan" && namaHalaman !== "beranda" && namaHalaman !== "hasil") {
        namaHalaman = "beranda";
    }

    document.querySelectorAll(".content-section").forEach(section => {
        section.classList.remove("active-section");
    });

    document.querySelectorAll(".menu-item").forEach(tombol => {
        tombol.classList.toggle("active", tombol.dataset.page === namaHalaman);
    });

    const halaman = document.getElementById(namaHalaman);
    if (halaman) halaman.classList.add("active-section");

    const judul = {
        beranda: "Beranda",
        penilaian: "Input Penilaian",
        hasil: "Hasil Penilaian",
        analisis: "Analisis Fuzzy",
        tentang: "Tentang Sistem"
    };

    document.getElementById("judulHalaman").textContent = judul[namaHalaman] || "Beranda";

    if (namaHalaman === "penilaian") renderDaftarKaryawan();
    if (namaHalaman === "hasil") renderHasilPenilaian();

    if (namaHalaman === "beranda") {
        if (user.role === "admin") {
            perbaruiStatistik();
        } else {
            renderRingkasanKaryawan();
        }
    }
}

/* =========================
   DAFTAR DAN HAPUS KARYAWAN
========================= */

function renderDaftarKaryawan() {
    const tempat = document.getElementById("daftarKaryawan");
    const akun = ambilAkun().filter(item => item.role === "karyawan");

    tempat.innerHTML = "";
    document.getElementById("akunKaryawan").value = "";

    if (akun.length === 0) {
        tempat.innerHTML = '<div class="empty-state">Belum ada akun karyawan yang terdaftar.</div>';
        return;
    }

    akun.forEach(item => {
        const bubble = document.createElement("div");
        bubble.className = "employee-bubble" +
            (akunTerpilih === item.username ? " selected" : "");

        const tombolNama = document.createElement("button");
        tombolNama.type = "button";
        tombolNama.className = "select-name";
        tombolNama.textContent = item.nama;

        tombolNama.addEventListener("click", () => {
            akunTerpilih = item.username;
            document.getElementById("akunKaryawan").value = item.username;
            renderDaftarKaryawan();
        });

        const tombolHapus = document.createElement("button");
        tombolHapus.type = "button";
        tombolHapus.className = "delete-employee";
        tombolHapus.textContent = "×";
        tombolHapus.title = "Hapus karyawan";

        tombolHapus.addEventListener("click", () => {
            bukaModalHapus(item.username, item.nama);
        });

        bubble.appendChild(tombolNama);
        bubble.appendChild(tombolHapus);
        tempat.appendChild(bubble);
    });

    document.getElementById("akunKaryawan").value = akunTerpilih;
}

function bukaModalHapus(username, nama) {
    akunAkanDihapus = username;
    document.getElementById("pesanHapusKaryawan").textContent =
        `Akun ${nama} beserta hasil penilaiannya akan dihapus.`;
    document.getElementById("modalHapusKaryawan").classList.remove("hidden");
}

document.getElementById("batalHapusKaryawan").addEventListener("click", () => {
    document.getElementById("modalHapusKaryawan").classList.add("hidden");
    akunAkanDihapus = "";
});

document.getElementById("konfirmasiHapusKaryawan").addEventListener("click", () => {
    if (!akunAkanDihapus) return;

    simpanAkun(ambilAkun().filter(item => item.username !== akunAkanDihapus));
    simpanHasil(ambilHasil().filter(item => item.username !== akunAkanDihapus));

    if (akunTerpilih === akunAkanDihapus) akunTerpilih = "";
    akunAkanDihapus = "";

    document.getElementById("modalHapusKaryawan").classList.add("hidden");

    renderDaftarKaryawan();
    perbaruiStatistik();
    tampilkanToast("Akun karyawan berhasil dihapus.");
});

/* =========================
   FUZZY MAMDANI
========================= */

function fuzzyRendah(x) {
    if (x <= 30) return 1;
    if (x < 50) return (50 - x) / 20;
    return 0;
}

function fuzzySedang(x) {
    if (x <= 30 || x >= 70) return 0;
    if (x <= 50) return (x - 30) / 20;
    return (70 - x) / 20;
}

function fuzzyTinggi(x) {
    if (x <= 50) return 0;
    if (x < 70) return (x - 50) / 20;
    return 1;
}

function derajatKeanggotaan(x) {
    return [fuzzyRendah(x), fuzzySedang(x), fuzzyTinggi(x)];
}

function outputBuruk(z) {
    if (z <= 30) return 1;
    if (z < 50) return (50 - z) / 20;
    return 0;
}

function outputCukup(z) {
    if (z <= 30 || z >= 70) return 0;
    if (z <= 50) return (z - 30) / 20;
    return (70 - z) / 20;
}

function outputBaik(z) {
    if (z <= 50) return 0;
    if (z < 70) return (z - 50) / 20;
    return 1;
}

// 27 aturan: semua kombinasi Rendah/Sedang/Tinggi dari tiga input
function susunAturan(disiplin, produktivitas, tanggungJawab) {
    const nama = ["Rendah", "Sedang", "Tinggi"];
    const [m1, m2, m3] = [disiplin, produktivitas, tanggungJawab].map(derajatKeanggotaan);
    const aturan = [];

    for (let a = 0; a < 3; a++) {
        for (let b = 0; b < 3; b++) {
            for (let c = 0; c < 3; c++) {
                const derajat = [m1[a], m2[b], m3[c]];
                const jumlah = a + b + c;
                aturan.push({
                    himpunan: [nama[a], nama[b], nama[c]],
                    derajat,
                    alpha: Math.min(...derajat),
                    hasil: jumlah <= 2 ? "Buruk" : jumlah <= 4 ? "Cukup" : "Baik"
                });
            }
        }
    }
    return aturan;
}

// Implikasi MIN, agregasi MAX pada satu titik z
function agregasiPada(z, aturan) {
    const output = { Buruk: outputBuruk(z), Cukup: outputCukup(z), Baik: outputBaik(z) };
    return Math.max(...aturan.map(r => Math.min(r.alpha, output[r.hasil])));
}

// Defuzzifikasi centroid pada z = 0, 10, 20, ..., 100
function prosesMamdani(disiplin, produktivitas, tanggungJawab) {
    const aturan = susunAturan(disiplin, produktivitas, tanggungJawab);
    const titik = [];
    let pembilang = 0;
    let penyebut = 0;

    for (let z = 0; z <= 100; z += 10) {
        const mu = agregasiPada(z, aturan);
        titik.push({ z, mu });
        pembilang += z * mu;
        penyebut += mu;
    }

    return { aturan, titik, pembilang, penyebut, skor: penyebut ? pembilang / penyebut : 0 };
}

function hitungMamdani(disiplin, produktivitas, tanggungJawab) {
    return prosesMamdani(disiplin, produktivitas, tanggungJawab).skor;
}

/* =========================
   PROSES INPUT PENILAIAN
========================= */

document.getElementById("formPenilaian").addEventListener("submit", event => {
    event.preventDefault();

    const username = document.getElementById("akunKaryawan").value;
    const disiplin = Number(document.getElementById("disiplin").value);
    const produktivitas = Number(document.getElementById("produktivitas").value);
    const tanggungJawab = Number(document.getElementById("tanggungJawab").value);

    if (!username) {
        tampilkanPesan("pesanPenilaian", "Silakan pilih karyawan terlebih dahulu.");
        return;
    }

    if ([disiplin, produktivitas, tanggungJawab].some(nilai =>
        !Number.isFinite(nilai) || nilai < 0 || nilai > 100
    )) {
        tampilkanPesan("pesanPenilaian", "Semua nilai harus berada pada rentang 0 sampai 100.");
        return;
    }

    const karyawan = ambilAkun().find(item =>
        item.username === username && item.role === "karyawan"
    );

    if (!karyawan) {
        tampilkanPesan("pesanPenilaian", "Akun karyawan tidak ditemukan.");
        return;
    }

    const nilaiAkhir = hitungMamdani(disiplin, produktivitas, tanggungJawab);

    const hasil = ambilHasil().filter(item => item.username !== username);

    hasil.push({
        nama: karyawan.nama,
        username: karyawan.username,
        disiplin,
        produktivitas,
        tanggungJawab,
        nilaiAkhir: Number(nilaiAkhir.toFixed(2)),
        kategori: tentukanKategori(nilaiAkhir),
        tanggal: new Date().toLocaleString("id-ID", {
            dateStyle: "long",
            timeStyle: "short"
        })
    });

    simpanHasil(hasil);

    document.getElementById("formPenilaian").reset();
    akunTerpilih = "";
    document.getElementById("akunKaryawan").value = "";

    tampilkanPesan("pesanPenilaian", "Penilaian berhasil disimpan.", "#26966b");
    renderDaftarKaryawan();
    perbaruiStatistik();
    tampilkanToast("Hasil penilaian berhasil disimpan.");
});

/* =========================
   TAMPILAN HASIL PENILAIAN
========================= */

function buatElemen(tag, teks, kelas) {
    const elemen = document.createElement(tag);
    if (teks !== undefined) elemen.textContent = teks;
    if (kelas) elemen.className = kelas;
    return elemen;
}

function buatKartuHasil(item) {
    const kartu = buatElemen("div", undefined, "result-card");
    const nilai = buatElemen("div", undefined, "result-values");

    [
        ["Kedisiplinan", item.disiplin],
        ["Produktivitas", item.produktivitas],
        ["Tanggung Jawab", item.tanggungJawab]
    ].forEach(([label, angka]) => {
        const bagian = buatElemen("div");
        bagian.append(buatElemen("span", label), buatElemen("strong", angka));
        nilai.appendChild(bagian);
    });

    const akhir = buatElemen("div", undefined, "result-final");
    akhir.append(
        buatElemen("span", "Nilai Akhir"),
        buatElemen("strong", formatNilai(item.nilaiAkhir))
    );

    kartu.append(
        buatElemen("h3", item.nama),
        nilai,
        akhir,
        buatElemen("span", "Kategori " + item.kategori, "category-badge " + item.kategori.toLowerCase()),
        buatElemen("small", "Tanggal penilaian: " + (item.tanggal || "-"), "result-date")
    );

    return kartu;
}

function renderHasilPenilaian() {
    const tempat = document.getElementById("hasilPenilaian");
    const user = ambilSession();
    const semuaHasil = ambilHasil();

    tempat.innerHTML = "";

    const hasilTampil = user.role === "admin"
        ? semuaHasil
        : semuaHasil.filter(item => item.username === user.username);

    if (hasilTampil.length === 0) {
        tempat.innerHTML = '<div class="empty-state">Belum ada hasil penilaian yang tersedia.</div>';
        return;
    }

    hasilTampil.forEach(item => tempat.appendChild(buatKartuHasil(item)));
}

function renderRingkasanKaryawan() {
    const user = ambilSession();
    const tempat = document.getElementById("ringkasanKaryawan");
    const hasil = ambilHasil().find(item => item.username === user.username);

    tempat.innerHTML = "";

    if (!hasil) {
        tempat.innerHTML = '<div class="empty-state">Penilaian Anda belum tersedia. Silakan hubungi admin.</div>';
        return;
    }

    tempat.appendChild(buatKartuHasil(hasil));
}

/* =========================
   STATISTIK ADMIN
========================= */

function perbaruiStatistik() {
    const akun = ambilAkun().filter(item => item.role === "karyawan");
    const hasil = ambilHasil();

    document.getElementById("totalKaryawan").textContent = akun.length;
    document.getElementById("totalPenilaian").textContent = hasil.length;
    document.getElementById("totalBaik").textContent =
        hasil.filter(item => item.kategori === "Baik").length;
}

/* =========================
   LOGOUT
========================= */

document.getElementById("tombolLogout").addEventListener("click", () => {
    document.getElementById("modalLogout").classList.remove("hidden");
});

document.getElementById("batalLogout").addEventListener("click", () => {
    document.getElementById("modalLogout").classList.add("hidden");
});

document.getElementById("konfirmasiLogout").addEventListener("click", () => {
    sessionStorage.removeItem(KUNCI_SESSION);

    document.getElementById("modalLogout").classList.add("hidden");
    document.getElementById("halamanDashboard").classList.add("hidden");
    document.getElementById("halamanLogin").classList.remove("hidden");

    document.getElementById("formLogin").reset();
    document.getElementById("pesanLogin").textContent = "";

    roleLogin = "admin";

    document.querySelectorAll(".role-option").forEach(tombol => {
        tombol.classList.toggle("active", tombol.dataset.role === "admin");
    });
});

/* =========================
   CEK SESSION SAAT HALAMAN DIBUKA
========================= */

document.addEventListener("DOMContentLoaded", () => {
    const user = ambilSession();
    if (user) masukDashboard(user);
});
