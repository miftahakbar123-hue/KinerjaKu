// ======================================
// PENYIMPANAN DATA
// ======================================

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "12345";

const KEY_AKUN = "kinerjaku_akun";
const KEY_HASIL = "kinerjaku_hasil";
const KEY_SESSION = "kinerjaku_session";

function ambilAkun() {
    return JSON.parse(localStorage.getItem(KEY_AKUN) || "[]");
}

function simpanAkun(data) {
    localStorage.setItem(KEY_AKUN, JSON.stringify(data));
}

function ambilHasil() {
    return JSON.parse(localStorage.getItem(KEY_HASIL) || "[]");
}

function simpanHasil(data) {
    localStorage.setItem(KEY_HASIL, JSON.stringify(data));
}

function escapeHTML(teks) {
    return String(teks).replace(/[&<>"']/g, function(huruf) {
        return {
            "&": "&amp;", "<": "&lt;", ">": "&gt;",
            '"': "&quot;", "'": "&#039;"
        }[huruf];
    });
}


// ======================================
// ELEMEN
// ======================================

const halamanLogin = document.getElementById("halamanLogin");
const halamanDashboard = document.getElementById("halamanDashboard");
const bagianLogin = document.getElementById("bagianLogin");
const bagianRegistrasi = document.getElementById("bagianRegistrasi");

const formLogin = document.getElementById("formLogin");
const formRegistrasi = document.getElementById("formRegistrasi");
const formPenilaian = document.getElementById("formPenilaian");

const jenisLogin = document.getElementById("jenisLogin");


// ======================================
// PILIHAN ADMIN / KARYAWAN
// ======================================

document.querySelectorAll(".role-option").forEach(function(tombol) {
    tombol.addEventListener("click", function() {
        document.querySelectorAll(".role-option").forEach(function(item) {
            item.classList.remove("active");
        });

        tombol.classList.add("active");
        jenisLogin.value = tombol.dataset.role;

        document.getElementById("pesanLogin").textContent = "";
    });
});


// ======================================
// PINDAH LOGIN DAN REGISTRASI
// ======================================

document.getElementById("linkDaftar").addEventListener("click", function(e) {
    e.preventDefault();
    bagianLogin.classList.add("hidden");
    bagianRegistrasi.classList.remove("hidden");
});

document.getElementById("linkLogin").addEventListener("click", function(e) {
    e.preventDefault();
    bagianRegistrasi.classList.add("hidden");
    bagianLogin.classList.remove("hidden");
});


// ======================================
// REGISTRASI KARYAWAN
// ======================================

formRegistrasi.addEventListener("submit", function(e) {
    e.preventDefault();

    const nama = document.getElementById("namaDaftar").value.trim();
    const username = document.getElementById("usernameDaftar").value.trim().toLowerCase();
    const password = document.getElementById("passwordDaftar").value;
    const konfirmasi = document.getElementById("konfirmasiPassword").value;
    const pesan = document.getElementById("pesanRegistrasi");

    const akun = ambilAkun();

    pesan.style.color = "#d94b4b";

    if (!nama || !username || !password || !konfirmasi) {
        pesan.textContent = "Semua data wajib diisi.";
        return;
    }

    if (username === ADMIN_USERNAME) {
        pesan.textContent = "Username tersebut tidak dapat digunakan.";
        return;
    }

    if (password.length < 4) {
        pesan.textContent = "Password minimal 4 karakter.";
        return;
    }

    if (password !== konfirmasi) {
        pesan.textContent = "Konfirmasi password tidak sama.";
        return;
    }

    if (akun.some(item => item.username === username)) {
        pesan.textContent = "Username sudah terdaftar.";
        return;
    }

    akun.push({ nama, username, password });
    simpanAkun(akun);

    formRegistrasi.reset();
    pesan.style.color = "#209660";
    pesan.textContent = "Pendaftaran berhasil. Silakan login.";

    setTimeout(function() {
        bagianRegistrasi.classList.add("hidden");
        bagianLogin.classList.remove("hidden");

        pilihRole("karyawan");
        document.getElementById("username").value = username;
        document.getElementById("password").focus();
    }, 700);
});

