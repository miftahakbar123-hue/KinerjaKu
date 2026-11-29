
// ==========================================
// KINERJAKU
// SISTEM PENILAIAN KINERJA KARYAWAN
// METODE FUZZY MAMDANI
// ==========================================


// ==========================================
// 1. PENYIMPANAN DATA
// ==========================================

function ambilData(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch (error) {
        return [];
    }
}

function simpanData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function ambilSesi() {
    try {
        return JSON.parse(sessionStorage.getItem("kinerjaku_session"));
    } catch (error) {
        return null;
    }
}

function simpanSesi(data) {
    sessionStorage.setItem("kinerjaku_session", JSON.stringify(data));
}

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "12345";


// ==========================================
// 2. NOTIFIKASI
// ==========================================

function tampilkanNotifikasi(pesan) {
    const elemen = document.getElementById("notifikasi");

    if (!elemen) return;

    elemen.textContent = pesan;
    elemen.classList.add("show");

    setTimeout(() => {
        elemen.classList.remove("show");
    }, 3000);
}


// ==========================================
// 3. PILIHAN LOGIN ADMIN / KARYAWAN
// ==========================================

let jenisLogin = "admin";

document.querySelectorAll(".role-option").forEach(tombol => {
    tombol.addEventListener("click", function () {
        document.querySelectorAll(".role-option").forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");
        jenisLogin = this.dataset.role;

        const tautanDaftar = document.getElementById("tautanDaftar");

        if (tautanDaftar) {
            tautanDaftar.classList.toggle(
                "hidden",
                jenisLogin !== "karyawan"
            );
        }

        document.getElementById("pesanLogin").textContent = "";
    });
});


// ==========================================
// 4. LOGIN
// ==========================================

const formLogin = document.getElementById("formLogin");

formLogin?.addEventListener("submit", function (e) {
    e.preventDefault();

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
    const akun = ambilData("kinerjaku_akun");

    const pengguna = akun.find(item =>
        item.username === username &&
        item.password === password
    );

    if (pengguna) {
        simpanSesi({
            username: pengguna.username,
            nama: pengguna.nama,
            role: "karyawan"
        });

        masukDashboard();
    } else {
        pesan.textContent = "Username atau password salah.";
    }
});


// ==========================================
// 5. REGISTRASI KARYAWAN
// ==========================================

const formRegistrasi = document.getElementById("formRegistrasi");

formRegistrasi?.addEventListener("submit", function (e) {
    e.preventDefault();

    const nama = document.getElementById("namaRegistrasi").value.trim();
    const username = document.getElementById("usernameRegistrasi").value.trim();
    const password = document.getElementById("passwordRegistrasi").value;
    const pesan = document.getElementById("pesanRegistrasi");

    pesan.textContent = "";

    if (!nama || !username || !password) {
        pesan.textContent = "Semua data harus diisi.";
        return;
    }

    const akun = ambilData("kinerjaku_akun");

    const usernameDipakai = akun.some(item =>
        item.username.toLowerCase() === username.toLowerCase()
    );

    if (
        username.toLowerCase() === ADMIN_USERNAME ||
        usernameDipakai
    ) {
        pesan.textContent = "Username sudah digunakan.";
        return;
    }

    akun.push({
        nama: nama,
        username: username,
        password: password,
        role: "karyawan"
    });

    simpanData("kinerjaku_akun", akun);

    pesan.style.color = "#21845f";
    pesan.textContent = "Pendaftaran berhasil. Silakan login.";

    formRegistrasi.reset();

    setTimeout(() => {
        tampilkanFormLogin();
    }, 1200);
});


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

document.getElementById("linkDaftar")?.addEventListener("click", function (e) {
    e.preventDefault();
    tampilkanFormRegistrasi();
});

document.getElementById("linkLogin")?.addEventListener("click", function (e) {
    e.preventDefault();
    tampilkanFormLogin();
});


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

    // Mengatur tampilan khusus Admin dan Karyawan
    document.querySelectorAll(".admin-only").forEach(elemen => {
        if (sesi.role === "admin") {
            elemen.classList.remove("hidden");
        } else {
            elemen.classList.add("hidden");
        }
    });

    // Kembali ke halaman beranda
    bukaHalaman("beranda");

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

    if (
        sesi.role !== "admin" &&
        (namaHalaman === "penilaian" || namaHalaman === "tentang")
    ) {
        namaHalaman = "beranda";
    }

    document.querySelectorAll(".content-section").forEach(section => {
        section.classList.remove("active-section");
    });

    document.getElementById(namaHalaman)?.classList.add("active-section");

    document.querySelectorAll(".menu-item").forEach(tombol => {
        tombol.classList.remove("active");
    });

    const menuAktif = document.querySelector(
        `.menu-item[data-page="${namaHalaman}"]`
    );

    menuAktif?.classList.add("active");

    const judul = {
        beranda: "Beranda",
        penilaian: "Input Penilaian",
        hasil: "Hasil Penilaian",
        tentang: "Tentang Sistem"
    };

    document.getElementById("judulHalaman").textContent =
        judul[namaHalaman] || "Beranda";

    if (namaHalaman === "penilaian") {
        tampilkanDaftarKaryawan();
    }

    if (namaHalaman === "hasil") {
        tampilkanHasil();
    }
}

