
// ========================================
// KONFIGURASI DAN PENYIMPANAN DATA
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

const pesanLogin = document.getElementById("pesanLogin");
const pesanRegistrasi = document.getElementById("pesanRegistrasi");
const pesanPenilaian = document.getElementById("pesanPenilaian");


// ========================================
// LOGIN DAN PEMILIHAN ROLE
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

        pesanLogin.textContent = "";
        pesanRegistrasi.textContent = "";

        const tautanDaftar = document.getElementById("tautanDaftar");

        tautanDaftar.style.display =
            jenisLogin.value === "karyawan" ? "block" : "none";
    });
});


// ========================================
// TAMPILAN REGISTRASI
// ========================================

document.getElementById("linkDaftar").addEventListener("click", function (e) {
    e.preventDefault();

    if (jenisLogin.value !== "karyawan") {
        return;
    }

    bagianLogin.classList.add("hidden");
    bagianRegistrasi.classList.remove("hidden");

    pesanRegistrasi.textContent = "";
});

document.getElementById("linkLogin").addEventListener("click", function (e) {
    e.preventDefault();

    bagianRegistrasi.classList.add("hidden");
    bagianLogin.classList.remove("hidden");

    pesanLogin.textContent = "";
});


// ========================================
// REGISTRASI KARYAWAN
// ========================================

formRegistrasi.addEventListener("submit", function (e) {
    e.preventDefault();

    const nama = document.getElementById("namaRegistrasi").value.trim();
    const username = document.getElementById("usernameRegistrasi").value.trim();
    const password = document.getElementById("passwordRegistrasi").value;

    if (!nama || !username || !password) {
        pesanRegistrasi.textContent = "Semua data harus diisi.";
        return;
    }

    if (username.toLowerCase() === "admin") {
        pesanRegistrasi.textContent = "Username tersebut tidak dapat digunakan.";
        return;
    }

    const akun = ambilAkun();

    const sudahAda = akun.some(item =>
        item.username.toLowerCase() === username.toLowerCase()
    );

    if (sudahAda) {
        pesanRegistrasi.textContent = "Username sudah digunakan.";
        return;
    }

    akun.push({
        nama: nama,
        username: username,
        password: password,
        role: "karyawan"
    });

    simpanAkun(akun);

    pesanRegistrasi.style.color = "#299b70";
    pesanRegistrasi.textContent = "Registrasi berhasil. Silakan login.";

    formRegistrasi.reset();

    setTimeout(() => {
        bagianRegistrasi.classList.add("hidden");
        bagianLogin.classList.remove("hidden");

        pesanLogin.style.color = "#299b70";
        pesanLogin.textContent = "Akun berhasil dibuat. Silakan masuk.";
    }, 1000);
});


// ========================================
// LOGIN ADMIN DAN KARYAWAN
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
        const akun = ambilAkun();

        akunLogin = akun.find(item =>
            item.username.toLowerCase() === username.toLowerCase() &&
            item.password === password
        );

        if (akunLogin && akunLogin.role !== "karyawan") {
            akunLogin = null;
        }
    }

    if (!akunLogin) {
        pesanLogin.style.color = "#d34c5a";
        pesanLogin.textContent = "Username atau password salah.";
        return;
    }

    sessionStorage.setItem(KEY_SESSION, JSON.stringify(akunLogin));

    formLogin.reset();
    pesanLogin.textContent = "";

    tampilkanDashboard();
});


// ========================================
// MENAMPILKAN DASHBOARD
// ========================================

function tampilkanDashboard() {
    const pengguna = ambilSession();

    if (!pengguna) {
        return;
    }

    halamanLogin.classList.add("hidden");
    halamanDashboard.classList.remove("hidden");

    document.getElementById("namaPengguna").textContent = pengguna.nama;
    document.getElementById("avatarPengguna").textContent =
        pengguna.role === "admin" ? "A" : pengguna.nama.charAt(0).toUpperCase();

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
// NAVIGASI DASHBOARD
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

    if (namaHalaman === "hasil") {
        tampilkanHasil();
    }

    if (namaHalaman === "beranda") {
        perbaruiRingkasan();
    }
}


