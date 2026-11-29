/* =========================================
   KINERJAKU - FUZZY LOGIC MAMDANI
========================================= */

const KEY_AKUN = "kinerjaku_akun";
const KEY_HASIL = "kinerjaku_hasil";
const KEY_SESSION = "kinerjaku_session";

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "12345";

let penggunaAktif = null;


/* =========================================
   MENGAMBIL DATA DARI LOCAL STORAGE
========================================= */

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


/* =========================================
   FUNGSI TAMBAHAN
========================================= */

function escapeHTML(teks) {
    return String(teks ?? "").replace(/[&<>"']/g, karakter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[karakter]);
}

function inisial(nama) {
    return nama ? nama.trim().charAt(0).toUpperCase() : "K";
}

function tampilkanPesan(id, pesan, sukses = false) {
    const elemen = document.getElementById(id);
    if (!elemen) return;

    elemen.textContent = pesan;
    elemen.classList.toggle("success", sukses);
}

function formatTanggal(tanggal) {
    return new Date(tanggal).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

function kategoriClass(kategori) {
    if (kategori === "Baik") return "category-baik";
    if (kategori === "Cukup") return "category-cukup";
    return "category-buruk";
}

function kategoriDariNilai(nilai) {
    if (nilai < 40) return "Buruk";
    if (nilai < 70) return "Cukup";
    return "Baik";
}


/* =========================================
   LOGIN DAN REGISTRASI
========================================= */

const bagianLogin = document.getElementById("bagianLogin");
const bagianRegistrasi = document.getElementById("bagianRegistrasi");
const jenisLogin = document.getElementById("jenisLogin");

document.querySelectorAll(".role-option").forEach(tombol => {
    tombol.addEventListener("click", function () {
        document.querySelectorAll(".role-option").forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");
        jenisLogin.value = this.dataset.role;

        tampilkanPesan("pesanLogin", "");
    });
});

document.getElementById("linkDaftar").addEventListener("click", function (e) {
    e.preventDefault();

    bagianLogin.classList.add("hidden");
    bagianRegistrasi.classList.remove("hidden");

    document.getElementById("judulForm").textContent = "Buat Akun Karyawan";
    document.getElementById("deskripsiForm").textContent =
        "Lengkapi data berikut untuk mendaftar.";

    tampilkanPesan("pesanRegistrasi", "");
});

document.getElementById("linkLogin").addEventListener("click", function (e) {
    e.preventDefault();

    bagianRegistrasi.classList.add("hidden");
    bagianLogin.classList.remove("hidden");

    document.getElementById("judulForm").textContent = "Masuk ke Akun";
    document.getElementById("deskripsiForm").textContent =
        "Silakan masuk untuk melanjutkan.";

    tampilkanPesan("pesanLogin", "");
});


// PROSES REGISTRASI KARYAWAN
document.getElementById("formRegistrasi").addEventListener("submit", function (e) {
    e.preventDefault();

    const nama = document.getElementById("namaRegistrasi").value.trim();
    const username = document.getElementById("usernameRegistrasi").value.trim();
    const password = document.getElementById("passwordRegistrasi").value;
    const konfirmasi = document.getElementById("konfirmasiPassword").value;

    if (!nama || !username || !password || !konfirmasi) {
        tampilkanPesan("pesanRegistrasi", "Semua kolom wajib diisi.");
        return;
    }

    if (username.toLowerCase() === ADMIN_USERNAME) {
        tampilkanPesan("pesanRegistrasi", "Username tersebut tidak dapat digunakan.");
        return;
    }

    if (password.length < 4) {
        tampilkanPesan("pesanRegistrasi", "Password minimal 4 karakter.");
        return;
    }

    if (password !== konfirmasi) {
        tampilkanPesan("pesanRegistrasi", "Konfirmasi password tidak sesuai.");
        return;
    }

    const akun = ambilAkun();

    const sudahAda = akun.some(item =>
        item.username.toLowerCase() === username.toLowerCase()
    );

    if (sudahAda) {
        tampilkanPesan("pesanRegistrasi", "Username sudah digunakan.");
        return;
    }

    akun.push({
        nama: nama,
        username: username,
        password: password
    });

    simpanAkun(akun);

    tampilkanPesan("pesanRegistrasi", "Registrasi berhasil! Silakan login.", true);

    document.getElementById("formRegistrasi").reset();

    setTimeout(() => {
        bagianRegistrasi.classList.add("hidden");
        bagianLogin.classList.remove("hidden");

        document.getElementById("judulForm").textContent = "Masuk ke Akun";
        document.getElementById("deskripsiForm").textContent =
            "Silakan masuk untuk melanjutkan.";

        document.querySelectorAll(".role-option").forEach(item => {
            item.classList.toggle("active", item.dataset.role === "karyawan");
        });

        jenisLogin.value = "karyawan";
        document.getElementById("usernameLogin").value = username;
        tampilkanPesan("pesanLogin", "Akun berhasil dibuat. Silakan masuk.", true);
    }, 900);
});


// PROSES LOGIN
document.getElementById("formLogin").addEventListener("submit", function (e) {
    e.preventDefault();

    const username = document.getElementById("usernameLogin").value.trim();
    const password = document.getElementById("passwordLogin").value;
    const role = jenisLogin.value;

    if (role === "admin") {
        if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
            penggunaAktif = {
                nama: "Administrator",
                username: ADMIN_USERNAME,
                role: "admin"
            };

            mulaiSession();
        } else {
            tampilkanPesan("pesanLogin", "Username atau password Admin salah.");
        }

        return;
    }

    const akun = ambilAkun();

    const karyawan = akun.find(item =>
        item.username.toLowerCase() === username.toLowerCase() &&
        item.password === password
    );

    if (!karyawan) {
        tampilkanPesan("pesanLogin", "Username atau password Karyawan salah.");
        return;
    }

    penggunaAktif = {
        nama: karyawan.nama,
        username: karyawan.username,
        role: "karyawan"
    };

    mulaiSession();
});


/* =========================================
   SESSION DAN DASHBOARD
========================================= */

function mulaiSession() {
    sessionStorage.setItem(KEY_SESSION, JSON.stringify(penggunaAktif));

    document.getElementById("halamanLogin").classList.add("hidden");
    document.getElementById("halamanDashboard").classList.remove("hidden");

    tampilkanDashboard();
}

function tampilkanDashboard() {
    const admin = penggunaAktif.role === "admin";

    document.getElementById("namaPengguna").textContent = penggunaAktif.nama;
    document.getElementById("rolePengguna").textContent =
        admin ? "Administrator" : "Karyawan";

    document.getElementById("inisialPengguna").textContent =
        inisial(penggunaAktif.nama);

    document.getElementById("inisialTopbar").textContent =
        inisial(penggunaAktif.nama);

    document.getElementById("salamPengguna").textContent =
        penggunaAktif.nama.split(" ")[0];

    document.getElementById("pesanSelamatDatang").textContent = admin
        ? "Pantau dan kelola penilaian kinerja karyawan dengan lebih mudah."
        : "Selamat datang. Lihat informasi dan hasil penilaian kinerja Anda.";

    document.querySelectorAll(".admin-only").forEach(elemen => {
        elemen.classList.toggle("hidden", !admin);
    });

    document.getElementById("ringkasanKaryawan").classList.toggle("hidden", admin);

    document.getElementById("judulRingkasan").textContent =
        admin ? "Ringkasan Penilaian" : "Ringkasan Kinerja Saya";

    document.getElementById("subjudulRingkasan").textContent =
        admin
            ? "Informasi penilaian kinerja karyawan."
            : "Informasi hasil penilaian kinerja pribadi Anda.";

    document.getElementById("judulAktivitas").textContent =
        admin ? "Penilaian Terbaru" : "Informasi Penilaian Saya";

    document.getElementById("deskripsiAktivitas").textContent =
        admin
            ? "Daftar hasil penilaian karyawan terbaru."
            : "Ringkasan hasil penilaian kinerja Anda.";

    document.getElementById("tanggalHariIni").textContent =
        new Date().toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    perbaruiDashboard();
    tampilkanHasil();

    if (admin) {
        isiPilihanKaryawan();
    }

    bukaHalaman("beranda");
}


// LOGOUT
document.getElementById("tombolLogout").addEventListener("click", function () {
    sessionStorage.removeItem(KEY_SESSION);
    penggunaAktif = null;

    document.getElementById("halamanDashboard").classList.add("hidden");
    document.getElementById("halamanLogin").classList.remove("hidden");

    document.getElementById("formLogin").reset();
    tampilkanPesan("pesanLogin", "");
});


// NAVIGASI SIDEBAR
function bukaHalaman(id) {
    const admin = penggunaAktif && penggunaAktif.role === "admin";

    if (!admin && (id === "penilaian" || id === "tentang")) {
        id = "beranda";
    }

    document.querySelectorAll(".content-section").forEach(section => {
        section.classList.remove("active");
    });

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.remove("active");
    });

    const sectionTujuan = document.getElementById(id);
    if (!sectionTujuan) return;

    sectionTujuan.classList.add("active");

    const linkAktif = document.querySelector(`.nav-link[data-target="${id}"]`);
    if (linkAktif) linkAktif.classList.add("active");

    const judul = {
        beranda: "Beranda",
        penilaian: "Input Penilaian",
        hasil: "Hasil Penilaian",
        tentang: "Tentang Sistem"
    };

    document.getElementById("judulHalaman").textContent = judul[id];
    document.getElementById("namaHalaman").textContent = judul[id];
}