function pilihRole(role) {
    jenisLogin.value = role;

    document.querySelectorAll(".role-option").forEach(function(item) {
        item.classList.toggle("active", item.dataset.role === role);
    });
}


// ======================================
// LOGIN
// ======================================

formLogin.addEventListener("submit", function(e) {
    e.preventDefault();

    const role = jenisLogin.value;
    const username = document.getElementById("username").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const pesan = document.getElementById("pesanLogin");

    let pengguna = null;

    if (role === "admin") {
        if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
            pengguna = {
                nama: "Administrator",
                username: ADMIN_USERNAME,
                role: "admin"
            };
        }
    } else if (role === "karyawan") {
        const akun = ambilAkun();
        const cocok = akun.find(function(item) {
            return item.username === username && item.password === password;
        });

        if (cocok) {
            pengguna = {
                nama: cocok.nama,
                username: cocok.username,
                role: "karyawan"
            };
        }
    }

    if (!pengguna) {
        pesan.style.color = "#d94b4b";
        pesan.textContent = role === "karyawan"
            ? "Akun tidak ditemukan. Daftar terlebih dahulu atau periksa username dan password."
            : "Username atau password Admin salah.";
        return;
    }

    sessionStorage.setItem(KEY_SESSION, JSON.stringify(pengguna));
    formLogin.reset();
    pesan.textContent = "";

    tampilkanDashboard();
});


// ======================================
// DASHBOARD SESUAI ROLE
// ======================================

function penggunaAktif() {
    return JSON.parse(sessionStorage.getItem(KEY_SESSION) || "null");
}

function tampilkanDashboard() {
    const pengguna = penggunaAktif();
    if (!pengguna) return;

    halamanLogin.classList.add("hidden");
    halamanDashboard.classList.remove("hidden");

    document.getElementById("namaPengguna").textContent = pengguna.nama;
    document.getElementById("rolePengguna").textContent =
        pengguna.role === "admin" ? "Administrator" : "Karyawan";

    document.getElementById("judulSelamatDatang").textContent =
        "Halo, " + pengguna.nama + "!";

    document.getElementById("deskripsiSelamatDatang").textContent =
        pengguna.role === "admin"
        ? "Kelola penilaian dan pantau hasil seluruh karyawan."
        : "Lihat hasil penilaian kinerja Anda.";

    document.querySelectorAll(".admin-only").forEach(function(elemen) {
        elemen.classList.toggle("hidden", pengguna.role !== "admin");
    });

    perbaruiPilihanKaryawan();
    perbaruiStatistik();
    tampilkanHasil();
    pindahHalaman("beranda");
}


// ======================================
// NAVIGASI
// ======================================

document.querySelectorAll(".menu-link").forEach(function(link) {
    link.addEventListener("click", function(e) {
        e.preventDefault();

        const pengguna = penggunaAktif();
        const target = link.dataset.target;

        if (!pengguna) return;

        if (pengguna.role !== "admin" &&
            (target === "penilaian" || target === "tentang")) {
            return;
        }

        pindahHalaman(target);
    });
});

function pindahHalaman(target) {
    document.querySelectorAll(".content-section").forEach(function(section) {
        section.classList.add("hidden");
    });

    const bagian = document.getElementById(target);
    if (bagian) bagian.classList.remove("hidden");

    document.querySelectorAll(".menu-link").forEach(function(link) {
        link.classList.toggle("active", link.dataset.target === target);
    });

    const namaJudul = {
        beranda: "Dashboard",
        penilaian: "Input Penilaian",
        hasil: "Hasil Penilaian",
        tentang: "Tentang Sistem"
    };

    document.getElementById("judulHalaman").textContent =
        namaJudul[target] || "Dashboard";

    if (target === "hasil") tampilkanHasil();
}


// ======================================
// FUZZY MAMDANI
// ======================================

