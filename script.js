// ========================================
// KONFIGURASI DAN PENYIMPANAN DATA
// ========================================

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "12345";

const KEY_AKUN = "kinerjaku_akun";
const KEY_HASIL = "kinerjaku_hasil";
const KEY_SESSION = "kinerjaku_session";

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


// ========================================
// ELEMEN HTML
// ========================================

const halamanLogin = document.getElementById("halamanLogin");
const halamanDashboard = document.getElementById("halamanDashboard");

const formLogin = document.getElementById("formLogin");
const formRegistrasi = document.getElementById("formRegistrasi");
const formPenilaian = document.getElementById("formPenilaian");

const jenisLogin = document.getElementById("jenisLogin");

const bagianRegistrasi = document.getElementById("bagianRegistrasi");
const linkDaftar = document.getElementById("linkDaftar");
const linkLogin = document.getElementById("linkLogin");

const pesanLogin = document.getElementById("pesanLogin");
const pesanRegistrasi = document.getElementById("pesanRegistrasi");
const pesanPenilaian = document.getElementById("pesanPenilaian");


// ========================================
// PILIHAN ROLE LOGIN
// ========================================

document.querySelectorAll(".role-option").forEach(function(button) {
    button.addEventListener("click", function() {
        document.querySelectorAll(".role-option").forEach(function(item) {
            item.classList.remove("active");
        });

        button.classList.add("active");
        jenisLogin.value = button.dataset.role;

        pesanLogin.textContent = "";
    });
});


// ========================================
// TAMPILAN REGISTRASI
// ========================================

linkDaftar.addEventListener("click", function(e) {
    e.preventDefault();

    document.getElementById("bagianLogin").classList.add("hidden");
    bagianRegistrasi.classList.remove("hidden");
    pesanRegistrasi.textContent = "";
});

linkLogin.addEventListener("click", function(e) {
    e.preventDefault();

    bagianRegistrasi.classList.add("hidden");
    document.getElementById("bagianLogin").classList.remove("hidden");
    pesanLogin.textContent = "";
});


// ========================================
// REGISTRASI KARYAWAN
// ========================================

formRegistrasi.addEventListener("submit", function(e) {
    e.preventDefault();

    const nama = document.getElementById("namaDaftar").value.trim();
    const username = document.getElementById("usernameDaftar")
        .value.trim().toLowerCase();

    const password = document.getElementById("passwordDaftar").value;
    const konfirmasi = document.getElementById("konfirmasiPassword").value;

    const akun = ambilAkun();

    if (nama.length === 0 || username.length === 0 || password.length === 0) {
        pesanRegistrasi.textContent = "Semua data harus diisi.";
        return;
    }

    if (username === ADMIN_USERNAME) {
        pesanRegistrasi.textContent = "Username tidak dapat digunakan.";
        return;
    }

    if (password.length < 4) {
        pesanRegistrasi.textContent = "Password minimal 4 karakter.";
        return;
    }

    if (password !== konfirmasi) {
        pesanRegistrasi.textContent = "Konfirmasi password tidak sesuai.";
        return;
    }

    const sudahAda = akun.some(function(item) {
        return item.username === username;
    });

    if (sudahAda) {
        pesanRegistrasi.textContent = "Username sudah digunakan.";
        return;
    }

    akun.push({
        nama: nama,
        username: username,
        password: password
    });

    simpanAkun(akun);

    formRegistrasi.reset();

    pesanRegistrasi.style.color = "#209660";
    pesanRegistrasi.textContent = "Pendaftaran berhasil. Silakan login.";

    setTimeout(function() {
        bagianRegistrasi.classList.add("hidden");
        document.getElementById("bagianLogin").classList.remove("hidden");

        document.querySelectorAll(".role-option").forEach(function(item) {
            item.classList.remove("active");
        });

        document.querySelector('[data-role="karyawan"]').classList.add("active");
        jenisLogin.value = "karyawan";

        pesanLogin.style.color = "#209660";
        pesanLogin.textContent = "Akun berhasil dibuat. Silakan masuk.";
    }, 900);
});


