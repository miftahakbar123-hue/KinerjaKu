
/* =========================================
   KINERJAKU - JAVASCRIPT
   LOGIN, REGISTRASI, DAN FUZZY MAMDANI
========================================= */


/* =========================================
   1. PENGATURAN AKUN DAN PENYIMPANAN
========================================= */

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "12345";

const KUNCI_AKUN = "akunKinerjaKu";
const KUNCI_PENILAIAN = "dataPenilaianKinerjaKu";
const KUNCI_SESSION = "penggunaAktif";

function ambilData(kunci) {
    try {
        return JSON.parse(localStorage.getItem(kunci)) || [];
    } catch (error) {
        return [];
    }
}

function simpanData(kunci, data) {
    localStorage.setItem(kunci, JSON.stringify(data));
}

function ambilAkun() {
    return ambilData(KUNCI_AKUN);
}

function ambilPenilaian() {
    return ambilData(KUNCI_PENILAIAN);
}

function ambilPenggunaAktif() {
    try {
        return JSON.parse(sessionStorage.getItem(KUNCI_SESSION));
    } catch (error) {
        return null;
    }
}


/* =========================================
   2. MENGAMBIL ELEMEN HTML
========================================= */

const halamanLogin = document.getElementById("halamanLogin");
const halamanDashboard = document.getElementById("halamanDashboard");

const formLogin = document.getElementById("formLogin");
const formRegistrasi = document.getElementById("formRegistrasi");
const formPenilaian = document.getElementById("formPenilaian");

const bagianLogin = document.getElementById("bagianLogin");
const bagianRegistrasi = document.getElementById("bagianRegistrasi");

const jenisLogin = document.getElementById("jenisLogin");

const pesanLogin = document.getElementById("pesanLogin");
const pesanRegistrasi = document.getElementById("pesanRegistrasi");

const informasiKategori = document.getElementById("informasiKategori");
const menuPenilaianAdmin = document.getElementById("menuPenilaianAdmin");
const menuPenilaian = document.getElementById("menuPenilaian");

const hasilPenilaian = document.getElementById("hasilPenilaian");

const namaPengguna = document.getElementById("namaPengguna");
const rolePengguna = document.getElementById("rolePengguna");

const akunKaryawan = document.getElementById("akunKaryawan");


/* =========================================
   3. FUNGSI TAMPILAN LOGIN DAN DASHBOARD
========================================= */

function tampilkanLogin() {
    halamanLogin.classList.remove("hidden");
    halamanDashboard.classList.add("hidden");

    bagianLogin.classList.remove("hidden");
    bagianRegistrasi.classList.add("hidden");

    informasiKategori.classList.add("hidden");
    menuPenilaianAdmin.classList.add("hidden");

    formLogin.reset();
    pesanLogin.textContent = "";
}

function tampilkanKategori() {
    const pengguna = ambilPenggunaAktif();

    if (pengguna && pengguna.role === "admin") {
        informasiKategori.classList.remove("hidden");
    } else {
        informasiKategori.classList.add("hidden");
    }
}

function tampilkanDashboard() {
    const pengguna = ambilPenggunaAktif();

    if (!pengguna) {
        tampilkanLogin();
        return;
    }

    halamanLogin.classList.add("hidden");
    halamanDashboard.classList.remove("hidden");

    namaPengguna.textContent = pengguna.nama;
    rolePengguna.textContent = pengguna.role;

    if (pengguna.role === "admin") {

        // Admin dapat melihat menu penilaian.
        menuPenilaian.classList.remove("hidden");
        menuPenilaianAdmin.classList.remove("hidden");

        document.getElementById("judulSelamatDatang").textContent =
            "Selamat Datang, Admin!";

        document.getElementById("deskripsiSelamatDatang").textContent =
            "Kelola data karyawan dan lakukan penilaian kinerja menggunakan metode Fuzzy Mamdani.";

        document.getElementById("judulHasil").textContent =
            "Seluruh Hasil Penilaian";

        document.getElementById("deskripsiHasil").textContent =
            "Admin dapat melihat seluruh hasil penilaian karyawan.";

        // Kategori hanya muncul untuk Admin setelah login.
        tampilkanKategori();

        perbaruiPilihanKaryawan();

    } else {

        // Karyawan tidak dapat melihat menu penilaian.
        menuPenilaian.classList.add("hidden");
        menuPenilaianAdmin.classList.add("hidden");

        // Karyawan tidak dapat melihat informasi kategori.
        informasiKategori.classList.add("hidden");

        document.getElementById("judulSelamatDatang").textContent =
            "Selamat Datang, " + pengguna.nama + "!";

        document.getElementById("deskripsiSelamatDatang").textContent =
            "Selamat datang di KinerjaKu. Kamu dapat melihat hasil penilaian kinerjamu.";

        document.getElementById("judulHasil").textContent =
            "Hasil Penilaian Saya";

        document.getElementById("deskripsiHasil").textContent =
            "Berikut merupakan hasil penilaian kinerja milikmu.";
    }

    tampilkanHasilPenilaian();
}