document.querySelectorAll(".menu-item").forEach(tombol => {
    tombol.addEventListener("click", function () {
        bukaHalaman(this.dataset.page);
    });
});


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
        [
            rendah(disiplin),
            sedang(disiplin),
            tinggi(disiplin)
        ],
        [
            rendah(produktivitas),
            sedang(produktivitas),
            tinggi(produktivitas)
        ],
        [
            rendah(tanggungJawab),
            sedang(tanggungJawab),
            tinggi(tanggungJawab)
        ]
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
                    kekuatan: kekuatan,
                    keluaran: keluaran
                });
            }
        }
    }

    // Defuzzifikasi metode Centroid
    let pembilang = 0;
    let penyebut = 0;

    for (let z = 0; z <= 100; z += 0.5) {

        let nilaiAgregasi = 0;

        hasilAturan.forEach(aturan => {

            let nilaiOutput = 0;

            if (aturan.keluaran === "buruk") {
                nilaiOutput = Math.min(
                    aturan.kekuatan,
                    outputBuruk(z)
                );
            }

            if (aturan.keluaran === "cukup") {
                nilaiOutput = Math.min(
                    aturan.kekuatan,
                    outputCukup(z)
                );
            }

            if (aturan.keluaran === "baik") {
                nilaiOutput = Math.min(
                    aturan.kekuatan,
                    outputBaik(z)
                );
            }

            nilaiAgregasi = Math.max(
                nilaiAgregasi,
                nilaiOutput
            );
        });

        pembilang += z * nilaiAgregasi;
        penyebut += nilaiAgregasi;
    }

    if (penyebut === 0) return 0;

    return pembilang / penyebut;
}


// ==========================================
// 12. KATEGORI KINERJA
// ==========================================

function tentukanKategori(nilai) {
    if (nilai < 40) {
        return "Buruk";
    }

    if (nilai < 70) {
        return "Cukup";
    }

    return "Baik";
}


// ==========================================
// 13. DAFTAR BUBBLE KARYAWAN
// ==========================================