document.querySelectorAll(".nav-link, .text-button").forEach(link => {
    link.addEventListener("click", function (e) {
        e.preventDefault();
        const tujuan = this.dataset.target;
        if (tujuan) bukaHalaman(tujuan);
    });
});


/* =========================================
   FUZZY LOGIC MAMDANI
========================================= */

// Fuzzifikasi input: Rendah, Sedang, Tinggi
function keanggotaanInput(nilai, kategori) {
    if (kategori === "Rendah") {
        if (nilai <= 30) return 1;
        if (nilai < 50) return (50 - nilai) / 20;
        return 0;
    }

    if (kategori === "Sedang") {
        if (nilai <= 30 || nilai >= 70) return 0;
        if (nilai <= 50) return (nilai - 30) / 20;
        return (70 - nilai) / 20;
    }

    if (kategori === "Tinggi") {
        if (nilai <= 50) return 0;
        if (nilai < 70) return (nilai - 50) / 20;
        return 1;
    }

    return 0;
}


// Fungsi keanggotaan output
function keanggotaanOutput(nilai, kategori) {
    if (kategori === "Buruk") {
        if (nilai <= 30) return 1;
        if (nilai < 50) return (50 - nilai) / 20;
        return 0;
    }

    if (kategori === "Cukup") {
        if (nilai <= 30 || nilai >= 70) return 0;
        if (nilai <= 50) return (nilai - 30) / 20;
        return (70 - nilai) / 20;
    }

    if (kategori === "Baik") {
        if (nilai <= 50) return 0;
        if (nilai < 70) return (nilai - 50) / 20;
        return 1;
    }

    return 0;
}


