
// ========================================
// PENYIMPANAN DATA
// ========================================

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

function ambilSession() {
    return JSON.parse(sessionStorage.getItem(KEY_SESSION));
}


// ========================================
// ELEMEN HALAMAN
// ========================================

const halamanLogin = document.getElementById("halamanLogin");
const halamanDashboard = document.getElementById("halamanDashboard");

const formLogin = document.getElementById("formLogin");
const formRegistrasi = document.getElementById("formRegistrasi");
const formPenilaian = document.getElementById("formPenilaian");

const bagianLogin = document.getElementById("bagianLogin");
const bagianRegistrasi = document.getElementById("bagianRegistrasi");

const jenisLogin = document.getElementById("jenisLogin");


// ========================================
// NOTIFIKASI
// ========================================

let timerNotifikasi;

function tampilkanNotifikasi(pesan) {
    const notifikasi = document.getElementById("notifikasi");

    notifikasi.textContent = pesan;
    notifikasi.classList.add("show");

    clearTimeout(timerNotifikasi);

    timerNotifikasi = setTimeout(() => {
        notifikasi.classList.remove("show");
    }, 2800);
}

function tampilkanPesanForm(pesan, tipe = "success") {
    const elemen = document.getElementById("pesanPenilaian");

    elemen.textContent = pesan;
    elemen.className = "toast-message " + tipe;
}


// ========================================
// PEMILIHAN ROLE LOGIN
// ========================================

document.querySelectorAll(".role-option").forEach(button => {
    button.addEventListener("click", function () {
        document.querySelectorAll(".role-option").forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");
        jenisLogin.value = this.dataset.role;

        bagianLogin.classList.remove("hidden");
        bagianRegistrasi.classList.add("hidden");

        document.getElementById("pesanLogin").textContent = "";
        document.getElementById("pesanRegistrasi").textContent = "";

        document.getElementById("tautanDaftar").style.display =
            jenisLogin.value === "karyawan" ? "block" : "none";
    });
});


// ========================================
// PINDAH LOGIN DAN REGISTRASI
// ========================================

document.getElementById("linkDaftar").addEventListener("click", function (e) {
    e.preventDefault();

    if (jenisLogin.value !== "karyawan") return;

    bagianLogin.classList.add("hidden");
    bagianRegistrasi.classList.remove("hidden");
});

document.getElementById("linkLogin").addEventListener("click", function (e) {
    e.preventDefault();

    bagianRegistrasi.classList.add("hidden");
    bagianLogin.classList.remove("hidden");
});


// ========================================
// REGISTRASI KARYAWAN
// ========================================

formRegistrasi.addEventListener("submit", function (e) {
    e.preventDefault();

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
    formRegistrasi.reset();

    pesan.style.color = "#299b70";
    pesan.textContent = "Registrasi berhasil. Silakan login.";

    setTimeout(() => {
        bagianRegistrasi.classList.add("hidden");
        bagianLogin.classList.remove("hidden");
        document.getElementById("pesanLogin").textContent =
            "Akun berhasil dibuat. Silakan masuk.";
    }, 900);
});


// ========================================
// LOGIN
// ========================================

formLogin.addEventListener("submit", function (e) {
    e.preventDefault();

    const username = document.getElementById("usernameLogin").value.trim();
    const password = document.getElementById("passwordLogin").value;
    const role = jenisLogin.value;

    let akunLogin = null;

    if (role === "admin") {
        if (username === "admin" && password === "12345") {
            akunLogin = {
                nama: "Administrator",
                username: "admin",
                role: "admin"
            };
        }
    } else {
        akunLogin = ambilAkun().find(item =>
            item.username.toLowerCase() === username.toLowerCase() &&
            item.password === password &&
            item.role === "karyawan"
        );
    }

    if (!akunLogin) {
        document.getElementById("pesanLogin").textContent =
            "Username atau password salah.";
        return;
    }

    sessionStorage.setItem(KEY_SESSION, JSON.stringify(akunLogin));
    formLogin.reset();

    document.getElementById("pesanLogin").textContent = "";

    tampilkanDashboard();
});


