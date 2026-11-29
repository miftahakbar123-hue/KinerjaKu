
// ==================================================
// KINERJAKU - SISTEM PENILAIAN KINERJA KARYAWAN
// METODE FUZZY MAMDANI
// ==================================================


// ==================================================
// 1. PENGATURAN PENYIMPANAN DATA
// ==================================================

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "12345";

const KEY_AKUN = "kinerjaku_akun";
const KEY_HASIL = "kinerjaku_hasil";
const KEY_SESSION = "kinerjaku_session";

function ambilData(key, nilaiDefault) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : nilaiDefault;
    } catch (error) {
        console.error("Gagal membaca data:", key, error);
        return nilaiDefault;
    }
}

function ambilAkun() {
    const data = ambilData(KEY_AKUN, []);
    return Array.isArray(data) ? data : [];
}

function simpanAkun(data) {
    localStorage.setItem(KEY_AKUN, JSON.stringify(data));
}

function ambilHasil() {
    const data = ambilData(KEY_HASIL, []);
    return Array.isArray(data) ? data : [];
}

function simpanHasil(data) {
    localStorage.setItem(KEY_HASIL, JSON.stringify(data));
}

function penggunaAktif() {
    return ambilData(KEY_SESSION, null);
}

function escapeHTML(teks) {
    return String(teks).replace(/[&<>"']/g, function(huruf) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[huruf];
    });
}


// ==================================================
// 2. MENGAMBIL ELEMEN HTML
// ==================================================

const halamanLogin = document.getElementById("halamanLogin");
const halamanDashboard = document.getElementById("halamanDashboard");

const bagianLogin = document.getElementById("bagianLogin");
const bagianRegistrasi = document.getElementById("bagianRegistrasi");

const formLogin = document.getElementById("formLogin");
const formRegistrasi = document.getElementById("formRegistrasi");
const formPenilaian = document.getElementById("formPenilaian");

const jenisLogin = document.getElementById("jenisLogin");


// ==================================================
// 3. FUNGSI PESAN
// ==================================================

function tampilkanPesan(id, teks, berhasil = false) {
    const elemen = document.getElementById(id);

    if (!elemen) return;

    elemen.textContent = teks;
    elemen.style.color = berhasil ? "#209660" : "#d94b4b";
}


// ==================================================
// 4. PILIH LOGIN ADMIN ATAU KARYAWAN
// ==================================================

function pilihRole(role) {
    jenisLogin.value = role;

    document.querySelectorAll(".role-option").forEach(function(tombol) {
        tombol.classList.toggle(
            "active",
            tombol.dataset.role === role
        );
    });

    tampilkanPesan("pesanLogin", "");
}

document.querySelectorAll(".role-option").forEach(function(tombol) {
    tombol.addEventListener("click", function() {
        pilihRole(tombol.dataset.role);
    });
});


// ==================================================
// 5. PINDAH LOGIN DAN DAFTAR
// ==================================================

document.getElementById("linkDaftar").addEventListener("click", function(e) {
    e.preventDefault();

    bagianLogin.classList.add("hidden");
    bagianRegistrasi.classList.remove("hidden");

    tampilkanPesan("pesanRegistrasi", "");

    document.getElementById("namaDaftar").focus();
});

document.getElementById("linkLogin").addEventListener("click", function(e) {
    e.preventDefault();

    bagianRegistrasi.classList.add("hidden");
    bagianLogin.classList.remove("hidden");

    tampilkanPesan("pesanLogin", "");

    document.getElementById("username").focus();
});


// ==================================================
// 6. REGISTRASI AKUN KARYAWAN
// ==================================================

