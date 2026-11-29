
// ==========================================
// KINERJAKU
// SISTEM PENILAIAN KINERJA KARYAWAN
// METODE FUZZY MAMDANI
// ==========================================


// ==========================================
// 1. PENGATURAN PENYIMPANAN
// ==========================================

const KEY_AKUN = "kinerjaku_akun";
const KEY_HASIL = "kinerjaku_hasil";
const KEY_SESI = "kinerjaku_session";

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "12345";

function ambilData(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return Array.isArray(data) ? data : [];
    } catch (error) {
        return [];
    }
}

function simpanData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function ambilSesi() {
    try {
        return JSON.parse(sessionStorage.getItem(KEY_SESI));
    } catch (error) {
        return null;
    }
}

function simpanSesi(data) {
    sessionStorage.setItem(KEY_SESI, JSON.stringify(data));
}


// ==========================================
// 2. NOTIFIKASI
// ==========================================

let timerNotifikasi;

function tampilkanNotifikasi(pesan) {
    const elemen = document.getElementById("notifikasi");
    if (!elemen) return;

    elemen.textContent = pesan;
    elemen.classList.add("show");

    clearTimeout(timerNotifikasi);

    timerNotifikasi = setTimeout(() => {
        elemen.classList.remove("show");
    }, 3000);
}

function tampilkanPesanPenilaian(pesan, jenis) {
    const elemen = document.getElementById("pesanPenilaian");
    if (!elemen) return;

    elemen.textContent = pesan;
    elemen.className = "toast-message " + jenis;
}


// ==========================================
// 3. PILIHAN LOGIN ADMIN DAN KARYAWAN
// ==========================================

let jenisLogin = "admin";

function aturPilihanLogin(role) {
    jenisLogin = role;

    document.querySelectorAll(".role-option").forEach(tombol => {
        tombol.classList.toggle(
            "active",
            tombol.dataset.role === role
        );
    });

    const tautanDaftar = document.getElementById("tautanDaftar");

    if (tautanDaftar) {
        tautanDaftar.classList.toggle(
            "hidden",
            role !== "karyawan"
        );
    }

    const pesan = document.getElementById("pesanLogin");
    if (pesan) pesan.textContent = "";
}


// ==========================================
// 4. FORM LOGIN
// ==========================================

function prosesLogin(event) {
    event.preventDefault();

    const username = document.getElementById("usernameLogin").value.trim();
    const password = document.getElementById("passwordLogin").value;
    const pesan = document.getElementById("pesanLogin");

    pesan.textContent = "";

    // LOGIN ADMIN
    if (jenisLogin === "admin") {
        if (
            username === ADMIN_USERNAME &&
            password === ADMIN_PASSWORD
        ) {
            simpanSesi({
                username: ADMIN_USERNAME,
                nama: "Administrator",
                role: "admin"
            });

            masukDashboard();
        } else {
            pesan.textContent = "Username atau password Admin salah.";
        }

        return;
    }

    // LOGIN KARYAWAN
    const akun = ambilData(KEY_AKUN);

    const pengguna = akun.find(item =>
        item.username === username &&
        item.password === password
    );

    if (!pengguna) {
        pesan.textContent = "Username atau password salah.";
        return;
    }

    simpanSesi({
        username: pengguna.username,
        nama: pengguna.nama,
        role: "karyawan"
    });

    masukDashboard();
}


// ==========================================
// 5. REGISTRASI KARYAWAN
// ==========================================

function prosesRegistrasi(event) {
    event.preventDefault();

    const nama = document.getElementById("namaRegistrasi").value.trim();
    const username = document.getElementById("usernameRegistrasi").value.trim();
    const password = document.getElementById("passwordRegistrasi").value;
    const pesan = document.getElementById("pesanRegistrasi");

    pesan.textContent = "";
    pesan.style.color = "#d34c5a";

    if (!nama || !username || !password) {
        pesan.textContent = "Semua data harus diisi.";
        return;
    }

    if (username.toLowerCase() === ADMIN_USERNAME) {
        pesan.textContent = "Username tersebut tidak dapat digunakan.";
        return;
    }

    const akun = ambilData(KEY_AKUN);

    const sudahAda = akun.some(item =>
        item.username.toLowerCase() === username.toLowerCase()
    );

    if (sudahAda) {
        pesan.textContent = "Username sudah digunakan.";
        return;
    }

    akun.push({
        nama,
        username,
        password,
        role: "karyawan"
    });

    simpanData(KEY_AKUN, akun);

    pesan.style.color = "#21845f";
    pesan.textContent = "Pendaftaran berhasil. Silakan login.";

    document.getElementById("formRegistrasi").reset();

    setTimeout(() => {
        tampilkanFormLogin();
    }, 1200);
}