// ========================================
// MENAMPILKAN DAFTAR KARYAWAN
// ========================================

function tampilkanKaryawan() {
    const select = document.getElementById("akunKaryawan");
    const akun = ambilAkun();

    select.innerHTML = '<option value="">Pilih karyawan</option>';

    akun.forEach(item => {
        if (item.role !== "karyawan") return;

        const option = document.createElement("option");
        option.value = item.username;
        option.textContent = item.nama + " (" + item.username + ")";

        select.appendChild(option);
    });
}


// ========================================
// FUNGSI FUZZY MAMDANI
// ========================================

// Fungsi keanggotaan input: Rendah

function rendah(x) {
    if (x <= 30) return 1;
    if (x >= 50) return 0;

    return (50 - x) / 20;
}

// Fungsi keanggotaan input: Sedang

function sedang(x) {
    if (x <= 30 || x >= 70) return 0;
    if (x <= 50) return (x - 30) / 20;

    return (70 - x) / 20;
}

// Fungsi keanggotaan input: Tinggi

function tinggi(x) {
    if (x <= 50) return 0;
    if (x >= 70) return 1;

    return (x - 50) / 20;
}


// Fungsi keanggotaan output: Buruk

function outputBuruk(z) {
    if (z <= 30) return 1;
    if (z >= 50) return 0;

    return (50 - z) / 20;
}

// Fungsi keanggotaan output: Cukup

function outputCukup(z) {
    if (z <= 30 || z >= 70) return 0;
    if (z <= 50) return (z - 30) / 20;

    return (70 - z) / 20;
}

// Fungsi keanggotaan output: Baik

function outputBaik(z) {
    if (z <= 50) return 0;
    if (z >= 70) return 1;

    return (z - 50) / 20;
}


// Menghitung nilai Mamdani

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

    // Membuat 27 aturan fuzzy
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

                aturan.push({
                    kekuatan: kekuatan,
                    keluaran: keluaran
                });
            }
        }
    }

    // Agregasi menggunakan MAX
    const hasilAgregasi = [];

    for (let z = 0; z <= 100; z += 0.5) {

        let hasilBuruk = 0;
        let hasilCukup = 0;
        let hasilBaik = 0;

        aturan.forEach(rule => {

            if (rule.kekuatan <= 0) return;

            if (rule.keluaran === "buruk") {
                hasilBuruk = Math.max(
                    hasilBuruk,
                    Math.min(rule.kekuatan, outputBuruk(z))
                );
            }

            if (rule.keluaran === "cukup") {
                hasilCukup = Math.max(
                    hasilCukup,
                    Math.min(rule.kekuatan, outputCukup(z))
                );
            }

            if (rule.keluaran === "baik") {
                hasilBaik = Math.max(
                    hasilBaik,
                    Math.min(rule.kekuatan, outputBaik(z))
                );
            }
        });

        hasilAgregasi.push({
            z: z,
            nilai: Math.max(hasilBuruk, hasilCukup, hasilBaik)
        });
    }

    // Defuzzifikasi Centroid
    let pembilang = 0;
    let penyebut = 0;

    hasilAgregasi.forEach(item => {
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
        kategori: kategori
    };
}


// ========================================
// PROSES INPUT PENILAIAN
// ========================================

