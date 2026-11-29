
/* =====================================================
   KINERJAKU - SISTEM PENILAIAN KINERJA KARYAWAN
   Metode Fuzzy Mamdani
===================================================== */

const KEY_AKUN = "kinerjaku_akun";
const KEY_HASIL = "kinerjaku_hasil";
const KEY_SESSION = "kinerjaku_session";

let akunAktif = null;
let roleLogin = "admin";
let usernameAkanDihapus = null;
let notifikasiTimer = null;

/* =====================================================
   PENYIMPANAN DATA
===================================================== */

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

function escapeHTML(teks) {
    return String(teks ?? "").replace(/[&<>"']/g, karakter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[karakter]);
}

/* =====================================================
   NOTIFIKASI
===================================================== */

function tampilkanNotifikasi(pesan) {
    const elemen = document.getElementById("notifikasi");

    if (!elemen) return;

    elemen.textContent = pesan;
    elemen.classList.add("show");

    clearTimeout(notifikasiTimer);

    notifikasiTimer = setTimeout(() => {
        elemen.classList.remove("show");
    }, 2800);
}

/* =====================================================
   PILIH ROLE LOGIN
===================================================== */

document.querySelectorAll(".role-option").forEach(tombol => {
    tombol.addEventListener("click", () => {
        document.querySelectorAll(".role-option").forEach(item => {
            item.classList.remove("active");
        });

        tombol.classList.add("active");
        roleLogin = tombol.dataset.role;

        document.getElementById("bagianLogin").classList.remove("hidden");
        document.getElementById("bagianRegistrasi").classList.add("hidden");

        const tautanDaftar = document.getElementById("tautanDaftar");

        if (roleLogin === "karyawan") {
            tautanDaftar.classList.remove("hidden");
        } else {
            tautanDaftar.classList.add("hidden");
        }

        document.getElementById("pesanLogin").textContent = "";
    });
});

/* =====================================================
   PINDAH LOGIN DAN REGISTRASI
===================================================== */

document.getElementById("linkDaftar").addEventListener("click", event => {
    event.preventDefault();

    document.getElementById("bagianLogin").classList.add("hidden");
    document.getElementById("bagianRegistrasi").classList.remove("hidden");

    document.getElementById("pesanRegistrasi").textContent = "";
});

document.getElementById("linkLogin").addEventListener("click", event => {
    event.preventDefault();

    document.getElementById("bagianRegistrasi").classList.add("hidden");
    document.getElementById("bagianLogin").classList.remove("hidden");

    document.getElementById("pesanLogin").textContent = "";
});

/* =====================================================
   REGISTRASI KARYAWAN
===================================================== */

document.getElementById("formRegistrasi").addEventListener("submit", event => {
    event.preventDefault();

    const nama = document.getElementById("namaRegistrasi").value.trim();
    const username = document.getElementById("usernameRegistrasi").value.trim();
    const password = document.getElementById("passwordRegistrasi").value;

    const pesan = document.getElementById("pesanRegistrasi");

    if (!nama || !username || !password) {
        pesan.textContent = "Semua data harus diisi.";
        return;
    }

    if (username.toLowerCase() === "admin") {
        pesan.textContent = "Username tersebut tidak dapat digunakan.";
        return;
    }

    const akun = ambilAkun();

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

    simpanAkun(akun);

    document.getElementById("formRegistrasi").reset();
    document.getElementById("bagianRegistrasi").classList.add("hidden");
    document.getElementById("bagianLogin").classList.remove("hidden");

    document.getElementById("usernameLogin").value = username;

    tampilkanNotifikasi("Registrasi akun berhasil.");

    pesan.textContent = "";
});

/* =====================================================
   LOGIN
===================================================== */

document.getElementById("formLogin").addEventListener("submit", event => {
    event.preventDefault();

    const username = document.getElementById("usernameLogin").value.trim();
    const password = document.getElementById("passwordLogin").value;

    const pesan = document.getElementById("pesanLogin");

    if (roleLogin === "admin") {
        if (username === "admin" && password === "12345") {
            akunAktif = {
                nama: "Admin",
                username: "admin",
                role: "admin"
            };

            masukDashboard();
        } else {
            pesan.textContent = "Username atau password Admin salah.";
        }

        return;
    }

    const akun = ambilAkun();

    const ditemukan = akun.find(item =>
        item.username.toLowerCase() === username.toLowerCase() &&
        item.password === password
    );

    if (!ditemukan) {
        pesan.textContent = "Username atau password Karyawan salah.";
        return;
    }

    akunAktif = ditemukan;
    masukDashboard();
});

/* =====================================================
   MASUK DASHBOARD
===================================================== */

function masukDashboard() {
    document.getElementById("halamanLogin").classList.add("hidden");
    document.getElementById("halamanDashboard").classList.remove("hidden");

    const nama = akunAktif.role === "admin" ? "Admin" : akunAktif.nama;
    const inisial = nama.charAt(0).toUpperCase();

    document.getElementById("namaPengguna").textContent = nama;
    document.getElementById("namaSapaan").textContent = nama;
    document.getElementById("rolePengguna").textContent =
        akunAktif.role === "admin" ? "Administrator" : "Karyawan";

    document.getElementById("roleTopbar").textContent =
        akunAktif.role === "admin" ? "ADMIN" : "KARYAWAN";

    document.getElementById("avatarPengguna").textContent = inisial;
    document.getElementById("avatarTopbar").textContent = inisial;

    document.querySelectorAll(".admin-only").forEach(elemen => {
        elemen.classList.toggle("hidden", akunAktif.role !== "admin");
    });

    document.querySelectorAll(".menu-item").forEach(menu => {
        if (akunAktif.role === "karyawan" && menu.dataset.page !== "hasil") {
            menu.classList.add("hidden");
        } else {
            menu.classList.remove("hidden");
        }
    });

    document.getElementById("formLogin").reset();

    if (akunAktif.role === "admin") {
        bukaHalaman("beranda");
        tampilkanDaftarKaryawan();
        perbaruiStatistik();
    } else {
        bukaHalaman("hasil");
    }

    sessionStorage.setItem(KEY_SESSION, JSON.stringify(akunAktif));
}

/* =====================================================
   NAVIGASI HALAMAN
===================================================== */

document.querySelectorAll(".menu-item").forEach(menu => {
    menu.addEventListener("click", event => {
        event.preventDefault();

        if (!akunAktif) return;

        bukaHalaman(menu.dataset.page);
    });
});

function bukaHalaman(namaHalaman) {
    if (!akunAktif) return;

    if (akunAktif.role === "karyawan") {
        namaHalaman = "hasil";
    }

    const daftarJudul = {
        beranda: "Beranda",
        penilaian: "Input Penilaian",
        hasil: "Hasil Penilaian",
        tentang: "Tentang Sistem"
    };

    document.querySelectorAll(".content-section").forEach(bagian => {
        bagian.classList.remove("active-section");
    });

    const halaman = document.getElementById(namaHalaman);

    if (halaman) {
        halaman.classList.add("active-section");
    }

    document.querySelectorAll(".menu-item").forEach(menu => {
        menu.classList.toggle("active", menu.dataset.page === namaHalaman);
    });

    document.getElementById("judulHalaman").textContent =
        daftarJudul[namaHalaman] || "KinerjaKu";

    if (namaHalaman === "hasil") {
        tampilkanHasil();
    }

    if (namaHalaman === "penilaian") {
        tampilkanDaftarKaryawan();
    }

    if (namaHalaman === "beranda") {
        perbaruiStatistik();
    }
}

/* =====================================================
   DAFTAR KARYAWAN DALAM BENTUK BUBBLE
===================================================== */

function tampilkanDaftarKaryawan() {
    const wadah = document.getElementById("daftarKaryawan");
    const akun = ambilAkun();

    const karyawan = akun.filter(item => item.role === "karyawan");

    if (karyawan.length === 0) {
        wadah.innerHTML = `
            <p class="empty-employee">
                Belum ada akun karyawan yang terdaftar.
            </p>
        `;
        document.getElementById("akunKaryawan").value = "";
        return;
    }

    wadah.innerHTML = "";

    karyawan.forEach(item => {
        const bubble = document.createElement("div");

        bubble.className = "employee-bubble";
        bubble.dataset.username = item.username;

        if (document.getElementById("akunKaryawan").value === item.username) {
            bubble.classList.add("selected");
        }

        const nama = document.createElement("span");
        nama.textContent = item.nama;

        const tombolHapus = document.createElement("button");
        tombolHapus.type = "button";
        tombolHapus.className = "hapus-karyawan";
        tombolHapus.textContent = "×";
        tombolHapus.title = "Hapus karyawan";
        tombolHapus.dataset.username = item.username;

        bubble.appendChild(nama);
        bubble.appendChild(tombolHapus);

        wadah.appendChild(bubble);
    });
}

/* KLIK BUBBLE DAN TOMBOL HAPUS */

document.getElementById("daftarKaryawan").addEventListener("click", event => {
    const tombolHapus = event.target.closest(".hapus-karyawan");

    if (tombolHapus) {
        event.stopPropagation();
        bukaModalHapus(tombolHapus.dataset.username);
        return;
    }

    const bubble = event.target.closest(".employee-bubble");

    if (!bubble) return;

    document.querySelectorAll(".employee-bubble").forEach(item => {
        item.classList.remove("selected");
    });

    bubble.classList.add("selected");

    document.getElementById("akunKaryawan").value = bubble.dataset.username;
});

/* =====================================================
   MODAL HAPUS KARYAWAN
===================================================== */

function bukaModalHapus(username) {
    usernameAkanDihapus = username;

    const akun = ambilAkun();
    const karyawan = akun.find(item => item.username === username);

    if (!karyawan) return;

    document.getElementById("pesanHapusKaryawan").textContent =
        `Akun dan hasil penilaian ${karyawan.nama} akan dihapus.`;

    document.getElementById("modalHapusKaryawan").classList.remove("hidden");
}

function tutupModalHapus() {
    document.getElementById("modalHapusKaryawan").classList.add("hidden");
    usernameAkanDihapus = null;
}

document.getElementById("batalHapusKaryawan").addEventListener("click", tutupModalHapus);

document.getElementById("konfirmasiHapusKaryawan").addEventListener("click", () => {
    if (!usernameAkanDihapus) return;

    const username = usernameAkanDihapus;

    const akunBaru = ambilAkun().filter(item =>
        item.username !== username
    );

    const hasilBaru = ambilHasil().filter(item =>
        item.username !== username
    );

    simpanAkun(akunBaru);
    simpanHasil(hasilBaru);

    if (document.getElementById("akunKaryawan").value === username) {
        document.getElementById("akunKaryawan").value = "";
    }

    tutupModalHapus();
    tampilkanDaftarKaryawan();
    perbaruiStatistik();

    tampilkanNotifikasi("Akun karyawan berhasil dihapus.");
});

/* =====================================================
   FUZZY MAMDANI - FUNGSI KEANGGOTAAN INPUT
===================================================== */

function fuzzyRendah(nilai) {
    if (nilai <= 30) return 1;
    if (nilai < 50) return (50 - nilai) / 20;
    return 0;
}

function fuzzySedang(nilai) {
    if (nilai <= 30 || nilai >= 70) return 0;
    if (nilai <= 50) return (nilai - 30) / 20;
    return (70 - nilai) / 20;
}

function fuzzyTinggi(nilai) {
    if (nilai <= 50) return 0;
    if (nilai < 70) return (nilai - 50) / 20;
    return 1;
}

/* =====================================================
   FUZZY MAMDANI - FUNGSI KEANGGOTAAN OUTPUT
===================================================== */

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

/* =====================================================
   PROSES INFERENSI DAN DEFUZZIFIKASI MAMDANI
===================================================== */

function hitungMamdani(disiplin, produktivitas, tanggungJawab) {
    const labelInput = [
        [
            fuzzyRendah(disiplin),
            fuzzySedang(disiplin),
            fuzzyTinggi(disiplin)
        ],
        [
            fuzzyRendah(produktivitas),
            fuzzySedang(produktivitas),
            fuzzyTinggi(produktivitas)
        ],
        [
            fuzzyRendah(tanggungJawab),
            fuzzySedang(tanggungJawab),
            fuzzyTinggi(tanggungJawab)
        ]
    ];

    const agregasi = [];

    for (let z = 0; z <= 100; z += 0.5) {
        agregasi.push({
            z,
            nilai: 0
        });
    }

    /*
       Basis aturan terdiri dari 27 kombinasi:
       3 label kedisiplinan x
       3 label produktivitas x
       3 label tanggung jawab.

       Konsekuen aturan:
       Jumlah indeks 0-2 = Buruk
       Jumlah indeks 3-4 = Cukup
       Jumlah indeks 5-6 = Baik
    */

    for (let a = 0; a < 3; a++) {
        for (let b = 0; b < 3; b++) {
            for (let c = 0; c < 3; c++) {

                const kekuatanAturan = Math.min(
                    labelInput[0][a],
                    labelInput[1][b],
                    labelInput[2][c]
                );

                if (kekuatanAturan <= 0) continue;

                const jumlah = a + b + c;

                let fungsiOutput;

                if (jumlah <= 2) {
                    fungsiOutput = outputBuruk;
                } else if (jumlah <= 4) {
                    fungsiOutput = outputCukup;
                } else {
                    fungsiOutput = outputBaik;
                }

                agregasi.forEach(titik => {
                    const hasilImplikasi = Math.min(
                        kekuatanAturan,
                        fungsiOutput(titik.z)
                    );

                    titik.nilai = Math.max(
                        titik.nilai,
                        hasilImplikasi
                    );
                });
            }
        }
    }

    /* Defuzzifikasi menggunakan metode Centroid */

    let pembilang = 0;
    let penyebut = 0;

    agregasi.forEach(titik => {
        pembilang += titik.z * titik.nilai;
        penyebut += titik.nilai;
    });

    const nilaiAkhir = penyebut === 0
        ? 0
        : pembilang / penyebut;

    let kategori;

    if (nilaiAkhir < 40) {
        kategori = "Buruk";
    } else if (nilaiAkhir < 70) {
        kategori = "Cukup";
    } else {
        kategori = "Baik";
    }

    return {
        nilaiAkhir: Number(nilaiAkhir.toFixed(2)),
        kategori
    };
}

/* =====================================================
   SIMPAN PENILAIAN
===================================================== */

document.getElementById("formPenilaian").addEventListener("submit", event => {
    event.preventDefault();

    if (!akunAktif || akunAktif.role !== "admin") return;

    const username = document.getElementById("akunKaryawan").value;
    const pesan = document.getElementById("pesanPenilaian");

    if (!username) {
        pesan.textContent = "Silakan pilih karyawan terlebih dahulu.";
        return;
    }

    const akun = ambilAkun();
    const karyawan = akun.find(item =>
        item.username === username && item.role === "karyawan"
    );

    if (!karyawan) {
        pesan.textContent = "Data karyawan tidak ditemukan.";
        return;
    }

    const disiplin = Number(document.getElementById("disiplin").value);
    const produktivitas = Number(document.getElementById("produktivitas").value);
    const tanggungJawab = Number(document.getElementById("tanggungJawab").value);

    const semuaNilai = [disiplin, produktivitas, tanggungJawab];

    const nilaiValid = semuaNilai.every(nilai =>
        Number.isFinite(nilai) && nilai >= 0 && nilai <= 100
    );

    if (!nilaiValid) {
        pesan.textContent = "Semua nilai harus berada pada rentang 0 sampai 100.";
        return;
    }

    const hasilFuzzy = hitungMamdani(
        disiplin,
        produktivitas,
        tanggungJawab
    );

    const hasilBaru = {
        nama: karyawan.nama,
        username: karyawan.username,
        disiplin,
        produktivitas,
        tanggungJawab,
        nilaiAkhir: hasilFuzzy.nilaiAkhir,
        kategori: hasilFuzzy.kategori,
        tanggal: new Date().toISOString()
    };

    /*
       Satu hasil terbaru untuk setiap karyawan.
       Penilaian baru menggantikan hasil sebelumnya.
    */

    const semuaHasil = ambilHasil().filter(item =>
        item.username !== username
    );

    semuaHasil.push(hasilBaru);
    simpanHasil(semuaHasil);

    document.getElementById("formPenilaian").reset();
    document.getElementById("akunKaryawan").value = "";
    pesan.textContent = "";

    tampilkanDaftarKaryawan();
    perbaruiStatistik();

    tampilkanNotifikasi("Penilaian berhasil disimpan.");
});

/* =====================================================
   FORMAT TANGGAL DAN WAKTU
===================================================== */

function formatTanggalWaktu(tanggal) {
    const waktu = new Date(tanggal);

    if (Number.isNaN(waktu.getTime())) {
        return "-";
    }

    return waktu.toLocaleString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
    }).replace(/\./g, ":");
}