// ==========================================
// 6. PINDAH FORM LOGIN DAN REGISTRASI
// ==========================================

function tampilkanFormRegistrasi() {
    document.getElementById("bagianLogin").classList.add("hidden");
    document.getElementById("bagianRegistrasi").classList.remove("hidden");
}

function tampilkanFormLogin() {
    document.getElementById("bagianRegistrasi").classList.add("hidden");
    document.getElementById("bagianLogin").classList.remove("hidden");
}


// ==========================================
// 7. MASUK DASHBOARD
// ==========================================

function masukDashboard() {
    const sesi = ambilSesi();

    if (!sesi) return;

    document.getElementById("halamanLogin").classList.add("hidden");
    document.getElementById("halamanDashboard").classList.remove("hidden");

    document.getElementById("namaPengguna").textContent = sesi.nama;
    document.getElementById("avatarPengguna").textContent =
        sesi.nama.charAt(0).toUpperCase();

    document.getElementById("rolePengguna").textContent =
        sesi.role === "admin" ? "Administrator" : "Karyawan";

    document.getElementById("roleTopbar").textContent =
        sesi.role === "admin" ? "ADMIN" : "KARYAWAN";

    document.getElementById("namaSapaan").textContent = sesi.nama;

    // Tampilkan atau sembunyikan fitur khusus Admin
    document.querySelectorAll(".admin-only").forEach(elemen => {
        elemen.classList.toggle("hidden", sesi.role !== "admin");
    });

    // Atur halaman awal
    bukaHalaman("beranda");

    // Perbarui data
    tampilkanDashboardAdmin();
    tampilkanDaftarKaryawan();
    tampilkanHasil();
}


// ==========================================
// 8. NAVIGASI HALAMAN
// ==========================================

function bukaHalaman(namaHalaman) {
    const sesi = ambilSesi();

    if (!sesi) return;

    const halamanDiizinkan = [
        "beranda",
        "penilaian",
        "hasil",
        "tentang"
    ];

    if (!halamanDiizinkan.includes(namaHalaman)) {
        namaHalaman = "beranda";
    }

    // Karyawan tidak boleh membuka halaman Admin
    if (
        sesi.role !== "admin" &&
        ["penilaian", "tentang"].includes(namaHalaman)
    ) {
        namaHalaman = "beranda";
    }

    // Sembunyikan seluruh halaman
    document.querySelectorAll(".content-section").forEach(section => {
        section.classList.remove("active-section");
    });

    // Tampilkan halaman yang dipilih
    const halaman = document.getElementById(namaHalaman);

    if (halaman) {
        halaman.classList.add("active-section");
    }

    // Atur tombol menu aktif
    document.querySelectorAll(".menu-item").forEach(tombol => {
        tombol.classList.remove("active");
    });

    const menuAktif = document.querySelector(
        `.menu-item[data-page="${namaHalaman}"]`
    );

    if (menuAktif) {
        menuAktif.classList.add("active");
    }

    // Ubah judul halaman
    const judulHalaman = {
        beranda: "Beranda",
        penilaian: "Input Penilaian",
        hasil: "Hasil Penilaian",
        tentang: "Tentang Sistem"
    };

    document.getElementById("judulHalaman").textContent =
        judulHalaman[namaHalaman];

    if (namaHalaman === "penilaian") {
        tampilkanDaftarKaryawan();
    }

    if (namaHalaman === "hasil") {
        tampilkanHasil();
    }

    if (namaHalaman === "beranda") {
        tampilkanDashboardAdmin();
    }
}


// ==========================================
// 9. FUZZY MEMBERSHIP FUNCTION INPUT
// ==========================================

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


// ==========================================
// 10. FUZZY MEMBERSHIP FUNCTION OUTPUT
// ==========================================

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


// ==========================================
// 11. PERHITUNGAN FUZZY MAMDANI
// ==========================================