// Konsekuen aturan berdasarkan kombinasi input
function tentukanKonsekuen(indeks) {
    const jumlah = indeks.reduce((total, nilai) => total + nilai, 0);

    if (jumlah <= 2) return "Buruk";
    if (jumlah <= 4) return "Cukup";
    return "Baik";
}


// Membuat 27 aturan fuzzy
function buatAturanFuzzy() {
    const label = ["Rendah", "Sedang", "Tinggi"];
    const aturan = [];

    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            for (let k = 0; k < 3; k++) {
                const indeks = [i, j, k];

                aturan.push({
                    disiplin: label[i],
                    produktivitas: label[j],
                    tanggungJawab: label[k],
                    output: tentukanKonsekuen(indeks)
                });
            }
        }
    }

    return aturan;
}


// Proses utama Mamdani
function hitungMamdani(disiplin, produktivitas, tanggungJawab) {
    const label = ["Rendah", "Sedang", "Tinggi"];

    const fuzzifikasi = {
        disiplin: {},
        produktivitas: {},
        tanggungJawab: {}
    };

    label.forEach(kategori => {
        fuzzifikasi.disiplin[kategori] =
            keanggotaanInput(disiplin, kategori);

        fuzzifikasi.produktivitas[kategori] =
            keanggotaanInput(produktivitas, kategori);

        fuzzifikasi.tanggungJawab[kategori] =
            keanggotaanInput(tanggungJawab, kategori);
    });

    const aturan = buatAturanFuzzy();
    const aturanAktif = [];

    // Evaluasi aturan menggunakan operator MIN
    aturan.forEach((rule, index) => {
        const nilaiDisiplin = fuzzifikasi.disiplin[rule.disiplin];
        const nilaiProduktivitas = fuzzifikasi.produktivitas[rule.produktivitas];
        const nilaiTanggungJawab = fuzzifikasi.tanggungJawab[rule.tanggungJawab];

        const alpha = Math.min(
            nilaiDisiplin,
            nilaiProduktivitas,
            nilaiTanggungJawab
        );

        if (alpha > 0) {
            aturanAktif.push({
                nomor: index + 1,
                disiplin: rule.disiplin,
                produktivitas: rule.produktivitas,
                tanggungJawab: rule.tanggungJawab,
                output: rule.output,
                alpha: alpha
            });
        }
    });

    // Implikasi dan agregasi
    const agregasi = [];
    let pembilang = 0;
    let penyebut = 0;

    for (let z = 0; z <= 100.0001; z += 0.5) {
        let nilaiGabungan = 0;

        ["Buruk", "Cukup", "Baik"].forEach(kategori => {
            let alphaMaks = 0;

            aturanAktif.forEach(rule => {
                if (rule.output === kategori) {
                    alphaMaks = Math.max(alphaMaks, rule.alpha);
                }
            });

            // Implikasi MIN
            const hasilImplikasi = Math.min(
                alphaMaks,
                keanggotaanOutput(z, kategori)
            );

            // Agregasi MAX
            nilaiGabungan = Math.max(nilaiGabungan, hasilImplikasi);
        });

        agregasi.push({
            z: Number(z.toFixed(1)),
            mu: nilaiGabungan
        });

        pembilang += z * nilaiGabungan;
        penyebut += nilaiGabungan;
    }

    const nilaiAkhir = penyebut === 0 ? 0 : pembilang / penyebut;

    return {
        fuzzifikasi,
        aturanAktif,
        totalAturan: aturan.length,
        agregasi,
        pembilang,
        penyebut,
        nilaiAkhir,
        kategori: kategoriDariNilai(nilaiAkhir)
    };
}


