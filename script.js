
// ==========================================
// KINERJAKU - SISTEM PENILAIAN KINERJA
// METODE FUZZY MAMDANI
// ==========================================


// ==========================================
// 1. PENYIMPANAN DATA
// ==========================================

function ambilData(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
        return [];
    }
}

function simpanData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function ambilSesi() {
    try {
        return JSON.parse(
            sessionStorage.getItem("kinerjaku_session")
        );
    } catch {
        return null;
    }
}

function simpanSesi(data) {
    sessionStorage.setItem(
        "kinerjaku_session",
        JSON.stringify(data)
    );
}


// ==========================================
// 2. AKUN ADMIN
// ==========================================

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "12345";


// ==========================================
// 3. FUNGSI NOTIFIKASI
// ==========================================

function tampilkanNotifikasi(pesan) {
    const notifikasi = document.getElementById("notifikasi");

    if (!notifikasi) {
        alert(pesan);
        return;
    }

    notifikasi.textContent = pesan;
    notifikasi.classList.add("aktif");

    setTimeout(() => {
        notifikasi.classList.remove("aktif");
    }, 3000);
}


// ==========================================
// 4. LOGIN DAN REGISTRASI
// ==========================================

let jenisLogin = "admin";

document.querySelectorAll(".role-option").forEach(tombol => {
    tombol.addEventListener("click", function () {
        document.querySelectorAll(".role-option").forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");

        jenisLogin = this.dataset.role || "admin";

        const linkDaftar = document.getElementById("tautanDaftar");

        if (linkDaftar) {
            linkDaftar.style.display =
                jenisLogin === "karyawan" ? "block" : "none";
        }
    });
});


// Form login

const formLogin = document.getElementById("formLogin");

if (formLogin) {
    formLogin.addEventListener("submit", function (e) {
        e.preventDefault();

        const username = document.getElementById("usernameLogin")?.value.trim();
        const password = document.getElementById("passwordLogin")?.value;

        const pesan = document.getElementById("pesanLogin");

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
                if (pesan) {
                    pesan.textContent = "Username atau password Admin salah.";
                }
            }

            return;
        }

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
            if (pesan) {
                pesan.textContent = "Username atau password salah.";
            }
        }
    });
}


// Form registrasi

const formRegistrasi = document.getElementById("formRegistrasi");

if (formRegistrasi) {
    formRegistrasi.addEventListener("submit", function (e) {
        e.preventDefault();

        const nama = document.getElementById("namaDaftar")?.value.trim();
        const username = document.getElementById("usernameDaftar")?.value.trim();
        const password = document.getElementById("passwordDaftar")?.value;

        const pesan = document.getElementById("pesanRegistrasi");

        if (!nama || !username || !password) {
            if (pesan) {
                pesan.textContent = "Semua data harus diisi.";
            }
            return;
        }

        const akun = ambilData("kinerjaku_akun");

        const sudahAda = akun.some(item =>
            item.username.toLowerCase() === username.toLowerCase()
        );

        if (username.toLowerCase() === ADMIN_USERNAME || sudahAda) {
            if (pesan) {
                pesan.textContent = "Username sudah digunakan.";
            }
            return;
        }

        akun.push({
            nama,
            username,
            password,
            role: "karyawan"
        });

        simpanData("kinerjaku_akun", akun);

        if (pesan) {
            pesan.textContent = "Pendaftaran berhasil. Silakan login.";
        }

        formRegistrasi.reset();

        setTimeout(() => {
            tampilkanFormLogin();
        }, 1200);
    });
}


// Berpindah halaman login dan registrasi

function tampilkanFormRegistrasi() {
    document.getElementById("bagianLogin")?.classList.add("hidden");
    document.getElementById("bagianRegistrasi")?.classList.remove("hidden");
}

function tampilkanFormLogin() {
    document.getElementById("bagianRegistrasi")?.classList.add("hidden");
    document.getElementById("bagianLogin")?.classList.remove("hidden");
}

document.getElementById("linkDaftar")?.addEventListener(
    "click",
    tampilkanFormRegistrasi
);

document.getElementById("linkLogin")?.addEventListener(
    "click",
    tampilkanFormLogin
);


// ==========================================
// 5. MASUK DASHBOARD
// ==========================================

function masukDashboard() {
    const sesi = ambilSesi();

    if (!sesi) return;

    document.getElementById("halamanLogin")?.classList.add("hidden");
    document.getElementById("halamanDashboard")?.classList.remove("hidden");

    const namaPengguna = document.getElementById("namaPengguna");

    if (namaPengguna) {
        namaPengguna.textContent = sesi.nama;
    }

    document.querySelectorAll(".admin-only").forEach(elemen => {
        elemen.style.display =
            sesi.role === "admin" ? "" : "none";
    });

    if (sesi.role === "admin") {
        tampilkanDashboardAdmin();
        tampilkanDaftarKaryawan();
    } else {
        tampilkanDashboardKaryawan();
    }

    tampilkanHasil();
}