function hitungMamdani(disiplin, produktivitas, tanggungJawab) {

    const input = [
        [rendah(disiplin), sedang(disiplin), tinggi(disiplin)],
        [rendah(produktivitas), sedang(produktivitas), tinggi(produktivitas)],
        [rendah(tanggungJawab), sedang(tanggungJawab), tinggi(tanggungJawab)]
    ];

    const hasilAturan = [];

    // Membentuk 27 aturan fuzzy
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            for (let k = 0; k < 3; k++) {

                const kekuatan = Math.min(
                    input[0][i],
                    input[1][j],
                    input[2][k]
                );

                const jumlah = i + j + k;

                let keluaran;

                if (jumlah <= 2) {
                    keluaran = "buruk";
                } else if (jumlah <= 4) {
                    keluaran = "cukup";
                } else {
                    keluaran = "baik";
                }

                hasilAturan.push({
                    kekuatan,
                    keluaran
                });
            }
        }
    }

    // Defuzzifikasi Centroid
    let pembilang = 0;
    let penyebut = 0;

    for (let z = 0; z <= 100; z += 0.5) {

        let agregasi = 0;

        hasilAturan.forEach(aturan => {

            let nilaiOutput = 0;

            if (aturan.keluaran === "buruk") {
                nilaiOutput = Math.min(
                    aturan.kekuatan,
                    outputBuruk(z)
                );
            } else if (aturan.keluaran === "cukup") {
                nilaiOutput = Math.min(
                    aturan.kekuatan,
                    outputCukup(z)
                );
            } else {
                nilaiOutput = Math.min(
                    aturan.kekuatan,
                    outputBaik(z)
                );
            }

            agregasi = Math.max(agregasi, nilaiOutput);
        });

        pembilang += z * agregasi;
        penyebut += agregasi;
    }

    if (penyebut === 0) return 0;

    return pembilang / penyebut;
}


// ==========================================
// 12. KATEGORI KINERJA
// ==========================================

function tentukanKategori(nilai) {
    if (nilai < 40) return "Buruk";
    if (nilai < 70) return "Cukup";
    return "Baik";
}


// ==========================================
// 13. BUBBLE PILIHAN KARYAWAN
// ==========================================

function tampilkanDaftarKaryawan() {

    const akun = ambilData(KEY_AKUN);
    const wadah = document.getElementById("daftarKaryawan");
    const inputTerpilih = document.getElementById("akunKaryawan");

    if (!wadah || !inputTerpilih) return;

    wadah.replaceChildren();
    inputTerpilih.value = "";

    if (akun.length === 0) {
        const kosong = document.createElement("p");
        kosong.className = "empty-employee";
        kosong.textContent = "Belum ada karyawan yang terdaftar.";
        wadah.appendChild(kosong);
        return;
    }

    akun.forEach(karyawan => {

        const tombol = document.createElement("button");
        tombol.type = "button";
        tombol.className = "employee-bubble";

        const avatar = document.createElement("span");
        avatar.className = "bubble-avatar";
        avatar.textContent = karyawan.nama.charAt(0).toUpperCase();

        const nama = document.createElement("span");
        nama.textContent = karyawan.nama;

        tombol.append(avatar, nama);

        tombol.addEventListener("click", function () {

            wadah.querySelectorAll(".employee-bubble").forEach(item => {
                item.classList.remove("selected");
            });

            tombol.classList.add("selected");
            inputTerpilih.value = karyawan.username;

            const pesan = document.getElementById("pesanPenilaian");

            if (pesan) {
                pesan.textContent = "";
                pesan.className = "toast-message";
            }
        });

        wadah.appendChild(tombol);
    });
}


// ==========================================
// 14. PROSES INPUT PENILAIAN
// ==========================================

function prosesPenilaian(event) {
    event.preventDefault();

    const sesi = ambilSesi();

    if (!sesi || sesi.role !== "admin") {
        tampilkanNotifikasi("Hanya Admin yang dapat memberikan penilaian.");
        return;
    }

    const username = document.getElementById("akunKaryawan").value;

    const disiplin = Number(document.getElementById("disiplin").value);
    const produktivitas = Number(document.getElementById("produktivitas").value);
    const tanggungJawab = Number(document.getElementById("tanggungJawab").value);

    if (!username) {
        tampilkanPesanPenilaian(
            "Silakan pilih salah satu karyawan.",
            "error"
        );
        return;
    }

    const semuaNilai = [disiplin, produktivitas, tanggungJawab];

    if (semuaNilai.some(nilai =>
        !Number.isFinite(nilai) || nilai < 0 || nilai > 100
    )) {
        tampilkanPesanPenilaian(
            "Masukkan semua nilai antara 0 sampai 100.",
            "error"
        );
        return;
    }

    const akun = ambilData(KEY_AKUN);

    const karyawan = akun.find(item =>
        item.username === username
    );

    if (!karyawan) {
        tampilkanPesanPenilaian(
            "Data karyawan tidak ditemukan.",
            "error"
        );
        return;
    }

    const nilaiAkhir = hitungMamdani(
        disiplin,
        produktivitas,
        tanggungJawab
    );

    const kategori = tentukanKategori(nilaiAkhir);

    const sekarang = new Date();

    const tanggal = sekarang.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    const hasilBaru = {
        nama: karyawan.nama,
        username: karyawan.username,
        disiplin,
        produktivitas,
        tanggungJawab,
        nilaiAkhir,
        kategori,
        tanggal
    };

    const hasilLama = ambilData(KEY_HASIL);

    // Penilaian baru menggantikan penilaian sebelumnya
    const hasilDiperbarui = hasilLama.filter(item =>
        item.username !== username
    );

    hasilDiperbarui.push(hasilBaru);

    simpanData(KEY_HASIL, hasilDiperbarui);

    document.getElementById("formPenilaian").reset();
    tampilkanDaftarKaryawan();

    tampilkanPesanPenilaian(
        "Penilaian berhasil disimpan.",
        "success"
    );

    tampilkanHasil();
    tampilkanDashboardAdmin();

    tampilkanNotifikasi("Penilaian karyawan berhasil disimpan.");
}