function keanggotaanInput(x) {
    let rendah = 0, sedang = 0, tinggi = 0;

    if (x <= 30) rendah = 1;
    else if (x < 50) rendah = (50 - x) / 20;

    if (x > 30 && x <= 50) sedang = (x - 30) / 20;
    else if (x > 50 && x < 70) sedang = (70 - x) / 20;

    if (x > 50 && x < 70) tinggi = (x - 50) / 20;
    else if (x >= 70) tinggi = 1;

    return { rendah, sedang, tinggi };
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

function hitungKinerja(disiplin, produktivitas, tanggungJawab) {
    const d = keanggotaanInput(disiplin);
    const p = keanggotaanInput(produktivitas);
    const t = keanggotaanInput(tanggungJawab);

    const label = ["rendah", "sedang", "tinggi"];
    const aturanAktif = [];

    let alphaBuruk = 0;
    let alphaCukup = 0;
    let alphaBaik = 0;

    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            for (let k = 0; k < 3; k++) {
                const a = d[label[i]];
                const b = p[label[j]];
                const c = t[label[k]];

                const alpha = Math.min(a, b, c);
                const jumlah = i + j + k;

                let kategoriAturan;

                if (jumlah <= 2) {
                    kategoriAturan = "Buruk";
                    alphaBuruk = Math.max(alphaBuruk, alpha);
                } else if (jumlah <= 4) {
                    kategoriAturan = "Cukup";
                    alphaCukup = Math.max(alphaCukup, alpha);
                } else {
                    kategoriAturan = "Baik";
                    alphaBaik = Math.max(alphaBaik, alpha);
                }

                if (alpha > 0) {
                    aturanAktif.push({
                        disiplin: label[i],
                        produktivitas: label[j],
                        tanggungJawab: label[k],
                        alpha,
                        hasil: kategoriAturan
                    });
                }
            }
        }
    }

    let pembilang = 0;
    let penyebut = 0;

    for (let z = 0; z <= 100; z += 0.5) {
        const muBuruk = Math.min(alphaBuruk, outputBuruk(z));
        const muCukup = Math.min(alphaCukup, outputCukup(z));
        const muBaik = Math.min(alphaBaik, outputBaik(z));

        const agregasi = Math.max(muBuruk, muCukup, muBaik);

        pembilang += z * agregasi;
        penyebut += agregasi;
    }

    const nilaiAkhir = penyebut === 0 ? 0 : pembilang / penyebut;

    let kategori;
    if (nilaiAkhir < 40) kategori = "Buruk";
    else if (nilaiAkhir < 70) kategori = "Cukup";
    else kategori = "Baik";

    return {
        disiplin,
        produktivitas,
        tanggungJawab,
        nilaiAkhir,
        kategori,
        fuzzifikasi: { disiplin: d, produktivitas: p, tanggungJawab: t },
        alphaBuruk,
        alphaCukup,
        alphaBaik,
        aturanAktif,
        pembilang,
        penyebut
    };
}


// ======================================
// DROPDOWN KARYAWAN DI FORM ADMIN
// ======================================

function perbaruiPilihanKaryawan() {
    const select = document.getElementById("akunKaryawan");
    const akun = ambilAkun();

    select.innerHTML = '<option value="">Pilih karyawan</option>';

    akun.forEach(function(item) {
        const option = document.createElement("option");
        option.value = item.username;
        option.textContent = item.nama + " (" + item.username + ")";
        select.appendChild(option);
    });
}


// ======================================
// ADMIN MENILAI KARYAWAN
// ======================================