/* =========================================
   4. PINDAH LOGIN DAN REGISTRASI
========================================= */

document.getElementById("linkDaftar").addEventListener("click", function(event) {
    event.preventDefault();

    bagianLogin.classList.add("hidden");
    bagianRegistrasi.classList.remove("hidden");

    pesanRegistrasi.textContent = "";
});

document.getElementById("linkLogin").addEventListener("click", function(event) {
    event.preventDefault();

    bagianRegistrasi.classList.add("hidden");
    bagianLogin.classList.remove("hidden");

    pesanLogin.textContent = "";
});


/* =========================================
   5. REGISTRASI KARYAWAN
========================================= */

formRegistrasi.addEventListener("submit", function(event) {
    event.preventDefault();

    const nama = document.getElementById("namaDaftar").value.trim();
    const username = document.getElementById("usernameDaftar").value.trim().toLowerCase();
    const password = document.getElementById("passwordDaftar").value;
    const konfirmasi = document.getElementById("konfirmasiPassword").value;

    const daftarAkun = ambilAkun();

    if (!nama || !username || !password || !konfirmasi) {
        pesanRegistrasi.textContent = "Semua kolom harus diisi.";
        pesanRegistrasi.style.color = "#dc2626";
        return;
    }

    if (!/^[a-z0-9_.-]{4,20}$/.test(username)) {
        pesanRegistrasi.textContent =
            "Username harus 4–20 karakter dan hanya boleh menggunakan huruf kecil, angka, titik, garis bawah, atau tanda hubung.";
        pesanRegistrasi.style.color = "#dc2626";
        return;
    }

    if (username === ADMIN_USERNAME) {
        pesanRegistrasi.textContent = "Username tersebut tidak dapat digunakan.";
        pesanRegistrasi.style.color = "#dc2626";
        return;
    }

    if (password.length < 6) {
        pesanRegistrasi.textContent =
            "Password minimal harus 6 karakter.";
        pesanRegistrasi.style.color = "#dc2626";
        return;
    }

    if (password !== konfirmasi) {
        pesanRegistrasi.textContent =
            "Konfirmasi password tidak sama.";
        pesanRegistrasi.style.color = "#dc2626";
        return;
    }

    const usernameSudahAda = daftarAkun.some(function(akun) {
        return akun.username === username;
    });

    if (usernameSudahAda) {
        pesanRegistrasi.textContent =
            "Username sudah digunakan. Silakan gunakan username lain.";
        pesanRegistrasi.style.color = "#dc2626";
        return;
    }

    const akunBaru = {
        nama: nama,
        username: username,
        password: password,
        role: "karyawan"
    };

    daftarAkun.push(akunBaru);
    simpanData(KUNCI_AKUN, daftarAkun);

    pesanRegistrasi.textContent =
        "Registrasi berhasil! Silakan login menggunakan akun baru.";
    pesanRegistrasi.style.color = "#16a34a";

    formRegistrasi.reset();

    setTimeout(function() {
        bagianRegistrasi.classList.add("hidden");
        bagianLogin.classList.remove("hidden");

        document.getElementById("usernameLogin").value = username;
        jenisLogin.value = "karyawan";
        pesanLogin.textContent = "";
    }, 1200);
});