// ==========================================
// 15. MENAMPILKAN HASIL PENILAIAN
// ==========================================

function tampilkanHasil() {

    const wadah = document.getElementById("hasilPenilaian");
    const sesi = ambilSesi();

    if (!wadah || !sesi) return;

    const semuaHasil = ambilData(KEY_HASIL);
    const akun = ambilData(KEY_AKUN);

    let dataHasil = semuaHasil;

    // Karyawan hanya melihat hasil miliknya
    if (sesi.role === "karyawan") {
        dataHasil = semuaHasil.filter(item =>
            item.username === sesi.username
        );
    }

    wadah.replaceChildren();

    if (dataHasil.length === 0) {
        const kosong = document.createElement("div");
        kosong.className = "empty-state";

        const ikon = document.createElement("div");
        ikon.textContent = "▤";

        const judul = document.createElement("h3");
        judul.textContent = "Belum Ada Penilaian";

        const keterangan = document.createElement("p");
        keterangan.textContent = "Hasil penilaian akan ditampilkan di sini.";

        kosong.append(ikon, judul, keterangan);
        wadah.appendChild(kosong);

        return;
    }

    // Hasil terbaru ditampilkan lebih dahulu
    dataHasil.reverse();

    dataHasil.forEach(item => {

        const akunKaryawan = akun.find(a =>
            a.username === item.username
        );

        const nama = item.nama || akunKaryawan?.nama || item.username;

        const nilai = Number(item.nilaiAkhir);

        const nilaiTampil = Number.isFinite(nilai)
            ? nilai.toFixed(2)
            : "-";

        const kategori = item.kategori || "-";

        const kartu = document.createElement("div");
        kartu.className = "result-card";

        const header = document.createElement("div");
        header.className = "result-header";

        const identitas = document.createElement("div");
        identitas.className = "result-employee";

        const namaElemen = document.createElement("h3");
        namaElemen.textContent = nama;

        const usernameElemen = document.createElement("p");
        usernameElemen.textContent = "@" + item.username;

        identitas.append(namaElemen, usernameElemen);

        const tanggal = document.createElement("div");
        tanggal.className = "result-date";
        tanggal.textContent = item.tanggal || "";

        header.append(identitas, tanggal);

        const garis = document.createElement("div");
        garis.className = "result-divider";

        const daftarNilai = document.createElement("div");
        daftarNilai.className = "result-inputs";

        const nilaiInput = [
            ["Kedisiplinan", item.disiplin ?? item.kedisiplinan ?? "-"],
            ["Produktivitas", item.produktivitas ?? "-"],
            ["Tanggung Jawab", item.tanggungJawab ?? item.tanggung_jawab ?? "-"]
        ];

        nilaiInput.forEach(([label, angka]) => {
            const baris = document.createElement("div");
            baris.className = "result-input-row";

            const namaNilai = document.createElement("span");
            namaNilai.textContent = label;

            const angkaNilai = document.createElement("strong");
            angkaNilai.textContent = angka;

            baris.append(namaNilai, angkaNilai);
            daftarNilai.appendChild(baris);
        });

        const nilaiAkhir = document.createElement("div");
        nilaiAkhir.className = "result-final";

        const labelAkhir = document.createElement("span");
        labelAkhir.textContent = "Nilai Akhir";

        const angkaAkhir = document.createElement("strong");
        angkaAkhir.textContent = nilaiTampil;

        nilaiAkhir.append(labelAkhir, angkaAkhir);

        const kategoriElemen = document.createElement("span");
        kategoriElemen.className =
            "result-category " + kategori.toLowerCase();

        kategoriElemen.textContent = kategori;

        kartu.append(
            header,
            garis,
            daftarNilai,
            nilaiAkhir,
            kategoriElemen
        );

        wadah.appendChild(kartu);
    });
}