// ==========================================
// 6. NAVIGASI MENU
// ==========================================

document.querySelectorAll(".menu-link").forEach(link => {
    link.addEventListener("click", function (e) {
        e.preventDefault();

        const tujuan = this.dataset.target;

        if (!tujuan) return;

        const sesi = ambilSesi();

        if (sesi?.role !== "admin" && tujuan !== "beranda" && tujuan !== "hasil") {
            return;
        }

        document.querySelectorAll(".content-section").forEach(section => {
            section.classList.remove("active");
        });

        document.getElementById(tujuan)?.classList.add("active");

        document.querySelectorAll(".menu-link").forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");

        if (tujuan === "hasil") {
            tampilkanHasil();
        }

        if (tujuan === "penilaian") {
            tampilkanDaftarKaryawan();
        }
    });
});


// ==========================================
// 7. FUZZY MEMBERSHIP FUNCTION INPUT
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
// 8. FUZZY MEMBERSHIP FUNCTION OUTPUT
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
// 9. PERHITUNGAN FUZZY MAMDANI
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
                    kekuatan,
                    keluaran
                });
            }
        }
    }

    // Defuzzifikasi menggunakan metode Centroid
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
// 10. KATEGORI HASIL KINERJA
// ==========================================

function tentukanKategori(nilai) {
    if (nilai < 40) {
        return "Buruk";
    } else if (nilai < 70) {
        return "Cukup";
    } else {
        return "Baik";
    }
}


// ==========================================
// 11. DAFTAR KARYAWAN
// ==========================================

function tampilkanDaftarKaryawan() {
    const akun = ambilData("kinerjaku_akun");

    const pilihan = document.getElementById("akunKaryawan");

    if (!pilihan) return;

    pilihan.innerHTML = '<option value="">Pilih Karyawan</option>';

    akun.forEach(item => {
        const option = document.createElement("option");

        option.value = item.username;
        option.textContent = item.nama + " (" + item.username + ")";

        pilihan.appendChild(option);
    });
}


// ==========================================
// 12. INPUT PENILAIAN ADMIN
// ==========================================

const formPenilaian = document.getElementById("formPenilaian");