/* =========================================
   INPUT DAN PROSES PENILAIAN ADMIN
========================================= */

function isiPilihanKaryawan() {
    const select = document.getElementById("akunKaryawan");
    const akun = ambilAkun();

    select.innerHTML = '<option value="">-- Pilih Karyawan --</option>';

    akun.forEach(karyawan => {
        const option = document.createElement("option");
        option.value = karyawan.username;
        option.textContent = karyawan.nama + " (" + karyawan.username + ")";
        select.appendChild(option);
    });
}

document.getElementById("formPenilaian").addEventListener("submit", function (e) {
    e.preventDefault();

    if (!penggunaAktif || penggunaAktif.role !== "admin") {
        return;
    }

    const username = document.getElementById("akunKaryawan").value;
    const disiplin = Number(document.getElementById("disiplin").value);
    const produktivitas = Number(document.getElementById("produktivitas").value);
    const tanggungJawab = Number(document.getElementById("tanggungJawab").value);

    if (!username) {
        tampilkanPesan("pesanPenilaian", "Silakan pilih karyawan.");
        return;
    }

    const nilaiInput = [disiplin, produktivitas, tanggungJawab];

    if (nilaiInput.some(nilai =>
        !Number.isFinite(nilai) || nilai < 0 || nilai > 100
    )) {
        tampilkanPesan("pesanPenilaian", "Nilai harus berada pada rentang 0 sampai 100.");
        return;
    }

    const akun = ambilAkun();
    const karyawan = akun.find(item => item.username === username);

    if (!karyawan) {
        tampilkanPesan("pesanPenilaian", "Data karyawan tidak ditemukan.");
        return;
    }

    const hasilMamdani = hitungMamdani(
        disiplin,
        produktivitas,
        tanggungJawab
    );

    const hasilBaru = {
        username: karyawan.username,
        nama: karyawan.nama,
        disiplin: disiplin,
        produktivitas: produktivitas,
        tanggungJawab: tanggungJawab,
        nilaiAkhir: Number(hasilMamdani.nilaiAkhir.toFixed(2)),
        kategori: hasilMamdani.kategori,
        tanggal: new Date().toISOString(),
        detail: hasilMamdani
    };

    // Satu hasil terbaru untuk setiap karyawan
    let semuaHasil = ambilHasil();

    semuaHasil = semuaHasil.filter(item =>
        item.username !== username
    );

    semuaHasil.push(hasilBaru);
    simpanHasil(semuaHasil);

    tampilkanPesan("pesanPenilaian", "Penilaian berhasil diproses.", true);

    tampilkanPreview(hasilBaru);

    this.reset();

    isiPilihanKaryawan();
    perbaruiDashboard();
    tampilkanHasil();
});


