
/* =====================================================
   KINERJAKU - SISTEM PENILAIAN KINERJA KARYAWAN
   Fuzzy Logic Metode Mamdani
   ===================================================== */

const KEY_AKUN = "kinerjaku_akun";
const KEY_HASIL = "kinerjaku_hasil";
const KEY_SESSION = "kinerjaku_session";

let roleAktif = "admin";
let akunAktif = null;

/* =========================
   FUNGSI PENYIMPANAN
========================= */

function ambilAkun() {
    return JSON.parse(localStorage.getItem(KEY_AKUN)) || [];
}

function simpanAkun(data) {
    localStorage.setItem(KEY_AKUN, JSON.stringify(data));
}

function ambilHasil() {
    return JSON.parse(localStorage.getItem(KEY_HASIL)) || [];
}

function simpanHasil(data) {
    localStorage.setItem(KEY_HASIL, JSON.stringify(data));
}

function ambilSession() {
    return JSON.parse(sessionStorage.getItem(KEY_SESSION));
}

function simpanSession(data) {
    sessionStorage.setItem(KEY_SESSION, JSON.stringify(data));
}

function formatTanggal(iso) {
    if (!iso) return "-";

    const tanggal = new Date(iso);

    if (Number.isNaN(tanggal.getTime())) return "-";

    return tanggal.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}

function formatJam(hasil) {
    if (hasil.waktu) return hasil.waktu;

    if (hasil.tanggal) {
        const tanggal = new Date(hasil.tanggal);

        if (!Number.isNaN(tanggal.getTime())) {
            return tanggal.toLocaleTimeString("id-ID", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: false
            });
        }
    }

    return "-";
}

/* =========================
   NOTIFIKASI
========================= */

function tampilkanNotifikasi(pesan) {
    const notifikasi = document.getElementById("notifikasi");

    if (!notifikasi) {
        alert(pesan);
        return;
    }

    notifikasi.textContent = pesan;
    notifikasi.classList.add("aktif");

    clearTimeout(window.timerNotifikasi);

    window.timerNotifikasi = setTimeout(() => {
        notifikasi.classList.remove("aktif");
    }, 2500);
}

/* =========================
   LOGIN DAN REGISTRASI
========================= */

function pilihRole(role) {
    roleAktif = role;

    document.querySelectorAll(".role-option").forEach(tombol => {
        tombol.classList.toggle(
            "active",
            tombol.dataset.role === role
        );
    });

    const judul = document.getElementById("judulLogin");

    if (judul) {
        judul.textContent =
            role === "admin" ? "Login Admin" : "Login Karyawan";
    }

    const bagianRegistrasi = document.getElementById("bagianRegistrasi");
    const bagianLogin = document.getElementById("bagianLogin");

    if (bagianRegistrasi) bagianRegistrasi.classList.add("hidden");
    if (bagianLogin) bagianLogin.classList.remove("hidden");

    const pesanLogin = document.getElementById("pesanLogin");
    if (pesanLogin) pesanLogin.textContent = "";
}

