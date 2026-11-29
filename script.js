
// ==========================================
// KONFIGURASI AKUN ADMIN
// ==========================================

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "12345";

const KEY_AKUN = "akunKinerjaKu";
const KEY_PENILAIAN = "dataPenilaianKinerjaKu";
const KEY_SESSION = "penggunaAktif";

// ==========================================
// PENYIMPANAN DATA
// ==========================================

function ambilData(key) {
    return JSON.parse(localStorage.getItem(key)) || [];
}

function simpanData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function ambilAkun() {
    return ambilData(KEY_AKUN);
}

function ambilPenilaian() {
    return ambilData(KEY_PENILAIAN);
}

function penggunaSekarang() {
    return JSON.parse(sessionStorage.getItem(KEY_SESSION));
}

// ==========================================
// FUNGSI FUZZY MAMDANI
// ==========================================

// Fungsi keanggotaan RENDAH
function rendah(x) {
    if (x <= 30) return 1;
    if (x >= 50) return 0;
    return (50 - x) / 20;
}

// Fungsi keanggotaan SEDANG
function sedang(x) {
    if (x <= 30 || x >= 70) return 0;
    if (x <= 50) return (x - 30) / 20;
    return (70 - x) / 20;
}

// Fungsi keanggotaan TINGGI
function tinggi(x) {
    if (x <= 50) return 0;
    if (x >= 70) return 1;
    return (x - 50) / 20;
}

// Mendapatkan derajat keanggotaan
function fuzzifikasi(nilai) {
    return {
        rendah: rendah(nilai),
        sedang: sedang(nilai),
        tinggi: tinggi(nilai)
    };
}

// Fungsi keanggotaan output Buruk
function outputBuruk(x) {
    if (x <= 30) return 1;
    if (x >= 50) return 0;
    return (50 - x) / 20;
}

// Fungsi keanggotaan output Cukup
function outputCukup(x) {
    if (x <= 30 || x >= 70) return 0;
    if (x <= 50) return (x - 30) / 20;
    return (70 - x) / 20;
}

// Fungsi keanggotaan output Baik
function outputBaik(x) {
    if (x <= 50) return 0;
    if (x >= 70) return 1;
    return (x - 50) / 20;
}

// ==========================================
// ATURAN FUZZY (27 RULE)
// ==========================================

const labelFuzzy = ["rendah", "sedang", "tinggi"];

function tentukanOutput(a, b, c) {
    const jumlah =
        labelFuzzy.indexOf(a) +
        labelFuzzy.indexOf(b) +
        labelFuzzy.indexOf(c);

    if (jumlah <= 2) return "buruk";
    if (jumlah <= 4) return "cukup";
    return "baik";
}

// ==========================================
// PERHITUNGAN MAMDANI
// ==========================================

function hitungKinerja(disiplin, produktivitas, tanggungJawab) {

    const fDisiplin = fuzzifikasi(disiplin);
    const fProduktivitas = fuzzifikasi(produktivitas);
    const fTanggungJawab = fuzzifikasi(tanggungJawab);

    const hasilAgregasi = {
        buruk: 0,
        cukup: 0,
        baik: 0
    };

    let aturanAktif = 0;

    // Membuat 27 aturan secara otomatis
    for (const a of labelFuzzy) {
        for (const b of labelFuzzy) {
            for (const c of labelFuzzy) {

                // Operator AND menggunakan MIN
                const alpha = Math.min(
                    fDisiplin[a],
                    fProduktivitas[b],
                    fTanggungJawab[c]
                );

                if (alpha > 0) {
                    aturanAktif++;

                    const output = tentukanOutput(a, b, c);

                    // Agregasi menggunakan MAX
                    hasilAgregasi[output] = Math.max(
                        hasilAgregasi[output],
                        alpha
                    );
                }
            }
        }
    }

    // Defuzzifikasi menggunakan metode Centroid
    let pembilang = 0;
    let penyebut = 0;

    for (let x = 0; x <= 100; x += 0.5) {

        // Implikasi MIN dan agregasi MAX
        const muBuruk = Math.min(
            hasilAgregasi.buruk,
            outputBuruk(x)
        );

        const muCukup = Math.min(
            hasilAgregasi.cukup,
            outputCukup(x)
        );

        const muBaik = Math.min(
            hasilAgregasi.baik,
            outputBaik(x)
        );

        const muGabungan = Math.max(
            muBuruk,
            muCukup,
            muBaik
        );

        pembilang += x * muGabungan;
        penyebut += muGabungan;
    }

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
        kategori: kategori,
        aturanAktif: aturanAktif
    };
}

// ==========================================
// ELEMEN HTML
// ==========================================