/* =====================================================
   SAPAAN KARYAWAN
===================================================== */

function buatSapaanKaryawan() {
    const elemen = document.createElement("div");
    elemen.className = "employee-welcome";

    const isi = document.createElement("div");
    isi.className = "employee-welcome-content";

    const label = document.createElement("p");
    label.textContent = "HASIL PENILAIAN";

    const judul = document.createElement("h2");
    judul.textContent = `Selamat datang, ${akunAktif.nama}`;

    const deskripsi = document.createElement("span");
    deskripsi.textContent = "Berikut hasil penilaian kinerja terbaru Anda.";

    isi.append(label, judul, deskripsi);
    elemen.appendChild(isi);

    return elemen;
}

/* =====================================================
   TAMPILKAN HASIL PENILAIAN
===================================================== */

function tampilkanHasil() {
    const wadah = document.getElementById("hasilPenilaian");
    const semuaHasil = ambilHasil();

    wadah.innerHTML = "";

    if (akunAktif.role === "karyawan") {
        wadah.appendChild(buatSapaanKaryawan());
    }

    let daftarHasil;

    if (akunAktif.role === "admin") {
        daftarHasil = [...semuaHasil].reverse();
    } else {
        daftarHasil = semuaHasil.filter(item =>
            item.username === akunAktif.username
        );
    }

    if (daftarHasil.length === 0) {
        const kosong = document.createElement("div");
        kosong.className = "empty-state";

        kosong.innerHTML = `
            <div>▤</div>
            <h3>Belum Ada Penilaian</h3>
            <p>${
                akunAktif.role === "admin"
                    ? "Belum ada hasil penilaian karyawan."
                    : "Hasil penilaian Anda belum tersedia."
            }</p>
        `;

        wadah.appendChild(kosong);
        return;
    }

    daftarHasil.forEach(item => {
        const kartu = document.createElement("div");
        kartu.className = "result-card";

        let kelasKategori = "category-text-cukup";

        if (item.kategori === "Buruk") {
            kelasKategori = "category-text-buruk";
        } else if (item.kategori === "Baik") {
            kelasKategori = "category-text-baik";
        }

        kartu.innerHTML = `
            <div class="result-header">
                <div>
                    <div class="result-employee">${escapeHTML(item.nama)}</div>
                    <div class="result-date">
                        Tanggal penilaian: ${escapeHTML(formatTanggalWaktu(item.tanggal))}
                    </div>
                </div>

                <span class="result-category ${kelasKategori}">
                    ${escapeHTML(item.kategori)}
                </span>
            </div>

            <div class="result-divider"></div>

            <div class="result-inputs">
                <div class="result-input-row">
                    <span>Kedisiplinan</span>
                    <strong>${escapeHTML(item.disiplin)}</strong>
                </div>

                <div class="result-input-row">
                    <span>Produktivitas</span>
                    <strong>${escapeHTML(item.produktivitas)}</strong>
                </div>

                <div class="result-input-row">
                    <span>Tanggung Jawab</span>
                    <strong>${escapeHTML(item.tanggungJawab)}</strong>
                </div>
            </div>

            <div class="result-final">
                <span>Nilai Akhir Kinerja</span>
                <strong>${escapeHTML(item.nilaiAkhir)}</strong>
            </div>
        `;

        wadah.appendChild(kartu);
    });
}