/* =========================================
   6. LOGIN ADMIN DAN KARYAWAN
========================================= */

formLogin.addEventListener("submit", function(event) {
    event.preventDefault();

    const role = jenisLogin.value;

    const username = document.getElementById("usernameLogin").value.trim().toLowerCase();
    const password = document.getElementById("passwordLogin").value;

    if (role === "admin") {

        if (
            username === ADMIN_USERNAME &&
            password === ADMIN_PASSWORD
        ) {
            const pengguna = {
                nama: "Administrator",
                username: ADMIN_USERNAME,
                role: "admin"
            };

            sessionStorage.setItem(
                KUNCI_SESSION,
                JSON.stringify(pengguna)
            );

            tampilkanDashboard();

        } else {
            pesanLogin.textContent =
                "Username atau password Admin salah.";
            pesanLogin.style.color = "#dc2626";
        }

    } else {

        const daftarAkun = ambilAkun();

        const akunDitemukan = daftarAkun.find(function(akun) {
            return (
                akun.username === username &&
                akun.password === password &&
                akun.role === "karyawan"
            );
        });

        if (akunDitemukan) {

            const pengguna = {
                nama: akunDitemukan.nama,
                username: akunDitemukan.username,
                role: "karyawan"
            };

            sessionStorage.setItem(
                KUNCI_SESSION,
                JSON.stringify(pengguna)
            );

            tampilkanDashboard();

        } else {
            pesanLogin.textContent =
                "Username atau password Karyawan salah.";
            pesanLogin.style.color = "#dc2626";
        }
    }
});


/* =========================================
   7. MENAMPILKAN PILIHAN KARYAWAN
========================================= */

function perbaruiPilihanKaryawan() {
    const daftarAkun = ambilAkun();

    akunKaryawan.innerHTML =
        '<option value="">Pilih akun karyawan</option>';

    daftarAkun.forEach(function(akun) {
        const pilihan = document.createElement("option");

        pilihan.value = akun.username;
        pilihan.textContent = akun.nama + " (" + akun.username + ")";

        akunKaryawan.appendChild(pilihan);
    });
}


/* =========================================
   8. FUNGSI FUZZY MAMDANI
========================================= */

// Fungsi keanggotaan rendah.
function rendah(nilai) {
    if (nilai <= 30) return 1;
    if (nilai >= 50) return 0;

    return (50 - nilai) / 20;
}

// Fungsi keanggotaan sedang.
function sedang(nilai) {
    if (nilai <= 30 || nilai >= 70) return 0;
    if (nilai <= 50) return (nilai - 30) / 20;

    return (70 - nilai) / 20;
}

// Fungsi keanggotaan tinggi.
function tinggi(nilai) {
    if (nilai <= 50) return 0;
    if (nilai >= 70) return 1;

    return (nilai - 50) / 20;
}

// Menghitung seluruh derajat keanggotaan input.
function keanggotaanInput(nilai) {
    return {
        rendah: rendah(nilai),
        sedang: sedang(nilai),
        tinggi: tinggi(nilai)
    };
}

// Fungsi output buruk.
function outputBuruk(nilai) {
    if (nilai <= 30) return 1;
    if (nilai >= 50) return 0;

    return (50 - nilai) / 20;
}

// Fungsi output cukup.
function outputCukup(nilai) {
    if (nilai <= 30 || nilai >= 70) return 0;
    if (nilai <= 50) return (nilai - 30) / 20;

    return (70 - nilai) / 20;
}

// Fungsi output baik.
function outputBaik(nilai) {
    if (nilai <= 50) return 0;
    if (nilai >= 70) return 1;

    return (nilai - 50) / 20;
}


/* =========================================
   9. PERHITUNGAN FUZZY MAMDANI
========================================= */