const halamanLogin = document.getElementById("halamanLogin");
const halamanDashboard = document.getElementById("halamanDashboard");

const formLogin = document.getElementById("formLogin");
const formRegistrasi = document.getElementById("formRegistrasi");
const formPenilaian = document.getElementById("formPenilaian");

const bagianLogin = document.getElementById("bagianLogin");
const bagianRegistrasi = document.getElementById("bagianRegistrasi");

const pesanLogin = document.getElementById("pesanLogin");
const pesanRegistrasi = document.getElementById("pesanRegistrasi");

const jenisLogin = document.getElementById("jenisLogin");
const informasiKategori = document.getElementById("informasiKategori");

const menuPenilaian = document.getElementById("menuPenilaian");
const menuPenilaianAdmin = document.getElementById("menuPenilaianAdmin");

const hasilPenilaian = document.getElementById("hasilPenilaian");

// ==========================================
// PINDAH LOGIN DAN REGISTRASI
// ==========================================

document.getElementById("linkDaftar").addEventListener("click", function(e) {
    e.preventDefault();

    bagianLogin.classList.add("hidden");
    bagianRegistrasi.classList.remove("hidden");

    pesanLogin.textContent = "";
    pesanRegistrasi.textContent = "";
});

document.getElementById("linkLogin").addEventListener("click", function(e) {
    e.preventDefault();

    bagianRegistrasi.classList.add("hidden");
    bagianLogin.classList.remove("hidden");

    pesanLogin.textContent = "";
    pesanRegistrasi.textContent = "";
});

// ==========================================
// REGISTRASI KARYAWAN
// ==========================================

formRegistrasi.addEventListener("submit", function(e) {
    e.preventDefault();

    const nama = document.getElementById("namaDaftar").value.trim();
    const username = document.getElementById("usernameDaftar").value.trim().toLowerCase();
    const password = document.getElementById("passwordDaftar").value;
    const konfirmasi = document.getElementById("konfirmasiPassword").value;

    const akun = ambilAkun();

    if (!nama || !username || !password || !konfirmasi) {
        pesanRegistrasi.textContent = "Semua kolom wajib diisi.";
        pesanRegistrasi.style.color = "red";
        return;
    }

    if (!/^[a-z0-9_.-]{4,20}$/.test(username)) {
        pesanRegistrasi.textContent =
            "Username harus 4–20 karakter dan hanya boleh berisi huruf kecil, angka, titik, garis bawah, atau tanda hubung.";
        pesanRegistrasi.style.color = "red";
        return;
    }

    if (username === ADMIN_USERNAME) {
        pesanRegistrasi.textContent = "Username tersebut tidak dapat digunakan.";
        pesanRegistrasi.style.color = "red";
        return;
    }

    if (password.length < 6) {
        pesanRegistrasi.textContent =
            "Password minimal harus 6 karakter.";
        pesanRegistrasi.style.color = "red";
        return;
    }

    if (password !== konfirmasi) {
        pesanRegistrasi.textContent =
            "Konfirmasi password tidak sesuai.";
        pesanRegistrasi.style.color = "red";
        return;
    }

    const sudahAda = akun.some(user => user.username === username);

    if (sudahAda) {
        pesanRegistrasi.textContent =
            "Username sudah digunakan. Silakan gunakan username lain.";
        pesanRegistrasi.style.color = "red";
        return;
    }

    akun.push({
        nama: nama,
        username: username,
        password: password,
        role: "karyawan"
    });

    simpanData(KEY_AKUN, akun);

    pesanRegistrasi.textContent =
        "Registrasi berhasil! Silakan login.";
    pesanRegistrasi.style.color = "green";

    formRegistrasi.reset();

    setTimeout(function() {
        bagianRegistrasi.classList.add("hidden");
        bagianLogin.classList.remove("hidden");

        document.getElementById("usernameLogin").value = username;
        jenisLogin.value = "karyawan";

        pesanRegistrasi.textContent = "";
    }, 1200);
});

// ==========================================
// LOGIN
// ==========================================

formLogin.addEventListener("submit", function(e) {
    e.preventDefault();

    const role = jenisLogin.value;
    const username = document.getElementById("usernameLogin").value.trim().toLowerCase();
    const password = document.getElementById("passwordLogin").value;

    let pengguna = null;

    if (role === "admin") {

        if (
            username === ADMIN_USERNAME &&
            password === ADMIN_PASSWORD
        ) {
            pengguna = {
                nama: "Administrator",
                username: ADMIN_USERNAME,
                role: "admin"
            };
        }

    } else {

        const akun = ambilAkun();

        pengguna = akun.find(user =>
            user.username === username &&
            user.password === password &&
            user.role === "karyawan"
        );
    }

    if (!pengguna) {
        pesanLogin.textContent =
            "Username atau password salah.";
        pesanLogin.style.color = "red";
        return;
    }

    sessionStorage.setItem(KEY_SESSION, JSON.stringify({
        nama: pengguna.nama,
        username: pengguna.username,
        role: pengguna.role
    }));

    pesanLogin.textContent = "";
    formLogin.reset();

    tampilkanDashboard();
});