formPenilaian.addEventListener("submit", function (e) {
    e.preventDefault();

    const pengguna = ambilSession();

    if (!pengguna || pengguna.role !== "admin") {
        return;
    }

    const username = document.getElementById("akunKaryawan").value;

    const disiplin = Number(document.getElementById("disiplin").value);
    const produktivitas = Number(document.getElementById("produktivitas").value);
    const tanggungJawab = Number(document.getElementById("tanggungJawab").value);

    if (!username) {
        pesanPenilaian.textContent = "Silakan pilih karyawan terlebih dahulu.";
        return;
    }

    const semuaNilai = [disiplin, produktivitas, tanggungJawab];

    const nilaiValid = semuaNilai.every(nilai =>
        Number.isFinite(nilai) && nilai >= 0 && nilai <= 100
    );

    if (!nilaiValid) {
        pesanPenilaian.textContent = "Semua nilai harus berada di antara 0 sampai 100.";
        return;
    }

    const akun = ambilAkun();

    const karyawan = akun.find(item =>
        item.username === username && item.role === "karyawan"
    );

    if (!karyawan) {
        pesanPenilaian.textContent = "Data karyawan tidak ditemukan.";
        return;
    }

    const hasil = hitungMamdani(
        disiplin,
        produktivitas,
        tanggungJawab
    );

    const sekarang = new Date();

    const dataHasil = {
        nama: karyawan.nama,
        username: karyawan.username,
        disiplin: disiplin,
        produktivitas: produktivitas,
        tanggungJawab: tanggungJawab,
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

    let hasilLama = ambilHasil();

    // Satu hasil penilaian terbaru untuk setiap karyawan
    hasilLama = hasilLama.filter(item =>
        item.username !== username
    );

    hasilLama.push(dataHasil);

    simpanHasil(hasilLama);

    formPenilaian.reset();

    pesanPenilaian.style.color = "#299b70";
    pesanPenilaian.textContent =
        "Penilaian berhasil diproses dan disimpan.";

    tampilkanHasil();
    perbaruiRingkasan();
    tampilkanKaryawan();
});


// ========================================
// KETERANGAN KATEGORI
// ========================================

function keteranganKategori(kategori) {

    if (kategori === "Buruk") {
        return "Kinerja karyawan masih perlu ditingkatkan, terutama dalam aspek kedisiplinan, produktivitas, dan tanggung jawab. Diperlukan evaluasi serta perbaikan agar hasil kerja menjadi lebih baik.";
    }

    if (kategori === "Cukup") {
        return "Kinerja karyawan sudah cukup baik dalam menjalankan pekerjaan. Namun, masih terdapat beberapa aspek yang perlu dikembangkan untuk mencapai hasil yang lebih optimal.";
    }

    return "Kinerja karyawan menunjukkan hasil yang baik. Karyawan dinilai mampu menjalankan pekerjaan dengan baik dalam aspek kedisiplinan, produktivitas, dan tanggung jawab.";
}


// ========================================
// MENAMPILKAN HASIL PENILAIAN
// ========================================

function tampilkanHasil() {

    const pengguna = ambilSession();

    if (!pengguna) return;

    const container = document.getElementById("hasilPenilaian");

    let hasil = ambilHasil();

    if (pengguna.role === "karyawan") {
        hasil = hasil.filter(item =>
            item.username === pengguna.username
        );
    }

    hasil.sort((a, b) => b.nilaiAkhir - a.nilaiAkhir);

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

    container.innerHTML = "";

    hasil.forEach(item => {

        const kategori = String(item.kategori || "Cukup").toLowerCase();

        const tanggal = item.tanggal || "Tidak tersedia";
        const jam = item.jam || "Tidak tersedia";

        const card = document.createElement("div");
        card.className = "result-card";

        const header = document.createElement("div");
        header.className = "result-header";

        const employee = document.createElement("div");
        employee.className = "result-employee";

        const nama = document.createElement("h3");
        nama.textContent = item.nama || "Karyawan";

        const username = document.createElement("p");
        username.textContent = "Username: " + (item.username || "-");

        employee.appendChild(nama);
        employee.appendChild(username);

        const waktu = document.createElement("div");
        waktu.className = "result-date";
        waktu.textContent = "Tanggal: " + tanggal + " | Jam: " + jam;

        header.appendChild(employee);
        header.appendChild(waktu);

        const divider = document.createElement("div");
        divider.className = "result-divider";

        const inputs = document.createElement("div");
        inputs.className = "result-inputs";

        const daftarNilai = [
            ["Kedisiplinan", item.disiplin],
            ["Produktivitas", item.produktivitas],
            ["Tanggung Jawab", item.tanggungJawab]
        ];

        daftarNilai.forEach(data => {

            const kotak = document.createElement("div");
            kotak.className = "result-input-row";

            const label = document.createElement("span");
            label.textContent = data[0];

            const nilai = document.createElement("strong");
            nilai.textContent = data[1] ?? "-";

            kotak.appendChild(label);
            kotak.appendChild(nilai);

            inputs.appendChild(kotak);
        });

        const nilaiAkhir = document.createElement("div");
        nilaiAkhir.className = "result-final";

        const labelAkhir = document.createElement("span");
        labelAkhir.textContent = "Nilai Akhir";

        const angkaAkhir = document.createElement("strong");
        angkaAkhir.textContent = Number(item.nilaiAkhir).toFixed(2);

        nilaiAkhir.appendChild(labelAkhir);
        nilaiAkhir.appendChild(angkaAkhir);

        const badge = document.createElement("div");
        badge.className = "result-category " + kategori;
        badge.textContent = "Kategori: " + (item.kategori || "Cukup");

        const keterangan = document.createElement("p");
        keterangan.className = "result-description";
        keterangan.textContent = keteranganKategori(item.kategori);

        card.appendChild(header);
        card.appendChild(divider);
        card.appendChild(inputs);
        card.appendChild(nilaiAkhir);
        card.appendChild(badge);
        card.appendChild(keterangan);

        container.appendChild(card);
    });
}


// ========================================
// RINGKASAN DAN JUMLAH KATEGORI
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

    const jumlahBuruk = hasil.filter(item =>
        item.kategori === "Buruk"
    ).length;

    const jumlahCukup = hasil.filter(item =>
        item.kategori === "Cukup"
    ).length;

    const jumlahBaik = hasil.filter(item =>
        item.kategori === "Baik"
    ).length;

    document.getElementById("totalKaryawan").textContent =
        jumlahKaryawan;

    document.getElementById("totalPenilaian").textContent =
        hasil.length;

    document.getElementById("totalBaik").textContent =
        jumlahBaik;

    document.getElementById("jumlahBuruk").textContent =
        jumlahBuruk + " Karyawan";

    document.getElementById("jumlahCukup").textContent =
        jumlahCukup + " Karyawan";

    document.getElementById("jumlahBaik").textContent =
        jumlahBaik + " Karyawan";
}