function prosesLogin(event) {
    event.preventDefault();

    const username = document.getElementById("usernameLogin")?.value.trim();
    const password = document.getElementById("passwordLogin")?.value;

    const pesan = document.getElementById("pesanLogin");

    if (!username || !password) {
        if (pesan) pesan.textContent = "Username dan password wajib diisi.";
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

    if (pesan) {
        pesan.textContent = "Username atau password tidak sesuai.";
    }
}

function prosesRegistrasi(event) {
    event.preventDefault();

    const nama = document.getElementById("namaRegistrasi")?.value.trim();
    const username = document.getElementById("usernameRegistrasi")?.value.trim();
    const password = document.getElementById("passwordRegistrasi")?.value;

    const pesan = document.getElementById("pesanRegistrasi");

    if (!nama || !username || !password) {
        if (pesan) pesan.textContent = "Semua kolom wajib diisi.";
        return;
    }

    if (username.toLowerCase() === "admin") {
        if (pesan) pesan.textContent = "Username tersebut tidak dapat digunakan.";
        return;
    }

    const akun = ambilAkun();

    if (akun.some(item => item.username === username)) {
        if (pesan) pesan.textContent = "Username sudah digunakan.";
        return;
    }

    akun.push({
        id: Date.now().toString(),
        nama,
        username,
        password
    });

    simpanAkun(akun);

    if (pesan) {
        pesan.textContent = "Registrasi berhasil. Silakan login.";
        pesan.style.color = "green";
    }

    document.getElementById("formRegistrasi")?.reset();

    setTimeout(() => {
        document.getElementById("bagianRegistrasi")?.classList.add("hidden");
        document.getElementById("bagianLogin")?.classList.remove("hidden");

        if (pesan) {
            pesan.textContent = "";
            pesan.style.color = "";
        }
    }, 1200);
}

/* =========================
   MASUK DASHBOARD
========================= */

function masukDashboard() {
    document.getElementById("halamanLogin")?.classList.add("hidden");
    document.getElementById("halamanDashboard")?.classList.remove("hidden");

    const namaPengguna = document.getElementById("namaPengguna");
    const rolePengguna = document.getElementById("rolePengguna");
    const avatarPengguna = document.getElementById("avatarPengguna");
    const namaSapaan = document.getElementById("namaSapaan");
    const roleTopbar = document.getElementById("roleTopbar");

    if (namaPengguna) namaPengguna.textContent = akunAktif.nama;
    if (rolePengguna) rolePengguna.textContent =
        akunAktif.role === "admin" ? "Administrator" : "Karyawan";
    if (avatarPengguna) avatarPengguna.textContent =
        akunAktif.nama.charAt(0).toUpperCase();
    if (namaSapaan) namaSapaan.textContent = akunAktif.nama;
    if (roleTopbar) roleTopbar.textContent =
        akunAktif.role === "admin" ? "Admin" : "Karyawan";

    document.querySelectorAll(".admin-only").forEach(elemen => {
        elemen.classList.toggle("hidden", akunAktif.role !== "admin");
    });

    isiPilihanKaryawan();
    perbaruiStatistik();
    tampilkanHasil();
    tampilkanHasilBerandaKaryawan();

    bukaHalaman("beranda");
}

/* =========================
   NAVIGASI HALAMAN
========================= */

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

    if (halaman) {
        halaman.classList.add("active-section");
    }

    document.querySelectorAll(".menu-item").forEach(menu => {
        menu.classList.toggle(
            "active",
            menu.dataset.page === namaHalaman
        );
    });

    const judul = document.getElementById("judulHalaman");

    const daftarJudul = {
        beranda: "Beranda",
        penilaian: "Input Penilaian",
        hasil: "Hasil Penilaian",
        tentang: "Tentang Sistem"
    };

    if (judul) {
        judul.textContent = daftarJudul[namaHalaman] || "KinerjaKu";
    }

    if (namaHalaman === "beranda" && akunAktif?.role === "karyawan") {
        tampilkanHasilBerandaKaryawan();
    }

    if (namaHalaman === "hasil") {
        tampilkanHasil();
    }
}

/* =========================
   PILIH KARYAWAN - BUBBLE
   DENGAN TOMBOL HAPUS (X)
========================= */