// ==========================================
// 16. RINGKASAN DASHBOARD ADMIN
// ==========================================

function tampilkanDashboardAdmin() {

    const sesi = ambilSesi();

    if (!sesi || sesi.role !== "admin") return;

    const akun = ambilData(KEY_AKUN);
    const hasil = ambilData(KEY_HASIL);

    const jumlahBaik = hasil.filter(item =>
        item.kategori === "Baik"
    ).length;

    const jumlahCukup = hasil.filter(item =>
        item.kategori === "Cukup"
    ).length;

    const jumlahBuruk = hasil.filter(item =>
        item.kategori === "Buruk"
    ).length;

    const dataRingkasan = {
        totalKaryawan: akun.length,
        totalPenilaian: hasil.length,
        totalBaik: jumlahBaik,
        jumlahBaik: jumlahBaik + " Karyawan",
        jumlahCukup: jumlahCukup + " Karyawan",
        jumlahBuruk: jumlahBuruk + " Karyawan"
    };

    Object.entries(dataRingkasan).forEach(([id, nilai]) => {
        const elemen = document.getElementById(id);

        if (elemen) {
            elemen.textContent = nilai;
        }
    });
}


// ==========================================
// 17. LOGOUT
// ==========================================

function bukaModalLogout() {
    document.getElementById("modalLogout").classList.remove("hidden");
}

function tutupModalLogout() {
    document.getElementById("modalLogout").classList.add("hidden");
}

function prosesLogout() {

    sessionStorage.removeItem(KEY_SESI);

    tutupModalLogout();

    document.getElementById("halamanDashboard").classList.add("hidden");
    document.getElementById("halamanLogin").classList.remove("hidden");

    document.getElementById("formLogin").reset();
    document.getElementById("formRegistrasi").reset();

    document.getElementById("pesanLogin").textContent = "";
    document.getElementById("pesanRegistrasi").textContent = "";

    tampilkanFormLogin();
    aturPilihanLogin("admin");

    tampilkanNotifikasi("Anda berhasil logout.");
}


// ==========================================
// 18. PEMASANGAN EVENT TOMBOL
// ==========================================

function pasangEvent() {

    // Pilihan Admin dan Karyawan
    document.querySelectorAll(".role-option").forEach(tombol => {
        tombol.addEventListener("click", function () {
            aturPilihanLogin(this.dataset.role);
        });
    });

    // Form login
    document.getElementById("formLogin").addEventListener(
        "submit",
        prosesLogin
    );

    // Form registrasi
    document.getElementById("formRegistrasi").addEventListener(
        "submit",
        prosesRegistrasi
    );

    // Link daftar
    document.getElementById("linkDaftar").addEventListener("click", function (event) {
        event.preventDefault();
        tampilkanFormRegistrasi();
    });

    // Link kembali ke login
    document.getElementById("linkLogin").addEventListener("click", function (event) {
        event.preventDefault();
        tampilkanFormLogin();
    });

    // Navigasi menggunakan event delegation
    document.querySelector(".sidebar-menu").addEventListener("click", function (event) {
        const tombol = event.target.closest(".menu-item");

        if (!tombol) return;

        const halaman = tombol.dataset.page;

        if (halaman) {
            bukaHalaman(halaman);
        }
    });

    // Form penilaian
    document.getElementById("formPenilaian").addEventListener(
        "submit",
        prosesPenilaian
    );

    // Tombol logout
    document.getElementById("tombolLogout").addEventListener(
        "click",
        bukaModalLogout
    );

    // Batal logout
    document.getElementById("batalLogout").addEventListener(
        "click",
        tutupModalLogout
    );

    // Konfirmasi logout
    document.getElementById("konfirmasiLogout").addEventListener(
        "click",
        prosesLogout
    );

    // Klik area luar modal untuk menutup
    document.getElementById("modalLogout").addEventListener("click", function (event) {
        if (event.target === this) {
            tutupModalLogout();
        }
    });
}


// ==========================================
// 19. INISIALISASI WEBSITE
// ==========================================

function mulaiKinerjaKu() {

    pasangEvent();

    const sesi = ambilSesi();

    if (sesi) {
        masukDashboard();
    } else {
        document.getElementById("halamanLogin").classList.remove("hidden");
        document.getElementById("halamanDashboard").classList.add("hidden");
    }
}

// Script berada di akhir body, sehingga elemen HTML sudah tersedia.
mulaiKinerjaKu();