// ========================================
// LOGIN ADMIN DAN KARYAWAN
// ========================================

formLogin.addEventListener("submit", function(e) {
    e.preventDefault();

    const role = jenisLogin.value;

    const username = document.getElementById("username")
        .value.trim().toLowerCase();

    const password = document.getElementById("password").value;

    let pengguna = null;

    if (role === "admin") {

        if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
            pengguna = {
                nama: "Administrator",
                username: ADMIN_USERNAME,
                role: "admin"
            };
        }

    } else {

        const akun = ambilAkun();

        const ditemukan = akun.find(function(item) {
            return item.username === username &&
                   item.password === password;
        });

        if (ditemukan) {
            pengguna = {
                nama: ditemukan.nama,
                username: ditemukan.username,
                role: "karyawan"
            };
        }
    }

    if (!pengguna) {
        pesanLogin.style.color = "#dc4141";
        pesanLogin.textContent = "Username atau password tidak sesuai.";
        return;
    }

    sessionStorage.setItem(KEY_SESSION, JSON.stringify(pengguna));

    formLogin.reset();
    pesanLogin.textContent = "";

    tampilkanDashboard();
});


// ========================================
// TAMPILKAN DASHBOARD SESUAI ROLE
// ========================================

function tampilkanDashboard() {

    const pengguna = JSON.parse(sessionStorage.getItem(KEY_SESSION));

    if (!pengguna) return;

    halamanLogin.classList.add("hidden");
    halamanDashboard.classList.remove("hidden");

    document.getElementById("namaPengguna").textContent = pengguna.nama;
    document.getElementById("rolePengguna").textContent =
        pengguna.role === "admin" ? "Administrator" : "Karyawan";

    document.getElementById("judulSelamatDatang").textContent =
        "Halo, " + pengguna.nama + "!";

    if (pengguna.role === "admin") {
        document.getElementById("deskripsiSelamatDatang").textContent =
            "Kelola penilaian dan pantau kinerja seluruh karyawan.";

        document.querySelectorAll(".admin-only").forEach(function(item) {
            item.classList.remove("hidden");
        });

    } else {
        document.getElementById("deskripsiSelamatDatang").textContent =
            "Selamat datang. Lihat hasil penilaian kinerja Anda.";

        document.querySelectorAll(".admin-only").forEach(function(item) {
            item.classList.add("hidden");
        });
    }

    perbaruiStatistik();
    perbaruiPilihanKaryawan();
    tampilkanHasil();
    pindahHalaman("beranda");
}


// ========================================
// NAVIGASI DASHBOARD
// ========================================

document.querySelectorAll(".menu-link").forEach(function(link) {

    link.addEventListener("click", function(e) {
        e.preventDefault();

        const target = link.dataset.target;

        const pengguna = JSON.parse(sessionStorage.getItem(KEY_SESSION));

        if (!pengguna) return;

        if (
            pengguna.role !== "admin" &&
            (target === "penilaian" || target === "tentang")
        ) {
            return;
        }

        pindahHalaman(target);
    });
});


function pindahHalaman(target) {

    document.querySelectorAll(".content-section").forEach(function(section) {
        section.classList.add("hidden");
    });

    const halaman = document.getElementById(target);

    if (halaman) {
        halaman.classList.remove("hidden");
    }

    document.querySelectorAll(".menu-link").forEach(function(link) {
        link.classList.remove("active");

        if (link.dataset.target === target) {
            link.classList.add("active");
        }
    });

    const judul = {
        beranda: "Dashboard",
        penilaian: "Input Penilaian",
        hasil: "Hasil Penilaian",
        tentang: "Tentang Sistem"
    };

    document.getElementById("judulHalaman").textContent =
        judul[target] || "Dashboard";

    if (target === "hasil") {
        tampilkanHasil();
    }
}


// ========================================
// FUNGSI FUZZY MAMDANI
// ========================================

// Fungsi keanggotaan input:
// Rendah, Sedang, Tinggi