// ========================================
// DASHBOARD
// ========================================

function tampilkanDashboard() {
    const pengguna = ambilSession();
    if (!pengguna) return;

    halamanLogin.classList.add("hidden");
    halamanDashboard.classList.remove("hidden");

    document.getElementById("namaPengguna").textContent = pengguna.nama;
    document.getElementById("avatarPengguna").textContent =
        pengguna.role === "admin"
            ? "A"
            : pengguna.nama.charAt(0).toUpperCase();

    document.getElementById("rolePengguna").textContent =
        pengguna.role === "admin" ? "Administrator" : "Karyawan";

    document.getElementById("roleTopbar").textContent =
        pengguna.role === "admin" ? "ADMIN" : "KARYAWAN";

    document.getElementById("namaSapaan").textContent =
        pengguna.role === "admin" ? "Admin" : pengguna.nama;

    document.querySelectorAll(".admin-only").forEach(element => {
        element.classList.toggle("hidden", pengguna.role !== "admin");
    });

    document.getElementById("deskripsiHasil").textContent =
        pengguna.role === "admin"
            ? "Berikut merupakan hasil penilaian seluruh karyawan."
            : "Berikut merupakan hasil penilaian kinerja Anda.";

    tampilkanKaryawan();
    perbaruiRingkasan();
    tampilkanHasil();
    pindahHalaman("beranda");
}


// ========================================
// NAVIGASI
// ========================================

document.querySelectorAll(".menu-item").forEach(button => {
    button.addEventListener("click", function () {
        const pengguna = ambilSession();
        if (!pengguna) return;

        const halaman = this.dataset.page;

        if (
            pengguna.role !== "admin" &&
            (halaman === "penilaian" || halaman === "tentang")
        ) {
            return;
        }

        pindahHalaman(halaman);
    });
});

function pindahHalaman(namaHalaman) {
    document.querySelectorAll(".content-section").forEach(section => {
        section.classList.remove("active-section");
    });

    const tujuan = document.getElementById(namaHalaman);
    if (!tujuan) return;

    tujuan.classList.add("active-section");

    document.querySelectorAll(".menu-item").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === namaHalaman
        );
    });

    const judul = {
        beranda: "Beranda",
        penilaian: "Input Penilaian",
        hasil: "Hasil Penilaian",
        tentang: "Tentang Sistem"
    };

    document.getElementById("judulHalaman").textContent =
        judul[namaHalaman] || "KinerjaKu";

    if (namaHalaman === "hasil") tampilkanHasil();
    if (namaHalaman === "beranda") perbaruiRingkasan();
}


// ========================================
// DAFTAR KARYAWAN
// ========================================

function tampilkanKaryawan() {
    const select = document.getElementById("akunKaryawan");
    select.innerHTML = '<option value="">Pilih karyawan</option>';

    ambilAkun().forEach(item => {
        if (item.role !== "karyawan") return;

        const option = document.createElement("option");
        option.value = item.username;
        option.textContent = item.nama + " (" + item.username + ")";
        select.appendChild(option);
    });
}


// ========================================
// FUNGSI KEANGGOTAAN FUZZY
// ========================================

function rendah(x) {
    if (x <= 30) return 1;
    if (x >= 50) return 0;
    return (50 - x) / 20;
}

function sedang(x) {
    if (x <= 30 || x >= 70) return 0;
    if (x <= 50) return (x - 30) / 20;
    return (70 - x) / 20;
}

function tinggi(x) {
    if (x <= 50) return 0;
    if (x >= 70) return 1;
    return (x - 50) / 20;
}

function outputBuruk(z) {
    if (z <= 30) return 1;
    if (z >= 50) return 0;
    return (50 - z) / 20;
}