function isiPilihanKaryawan() {
    const wadah = document.getElementById("daftarKaryawan");
    const inputAkun = document.getElementById("akunKaryawan");

    if (!wadah) return;

    wadah.innerHTML = "";

    const akun = ambilAkun();

    if (akun.length === 0) {
        wadah.innerHTML = `
            <p class="teks-kosong">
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
        tombolHapus.title = "Hapus akun karyawan";

        bubble.appendChild(nama);
        bubble.appendChild(tombolHapus);

        bubble.addEventListener("click", event => {
            if (event.target.closest(".hapus-karyawan")) return;

            wadah.querySelectorAll(".employee-bubble").forEach(item => {
                item.classList.remove("selected");
            });

            bubble.classList.add("selected");

            if (inputAkun) {
                inputAkun.value = karyawan.username;
            }
        });

        tombolHapus.addEventListener("click", event => {
            event.stopPropagation();
            hapusKaryawan(karyawan.username, karyawan.nama);
        });

        wadah.appendChild(bubble);
    });
}

function hapusKaryawan(username, nama) {
    const yakin = confirm(
        `Hapus akun ${nama} beserta seluruh hasil penilaiannya?`
    );

    if (!yakin) return;

    const akunBaru = ambilAkun().filter(item =>
        item.username !== username
    );

    const hasilBaru = ambilHasil().filter(item =>
        item.username !== username
    );

    simpanAkun(akunBaru);
    simpanHasil(hasilBaru);

    const inputAkun = document.getElementById("akunKaryawan");

    if (inputAkun && inputAkun.value === username) {
        inputAkun.value = "";
    }

    isiPilihanKaryawan();
    perbaruiStatistik();
    tampilkanHasil();

    tampilkanNotifikasi(`Akun ${nama} berhasil dihapus.`);
}

/* =========================
   FUZZY MEMBERSHIP FUNCTION
========================= */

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

/* =========================
   PERHITUNGAN MAMDANI
========================= */

function hitungMamdani(disiplin, produktivitas, tanggungJawab) {
    const nilaiInput = [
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

    let aturan = [];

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

                aturan.push({
                    alpha,
                    keluaran
                });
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

    const nilaiAkhir = penyebut === 0 ? 0 : pembilang / penyebut;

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

/* =========================
   PROSES PENILAIAN ADMIN
========================= */

function prosesPenilaian(event) {
    event.preventDefault();

    if (akunAktif?.role !== "admin") return;

    const username = document.getElementById("akunKaryawan")?.value;

    const disiplin = Number(document.getElementById("disiplin")?.value);
    const produktivitas = Number(
        document.getElementById("produktivitas")?.value
    );
    const tanggungJawab = Number(
        document.getElementById("tanggungJawab")?.value
    );

    const pesan = document.getElementById("pesanPenilaian");

    if (!username) {
        if (pesan) pesan.textContent = "Pilih karyawan terlebih dahulu.";
        return;
    }

    const semuaNilai = [disiplin, produktivitas, tanggungJawab];

    if (semuaNilai.some(nilai =>
        !Number.isFinite(nilai) || nilai < 0 || nilai > 100
    )) {
        if (pesan) {
            pesan.textContent = "Masukkan semua nilai antara 0 sampai 100.";
        }
        return;
    }

    const karyawan = ambilAkun().find(item =>
        item.username === username
    );

    if (!karyawan) {
        if (pesan) pesan.textContent = "Akun karyawan tidak ditemukan.";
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

    document.getElementById("formPenilaian")?.reset();

    const inputAkun = document.getElementById("akunKaryawan");
    if (inputAkun) inputAkun.value = "";

    document.querySelectorAll(".employee-bubble").forEach(bubble => {
        bubble.classList.remove("selected");
    });

    if (pesan) pesan.textContent = "";

    perbaruiStatistik();
    tampilkanHasil();
    tampilkanHasilBerandaKaryawan();

    tampilkanNotifikasi("Penilaian berhasil disimpan.");
}

/* =========================
   KARTU HASIL PENILAIAN
========================= */

function buatKartuHasil(item) {
    const kartu = document.createElement("div");
    kartu.className = "hasil-card";

    const warnaKategori = {
        Buruk: "buruk",
        Cukup: "cukup",
        Baik: "baik"
    };

    kartu.innerHTML = `
        <div class="hasil-card-header">
            <div>
                <h3 class="hasil-nama"></h3>
                <p class="hasil-waktu"></p>
            </div>
            <span class="hasil-kategori ${warnaKategori[item.kategori] || ""}"></span>
        </div>

        <div class="hasil-nilai-akhir">
            <span>Nilai Akhir</span>
            <strong></strong>
        </div>

        <div class="hasil-rincian">
            <div>
                <span>Kedisiplinan</span>
                <strong class="nilai-disiplin"></strong>
            </div>
            <div>
                <span>Produktivitas</span>
                <strong class="nilai-produktivitas"></strong>
            </div>
            <div>
                <span>Tanggung Jawab</span>
                <strong class="nilai-tanggung-jawab"></strong>
            </div>
        </div>
    `;

    kartu.querySelector(".hasil-nama").textContent = item.nama;
    kartu.querySelector(".hasil-waktu").textContent =
        `${formatTanggal(item.tanggal)} • ${formatJam(item)} WIB`;

    kartu.querySelector(".hasil-kategori").textContent = item.kategori;
    kartu.querySelector(".hasil-nilai-akhir").querySelector("strong").textContent =
        item.nilaiAkhir;

    kartu.querySelector(".nilai-disiplin").textContent = item.disiplin;
    kartu.querySelector(".nilai-produktivitas").textContent =
        item.produktivitas;
    kartu.querySelector(".nilai-tanggung-jawab").textContent =
        item.tanggungJawab;

    return kartu;
}

/* =========================
   TAMPILKAN HASIL
========================= */

function tampilkanHasil() {
    const wadah = document.getElementById("hasilPenilaian");

    if (!wadah) return;

    wadah.innerHTML = "";

    let hasil = ambilHasil();

    if (akunAktif?.role === "karyawan") {
        hasil = hasil.filter(item =>
            item.username === akunAktif.username
        );
    }

    hasil.sort((a, b) =>
        new Date(b.tanggal || 0) - new Date(a.tanggal || 0)
    );

    if (hasil.length === 0) {
        wadah.innerHTML = `
            <div class="hasil-kosong">
                <p>Belum ada hasil penilaian.</p>
            </div>
        `;
        return;
    }

    hasil.forEach(item => {
        wadah.appendChild(buatKartuHasil(item));
    });
}

/* =========================
   HASIL LANGSUNG DI BERANDA
   KHUSUS KARYAWAN
========================= */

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

    const hasil = ambilHasil()
        .filter(item => item.username === akunAktif.username)
        .sort((a, b) =>
            new Date(b.tanggal || 0) - new Date(a.tanggal || 0)
        );

    wadah.innerHTML = `
        <div class="hasil-beranda-heading">
            <h2>Hasil Penilaian Saya</h2>
            <p>Berikut adalah hasil penilaian kinerja terbaru Anda.</p>
        </div>
    `;

    if (hasil.length === 0) {
        const kosong = document.createElement("div");
        kosong.className = "hasil-kosong";
        kosong.innerHTML = `
            <p>Belum ada penilaian untuk akun Anda.</p>
            <span>Hasil penilaian akan muncul di sini setelah Admin melakukan penilaian.</span>
        `;

        wadah.appendChild(kosong);
        return;
    }

    wadah.appendChild(buatKartuHasil(hasil[0]));
}

/* =========================
   STATISTIK ADMIN
========================= */

function perbaruiStatistik() {
    if (akunAktif?.role !== "admin") return;

    const akun = ambilAkun();
    const hasil = ambilHasil();

    const jumlahBuruk = hasil.filter(item =>
        item.kategori === "Buruk"
    ).length;

    const jumlahCukup = hasil.filter(item =>
        item.kategori === "Cukup"
    ).length;

    const jumlahBaik = hasil.filter(item =>
        item.kategori === "Baik"
    ).length;

    const elemen = {
        totalKaryawan: akun.length,
        totalPenilaian: hasil.length,
        totalBaik: jumlahBaik,
        jumlahBuruk,
        jumlahCukup,
        jumlahBaik
    };

    Object.entries(elemen).forEach(([id, nilai]) => {
        const target = document.getElementById(id);
        if (target) target.textContent = nilai;
    });
}

/* =========================
   LOGOUT
========================= */

function bukaModalLogout() {
    document.getElementById("modalLogout")?.classList.remove("hidden");
}

function tutupModalLogout() {
    document.getElementById("modalLogout")?.classList.add("hidden");
}

function prosesLogout() {
    sessionStorage.removeItem(KEY_SESSION);
    akunAktif = null;
    roleAktif = "admin";

    tutupModalLogout();

    document.getElementById("halamanDashboard")?.classList.add("hidden");
    document.getElementById("halamanLogin")?.classList.remove("hidden");

    document.getElementById("formLogin")?.reset();
    document.getElementById("formRegistrasi")?.reset();

    document.getElementById("bagianRegistrasi")?.classList.add("hidden");
    document.getElementById("bagianLogin")?.classList.remove("hidden");

    document.querySelectorAll(".admin-only").forEach(elemen => {
        elemen.classList.remove("hidden");
    });

    pilihRole("admin");
}

/* =========================
   EVENT LISTENER
========================= */

function pasangEvent() {
    document.querySelectorAll(".role-option").forEach(tombol => {
        tombol.addEventListener("click", () => {
            pilihRole(tombol.dataset.role);
        });
    });

    document.getElementById("formLogin")?.addEventListener(
        "submit",
        prosesLogin
    );

    document.getElementById("formRegistrasi")?.addEventListener(
        "submit",
        prosesRegistrasi
    );

    document.getElementById("linkDaftar")?.addEventListener("click", event => {
        event.preventDefault();
        document.getElementById("bagianLogin")?.classList.add("hidden");
        document.getElementById("bagianRegistrasi")?.classList.remove("hidden");
    });

    document.getElementById("tautanDaftar")?.addEventListener("click", event => {
        event.preventDefault();
        document.getElementById("bagianLogin")?.classList.add("hidden");
        document.getElementById("bagianRegistrasi")?.classList.remove("hidden");
    });

    document.getElementById("linkLogin")?.addEventListener("click", event => {
        event.preventDefault();
        document.getElementById("bagianRegistrasi")?.classList.add("hidden");
        document.getElementById("bagianLogin")?.classList.remove("hidden");
    });

    document.querySelector(".sidebar-menu")?.addEventListener("click", event => {
        const menu = event.target.closest(".menu-item");

        if (!menu) return;

        event.preventDefault();
        bukaHalaman(menu.dataset.page);
    });

    document.getElementById("formPenilaian")?.addEventListener(
        "submit",
        prosesPenilaian
    );

    document.getElementById("tombolLogout")?.addEventListener(
        "click",
        bukaModalLogout
    );

    document.getElementById("batalLogout")?.addEventListener(
        "click",
        tutupModalLogout
    );

    document.getElementById("konfirmasiLogout")?.addEventListener(
        "click",
        prosesLogout
    );

    document.getElementById("modalLogout")?.addEventListener("click", event => {
        if (event.target.id === "modalLogout") {
            tutupModalLogout();
        }
    });
}

/* =========================
   INISIALISASI APLIKASI
========================= */

function mulaiKinerjaKu() {
    pasangEvent();

    const session = ambilSession();

    if (session && session.username) {
        if (session.role === "admin" && session.username === "admin") {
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

    document.getElementById("halamanLogin")?.classList.remove("hidden");
    document.getElementById("halamanDashboard")?.classList.add("hidden");

    pilihRole("admin");
}

mulaiKinerjaKu();