function hitungKinerja(disiplin, produktivitas, tanggungJawab) {

    const nilaiDisiplin = keanggotaanInput(disiplin);
    const nilaiProduktivitas = keanggotaanInput(produktivitas);
    const nilaiTanggungJawab = keanggotaanInput(tanggungJawab);

    const label = ["rendah", "sedang", "tinggi"];

    const output = {
        buruk: [],
        cukup: [],
        baik: []
    };

    let aturanAktif = 0;

    // Membuat 27 aturan fuzzy.
    for (let i = 0; i < label.length; i++) {
        for (let j = 0; j < label.length; j++) {
            for (let k = 0; k < label.length; k++) {

                const namaDisiplin = label[i];
                const namaProduktivitas = label[j];
                const namaTanggungJawab = label[k];

                // Operator AND menggunakan MIN.
                const alpha = Math.min(
                    nilaiDisiplin[namaDisiplin],
                    nilaiProduktivitas[namaProduktivitas],
                    nilaiTanggungJawab[namaTanggungJawab]
                );

                if (alpha > 0) {
                    aturanAktif++;
                }

                // Penentuan konsekuen aturan.
                const jumlah = i + j + k;

                let konsekuen;

                if (jumlah <= 2) {
                    konsekuen = "buruk";
                } else if (jumlah <= 4) {
                    konsekuen = "cukup";
                } else {
                    konsekuen = "baik";
                }

                output[konsekuen].push(alpha);
            }
        }
    }

    // Agregasi menggunakan MAX.
    function nilaiAgregasi(kategori) {
        if (output[kategori].length === 0) return 0;

        return Math.max(...output[kategori]);
    }

    const alphaBuruk = nilaiAgregasi("buruk");
    const alphaCukup = nilaiAgregasi("cukup");
    const alphaBaik = nilaiAgregasi("baik");

    // Defuzzifikasi menggunakan metode Centroid.
    let totalPembilang = 0;
    let totalPenyebut = 0;

    for (let x = 0; x <= 100; x += 0.5) {

        // Implikasi MIN dan agregasi MAX.
        const muBuruk = Math.min(alphaBuruk, outputBuruk(x));
        const muCukup = Math.min(alphaCukup, outputCukup(x));
        const muBaik = Math.min(alphaBaik, outputBaik(x));

        const muGabungan = Math.max(
            muBuruk,
            muCukup,
            muBaik
        );

        totalPembilang += x * muGabungan;
        totalPenyebut += muGabungan;
    }

    let nilaiAkhir = 0;

    if (totalPenyebut > 0) {
        nilaiAkhir = totalPembilang / totalPenyebut;
    }

    nilaiAkhir = Number(nilaiAkhir.toFixed(2));

    let kategori;

    if (nilaiAkhir < 40) {
        kategori = "Buruk";
    } else if (nilaiAkhir < 70) {
        kategori = "Cukup";
    } else {
        kategori = "Baik";
    }

    return {
        nilaiAkhir: nilaiAkhir,
        kategori: kategori,
        aturanAktif: aturanAktif
    };
}


/* =========================================
   10. FORM PENILAIAN ADMIN
========================================= */

formPenilaian.addEventListener("submit", function(event) {
    event.preventDefault();

    const pengguna = ambilPenggunaAktif();

    // Hanya Admin yang boleh melakukan penilaian.
    if (!pengguna || pengguna.role !== "admin") {
        alert("Hanya Admin yang dapat melakukan penilaian.");
        return;
    }

    const usernameKaryawan = akunKaryawan.value;

    const disiplin = Number(
        document.getElementById("disiplin").value
    );

    const produktivitas = Number(
        document.getElementById("produktivitas").value
    );

    const tanggungJawab = Number(
        document.getElementById("tanggungJawab").value
    );

    if (!usernameKaryawan) {
        alert("Silakan pilih karyawan terlebih dahulu.");
        return;
    }

    const semuaNilai = [
        disiplin,
        produktivitas,
        tanggungJawab
    ];

    const nilaiValid = semuaNilai.every(function(nilai) {
        return Number.isFinite(nilai) && nilai >= 0 && nilai <= 100;
    });

    if (!nilaiValid) {
        alert("Semua nilai harus berada antara 0 sampai 100.");
        return;
    }

    const daftarAkun = ambilAkun();

    const karyawan = daftarAkun.find(function(akun) {
        return akun.username === usernameKaryawan;
    });

    if (!karyawan) {
        alert("Akun karyawan tidak ditemukan.");
        return;
    }

    const hasil = hitungKinerja(
        disiplin,
        produktivitas,
        tanggungJawab
    );

    const daftarPenilaian = ambilPenilaian();

    const dataBaru = {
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
    };

    daftarPenilaian.push(dataBaru);

    simpanData(KUNCI_PENILAIAN, daftarPenilaian);

    alert(
        "Penilaian berhasil!\n" +
        "Nama: " + karyawan.nama + "\n" +
        "Nilai akhir: " + hasil.nilaiAkhir + "\n" +
        "Kategori: " + hasil.kategori
    );

    formPenilaian.reset();

    tampilkanHasilPenilaian();
});