function tampilkanDaftarKaryawan() {

    const akun = ambilData("kinerjaku_akun");
    const wadah = document.getElementById("daftarKaryawan");
    const inputTerpilih = document.getElementById("akunKaryawan");

    if (!wadah || !inputTerpilih) return;

    wadah.innerHTML = "";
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

        tombol.appendChild(avatar);
        tombol.appendChild(nama);

        tombol.addEventListener("click", function () {

            document.querySelectorAll(".employee-bubble").forEach(item => {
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
// 14. PESAN PADA FORM PENILAIAN
// ==========================================

function tampilkanPesanPenilaian(pesan, jenis) {
    const elemen = document.getElementById("pesanPenilaian");

    if (!elemen) return;

    elemen.textContent = pesan;
    elemen.className = "toast-message " + jenis;
}


// ==========================================
// 15. INPUT PENILAIAN ADMIN
// ==========================================

const formPenilaian = document.getElementById("formPenilaian");

formPenilaian?.addEventListener("submit", function (e) {
    e.preventDefault();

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

    const semuaNilai = [
        disiplin,
        produktivitas,
        tanggungJawab
    ];

    if (semuaNilai.some(nilai =>
        !Number.isFinite(nilai) || nilai < 0 || nilai > 100
    )) {
        tampilkanPesanPenilaian(
            "Masukkan semua nilai antara 0 sampai 100.",
            "error"
        );
        return;
    }

    const akun = ambilData("kinerjaku_akun");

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
        disiplin: disiplin,
        produktivitas: produktivitas,
        tanggungJawab: tanggungJawab,
        nilaiAkhir: nilaiAkhir,
        kategori: kategori,
        tanggal: tanggal
    };

    const hasilLama = ambilData("kinerjaku_hasil");

    // Mengganti penilaian lama milik karyawan yang sama
    const hasilDiperbarui = hasilLama.filter(item =>
        item.username !== username
    );

    hasilDiperbarui.push(hasilBaru);

    simpanData("kinerjaku_hasil", hasilDiperbarui);

    tampilkanPesanPenilaian(
        "Penilaian berhasil disimpan.",
        "success"
    );

    formPenilaian.reset();

    // Hapus pilihan bubble setelah penilaian
    tampilkanDaftarKaryawan();

    tampilkanHasil();
    tampilkanDashboardAdmin();

    tampilkanNotifikasi("Penilaian karyawan berhasil disimpan.");
});


// ==========================================
// 16. MENAMPILKAN HASIL PENILAIAN
// TANPA JAM DAN TANPA DETAIL PERHITUNGAN
// ==========================================

function tampilkanHasil() {

    const hasilPenilaian = ambilData("kinerjaku_hasil");
    const akun = ambilData("kinerjaku_akun");

    const wadah = document.getElementById("hasilPenilaian");

    if (!wadah) return;

    wadah.innerHTML = "";

    const sesi = ambilSesi();

    if (!sesi) return;

    let dataHasil = hasilPenilaian;

    // Karyawan hanya melihat hasil miliknya sendiri
    if (sesi.role === "karyawan") {
        dataHasil = hasilPenilaian.filter(item =>
            item.username === sesi.username
        );
    }

    if (dataHasil.length === 0) {
        wadah.innerHTML = `
            <div class="empty-state">
                <div>▤</div>
                <h3>Belum Ada Penilaian</h3>
                <p>Hasil penilaian akan ditampilkan di sini.</p>
            </div>
        `;
        return;
    }

    // Hasil terbaru ditampilkan lebih dahulu
    dataHasil.reverse();

    dataHasil.forEach(item => {

        const akunKaryawan = akun.find(a =>
            a.username === item.username
        );

        const namaKaryawan =
            item.nama ||
            akunKaryawan?.nama ||
            item.username;

        const nilaiAkhir = Number(item.nilaiAkhir);

        const nilaiTampil = Number.isFinite(nilaiAkhir)
            ? nilaiAkhir.toFixed(2)
            : "-";

        const kategori = item.kategori || "-";

        const kelasKategori = kategori.toLowerCase();

        const kartu = document.createElement("div");
        kartu.className = "result-card";

        kartu.innerHTML = `
            <div class="result-header">
                <div class="result-employee">
                    <h3 class="nama-hasil"></h3>
                    <p class="username-hasil"></p>
                </div>
                <div class="result-date tanggal-hasil"></div>
            </div>

            <div class="result-divider"></div>

            <div class="result-inputs">
                <div class="result-input-row">
                    <span>Kedisiplinan</span>
                    <strong class="nilai-disiplin"></strong>
                </div>

                <div class="result-input-row">
                    <span>Produktivitas</span>
                    <strong class="nilai-produktivitas"></strong>
                </div>

                <div class="result-input-row">
                    <span>Tanggung Jawab</span>
                    <strong class="nilai-tanggung"></strong>
                </div>
            </div>

            <div class="result-final">
                <span>Nilai Akhir</span>
                <strong>${nilaiTampil}</strong>
            </div>

            <span class="result-category ${kelasKategori}">
                ${kategori}
            </span>
        `;

        kartu.querySelector(".nama-hasil").textContent = namaKaryawan;
        kartu.querySelector(".username-hasil").textContent =
            "@" + item.username;

        kartu.querySelector(".tanggal-hasil").textContent =
            item.tanggal || "";

        kartu.querySelector(".nilai-disiplin").textContent =
            item.disiplin ?? item.kedisiplinan ?? "-";

        kartu.querySelector(".nilai-produktivitas").textContent =
            item.produktivitas ?? "-";

        kartu.querySelector(".nilai-tanggung").textContent =
            item.tanggungJawab ?? item.tanggung_jawab ?? "-";

        wadah.appendChild(kartu);
    });
}


// ==========================================
// 17. DASHBOARD ADMIN
// ==========================================

function tampilkanDashboardAdmin() {

    const akun = ambilData("kinerjaku_akun");
    const hasil = ambilData("kinerjaku_hasil");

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
// 18. MODAL LOGOUT
// ==========================================

const modalLogout = document.getElementById("modalLogout");

document.getElementById("tombolLogout")?.addEventListener("click", function () {
    modalLogout?.classList.remove("hidden");
});

document.getElementById("batalLogout")?.addEventListener("click", function () {
    modalLogout?.classList.add("hidden");
});

document.getElementById("konfirmasiLogout")?.addEventListener("click", function () {

    sessionStorage.removeItem("kinerjaku_session");

    modalLogout?.classList.add("hidden");

    document.getElementById("halamanDashboard").classList.add("hidden");
    document.getElementById("halamanLogin").classList.remove("hidden");

    document.getElementById("formLogin")?.reset();
    document.getElementById("formRegistrasi")?.reset();

    document.getElementById("pesanLogin").textContent = "";
    document.getElementById("pesanRegistrasi").textContent = "";

    tampilkanFormLogin();

    jenisLogin = "admin";

    document.querySelectorAll(".role-option").forEach(tombol => {
        tombol.classList.toggle(
            "active",
            tombol.dataset.role === "admin"
        );
    });

    document.getElementById("tautanDaftar")?.classList.add("hidden");

    tampilkanNotifikasi("Anda berhasil logout.");
});


// ==========================================
// 19. SAAT WEBSITE DIBUKA
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    const sesi = ambilSesi();

    if (sesi) {
        masukDashboard();
    } else {
        document.getElementById("halamanLogin").classList.remove("hidden");
        document.getElementById("halamanDashboard").classList.add("hidden");
    }

});