formRegistrasi.addEventListener("submit", function(e) {
    e.preventDefault();

    const nama = document.getElementById("namaDaftar").value.trim();

    const username = document.getElementById("usernameDaftar")
        .value.trim().toLowerCase();

    const password = document.getElementById("passwordDaftar").value;

    const konfirmasi = document.getElementById("konfirmasiPassword").value;

    const akun = ambilAkun();

    if (!nama || !username || !password || !konfirmasi) {
        tampilkanPesan("pesanRegistrasi", "Semua data wajib diisi.");
        return;
    }

    if (username === ADMIN_USERNAME) {
        tampilkanPesan(
            "pesanRegistrasi",
            "Username tersebut tidak dapat digunakan."
        );
        return;
    }

    if (/\s/.test(username)) {
        tampilkanPesan(
            "pesanRegistrasi",
            "Username tidak boleh menggunakan spasi."
        );
        return;
    }

    if (password.length < 4) {
        tampilkanPesan(
            "pesanRegistrasi",
            "Password minimal 4 karakter."
        );
        return;
    }

    if (password !== konfirmasi) {
        tampilkanPesan(
            "pesanRegistrasi",
            "Konfirmasi password tidak sama."
        );
        return;
    }

    const usernameSudahAda = akun.some(function(item) {
        return item.username.toLowerCase() === username;
    });

    if (usernameSudahAda) {
        tampilkanPesan(
            "pesanRegistrasi",
            "Username sudah terdaftar. Gunakan username lain."
        );
        return;
    }

    akun.push({
        nama: nama,
        username: username,
        password: password,
        role: "karyawan"
    });

    try {
        simpanAkun(akun);
    } catch (error) {
        tampilkanPesan(
            "pesanRegistrasi",
            "Pendaftaran gagal. Penyimpanan browser mungkin penuh."
        );
        return;
    }

    formRegistrasi.reset();

    tampilkanPesan(
        "pesanRegistrasi",
        "Pendaftaran berhasil! Silakan login menggunakan akun baru.",
        true
    );

    // Kembali ke login setelah akun berhasil dibuat.
    bagianRegistrasi.classList.add("hidden");
    bagianLogin.classList.remove("hidden");

    pilihRole("karyawan");

    document.getElementById("username").value = username;
    document.getElementById("password").value = "";
    document.getElementById("password").focus();

    perbaruiPilihanKaryawan();
    perbaruiStatistik();
});


// ==================================================
// 7. LOGIN ADMIN DAN KARYAWAN
// ==================================================