// ==========================================
// MENAMPILKAN KATEGORI KHUSUS ADMIN
// ==========================================

function tampilkanKategori() {

    const pengguna = penggunaSekarang();

    if (
        pengguna &&
        pengguna.role === "admin" &&
        !halamanDashboard.classList.contains("hidden")
    ) {
        informasiKategori.classList.remove("hidden");
    } else {
        informasiKategori.classList.add("hidden");
    }
}

// ==========================================
// DASHBOARD BERDASARKAN ROLE
// ==========================================

function tampilkanDashboard() {

    const pengguna = penggunaSekarang();

    if (!pengguna) {
        kembaliKeLogin();
        return;
    }

    halamanLogin.classList.add("hidden");
    halamanDashboard.classList.remove("hidden");

    document.getElementById("namaPengguna").textContent = pengguna.nama;
    document.getElementById("rolePengguna").textContent =
        pengguna.role === "admin" ? "Administrator" : "Karyawan";

    if (pengguna.role === "admin") {

        menuPenilaian.classList.remove("hidden");
        menuPenilaianAdmin.classList.remove("hidden");

        document.getElementById("judulSelamatDatang").textContent =
            "Selamat Datang, Admin!";

        document.getElementById("deskripsiSelamatDatang").textContent =
            "Kelola penilaian kinerja karyawan dan pantau hasil perhitungan menggunakan metode Fuzzy Mamdani.";

        document.getElementById("judulHasil").textContent =
            "Seluruh Hasil Penilaian";

        document.getElementById("deskripsiHasil").textContent =
            "Admin dapat melihat seluruh hasil penilaian karyawan.";

        perbaruiDaftarKaryawan();

    } else {

        menuPenilaian.classList.add("hidden");
        menuPenilaianAdmin.classList.add("hidden");

        document.getElementById("judulSelamatDatang").textContent =
            "Selamat Datang, " + pengguna.nama + "!";

        document.getElementById("deskripsiSelamatDatang").textContent =
            "Anda dapat melihat hasil penilaian kinerja milik Anda sendiri.";

        document.getElementById("judulHasil").textContent =
            "Hasil Penilaian Saya";

        document.getElementById("deskripsiHasil").textContent =
            "Berikut adalah hasil penilaian kinerja Anda.";

    }

    // Kategori baru ditampilkan setelah dashboard Admin terbuka
    tampilkanKategori();

    tampilkanHasilPenilaian();
}

// ==========================================
// DAFTAR KARYAWAN UNTUK ADMIN
// ==========================================

function perbaruiDaftarKaryawan() {

    const pilihan = document.getElementById("akunKaryawan");
    const akun = ambilAkun();

    pilihan.innerHTML =
        '<option value="">Pilih akun karyawan</option>';

    akun.forEach(user => {

        const option = document.createElement("option");

        option.value = user.username;
        option.textContent = user.nama + " (" + user.username + ")";

        pilihan.appendChild(option);
    });
}

// ==========================================
// FORM PENILAIAN KARYAWAN
// ==========================================

formPenilaian.addEventListener("submit", function(e) {
    e.preventDefault();

    const pengguna = penggunaSekarang();

    if (!pengguna || pengguna.role !== "admin") {
        alert("Hanya Admin yang dapat melakukan penilaian.");
        return;
    }

    const username = document.getElementById("akunKaryawan").value;

    const disiplin = Number(document.getElementById("disiplin").value);
    const produktivitas = Number(document.getElementById("produktivitas").value);
    const tanggungJawab = Number(document.getElementById("tanggungJawab").value);

    if (!username) {
        alert("Silakan pilih karyawan terlebih dahulu.");
        return;
    }

    const semuaNilai = [disiplin, produktivitas, tanggungJawab];

    if (semuaNilai.some(nilai =>
        !Number.isFinite(nilai) || nilai < 0 || nilai > 100
    )) {
        alert("Semua nilai harus berada di antara 0 sampai 100.");
        return;
    }

    const akun = ambilAkun();

    const karyawan = akun.find(user =>
        user.username === username
    );

    if (!karyawan) {
        alert("Data karyawan tidak ditemukan.");
        return;
    }

    const hasil = hitungKinerja(
        disiplin,
        produktivitas,
        tanggungJawab
    );

    const dataPenilaian = ambilPenilaian();

    dataPenilaian.push({
        id: Date.now(),
        username: karyawan.username,
        nama: karyawan.nama,
        disiplin: disiplin,
        produktivitas: produktivitas,
        tanggungJawab: tanggungJawab,
        nilaiAkhir: hasil.nilaiAkhir,
        kategori: hasil.kategori,
        aturanAktif: hasil.aturanAktif,
        tanggal: new Date().toLocaleString("id-ID")
    });

    simpanData(KEY_PENILAIAN, dataPenilaian);

    alert(
        "Penilaian berhasil!\n\n" +
        "Nama: " + karyawan.nama + "\n" +
        "Nilai Akhir: " + hasil.nilaiAkhir + "\n" +
        "Kategori: " + hasil.kategori
    );

    formPenilaian.reset();

    tampilkanHasilPenilaian();
});