function keanggotaanInput(x) {

    let rendah = 0;
    let sedang = 0;
    let tinggi = 0;

    if (x <= 30) {
        rendah = 1;
    } else if (x < 50) {
        rendah = (50 - x) / 20;
    }

    if (x > 30 && x <= 50) {
        sedang = (x - 30) / 20;
    } else if (x > 50 && x < 70) {
        sedang = (70 - x) / 20;
    }

    if (x > 50 && x < 70) {
        tinggi = (x - 50) / 20;
    } else if (x >= 70) {
        tinggi = 1;
    }

    return {
        rendah: rendah,
        sedang: sedang,
        tinggi: tinggi
    };
}


// Fungsi keanggotaan output BURUK

function outputBuruk(z) {

    if (z <= 30) return 1;
    if (z < 50) return (50 - z) / 20;

    return 0;
}


// Fungsi keanggotaan output CUKUP

function outputCukup(z) {

    if (z <= 30 || z >= 70) return 0;

    if (z <= 50) {
        return (z - 30) / 20;
    }

    return (70 - z) / 20;
}


// Fungsi keanggotaan output BAIK

function outputBaik(z) {

    if (z <= 50) return 0;
    if (z < 70) return (z - 50) / 20;

    return 1;
}


// ========================================
// PROSES PERHITUNGAN MAMDANI
// ========================================

function hitungKinerja(disiplin, produktivitas, tanggungJawab) {

    const nilaiDisiplin = keanggotaanInput(disiplin);
    const nilaiProduktivitas = keanggotaanInput(produktivitas);
    const nilaiTanggungJawab = keanggotaanInput(tanggungJawab);

    const label = ["rendah", "sedang", "tinggi"];

    const aturanAktif = [];

    let alphaBuruk = 0;
    let alphaCukup = 0;
    let alphaBaik = 0;

    // Membentuk 27 aturan fuzzy

    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            for (let k = 0; k < 3; k++) {

                const namaDisiplin = label[i];
                const namaProduktivitas = label[j];
                const namaTanggungJawab = label[k];

                const a = nilaiDisiplin[namaDisiplin];
                const b = nilaiProduktivitas[namaProduktivitas];
                const c = nilaiTanggungJawab[namaTanggungJawab];

                // Operator AND menggunakan MIN

                const alpha = Math.min(a, b, c);

                // Basis aturan berdasarkan kombinasi
                // rendah = 0, sedang = 1, tinggi = 2

                const jumlah = i + j + k;

                let hasilAturan;

                if (jumlah <= 2) {
                    hasilAturan = "Buruk";
                    alphaBuruk = Math.max(alphaBuruk, alpha);
                } else if (jumlah <= 4) {
                    hasilAturan = "Cukup";
                    alphaCukup = Math.max(alphaCukup, alpha);
                } else {
                    hasilAturan = "Baik";
                    alphaBaik = Math.max(alphaBaik, alpha);
                }

                if (alpha > 0) {
                    aturanAktif.push({
                        disiplin: namaDisiplin,
                        produktivitas: namaProduktivitas,
                        tanggungJawab: namaTanggungJawab,
                        alpha: alpha,
                        hasil: hasilAturan
                    });
                }
            }
        }
    }

    // Agregasi dan defuzzifikasi centroid

    let pembilang = 0;
    let penyebut = 0;

    for (let z = 0; z <= 100; z += 0.5) {

        const buruk = Math.min(alphaBuruk, outputBuruk(z));
        const cukup = Math.min(alphaCukup, outputCukup(z));
        const baik = Math.min(alphaBaik, outputBaik(z));

        // MAX untuk agregasi

        const hasilAgregasi = Math.max(buruk, cukup, baik);

        pembilang += z * hasilAgregasi;
        penyebut += hasilAgregasi;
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
        nilaiAkhir: nilaiAkhir,
        kategori: kategori,

        disiplin: disiplin,
        produktivitas: produktivitas,
        tanggungJawab: tanggungJawab,

        fuzzifikasi: {
            disiplin: nilaiDisiplin,
            produktivitas: nilaiProduktivitas,
            tanggungJawab: nilaiTanggungJawab
        },

        alphaBuruk: alphaBuruk,
        alphaCukup: alphaCukup,
        alphaBaik: alphaBaik,

        aturanAktif: aturanAktif,
        pembilang: pembilang,
        penyebut: penyebut
    };
}