/* =====================================================
   STATISTIK ADMIN
===================================================== */

function perbaruiStatistik() {
    const akun = ambilAkun();
    const hasil = ambilHasil();

    const jumlahKaryawan = akun.filter(item =>
        item.role === "karyawan"
    ).length;

    const jumlahBuruk = hasil.filter(item =>
        item.kategori === "Buruk"
    ).length;

    const jumlahCukup = hasil.filter(item =>
        item.kategori === "Cukup"
    ).length;

    const jumlahBaik = hasil.filter(item =>
        item.kategori === "Baik"
    ).length;

    document.getElementById("totalKaryawan").textContent = jumlahKaryawan;
    document.getElementById("totalPenilaian").textContent = hasil.length;
    document.getElementById("totalBaik").textContent = jumlahBaik;

    document.getElementById("jumlahBuruk").textContent =
        `${jumlahBuruk} Karyawan`;

    document.getElementById("jumlahCukup").textContent =
        `${jumlahCukup} Karyawan`;

    document.getElementById("jumlahBaik").textContent =
        `${jumlahBaik} Karyawan`;
}

/* =====================================================
   LOGOUT
===================================================== */

document.getElementById("tombolLogout").addEventListener("click", () => {
    document.getElementById("modalLogout").classList.remove("hidden");
});