formLogin.addEventListener("submit", function(e) {
    e.preventDefault();

    const role = jenisLogin.value;

    const username = document.getElementById("username")
        .value.trim().toLowerCase();

    const password = document.getElementById("password").value;

    let pengguna = null;

    // LOGIN ADMIN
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
    }

    // LOGIN KARYAWAN
    if (role === "karyawan") {
        const akun = ambilAkun();

        const cocok = akun.find(function(item) {
            return (
                item.username.toLowerCase() === username &&
                item.password === password
            );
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
        tampilkanPesan(
            "pesanLogin",
            role === "admin"
                ? "Username atau password Admin salah."
                : "Akun tidak ditemukan. Silakan daftar atau periksa kembali data login."
        );
        return;
    }

    sessionStorage.setItem(KEY_SESSION, JSON.stringify(pengguna));

    formLogin.reset();
    tampilkanPesan("pesanLogin", "");

    tampilkanDashboard();
});


// ==================================================
// 8. MENAMPILKAN DASHBOARD
// ==================================================

function tampilkanDashboard() {
    const pengguna = penggunaAktif();

    if (!pengguna) return;

    halamanLogin.classList.add("hidden");
    halamanDashboard.classList.remove("hidden");

    document.getElementById("namaPengguna").textContent =
        pengguna.nama;

    document.getElementById("rolePengguna").textContent =
        pengguna.role === "admin" ? "Administrator" : "Karyawan";

    document.getElementById("judulSelamatDatang").textContent =
        "Halo, " + pengguna.nama + "!";

    document.getElementById("deskripsiSelamatDatang").textContent =
        pengguna.role === "admin"
            ? "Kelola penilaian dan pantau hasil seluruh karyawan."
            : "Selamat datang. Berikut informasi penilaian kinerja Anda.";

    // Menu dan bagian khusus Admin.
    document.querySelectorAll(".admin-only").forEach(function(elemen) {
        elemen.classList.toggle(
            "hidden",
            pengguna.role !== "admin"
        );
    });

    perbaruiPilihanKaryawan();
    perbaruiStatistik();
    tampilkanHasil();

    pindahHalaman("beranda");
}


// ==================================================
// 9. NAVIGASI DASHBOARD
// ==================================================

document.querySelectorAll(".menu-link").forEach(function(link) {
    link.addEventListener("click", function(e) {
        e.preventDefault();

        const pengguna = penggunaAktif();
        const target = link.dataset.target;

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

    const bagian = document.getElementById(target);

    if (bagian) {
        bagian.classList.remove("hidden");
    }

    document.querySelectorAll(".menu-link").forEach(function(link) {
        link.classList.toggle(
            "active",
            link.dataset.target === target
        );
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


// ==================================================
// 10. FUNGSI KEANGGOTAAN INPUT
// ==================================================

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


// ==================================================
// 11. FUNGSI KEANGGOTAAN OUTPUT
// ==================================================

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


// ==================================================
// 12. PERHITUNGAN FUZZY MAMDANI
// ==================================================

function hitungKinerja(disiplin, produktivitas, tanggungJawab) {
    const d = keanggotaanInput(disiplin);
    const p = keanggotaanInput(produktivitas);
    const t = keanggotaanInput(tanggungJawab);

    const label = ["rendah", "sedang", "tinggi"];

    const aturanAktif = [];

    let alphaBuruk = 0;
    let alphaCukup = 0;
    let alphaBaik = 0;

    // Membentuk 27 aturan fuzzy.
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            for (let k = 0; k < 3; k++) {

                const nilaiD = d[label[i]];
                const nilaiP = p[label[j]];
                const nilaiT = t[label[k]];

                // Operator AND menggunakan MIN.
                const alpha = Math.min(
                    nilaiD,
                    nilaiP,
                    nilaiT
                );

                const jumlah = i + j + k;

                let kategoriAturan;

                // Basis aturan 27 kombinasi.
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
                        alpha: alpha,
                        hasil: kategoriAturan
                    });
                }
            }
        }
    }

    // Defuzzifikasi menggunakan metode Centroid.
    let pembilang = 0;
    let penyebut = 0;

    for (let z = 0; z <= 100; z += 0.5) {

        // Implikasi MIN.
        const muBuruk = Math.min(
            alphaBuruk,
            outputBuruk(z)
        );

        const muCukup = Math.min(
            alphaCukup,
            outputCukup(z)
        );

        const muBaik = Math.min(
            alphaBaik,
            outputBaik(z)
        );

        // Agregasi MAX.
        const agregasi = Math.max(
            muBuruk,
            muCukup,
            muBaik
        );

        pembilang += z * agregasi;
        penyebut += agregasi;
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
        disiplin: disiplin,
        produktivitas: produktivitas,
        tanggungJawab: tanggungJawab,
        nilaiAkhir: nilaiAkhir,
        kategori: kategori,

        fuzzifikasi: {
            disiplin: d,
            produktivitas: p,
            tanggungJawab: t
        },

        alphaBuruk: alphaBuruk,
        alphaCukup: alphaCukup,
        alphaBaik: alphaBaik,

        aturanAktif: aturanAktif,

        pembilang: pembilang,
        penyebut: penyebut
    };
}


// ==================================================
// 13. PILIHAN KARYAWAN PADA FORM ADMIN
// ==================================================

function perbaruiPilihanKaryawan() {
    const select = document.getElementById("akunKaryawan");

    if (!select) return;

    const akun = ambilAkun();

    select.innerHTML = '<option value="">Pilih karyawan</option>';

    akun.forEach(function(item) {
        const option = document.createElement("option");

        option.value = item.username;
        option.textContent =
            item.nama + " (" + item.username + ")";

        select.appendChild(option);
    });
}


// ==================================================
// 14. ADMIN MEMBERIKAN PENILAIAN
// ==================================================

formPenilaian.addEventListener("submit", function(e) {
    e.preventDefault();

    const pengguna = penggunaAktif();

    if (!pengguna || pengguna.role !== "admin") {
        return;
    }

    const username = document.getElementById("akunKaryawan").value;

    const disiplin = Number(
        document.getElementById("disiplin").value
    );

    const produktivitas = Number(
        document.getElementById("produktivitas").value
    );

    const tanggungJawab = Number(
        document.getElementById("tanggungJawab").value
    );

    const karyawan = ambilAkun().find(function(item) {
        return item.username === username;
    });

    if (!karyawan) {
        tampilkanPesan(
            "pesanPenilaian",
            "Silakan pilih karyawan terlebih dahulu."
        );
        return;
    }

    const nilai = [
        disiplin,
        produktivitas,
        tanggungJawab
    ];

    if (nilai.some(function(n) {
        return !Number.isFinite(n) || n < 0 || n > 100;
    })) {
        tampilkanPesan(
            "pesanPenilaian",
            "Semua nilai harus berada di antara 0 sampai 100."
        );
        return;
    }

    const hasilHitung = hitungKinerja(
        disiplin,
        produktivitas,
        tanggungJawab
    );

    const semuaHasil = ambilHasil();

    // Satu data hasil terbaru untuk setiap karyawan.
    const dataLain = semuaHasil.filter(function(item) {
        return item.username !== username;
    });

    dataLain.push({
        nama: karyawan.nama,
        username: karyawan.username,
        disiplin: disiplin,
        produktivitas: produktivitas,
        tanggungJawab: tanggungJawab,
        nilaiAkhir: hasilHitung.nilaiAkhir,
        kategori: hasilHitung.kategori,
        detail: hasilHitung,
        tanggal: new Date().toLocaleDateString("id-ID")
    });

    try {
        simpanHasil(dataLain);
    } catch (error) {
        tampilkanPesan(
            "pesanPenilaian",
            "Gagal menyimpan hasil. Periksa penyimpanan browser."
        );
        return;
    }

    formPenilaian.reset();

    tampilkanPesan(
        "pesanPenilaian",
        "Penilaian berhasil dihitung dan disimpan.",
        true
    );

    perbaruiStatistik();
    tampilkanHasil();

    setTimeout(function() {
        tampilkanPesan("pesanPenilaian", "");
        pindahHalaman("hasil");
    }, 700);
});


// ==================================================
// 15. MENAMPILKAN HASIL PENILAIAN
// ==================================================

function tampilkanHasil() {
    const pengguna = penggunaAktif();

    if (!pengguna) return;

    const semuaHasil = ambilHasil();

    // Admin melihat seluruh hasil.
    // Karyawan hanya melihat hasil miliknya.
    const dataHasil = pengguna.role === "admin"
        ? semuaHasil
        : semuaHasil.filter(function(item) {
            return item.username === pengguna.username;
        });

    const judul = document.getElementById("judulHasil");
    const deskripsi = document.getElementById("deskripsiHasil");
    const container = document.getElementById("hasilPenilaian");

    judul.textContent = pengguna.role === "admin"
        ? "Seluruh Hasil Penilaian Karyawan"
        : "Hasil Penilaian Saya";

    deskripsi.textContent = pengguna.role === "admin"
        ? "Admin dapat melihat nama, nilai akhir, dan kategori seluruh karyawan."
        : "Berikut hasil penilaian kinerja Anda.";

    container.innerHTML = "";

    if (dataHasil.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>Belum Ada Hasil Penilaian</h3>
                <p>
                    ${pengguna.role === "admin"
                        ? "Silakan buka Input Penilaian dan lakukan penilaian karyawan."
                        : "Hasil penilaian Anda belum tersedia. Silakan hubungi Admin."
                    }
                </p>
            </div>
        `;

        return;
    }

    // Urutkan berdasarkan nilai tertinggi.
    dataHasil.sort(function(a, b) {
        return b.nilaiAkhir - a.nilaiAkhir;
    });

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

            <p class="result-score">
                ${Number(item.nilaiAkhir).toFixed(2)}
                <small>/ 100</small>
            </p>

            <div class="result-values">
                <div>
                    <small>Disiplin</small>
                    <strong>${Number(item.disiplin)}</strong>
                </div>

                <div>
                    <small>Produktivitas</small>
                    <strong>${Number(item.produktivitas)}</strong>
                </div>

                <div>
                    <small>Tanggung Jawab</small>
                    <strong>${Number(item.tanggungJawab)}</strong>
                </div>
            </div>

            ${pengguna.role === "admin"
                ? rincianHTML(item.detail, index)
                : ""
            }
        `;

        container.appendChild(kartu);
    });

    // Tombol rincian Mamdani hanya muncul untuk Admin.
    container.querySelectorAll(".detail-button").forEach(function(button) {
        button.addEventListener("click", function() {
            const isi = document.getElementById(button.dataset.detail);

            if (!isi) return;

            isi.classList.toggle("show");

            button.textContent = isi.classList.contains("show")
                ? "Tutup Rincian Perhitungan"
                : "Lihat Rincian Perhitungan Mamdani";
        });
    });
}


// ==================================================
// 16. RINCIAN PERHITUNGAN MAMDANI UNTUK ADMIN
// ==================================================

function rincianHTML(data, index) {
    if (!data || !data.fuzzifikasi) return "";

    const id = "detail-" + index;

    const baris = (data.aturanAktif || []).map(function(rule, i) {
        return `
            <tr>
                <td>${i + 1}</td>
                <td>${escapeHTML(rule.disiplin)}</td>
                <td>${escapeHTML(rule.produktivitas)}</td>
                <td>${escapeHTML(rule.tanggungJawab)}</td>
                <td>${Number(rule.alpha).toFixed(3)}</td>
                <td>${escapeHTML(rule.hasil)}</td>
            </tr>
        `;
    }).join("");

    function tampilKeanggotaan(nama, nilai) {
        return `
            <p>
                ${nama}:
                Rendah ${nilai.rendah.toFixed(3)},
                Sedang ${nilai.sedang.toFixed(3)},
                Tinggi ${nilai.tinggi.toFixed(3)}
            </p>
        `;
    }

    return `
        <button class="detail-button" type="button" data-detail="${id}">
            Lihat Rincian Perhitungan Mamdani
        </button>

        <div class="detail-content" id="${id}">

            <h4>1. Fuzzifikasi</h4>

            ${tampilKeanggotaan(
                "Kedisiplinan",
                data.fuzzifikasi.disiplin
            )}

            ${tampilKeanggotaan(
                "Produktivitas",
                data.fuzzifikasi.produktivitas
            )}

            ${tampilKeanggotaan(
                "Tanggung Jawab",
                data.fuzzifikasi.tanggungJawab
            )}

            <h4>2. Aturan Fuzzy dan Implikasi MIN</h4>

            <p>Aturan aktif: ${data.aturanAktif.length} dari 27 aturan.</p>

            <p>
                α = MIN(μ Kedisiplinan, μ Produktivitas,
                μ Tanggung Jawab).
            </p>

            <div style="overflow-x:auto">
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
                        ${baris || "<tr><td colspan='6'>Tidak ada aturan aktif.</td></tr>"}
                    </tbody>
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

            <p>
                Nilai akhir =
                <strong>${data.nilaiAkhir.toFixed(2)}</strong>
            </p>

            <p>
                Kategori kinerja =
                <strong>${escapeHTML(data.kategori)}</strong>
            </p>
        </div>
    `;
}


// ==================================================
// 17. MEMPERBARUI STATISTIK DASHBOARD
// ==================================================

function perbaruiStatistik() {
    const pengguna = penggunaAktif();

    if (!pengguna) return;

    const semuaAkun = ambilAkun();
    const semuaHasil = ambilHasil();

    const dataHasil = pengguna.role === "admin"
        ? semuaHasil
        : semuaHasil.filter(function(item) {
            return item.username === pengguna.username;
        });

    const totalKaryawan = document.getElementById("totalKaryawan");

    if (totalKaryawan) {
        totalKaryawan.textContent =
            pengguna.role === "admin" ? semuaAkun.length : "1";
    }

    document.getElementById("totalPenilaian").textContent =
        dataHasil.length;

    document.getElementById("totalBaik").textContent =
        dataHasil.filter(function(item) {
            return item.kategori === "Baik";
        }).length;
}


// ==================================================
// 18. LOGOUT
// ==================================================

document.getElementById("tombolLogout").addEventListener("click", function() {
    sessionStorage.removeItem(KEY_SESSION);

    halamanDashboard.classList.add("hidden");
    halamanLogin.classList.remove("hidden");

    bagianRegistrasi.classList.add("hidden");
    bagianLogin.classList.remove("hidden");

    formLogin.reset();
    formRegistrasi.reset();

    pilihRole("admin");

    tampilkanPesan("pesanLogin", "");
    tampilkanPesan("pesanRegistrasi", "");
});


// ==================================================
// 19. MEMERIKSA SESI SAAT HALAMAN DIBUKA
// ==================================================

const sesiAwal = penggunaAktif();

if (sesiAwal) {
    tampilkanDashboard();
} else {
    halamanDashboard.classList.add("hidden");
    halamanLogin.classList.remove("hidden");
    bagianLogin.classList.remove("hidden");
    bagianRegistrasi.classList.add("hidden");
}

console.log("KinerjaKu berhasil dimuat.");