formPenilaian.addEventListener("submit", function(e) {
    e.preventDefault();

    const pengguna = penggunaAktif();
    if (!pengguna || pengguna.role !== "admin") return;

    const username = document.getElementById("akunKaryawan").value;
    const disiplin = Number(document.getElementById("disiplin").value);
    const produktivitas = Number(document.getElementById("produktivitas").value);
    const tanggungJawab = Number(document.getElementById("tanggungJawab").value);

    const pesan = document.getElementById("pesanPenilaian");
    const karyawan = ambilAkun().find(item => item.username === username);

    if (!karyawan) {
        pesan.textContent = "Pilih karyawan terlebih dahulu.";
        return;
    }

    const nilai = [disiplin, produktivitas, tanggungJawab];

    if (nilai.some(n => !Number.isFinite(n) || n < 0 || n > 100)) {
        pesan.textContent = "Semua nilai harus berada di antara 0 sampai 100.";
        return;
    }

    const hasilHitung = hitungKinerja(disiplin, produktivitas, tanggungJawab);
    const semuaHasil = ambilHasil();

    // Perbarui penilaian karyawan yang sama, bukan membuat duplikat.
    const dataLain = semuaHasil.filter(item => item.username !== username);

    dataLain.push({
        nama: karyawan.nama,
        username: karyawan.username,
        disiplin,
        produktivitas,
        tanggungJawab,
        nilaiAkhir: hasilHitung.nilaiAkhir,
        kategori: hasilHitung.kategori,
        detail: hasilHitung,
        tanggal: new Date().toLocaleDateString("id-ID")
    });

    simpanHasil(dataLain);

    formPenilaian.reset();
    pesan.style.color = "#209660";
    pesan.textContent = "Penilaian berhasil disimpan.";

    perbaruiStatistik();
    tampilkanHasil();

    setTimeout(function() {
        pesan.textContent = "";
        pindahHalaman("hasil");
    }, 700);
});


// ======================================
// MENAMPILKAN HASIL ADMIN / KARYAWAN
// ======================================