if (formPenilaian) {
    formPenilaian.addEventListener("submit", function (e) {
        e.preventDefault();

        const sesi = ambilSesi();

        if (!sesi || sesi.role !== "admin") {
            tampilkanNotifikasi("Hanya Admin yang dapat memberikan penilaian.");
            return;
        }

        const username = document.getElementById("akunKaryawan")?.value;

        const disiplin = Number(document.getElementById("disiplin")?.value);
        const produktivitas = Number(document.getElementById("produktivitas")?.value);
        const tanggungJawab = Number(document.getElementById("tanggungJawab")?.value);

        const pesan = document.getElementById("pesanPenilaian");

        if (!username) {
            if (pesan) pesan.textContent = "Silakan pilih karyawan terlebih dahulu.";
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
            if (pesan) pesan.textContent = "Masukkan nilai antara 0 sampai 100.";
            return;
        }

        const akun = ambilData("kinerjaku_akun");

        const karyawan = akun.find(item =>
            item.username === username
        );

        if (!karyawan) {
            if (pesan) pesan.textContent = "Data karyawan tidak ditemukan.";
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

        // Mengganti hasil penilaian sebelumnya untuk karyawan yang sama
        const hasilDiperbarui = hasilLama.filter(item =>
            item.username !== username
        );

        hasilDiperbarui.push(hasilBaru);

        simpanData("kinerjaku_hasil", hasilDiperbarui);

        if (pesan) {
            pesan.textContent = "Penilaian berhasil disimpan.";
        }

        formPenilaian.reset();

        tampilkanHasil();
        tampilkanDashboardAdmin();

        tampilkanNotifikasi("Penilaian karyawan berhasil disimpan.");
    });
}


// ==========================================
// 13. MENAMPILKAN HASIL PENILAIAN
// TANPA INFORMASI JAM DAN DETAIL RUMUS
// ==========================================

function tampilkanHasil() {

    const hasilPenilaian = ambilData("kinerjaku_hasil");
    const akun = ambilData("kinerjaku_akun");

    const wadahHasil = document.getElementById("hasilPenilaian");
    const deskripsiHasil = document.getElementById("deskripsiHasil");

    if (!wadahHasil) return;

    wadahHasil.innerHTML = "";

    const sesi = ambilSesi();

    if (!sesi) return;

    let dataHasil = hasilPenilaian;

    // Karyawan hanya dapat melihat hasil miliknya sendiri
    if (sesi.role === "karyawan") {
        dataHasil = hasilPenilaian.filter(item =>
            item.username === sesi.username
        );
    }

    if (dataHasil.length === 0) {
        const kosong = document.createElement("div");

        kosong.className = "empty-state";
        kosong.textContent = "Belum ada hasil penilaian.";

        wadahHasil.appendChild(kosong);

        if (deskripsiHasil) {
            deskripsiHasil.textContent =
                "Hasil penilaian karyawan akan ditampilkan di sini.";
        }

        return;
    }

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

        const kartu = document.createElement("div");

        kartu.className = "hasil-card";

        kartu.innerHTML = `
            <div class="hasil-card-header">
                <div>
                    <h3 class="hasil-nama"></h3>
                    <p class="hasil-tanggal"></p>
                </div>
                <span class="hasil-kategori"></span>
            </div>

            <div class="hasil-nilai-input">
                <div class="nilai-item">
                    <span>Kedisiplinan</span>
                    <strong class="nilai-disiplin"></strong>
                </div>

                <div class="nilai-item">
                    <span>Produktivitas</span>
                    <strong class="nilai-produktivitas"></strong>
                </div>

                <div class="nilai-item">
                    <span>Tanggung Jawab</span>
                    <strong class="nilai-tanggung"></strong>
                </div>
            </div>

            <div class="hasil-nilai-akhir">
                <span>Nilai Akhir</span>
                <strong>${nilaiTampil}</strong>
            </div>
        `;

        kartu.querySelector(".hasil-nama").textContent =
            namaKaryawan;

        kartu.querySelector(".hasil-tanggal").textContent =
            item.tanggal || "Tanggal tidak tersedia";

        kartu.querySelector(".hasil-kategori").textContent =
            item.kategori || "-";

        kartu.querySelector(".nilai-disiplin").textContent =
            item.disiplin ?? item.kedisiplinan ?? "-";

        kartu.querySelector(".nilai-produktivitas").textContent =
            item.produktivitas ?? "-";

        kartu.querySelector(".nilai-tanggung").textContent =
            item.tanggungJawab ?? item.tanggung_jawab ?? "-";

        wadahHasil.appendChild(kartu);
    });

    if (deskripsiHasil) {
        deskripsiHasil.textContent =
            "Berikut merupakan hasil penilaian kinerja karyawan.";
    }
}


// ==========================================
// 14. DASHBOARD ADMIN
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

    const elemen = {
        totalKaryawan: akun.length,
        totalPenilaian: hasil.length,
        totalBaik: jumlahBaik,
        jumlahBaik: jumlahBaik,
        jumlahCukup: jumlahCukup,
        jumlahBuruk: jumlahBuruk
    };

    Object.entries(elemen).forEach(([id, nilai]) => {
        const target = document.getElementById(id);

        if (target) {
            target.textContent = nilai;
        }
    });
}


// ==========================================
// 15. DASHBOARD KARYAWAN
// ==========================================

function tampilkanDashboardKaryawan() {

    const sesi = ambilSesi();

    if (!sesi) return;

    const hasil = ambilData("kinerjaku_hasil");

    const hasilSaya = hasil.find(item =>
        item.username === sesi.username
    );

    const totalPenilaian = document.getElementById("totalPenilaian");

    if (totalPenilaian) {
        totalPenilaian.textContent = hasilSaya ? "1" : "0";
    }
}


// ==========================================
// 16. MODAL LOGOUT
// ==========================================

const tombolLogout = document.getElementById("tombolLogout");
const modalLogout = document.getElementById("modalLogout");

if (tombolLogout && modalLogout) {
    tombolLogout.addEventListener("click", function () {
        modalLogout.classList.add("active");
    });
}

document.getElementById("batalLogout")?.addEventListener("click", function () {
    modalLogout?.classList.remove("active");
});

document.getElementById("konfirmasiLogout")?.addEventListener("click", function () {
    sessionStorage.removeItem("kinerjaku_session");

    modalLogout?.classList.remove("active");

    document.getElementById("halamanDashboard")?.classList.add("hidden");
    document.getElementById("halamanLogin")?.classList.remove("hidden");

    document.getElementById("formLogin")?.reset();

    tampilkanFormLogin();

    tampilkanNotifikasi("Anda berhasil logout.");
});


// ==========================================
// 17. PEMERIKSAAN SESI SAAT HALAMAN DIBUKA
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    const sesi = ambilSesi();

    if (sesi) {
        masukDashboard();
    } else {
        document.getElementById("halamanLogin")?.classList.remove("hidden");
        document.getElementById("halamanDashboard")?.classList.add("hidden");
    }

});