// ========================================
// INPUT PENILAIAN OLEH ADMIN
// ========================================

formPenilaian.addEventListener("submit", function(e) {

    e.preventDefault();

    const username = document.getElementById("akunKaryawan").value;

    const disiplin = Number(document.getElementById("disiplin").value);
    const produktivitas = Number(document.getElementById("produktivitas").value);
    const tanggungJawab = Number(document.getElementById("tanggungJawab").value);

    const akun = ambilAkun();

    const karyawan = akun.find(function(item) {
        return item.username === username;
    });

    if (!karyawan) {
        pesanPenilaian.textContent = "Silakan pilih karyawan terlebih dahulu.";
        return;
    }

    const nilai = [disiplin, produktivitas, tanggungJawab];

    if (nilai.some(function(x) {
        return !Number.isFinite(x) || x < 0 || x > 100;
    })) {
        pesanPenilaian.textContent = "Nilai harus berada di antara 0 sampai 100.";
        return;
    }

    const hasil = hitungKinerja(
        disiplin,
        produktivitas,
        tanggungJawab
    );

    const dataHasil = ambilHasil();

    // Satu hasil penilaian terbaru per karyawan.
    const hasilLama = dataHasil.filter(function(item) {
        return item.username !== username;
    });

    hasilLama.push({
        nama: karyawan.nama,
        username: karyawan.username,
        disiplin: disiplin,
        produktivitas: produktivitas,
        tanggungJawab: tanggungJawab,
        nilaiAkhir: hasil.nilaiAkhir,
        kategori: hasil.kategori,
        detail: hasil,
        tanggal: new Date().toLocaleDateString("id-ID")
    });

    simpanHasil(hasilLama);

    formPenilaian.reset();

    pesanPenilaian.style.color = "#209660";
    pesanPenilaian.textContent =
        "Penilaian berhasil dihitung dan disimpan.";

    perbaruiStatistik();
    tampilkanHasil();
    perbaruiPilihanKaryawan();

    setTimeout(function() {
        pesanPenilaian.textContent = "";
        pindahHalaman("hasil");
    }, 900);
});


// ========================================
// PILIHAN KARYAWAN
// ========================================

function perbaruiPilihanKaryawan() {

    const select = document.getElementById("akunKaryawan");
    const akun = ambilAkun();

    select.innerHTML = '<option value="">Pilih karyawan</option>';

    akun.forEach(function(item) {
        const option = document.createElement("option");

        option.value = item.username;
        option.textContent = item.nama;

        select.appendChild(option);
    });
}


// ========================================
// MENAMPILKAN HASIL PENILAIAN
// ========================================