// ==========================================
// MENAMPILKAN HASIL PENILAIAN
// ==========================================

function tampilkanHasilPenilaian() {

    const pengguna = penggunaSekarang();

    if (!pengguna) return;

    const semuaData = ambilPenilaian();

    let dataTampil;

    if (pengguna.role === "admin") {

        dataTampil = semuaData;

    } else {

        dataTampil = semuaData.filter(data =>
            data.username === pengguna.username
        );
    }

    hasilPenilaian.innerHTML = "";

    if (dataTampil.length === 0) {

        hasilPenilaian.innerHTML =
            '<div class="empty-state">Belum ada data penilaian.</div>';

        return;
    }

    // Data terbaru ditampilkan lebih dahulu
    dataTampil.reverse().forEach(data => {

        const kartu = document.createElement("div");
        kartu.className = "result-card";

        const kategoriClass =
            data.kategori === "Buruk"
                ? "badge-buruk"
                : data.kategori === "Cukup"
                    ? "badge-cukup"
                    : "badge-baik";

        const bagianAtas = document.createElement("div");
        bagianAtas.className = "result-top";

        const identitas = document.createElement("div");

        const nama = document.createElement("h3");
        nama.textContent = data.nama;

        const tanggal = document.createElement("p");
        tanggal.className = "result-date";
        tanggal.textContent = data.tanggal;

        identitas.appendChild(nama);
        identitas.appendChild(tanggal);

        const kategori = document.createElement("span");
        kategori.className = "result-category " + kategoriClass;
        kategori.textContent = data.kategori;

        bagianAtas.appendChild(identitas);
        bagianAtas.appendChild(kategori);

        const nilai = document.createElement("div");
        nilai.className = "result-values";

        const daftarNilai = [
            ["Kedisiplinan", data.disiplin],
            ["Produktivitas", data.produktivitas],
            ["Tanggung Jawab", data.tanggungJawab],
            ["Nilai Akhir", data.nilaiAkhir]
        ];

        daftarNilai.forEach(item => {

            const kotak = document.createElement("div");
            kotak.className = "result-value";

            const label = document.createElement("span");
            label.textContent = item[0];

            const angka = document.createElement("strong");
            angka.textContent = item[1];

            kotak.appendChild(label);
            kotak.appendChild(angka);

            nilai.appendChild(kotak);
        });

        kartu.appendChild(bagianAtas);
        kartu.appendChild(nilai);

        hasilPenilaian.appendChild(kartu);
    });
}

// ==========================================
// LOGOUT
// ==========================================

document.getElementById("tombolLogout").addEventListener("click", function() {

    sessionStorage.removeItem(KEY_SESSION);

    formLogin.reset();
    formRegistrasi.reset();
    formPenilaian.reset();

    informasiKategori.classList.add("hidden");

    halamanDashboard.classList.add("hidden");
    halamanLogin.classList.remove("hidden");

    bagianRegistrasi.classList.add("hidden");
    bagianLogin.classList.remove("hidden");

    pesanLogin.textContent = "";
    pesanRegistrasi.textContent = "";

    window.scrollTo(0, 0);
});

// ==========================================
// KEMBALI KE LOGIN
// ==========================================

function kembaliKeLogin() {

    sessionStorage.removeItem(KEY_SESSION);

    halamanDashboard.classList.add("hidden");
    halamanLogin.classList.remove("hidden");

    informasiKategori.classList.add("hidden");
}

// ==========================================
// CEK LOGIN SAAT HALAMAN DIBUKA
// ==========================================

document.addEventListener("DOMContentLoaded", function() {

    const pengguna = penggunaSekarang();

    if (pengguna) {
        tampilkanDashboard();
    } else {
        halamanDashboard.classList.add("hidden");
        halamanLogin.classList.remove("hidden");
        informasiKategori.classList.add("hidden");
    }
});