function tampilkanHasil() {
    const pengguna = penggunaAktif();
    if (!pengguna) return;

    const semuaHasil = ambilHasil();

    // Admin mendapat semua data, karyawan hanya datanya sendiri.
    const dataHasil = pengguna.role === "admin"
        ? semuaHasil
        : semuaHasil.filter(item => item.username === pengguna.username);

    const judul = document.getElementById("judulHasil");
    const deskripsi = document.getElementById("deskripsiHasil");
    const container = document.getElementById("hasilPenilaian");

    judul.textContent = pengguna.role === "admin"
        ? "Seluruh Hasil Penilaian Karyawan"
        : "Hasil Penilaian Saya";

    deskripsi.textContent = pengguna.role === "admin"
        ? "Admin dapat melihat seluruh hasil penilaian karyawan."
        : "Berikut hasil penilaian kinerja Anda.";

    container.innerHTML = "";

    if (dataHasil.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>Belum Ada Hasil Penilaian</h3>
                <p>${pengguna.role === "admin"
                    ? "Silakan buka Input Penilaian dan lakukan penilaian karyawan."
                    : "Hasil penilaian Anda belum tersedia. Silakan hubungi Admin."}
                </p>
            </div>`;
        return;
    }

    dataHasil.sort((a, b) => b.nilaiAkhir - a.nilaiAkhir);

    dataHasil.forEach(function(item, index) {
        const kartu = document.createElement("article");
        kartu.className = "result-card";

        kartu.innerHTML = `
            <div class="result-card-header">
                <div>
                    <h3>${escapeHTML(item.nama)}</h3>
                    <small>Username: ${escapeHTML(item.username)}</small><br>
                    <small>Tanggal penilaian: ${escapeHTML(item.tanggal || "-")}</small>
                </div>
                <span class="result-category ${escapeHTML(item.kategori)}">
                    ${escapeHTML(item.kategori)}
                </span>
            </div>

            <p class="result-score">${Number(item.nilaiAkhir).toFixed(2)} <small>/ 100</small></p>

            <div class="result-values">
                <div><small>Disiplin</small><strong>${item.disiplin}</strong></div>
                <div><small>Produktivitas</small><strong>${item.produktivitas}</strong></div>
                <div><small>Tanggung Jawab</small><strong>${item.tanggungJawab}</strong></div>
            </div>

            ${pengguna.role === "admin"
                ? rincianHTML(item.detail, index)
                : ""}
        `;

        container.appendChild(kartu);
    });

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


// ======================================
// RINCIAN PERHITUNGAN UNTUK ADMIN
// ======================================

function rincianHTML(data, index) {
    if (!data) return "";

    const id = "detail-" + index;

    const baris = data.aturanAktif.map(function(rule, i) {
        return `
            <tr>
                <td>${i + 1}</td>
                <td>${rule.disiplin}</td>
                <td>${rule.produktivitas}</td>
                <td>${rule.tanggungJawab}</td>
                <td>${rule.alpha.toFixed(3)}</td>
                <td>${rule.hasil}</td>
            </tr>`;
    }).join("");

    function tampilKeanggotaan(nama, nilai) {
        return `
            <p>${nama}: Rendah ${nilai.rendah.toFixed(3)},
            Sedang ${nilai.sedang.toFixed(3)},
            Tinggi ${nilai.tinggi.toFixed(3)}</p>`;
    }

    return `
        <button class="detail-button" type="button" data-detail="${id}">
            Lihat Rincian Perhitungan Mamdani
        </button>

        <div class="detail-content" id="${id}">
            <h4>1. Fuzzifikasi</h4>
            ${tampilKeanggotaan("Kedisiplinan", data.fuzzifikasi.disiplin)}
            ${tampilKeanggotaan("Produktivitas", data.fuzzifikasi.produktivitas)}
            ${tampilKeanggotaan("Tanggung Jawab", data.fuzzifikasi.tanggungJawab)}

            <h4>2. Aturan Fuzzy dan Implikasi MIN</h4>
            <p>Aturan aktif: ${data.aturanAktif.length} dari 27 aturan.</p>
            <p>α = MIN(μ Kedisiplinan, μ Produktivitas, μ Tanggung Jawab).</p>

            <div style="overflow-x:auto">
                <table>
                    <thead>
                        <tr><th>No</th><th>Disiplin</th><th>Produktivitas</th><th>Tanggung Jawab</th><th>α</th><th>Hasil</th></tr>
                    </thead>
                    <tbody>${baris || "<tr><td colspan='6'>Tidak ada aturan aktif.</td></tr>"}</tbody>
                </table>
            </div>

            <h4>3. Agregasi MAX</h4>
            <p>Alpha Buruk = ${data.alphaBuruk.toFixed(3)}</p>
            <p>Alpha Cukup = ${data.alphaCukup.toFixed(3)}</p>
            <p>Alpha Baik = ${data.alphaBaik.toFixed(3)}</p>

            <h4>4. Defuzzifikasi Centroid</h4>
            <p>Rumus: Z = Σ(z × μ(z)) / Σμ(z)</p>
            <p>Pembilang = ${data.pembilang.toFixed(3)}</p>
            <p>Penyebut = ${data.penyebut.toFixed(3)}</p>
            <p>Nilai akhir = <strong>${data.nilaiAkhir.toFixed(2)}</strong></p>
            <p>Kategori kinerja = <strong>${data.kategori}</strong></p>
        </div>`;
}


// ======================================
// STATISTIK
// ======================================

function perbaruiStatistik() {
    const pengguna = penggunaAktif();
    if (!pengguna) return;

    const semuaAkun = ambilAkun();
    const semuaHasil = ambilHasil();

    const dataHasil = pengguna.role === "admin"
        ? semuaHasil
        : semuaHasil.filter(item => item.username === pengguna.username);

    document.getElementById("totalKaryawan").textContent =
        pengguna.role === "admin" ? semuaAkun.length : "1";

    document.getElementById("totalPenilaian").textContent =
        dataHasil.length;

    document.getElementById("totalBaik").textContent =
        dataHasil.filter(item => item.kategori === "Baik").length;
}


// ======================================
// LOGOUT
// ======================================

document.getElementById("tombolLogout").addEventListener("click", function() {
    sessionStorage.removeItem(KEY_SESSION);

    halamanDashboard.classList.add("hidden");
    halamanLogin.classList.remove("hidden");

    bagianRegistrasi.classList.add("hidden");
    bagianLogin.classList.remove("hidden");

    formLogin.reset();
    pilihRole("admin");

    document.getElementById("pesanLogin").textContent = "";
});


// ======================================
// CEK SESI SAAT HALAMAN DIBUKA
// ======================================

if (penggunaAktif()) {
    tampilkanDashboard();
}