/* =========================================
   11. MENAMPILKAN HASIL PENILAIAN
========================================= */

function tampilkanHasilPenilaian() {

    const pengguna = ambilPenggunaAktif();

    if (!pengguna) return;

    let daftarPenilaian = ambilPenilaian();

    // Admin melihat seluruh hasil.
    // Karyawan hanya melihat hasil miliknya.
    if (pengguna.role === "karyawan") {
        daftarPenilaian = daftarPenilaian.filter(function(data) {
            return data.username === pengguna.username;
        });
    }

    hasilPenilaian.innerHTML = "";

    if (daftarPenilaian.length === 0) {
        hasilPenilaian.innerHTML =
            '<div class="empty-state">Belum ada data penilaian.</div>';
        return;
    }

    // Data terbaru ditampilkan paling atas.
    daftarPenilaian.reverse();

    daftarPenilaian.forEach(function(data) {

        const kartu = document.createElement("div");
        kartu.className = "result-card";

        let kelasKategori = "badge-cukup";

        if (data.kategori === "Buruk") {
            kelasKategori = "badge-buruk";
        } else if (data.kategori === "Baik") {
            kelasKategori = "badge-baik";
        }

        const bagianNama = document.createElement("div");
        bagianNama.className = "result-top";

        const informasiNama = document.createElement("div");

        const nama = document.createElement("h3");
        nama.textContent = data.nama;

        const tanggal = document.createElement("p");
        tanggal.className = "result-date";
        tanggal.textContent = "Tanggal penilaian: " + data.tanggal;

        informasiNama.appendChild(nama);
        informasiNama.appendChild(tanggal);

        const kategori = document.createElement("span");
        kategori.className = "result-category " + kelasKategori;
        kategori.textContent = data.kategori;

        bagianNama.appendChild(informasiNama);
        bagianNama.appendChild(kategori);

        const bagianNilai = document.createElement("div");
        bagianNilai.className = "result-values";

        const daftarNilai = [
            ["Kedisiplinan", data.disiplin],
            ["Produktivitas", data.produktivitas],
            ["Tanggung Jawab", data.tanggungJawab],
            ["Nilai Akhir", data.nilaiAkhir]
        ];

        daftarNilai.forEach(function(item) {

            const kotak = document.createElement("div");
            kotak.className = "result-value";

            const label = document.createElement("span");
            label.textContent = item[0];

            const nilai = document.createElement("strong");
            nilai.textContent = item[1];

            kotak.appendChild(label);
            kotak.appendChild(nilai);

            bagianNilai.appendChild(kotak);
        });

        kartu.appendChild(bagianNama);
        kartu.appendChild(bagianNilai);

        hasilPenilaian.appendChild(kartu);
    });
}


/* =========================================
   12. LOGOUT
========================================= */

document.getElementById("tombolLogout").addEventListener("click", function() {

    const konfirmasi = confirm("Apakah kamu yakin ingin logout?");

    if (!konfirmasi) return;

    sessionStorage.removeItem(KUNCI_SESSION);

    informasiKategori.classList.add("hidden");
    menuPenilaianAdmin.classList.add("hidden");

    formLogin.reset();

    tampilkanLogin();
});


/* =========================================
   13. SAAT HALAMAN PERTAMA DIBUKA
========================================= */

document.addEventListener("DOMContentLoaded", function() {

    const pengguna = ambilPenggunaAktif();

    if (pengguna) {
        tampilkanDashboard();
    } else {
        tampilkanLogin();
    }

});