function outputCukup(z) {
    if (z <= 30 || z >= 70) return 0;
    if (z <= 50) return (z - 30) / 20;
    return (70 - z) / 20;
}

function outputBaik(z) {
    if (z <= 50) return 0;
    if (z >= 70) return 1;
    return (z - 50) / 20;
}


// ========================================
// PERHITUNGAN FUZZY MAMDANI
// ========================================

function hitungMamdani(disiplin, produktivitas, tanggungJawab) {

    const nilaiDisiplin = [
        rendah(disiplin),
        sedang(disiplin),
        tinggi(disiplin)
    ];

    const nilaiProduktivitas = [
        rendah(produktivitas),
        sedang(produktivitas),
        tinggi(produktivitas)
    ];

    const nilaiTanggungJawab = [
        rendah(tanggungJawab),
        sedang(tanggungJawab),
        tinggi(tanggungJawab)
    ];

    const aturan = [];

    // Membentuk 27 aturan fuzzy
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            for (let k = 0; k < 3; k++) {

                const kekuatan = Math.min(
                    nilaiDisiplin[i],
                    nilaiProduktivitas[j],
                    nilaiTanggungJawab[k]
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

                aturan.push({ kekuatan, keluaran });
            }
        }
    }

    // Komposisi aturan menggunakan MAX
    const agregasi = [];

    for (let z = 0; z <= 100; z += 0.5) {
        let buruk = 0;
        let cukup = 0;
        let baik = 0;

        aturan.forEach(rule => {
            if (rule.keluaran === "buruk") {
                buruk = Math.max(
                    buruk,
                    Math.min(rule.kekuatan, outputBuruk(z))
                );
            }

            if (rule.keluaran === "cukup") {
                cukup = Math.max(
                    cukup,
                    Math.min(rule.kekuatan, outputCukup(z))
                );
            }

            if (rule.keluaran === "baik") {
                baik = Math.max(
                    baik,
                    Math.min(rule.kekuatan, outputBaik(z))
                );
            }
        });

        agregasi.push({
            z,
            nilai: Math.max(buruk, cukup, baik)
        });
    }

    // Defuzzifikasi Centroid
    let pembilang = 0;
    let penyebut = 0;

    agregasi.forEach(item => {
        pembilang += item.z * item.nilai;
        penyebut += item.nilai;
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


// ========================================
// INPUT DAN SIMPAN PENILAIAN
// ========================================

formPenilaian.addEventListener("submit", function (e) {
    e.preventDefault();

    const pengguna = ambilSession();

    if (!pengguna || pengguna.role !== "admin") return;

    const username = document.getElementById("akunKaryawan").value;
    const disiplin = Number(document.getElementById("disiplin").value);
    const produktivitas = Number(document.getElementById("produktivitas").value);
    const tanggungJawab = Number(document.getElementById("tanggungJawab").value);

    if (!username) {
        tampilkanPesanForm("Silakan pilih karyawan terlebih dahulu.", "error");
        return;
    }

    const nilai = [disiplin, produktivitas, tanggungJawab];

    if (!nilai.every(x => Number.isFinite(x) && x >= 0 && x <= 100)) {
        tampilkanPesanForm("Nilai harus berada di antara 0 sampai 100.", "error");
        return;
    }

    const karyawan = ambilAkun().find(item =>
        item.username === username && item.role === "karyawan"
    );

    if (!karyawan) {
        tampilkanPesanForm("Data karyawan tidak ditemukan.", "error");
        return;
    }

    // Proses Mamdani langsung tanpa pop-up konfirmasi
    const hasil = hitungMamdani(
        disiplin,
        produktivitas,
        tanggungJawab
    );

    const sekarang = new Date();

    const dataBaru = {
        nama: karyawan.nama,
        username: karyawan.username,
        disiplin,
        produktivitas,
        tanggungJawab,
        nilaiAkhir: hasil.nilaiAkhir,
        kategori: hasil.kategori,
        tanggal: sekarang.toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        }),
        jam: sekarang.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
        })
    };

    // Ganti penilaian lama dengan penilaian terbaru
    const semuaHasil = ambilHasil().filter(item =>
        item.username !== username
    );

    semuaHasil.push(dataBaru);
    simpanHasil(semuaHasil);

    formPenilaian.reset();

    tampilkanPesanForm(
        "✓ Penilaian berhasil diproses dan disimpan. Hasil sudah diperbarui.",
        "success"
    );

    tampilkanHasil();
    perbaruiRingkasan();
    tampilkanKaryawan();
});