/* =========================================
   TAMPILAN HASIL SETELAH PROSES
========================================= */

function tampilkanPreview(data) {
    const preview = document.getElementById("hasilProses");

    preview.classList.remove("hidden");

    preview.innerHTML = `
        <div class="card-heading">
            <div>
                <h3>Penilaian Berhasil Diproses</h3>
                <p>Berikut hasil penilaian karyawan.</p>
            </div>
            <span class="category-pill ${kategoriClass(data.kategori)}">
                ${escapeHTML(data.kategori)}
            </span>
        </div>

        <strong>${escapeHTML(data.nama)}</strong>
        <div class="preview-score">${data.nilaiAkhir.toFixed(2)}</div>

        <p style="font-size:11px;color:#89859a;">
            Kedisiplinan: ${data.disiplin} |
            Produktivitas: ${data.produktivitas} |
            Tanggung Jawab: ${data.tanggungJawab}
        </p>

        <button type="button" class="text-button" id="lihatHasilSetelahProses">
            Lihat semua hasil penilaian →
        </button>
    `;

    document.getElementById("lihatHasilSetelahProses").addEventListener("click", () => {
        bukaHalaman("hasil");
    });
}


/* =========================================
   MEMPERBARUI RINGKASAN DASHBOARD
========================================= */

function perbaruiDashboard() {
    const semuaAkun = ambilAkun();
    const semuaHasil = ambilHasil();

    if (penggunaAktif.role === "admin") {
        document.getElementById("totalKaryawan").textContent =
            semuaAkun.length;

        document.getElementById("totalDinilai").textContent =
            semuaHasil.length;

        document.getElementById("totalBaik").textContent =
            semuaHasil.filter(item => item.kategori === "Baik").length;

        tampilkanAktivitas(semuaHasil);
    } else {
        const hasilPribadi = semuaHasil.find(item =>
            item.username === penggunaAktif.username
        );

        if (hasilPribadi) {
            document.getElementById("nilaiPribadiBeranda").textContent =
                hasilPribadi.nilaiAkhir.toFixed(2);

            document.getElementById("kategoriPribadiBeranda").textContent =
                hasilPribadi.kategori;

            document.getElementById("kategoriPribadiBeranda").className =
                "category-pill " + kategoriClass(hasilPribadi.kategori);

            tampilkanAktivitas([hasilPribadi]);
        } else {
            document.getElementById("nilaiPribadiBeranda").textContent = "-";
            document.getElementById("kategoriPribadiBeranda").textContent =
                "Belum dinilai";

            document.getElementById("kategoriPribadiBeranda").className =
                "category-pill";

            tampilkanAktivitas([]);
        }
    }
}