// ========================================
// MODAL LOGOUT DENGAN TRANSISI
// ========================================

const modalLogout = document.getElementById("modalLogout");
const tombolLogout = document.getElementById("tombolLogout");
const batalLogout = document.getElementById("batalLogout");
const konfirmasiLogout = document.getElementById("konfirmasiLogout");

function bukaModalLogout() {
    modalLogout.classList.remove("hidden");
}

function tutupModalLogout() {
    modalLogout.classList.add("hidden");
}

tombolLogout.addEventListener("click", bukaModalLogout);

batalLogout.addEventListener("click", tutupModalLogout);

modalLogout.addEventListener("click", function (e) {
    if (e.target === modalLogout) {
        tutupModalLogout();
    }
});

document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
        tutupModalLogout();
    }
});

konfirmasiLogout.addEventListener("click", function () {

    konfirmasiLogout.disabled = true;
    konfirmasiLogout.textContent = "Keluar...";

    modalLogout.classList.add("hidden");

    setTimeout(() => {

        sessionStorage.removeItem(KEY_SESSION);

        halamanDashboard.classList.add("hidden");
        halamanLogin.classList.remove("hidden");

        bagianLogin.classList.remove("hidden");
        bagianRegistrasi.classList.add("hidden");

        formLogin.reset();
        formRegistrasi.reset();

        pesanLogin.textContent = "";
        pesanRegistrasi.textContent = "";
        pesanPenilaian.textContent = "";

        document.querySelectorAll(".role-option").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.role === "admin"
            );
        });

        jenisLogin.value = "admin";

        document.getElementById("tautanDaftar").style.display = "none";

        konfirmasiLogout.disabled = false;
        konfirmasiLogout.textContent = "Ya, Keluar";

    }, 250);
});


// ========================================
// CEK SESSION SAAT HALAMAN DIBUKA
// ========================================

const sessionAwal = ambilSession();

if (sessionAwal) {
    tampilkanDashboard();
} else {
    halamanDashboard.classList.add("hidden");
    halamanLogin.classList.remove("hidden");

    document.getElementById("tautanDaftar").style.display = "none";
}