// ========================================
// KETERANGAN HASIL
// ========================================

function keteranganKategori(kategori) {
    if (kategori === "Buruk") {
        return "Kinerja masih perlu ditingkatkan, terutama pada aspek kedisiplinan, produktivitas, dan tanggung jawab. Diperlukan evaluasi serta perbaikan agar hasil kerja menjadi lebih baik.";
    }

    if (kategori === "Cukup") {
        return "Kinerja sudah cukup baik dalam menjalankan pekerjaan. Namun, masih ada beberapa aspek yang perlu dikembangkan agar hasil kerja lebih optimal.";
    }

    return "Kinerja menunjukkan hasil yang baik. Karyawan dinilai mampu menjalankan pekerjaan dengan baik dalam aspek kedisiplinan, produktivitas, dan tanggung jawab.";
}


// ========================================
// MENAMPILKAN HASIL PENILAIAN
// TANPA DETAIL PERHITUNGAN
// ========================================

function tampilkanHasil() {
    const pengguna = ambilSession();
    if (!pengguna) return;

    const container = document.getElementById("hasilPenilaian");

    let hasil = ambilHasil();

    // Karyawan hanya dapat melihat hasil miliknya
    if (pengguna.role === "karyawan") {
        hasil = hasil.filter(item =>
            item.username === pengguna.username
        );
    }

    hasil.sort((a, b) => b.nilaiAkhir - a.nilaiAkhir);

    container.innerHTML = "";

    if (hasil.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div>▤</div>
                <h3>Belum Ada Penilaian</h3>
                <p>Hasil penilaian akan ditampilkan di sini.</p>
            </div>
        `;
        return;
    }

    hasil.forEach(item => {
        const kategori = String(item.kategori || "Cukup").toLowerCase();

        const card = document.createElement("article");
        card.className = "result-card";

        const header = document.createElement("div");
        header.className = "result-header";

        const identitas = document.createElement("div");
        identitas.className = "result-employee";

        const nama = document.createElement("h3");
        nama.textContent = item.nama || "Karyawan";

        const username = document.createElement("p");
        username.textContent = "Username: " + (item.username || "-");

        identitas.append(nama, username);

        const waktu = document.createElement("div");
        waktu.className = "result-date";
        waktu.textContent =
            "Tanggal: " + (item.tanggal || "Tidak tersedia") +
            " · Jam: " + (item.jam || "Tidak tersedia");

        header.append(identitas, waktu);

        const divider = document.createElement("div");
        divider.className = "result-divider";

        // Hanya tiga nilai input yang ditampilkan
        const daftarNilai = [
            ["Kedisiplinan", item.disiplin],
            ["Produktivitas", item.produktivitas],
            ["Tanggung Jawab", item.tanggungJawab]
        ];

        const inputGrid = document.createElement("div");
        inputGrid.className = "result-inputs";

        daftarNilai.forEach(([label, nilai]) => {
            const kotak = document.createElement("div");
            kotak.className = "result-input-row";

            const namaLabel = document.createElement("span");
            namaLabel.textContent = label;

            const angka = document.createElement("strong");
            angka.textContent = nilai ?? "-";

            kotak.append(namaLabel, angka);
            inputGrid.appendChild(kotak);
        });

        // Ringkasan hasil akhir
        const final = document.createElement("div");
        final.className = "result-final";

        const labelFinal = document.createElement("span");
        labelFinal.textContent = "Nilai Akhir";

        const nilaiFinal = document.createElement("strong");
        nilaiFinal.textContent = Number(item.nilaiAkhir).toFixed(2);

        final.append(labelFinal, nilaiFinal);

        const badge = document.createElement("div");
        badge.className = "result-category " + kategori;
        badge.textContent = "Kategori: " + (item.kategori || "Cukup");

        const keterangan = document.createElement("p");
        keterangan.className = "result-description";
        keterangan.textContent = keteranganKategori(item.kategori);

        // Tidak ada detail, rumus, atau tombol perhitungan
        card.append(
            header,
            divider,
            inputGrid,
            final,
            badge,
            keterangan
        );

        container.appendChild(card);
    });
}


// ========================================
// RINGKASAN BERANDA
// ========================================

function perbaruiRingkasan() {
    const pengguna = ambilSession();
    if (!pengguna) return;

    const semuaAkun = ambilAkun();

    let hasil = ambilHasil();

    let jumlahKaryawan = semuaAkun.filter(item =>
        item.role === "karyawan"
    ).length;

    if (pengguna.role === "karyawan") {
        hasil = hasil.filter(item =>
            item.username === pengguna.username
        );
        jumlahKaryawan = 1;
    }

    const buruk = hasil.filter(item => item.kategori === "Buruk").length;
    const cukup = hasil.filter(item => item.kategori === "Cukup").length;
    const baik = hasil.filter(item => item.kategori === "Baik").length;

    document.getElementById("totalKaryawan").textContent = jumlahKaryawan;
    document.getElementById("totalPenilaian").textContent = hasil.length;
    document.getElementById("totalBaik").textContent = baik;

    document.getElementById("jumlahBuruk").textContent = buruk + " Karyawan";
    document.getElementById("jumlahCukup").textContent = cukup + " Karyawan";
    document.getElementById("jumlahBaik").textContent = baik + " Karyawan";
}


// ========================================
// LOGOUT DENGAN MODAL
// ========================================

const modalLogout = document.getElementById("modalLogout");

document.getElementById("tombolLogout").addEventListener("click", () => {
    modalLogout.classList.remove("hidden");
});

function tutupModalLogout() {
    modalLogout.classList.add("hidden");
}

document.getElementById("batalLogout").addEventListener("click", tutupModalLogout);

modalLogout.addEventListener("click", function (e) {
    if (e.target === modalLogout) {
        tutupModalLogout();
    }
});

document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") tutupModalLogout();
});

document.getElementById("konfirmasiLogout").addEventListener("click", function () {
    this.disabled = true;
    this.textContent = "Keluar...";

    tutupModalLogout();

    setTimeout(() => {
        sessionStorage.removeItem(KEY_SESSION);

        halamanDashboard.classList.add("hidden");
        halamanLogin.classList.remove("hidden");

        bagianLogin.classList.remove("hidden");
        bagianRegistrasi.classList.add("hidden");

        formLogin.reset();
        formRegistrasi.reset();
        formPenilaian.reset();

        document.querySelectorAll(".role-option").forEach(button => {
            button.classList.toggle("active", button.dataset.role === "admin");
        });

        jenisLogin.value = "admin";
        document.getElementById("tautanDaftar").style.display = "none";

        document.getElementById("pesanLogin").textContent = "";
        document.getElementById("pesanRegistrasi").textContent = "";
        document.getElementById("pesanPenilaian").className = "toast-message";

        this.disabled = false;
        this.textContent = "Ya, Keluar";
    }, 250);
});


// ========================================
// CEK SESSION SAAT HALAMAN DIBUKA
// ========================================

if (ambilSession()) {
    tampilkanDashboard();
} else {
    halamanDashboard.classList.add("hidden");
    halamanLogin.classList.remove("hidden");
    document.getElementById("tautanDaftar").style.display = "none";
}