function tampilkanAktivitas(data) {
    const container = document.getElementById("aktivitasTerbaru");

    const urut = [...data].sort((a, b) =>
        new Date(b.tanggal) - new Date(a.tanggal)
    );

    if (urut.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                Belum ada data penilaian.
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Nama Karyawan</th>
                    <th>Nilai Akhir</th>
                    <th>Kategori</th>
                    <th>Tanggal</th>
                </tr>
            </thead>
            <tbody>
                ${urut.slice(0, 5).map(item => `
                    <tr>
                        <td class="table-name">${escapeHTML(item.nama)}</td>
                        <td>${Number(item.nilaiAkhir).toFixed(2)}</td>
                        <td>
                            <span class="category-pill ${kategoriClass(item.kategori)}">
                                ${escapeHTML(item.kategori)}
                            </span>
                        </td>
                        <td>${formatTanggal(item.tanggal)}</td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    `;
}


/* =========================================
   MENAMPILKAN HASIL PENILAIAN
========================================= */

function tampilkanHasil() {
    const container = document.getElementById("hasilPenilaian");

    let data = ambilHasil();

    if (penggunaAktif.role === "karyawan") {
        data = data.filter(item =>
            item.username === penggunaAktif.username
        );

        document.getElementById("deskripsiHalamanHasil").textContent =
            "Berikut hasil penilaian kinerja pribadi Anda.";
    } else {
        document.getElementById("deskripsiHalamanHasil").textContent =
            "Daftar seluruh hasil penilaian karyawan.";
    }

    data.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

    if (data.length === 0) {
        container.innerHTML = `
            <div class="content-card empty-state">
                <h3>Belum Ada Hasil Penilaian</h3>
                <p>Hasil penilaian akan ditampilkan setelah proses evaluasi dilakukan oleh Admin.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = data.map((item, index) => {
        const detailId = "detail-" + index;

        return `
            <div class="result-card">
                <div class="result-card-top">
                    <div class="result-person">
                        <div class="profile-avatar">${escapeHTML(inisial(item.nama))}</div>
                        <div>
                            <strong>${escapeHTML(item.nama)}</strong>
                            <small>${escapeHTML(item.username)} · ${formatTanggal(item.tanggal)}</small>
                        </div>
                    </div>

                    <div class="result-score">
                        <strong>${Number(item.nilaiAkhir).toFixed(2)}</strong>
                        <span class="category-pill ${kategoriClass(item.kategori)}">
                            ${escapeHTML(item.kategori)}
                        </span>
                    </div>
                </div>

                <div class="result-indicators">
                    <div>
                        <span>Kedisiplinan</span>
                        <strong>${item.disiplin}</strong>
                    </div>
                    <div>
                        <span>Produktivitas</span>
                        <strong>${item.produktivitas}</strong>
                    </div>
                    <div>
                        <span>Tanggung Jawab</span>
                        <strong>${item.tanggungJawab}</strong>
                    </div>
                </div>

                ${penggunaAktif.role === "admin" ? `
                    <button type="button" class="detail-button" data-detail="${detailId}">
                        Lihat detail perhitungan Mamdani ↓
                    </button>

                    <div class="detail-content" id="${detailId}">
                        ${buatTampilanDetail(item)}
                    </div>
                ` : ""}
            </div>
        `;
    }).join("");

    document.querySelectorAll(".detail-button").forEach(button => {
        button.addEventListener("click", function () {
            const detail = document.getElementById(this.dataset.detail);
            detail.classList.toggle("show");

            this.textContent = detail.classList.contains("show")
                ? "Tutup detail perhitungan ↑"
                : "Lihat detail perhitungan Mamdani ↓";
        });
    });
}


/* =========================================
   DETAIL PERHITUNGAN MAMDANI
   HANYA UNTUK ADMIN
========================================= */

function buatTampilanDetail(item) {
    if (penggunaAktif.role !== "admin") return "";

    const detail = item.detail;

    if (!detail) {
        return "<p>Detail perhitungan tidak tersedia untuk data ini.</p>";
    }

    const f = detail.fuzzifikasi;

    const tampilkanFuzzifikasi = (judul, data) => `
        <h4>${judul}</h4>
        <table class="detail-table">
            <thead>
                <tr>
                    <th>Himpunan</th>
                    <th>Derajat Keanggotaan</th>
                </tr>
            </thead>
            <tbody>
                ${["Rendah", "Sedang", "Tinggi"].map(label => `
                    <tr>
                        <td>${label}</td>
                        <td>${data[label].toFixed(3)}</td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    `;

    const aturanHTML = detail.aturanAktif.map(rule => `
        <tr>
            <td>${rule.nomor}</td>
            <td>${rule.disiplin}</td>
            <td>${rule.produktivitas}</td>
            <td>${rule.tanggungJawab}</td>
            <td>${rule.output}</td>
            <td>${rule.alpha.toFixed(3)}</td>
        </tr>
    `).join("");

    return `
        <h4>1. Fuzzifikasi</h4>
        <p>Nilai input diubah menjadi derajat keanggotaan pada himpunan Rendah, Sedang, dan Tinggi.</p>

        ${tampilkanFuzzifikasi("Kedisiplinan", f.disiplin)}
        ${tampilkanFuzzifikasi("Produktivitas", f.produktivitas)}
        ${tampilkanFuzzifikasi("Tanggung Jawab", f.tanggungJawab)}

        <h4>2. Evaluasi Aturan Fuzzy</h4>
        <p>Total terdapat ${detail.totalAturan} aturan fuzzy. Aturan yang memiliki nilai aktivasi lebih dari nol ditampilkan berikut ini. Operator AND menggunakan MIN.</p>

        <div class="table-wrapper">
            <table class="detail-table">
                <thead>
                    <tr>
                        <th>No.</th>
                        <th>Disiplin</th>
                        <th>Produktivitas</th>
                        <th>Tanggung Jawab</th>
                        <th>Output</th>
                        <th>α</th>
                    </tr>
                </thead>
                <tbody>${aturanHTML}</tbody>
            </table>
        </div>

        <h4>3. Implikasi dan Agregasi</h4>
        <p>Implikasi menggunakan MIN untuk memotong fungsi keanggotaan output berdasarkan nilai α. Selanjutnya, hasil seluruh aturan digabungkan menggunakan MAX.</p>

        <h4>4. Defuzzifikasi Centroid</h4>
        <p>Rumus: Z = Σ(z × μ(z)) / Σμ(z)</p>
        <p>Σ(z × μ(z)) = ${detail.pembilang.toFixed(3)}</p>
        <p>Σμ(z) = ${detail.penyebut.toFixed(3)}</p>
        <p>Nilai akhir = ${detail.pembilang.toFixed(3)} / ${detail.penyebut.toFixed(3)}</p>

        <h4>Hasil Akhir</h4>
        <p><strong>Nilai: ${Number(item.nilaiAkhir).toFixed(2)}</strong></p>
        <p><strong>Kategori: ${escapeHTML(item.kategori)}</strong></p>
    `;
}


/* =========================================
   RESET FORM DAN INISIALISASI
========================================= */

document.getElementById("formPenilaian").addEventListener("reset", function () {
    tampilkanPesan("pesanPenilaian", "");
});


// Periksa session ketika halaman dibuka atau di-refresh
document.addEventListener("DOMContentLoaded", function () {
    const session = ambilSession();

    if (session) {
        penggunaAktif = session;

        document.getElementById("halamanLogin").classList.add("hidden");
        document.getElementById("halamanDashboard").classList.remove("hidden");

        tampilkanDashboard();
    }
});