function tampilkanHasil() {

    const pengguna = JSON.parse(sessionStorage.getItem(KEY_SESSION));

    if (!pengguna) return;

    const hasilSemua = ambilHasil();

    let dataHasil;

    if (pengguna.role === "admin") {
        dataHasil = hasilSemua;
        document.getElementById("judulHasil").textContent =
            "Seluruh Hasil Penilaian";

        document.getElementById("deskripsiHasil").textContent =
            "Admin dapat melihat hasil dan rincian perhitungan semua karyawan.";

    } else {
        dataHasil = hasilSemua.filter(function(item) {
            return item.username === pengguna.username;
        });

        document.getElementById("judulHasil").textContent =
            "Hasil Penilaian Saya";

        document.getElementById("deskripsiHasil").textContent =
            "Berikut hasil penilaian kinerja Anda.";
    }

    const container = document.getElementById("hasilPenilaian");

    container.innerHTML = "";

    if (dataHasil.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div>▤</div>
                <h3>Belum Ada Penilaian</h3>
                <p>Hasil penilaian akan ditampilkan di sini.</p>
            </div>
        `;
        return;
    }

    dataHasil.sort(function(a, b) {
        return b.nilaiAkhir - a.nilaiAkhir;
    });

    dataHasil.forEach(function(item, index) {

        const kartu = document.createElement("article");
        kartu.className = "result-card";

        const detail = pengguna.role === "admin"
            ? buatRincianMamdani(item.detail, index)
            : "";

        kartu.innerHTML = `
            <div class="result-card-header">
                <div>
                    <h3>${escapeHTML(item.nama)}</h3>
                    <small>Penilaian: ${escapeHTML(item.tanggal || "-")}</small>
                </div>
                <span class="result-category ${item.kategori}">
                    ${item.kategori}
                </span>
            </div>

            <p class="result-score">
                ${Number(item.nilaiAkhir).toFixed(2)}
                <small>/ 100</small>
            </p>

            <div class="result-values">
                <div>
                    <small>Disiplin</small>
                    <strong>${item.disiplin}</strong>
                </div>

                <div>
                    <small>Produktivitas</small>
                    <strong>${item.produktivitas}</strong>
                </div>

                <div>
                    <small>Tanggung Jawab</small>
                    <strong>${item.tanggungJawab}</strong>
                </div>
            </div>

            ${detail}
        `;

        container.appendChild(kartu);
    });

    // Tombol rincian hanya dibuat untuk Admin

    container.querySelectorAll(".detail-button").forEach(function(button) {

        button.addEventListener("click", function() {

            const isi = document.getElementById(button.dataset.detail);

            isi.classList.toggle("show");

            button.textContent = isi.classList.contains("show")
                ? "Tutup Rincian Perhitungan"
                : "Lihat Rincian Perhitungan Mamdani";
        });
    });
}


// ========================================
// RINCIAN PERHITUNGAN KHUSUS ADMIN
// ========================================

function buatRincianMamdani(data, index) {

    if (!data) return "";

    const id = "detail-mamdani-" + index;

    let tabelAturan = "";

    data.aturanAktif.forEach(function(item, i) {

        tabelAturan += `
            <tr>
                <td>${i + 1}</td>
                <td>${item.disiplin}</td>
                <td>${item.produktivitas}</td>
                <td>${item.tanggungJawab}</td>
                <td>${item.alpha.toFixed(3)}</td>
                <td>${item.hasil}</td>
            </tr>
        `;
    });

    return `
        <button type="button" class="detail-button"
            data-detail="${id}">
            Lihat Rincian Perhitungan Mamdani
        </button>

        <div class="detail-content" id="${id}">

            <h4>1. Fuzzifikasi</h4>

            <p>
                Kedisiplinan = ${data.disiplin}<br>
                Rendah = ${data.fuzzifikasi.disiplin.rendah.toFixed(3)},
                Sedang = ${data.fuzzifikasi.disiplin.sedang.toFixed(3)},
                Tinggi = ${data.fuzzifikasi.disiplin.tinggi.toFixed(3)}
            </p>

            <p>
                Produktivitas = ${data.produktivitas}<br>
                Rendah = ${data.fuzzifikasi.produktivitas.rendah.toFixed(3)},
                Sedang = ${data.fuzzifikasi.produktivitas.sedang.toFixed(3)},
                Tinggi = ${data.fuzzifikasi.produktivitas.tinggi.toFixed(3)}
            </p>

            <p>
                Tanggung Jawab = ${data.tanggungJawab}<br>
                Rendah = ${data.fuzzifikasi.tanggungJawab.rendah.toFixed(3)},
                Sedang = ${data.fuzzifikasi.tanggungJawab.sedang.toFixed(3)},
                Tinggi = ${data.fuzzifikasi.tanggungJawab.tinggi.toFixed(3)}
            </p>

            <h4>2. Aturan Fuzzy dan Implikasi MIN</h4>

            <p>
                Jumlah aturan yang aktif: ${data.aturanAktif.length} dari 27 aturan.
                Kekuatan aturan dihitung menggunakan:
                α = MIN(μ Kedisiplinan, μ Produktivitas, μ Tanggung Jawab).
            </p>

            <table>
                <thead>
                    <tr>
                        <th>No</th>
                        <th>Disiplin</th>
                        <th>Produktivitas</th>
                        <th>Tanggung Jawab</th>
                        <th>α</th>
                        <th>Hasil</th>
                    </tr>
                </thead>
                <tbody>
                    ${tabelAturan || "<tr><td colspan='6'>Tidak ada aturan aktif.</td></tr>"}
                </tbody>
            </table>

            <h4>3. Agregasi MAX</h4>

            <p>
                Alpha Buruk = ${data.alphaBuruk.toFixed(3)}<br>
                Alpha Cukup = ${data.alphaCukup.toFixed(3)}<br>
                Alpha Baik = ${data.alphaBaik.toFixed(3)}
            </p>

            <p>
                Setiap hasil aturan digabungkan menggunakan operator MAX
                setelah proses implikasi MIN.
            </p>

            <h4>4. Defuzzifikasi Centroid</h4>

            <p>
                Rumus: Z = Σ(z × μ(z)) / Σμ(z)
            </p>

            <p>
                Pembilang = ${data.pembilang.toFixed(3)}<br>
                Penyebut = ${data.penyebut.toFixed(3)}
            </p>

            <p>
                Nilai akhir = ${data.pembilang.toFixed(3)}
                / ${data.penyebut.toFixed(3)}
                = <strong>${data.nilaiAkhir.toFixed(2)}</strong>
            </p>

            <h4>Kesimpulan</h4>

            <p>
                Berdasarkan hasil defuzzifikasi metode Centroid,
                karyawan memperoleh nilai ${data.nilaiAkhir.toFixed(2)}
                dengan kategori kinerja <strong>${data.kategori}</strong>.
            </p>

        </div>
    `;
}


// ========================================
// STATISTIK DASHBOARD
// ========================================

function perbaruiStatistik() {

    const pengguna = JSON.parse(sessionStorage.getItem(KEY_SESSION));

    if (!pengguna) return;

    const semuaAkun = ambilAkun();
    const semuaHasil = ambilHasil();

    let dataHasil = semuaHasil;

    if (pengguna.role === "karyawan") {
        dataHasil = semuaHasil.filter(function(item) {
            return item.username === pengguna.username;
        });
    }

    const jumlahBaik = dataHasil.filter(function(item) {
        return item.kategori === "Baik";
    }).length;

    document.getElementById("totalKaryawan").textContent =
        pengguna.role === "admin" ? semuaAkun.length : "1";

    document.getElementById("totalPenilaian").textContent =
        dataHasil.length;

    document.getElementById("totalBaik").textContent =
        jumlahBaik;
}


// ========================================
// KEAMANAN TAMPILAN TEKS
// ========================================

function escapeHTML(teks) {
    return String(teks).replace(/[&<>"']/g, function(huruf) {
        const karakter = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return karakter[huruf];
    });
}


// ========================================
// LOGOUT
// ========================================

document.getElementById("tombolLogout").addEventListener("click", function() {

    sessionStorage.removeItem(KEY_SESSION);

    halamanDashboard.classList.add("hidden");
    halamanLogin.classList.remove("hidden");

    formLogin.reset();

    pesanLogin.textContent = "";

    bagianRegistrasi.classList.add("hidden");
    document.getElementById("bagianLogin").classList.remove("hidden");

    document.querySelectorAll(".role-option").forEach(function(item) {
        item.classList.remove("active");
    });

    document.querySelector('[data-role="admin"]').classList.add("active");
    jenisLogin.value = "admin";
});


// ========================================
// MEMULIHKAN SESI LOGIN
// ========================================

const sesiTersimpan = sessionStorage.getItem(KEY_SESSION);

if (sesiTersimpan) {
    tampilkanDashboard();
}