document.getElementById("batalLogout").addEventListener("click", () => {
    document.getElementById("modalLogout").classList.add("hidden");
});

document.getElementById("konfirmasiLogout").addEventListener("click", () => {
    sessionStorage.removeItem(KEY_SESSION);

    akunAktif = null;

    document.getElementById("modalLogout").classList.add("hidden");
    document.getElementById("halamanDashboard").classList.add("hidden");
    document.getElementById("halamanLogin").classList.remove("hidden");

    document.getElementById("formLogin").reset();
    document.getElementById("formRegistrasi").reset();

    document.getElementById("bagianLogin").classList.remove("hidden");
    document.getElementById("bagianRegistrasi").classList.add("hidden");

    document.querySelectorAll(".role-option").forEach(tombol => {
        tombol.classList.toggle("active", tombol.dataset.role === "admin");
    });

    roleLogin = "admin";

    document.getElementById("tautanDaftar").classList.add("hidden");
    document.getElementById("pesanLogin").textContent = "";

    tampilkanNotifikasi("Anda berhasil keluar dari KinerjaKu.");
});

/* =====================================================
   PEMULIHAN SESI JIKA HALAMAN DIRELOAD
===================================================== */

function pulihkanSesi() {
    const sesi = sessionStorage.getItem(KEY_SESSION);

    if (!sesi) return;

    try {
        const dataSesi = JSON.parse(sesi);

        if (dataSesi.role === "admin") {
            akunAktif = dataSesi;
            masukDashboard();
            return;
        }

        const akunTerdaftar = ambilAkun();

        const akunValid = akunTerdaftar.find(item =>
            item.username === dataSesi.username
        );

        if (akunValid) {
            akunAktif = akunValid;
            masukDashboard();
        } else {
            sessionStorage.removeItem(KEY_SESSION);
        }
    } catch {
        sessionStorage.removeItem(KEY_SESSION);
    }
}

/* =====================================================
   INISIALISASI
===================================================== */

document.addEventListener("DOMContentLoaded", () => {
    pulihkanSesi();
});
