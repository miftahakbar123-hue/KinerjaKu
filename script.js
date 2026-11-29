
/* =========================================
   KINERJAKU - FUZZY MAMDANI
   Login Admin dan Karyawan
========================================= */

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "12345";

const KEY_AKUN = "akunKinerjaKu";
const KEY_HASIL = "dataPenilaianKinerjaKu";
const KEY_SESSION = "penggunaAktif";

/* =========================================
   1. PENYIMPANAN DATA
========================================= */

function ambilAkun() {
    return JSON.parse(localStorage.getItem(KEY_AKUN) || "[]");
}

function simpanAkun(data) {
    localStorage.setItem(KEY_AKUN, JSON.stringify(data));
}

function ambilPenilaian() {
    return JSON.parse(localStorage.getItem(KEY_HASIL) || "[]");
}

function simpanPenilaian(data) {
    localStorage.setItem(KEY_HASIL, JSON.stringify(data));
}

function ambilPenggunaAktif() {
    return JSON.parse(sessionStorage.getItem(KEY_SESSION) || "null");
}

function escapeHTML(teks) {
    return String(teks).replace(/[&<>"']/g, function (karakter) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[karakter];
    });
}

function formatAngka(nilai) {
    return Number(nilai).toFixed(2).replace(".", ",");
}

/* =========================================
   2. FUNGSI KEANGGOTAAN INPUT
========================================= */

function keanggotaanInput(x) {
    let rendah = 0;
    let sedang = 0;
    let tinggi = 0;

    // Himpunan Rendah
    if (x <= 30) {
        rendah = 1;
    } else if (x < 50) {
        rendah = (50 - x) / 20;
    }

    // Himpunan Sedang
    if (x > 30 && x <= 50) {
        sedang = (x - 30) / 20;
    } else if (x > 50 && x < 70) {
        sedang = (70 - x) / 20;
    }

    // Himpunan Tinggi
    if (x > 50 && x < 70) {
        tinggi = (x - 50) / 20;
    } else if (x >= 70) {
        tinggi = 1;
    }

    return { rendah, sedang, tinggi };
}

/* =========================================
   3. FUNGSI KEANGGOTAAN OUTPUT
========================================= */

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

/* =========================================
   4. PERHITUNGAN FUZZY MAMDANI
========================================= */

function hitungKinerja(disiplin, produktivitas, tanggungJawab) {

    const nilaiDisiplin = keanggotaanInput(disiplin);
    const nilaiProduktivitas = keanggotaanInput(produktivitas);
    const nilaiTanggungJawab = keanggotaanInput(tanggungJawab);

    const label = ["rendah", "sedang", "tinggi"];

    const inputFuzzy = [
        nilaiDisiplin,
        nilaiProduktivitas,
        nilaiTanggungJawab
    ];

    // Menyimpan kekuatan maksimum setiap kelompok output.
    let alphaBuruk = 0;
    let alphaCukup = 0;
    let alphaBaik = 0;
    let aturanAktif = 0;
    const daftarAturan = [];

    // Membentuk 27 aturan IF-THEN.
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            for (let k = 0; k < 3; k++) {

                // Operator AND menggunakan MIN.
                const alpha = Math.min(
                    inputFuzzy[0][label[i]],
                    inputFuzzy[1][label[j]],
                    inputFuzzy[2][label[k]]
                );

                if (alpha > 0) {
                    aturanAktif++;

                    const jumlahIndeks = i + j + k;
                    let output;

                    if (jumlahIndeks <= 2) {
                        output = "Buruk";
                        alphaBuruk = Math.max(alphaBuruk, alpha);
                    } else if (jumlahIndeks <= 4) {
                        output = "Cukup";
                        alphaCukup = Math.max(alphaCukup, alpha);
                    } else {
                        output = "Baik";
                        alphaBaik = Math.max(alphaBaik, alpha);
                    }

                    daftarAturan.push({
                        kedisiplinan: label[i],
                        produktivitas: label[j],
                        tanggungJawab: label[k],
                        alpha: alpha,
                        output: output
                    });
                }
            }
        }
    }

    // Agregasi dan defuzzifikasi Centroid.
    // Interval output 0 sampai 100 dengan langkah 0,5.
    let totalPembilang = 0;
    let totalPenyebut = 0;

    for (let z = 0; z <= 100; z += 0.5) {

        // Implikasi MIN untuk setiap output.
        const hasilBuruk = Math.min(alphaBuruk, outputBuruk(z));
        const hasilCukup = Math.min(alphaCukup, outputCukup(z));
        const hasilBaik = Math.min(alphaBaik, outputBaik(z));

        // Agregasi MAX.
        const agregasi = Math.max(
            hasilBuruk,
            hasilCukup,
            hasilBaik
        );

        totalPembilang += z * agregasi;
        totalPenyebut += agregasi;
    }

    const nilaiAkhir = totalPenyebut === 0
        ? 0
        : totalPembilang / totalPenyebut;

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
        kategori,
        aturanAktif,
        daftarAturan,
        nilaiDisiplin,
        nilaiProduktivitas,
        nilaiTanggungJawab,
        alphaBuruk,
        alphaCukup,
        alphaBaik,
        totalPembilang,
        totalPenyebut
    };
}

/* =========================================
   5. DETAIL RUMUS MAMDANI KHUSUS ADMIN
========================================= */

function buatRincianMamdani(data) {
    const hasil = hitungKinerja(
        Number(data.disiplin),
        Number(data.produktivitas),
        Number(data.tanggungJawab)
    );

    const rincian = document.createElement("details");
    rincian.className = "detail-mamdani";

    const judul = document.createElement("summary");
    judul.textContent = "Lihat Detail Rumus dan Perhitungan Mamdani";
    rincian.appendChild(judul);

    const isi = document.createElement("div");
    isi.className = "detail-mamdani-content";

    const barisFuzzifikasi = [
        ["Kedisiplinan", data.disiplin, hasil.nilaiDisiplin],
        ["Produktivitas", data.produktivitas, hasil.nilaiProduktivitas],
        ["Tanggung Jawab", data.tanggungJawab, hasil.nilaiTanggungJawab]
    ];

    let tabelFuzzifikasi = "";

    barisFuzzifikasi.forEach(function (item) {
        tabelFuzzifikasi += `
            <tr>
                <td>${item[0]}</td>
                <td>${item[1]}</td>
                <td>${formatAngka(item[2].rendah)}</td>
                <td>${formatAngka(item[2].sedang)}</td>
                <td>${formatAngka(item[2].tinggi)}</td>
            </tr>
        `;
    });

    let daftarAturanHTML = "";

    hasil.daftarAturan.forEach(function (aturan, index) {
        daftarAturanHTML += `
            <tr>
                <td>R${index + 1}</td>
                <td>${aturan.kedisiplinan}</td>
                <td>${aturan.produktivitas}</td>
                <td>${aturan.tanggungJawab}</td>
                <td>${formatAngka(aturan.alpha)}</td>
                <td>${aturan.output}</td>
            </tr>
        `;
    });

    isi.innerHTML = `
        <div class="rumus-box">
            <strong>Data Penilaian</strong>
            <p>Nama karyawan: ${escapeHTML(data.nama)}</p>
            <p>Kedisiplinan: ${data.disiplin}</p>
            <p>Produktivitas: ${data.produktivitas}</p>
            <p>Tanggung jawab: ${data.tanggungJawab}</p>
        </div>

        <h4>1. Fuzzifikasi</h4>
        <div class="rumus-box">
            <strong>Himpunan Rendah</strong>
            <p>μRendah(x) = 1, jika x ≤ 30</p>
            <p>μRendah(x) = (50 - x) / 20, jika 30 &lt; x &lt; 50</p>
            <p>μRendah(x) = 0, jika x ≥ 50</p>

            <strong>Himpunan Sedang</strong>
            <p>μSedang(x) = 0, jika x ≤ 30 atau x ≥ 70</p>
            <p>μSedang(x) = (x - 30) / 20, jika 30 &lt; x ≤ 50</p>
            <p>μSedang(x) = (70 - x) / 20, jika 50 &lt; x &lt; 70</p>

            <strong>Himpunan Tinggi</strong>
            <p>μTinggi(x) = 0, jika x ≤ 50</p>
            <p>μTinggi(x) = (x - 50) / 20, jika 50 &lt; x &lt; 70</p>
            <p>μTinggi(x) = 1, jika x ≥ 70</p>
        </div>

        <div class="rumus-table-wrap">
            <table class="rumus-table">
                <thead>
                    <tr>
                        <th>Variabel</th>
                        <th>Input</th>
                        <th>Rendah</th>
                        <th>Sedang</th>
                        <th>Tinggi</th>
                    </tr>
                </thead>
                <tbody>${tabelFuzzifikasi}</tbody>
            </table>
        </div>

        <h4>2. Inferensi - Operator AND (MIN)</h4>
        <div class="rumus-box">
            <strong>Rumus:</strong>
            <p>α-predikat = MIN(μA, μB, μC)</p>
            <p>Jumlah aturan yang aktif: ${hasil.aturanAktif} dari 27 aturan.</p>
            <p>Nilai α-predikat setiap aturan ditampilkan pada tabel basis aturan.</p>
        </div>

        <h4>3. Basis Aturan IF-THEN</h4>
        <div class="rumus-box">
            <p>Contoh:</p>
            <p>IF Kedisiplinan Rendah AND Produktivitas Rendah AND Tanggung Jawab Rendah THEN Kinerja Buruk.</p>
            <p>IF Kedisiplinan Sedang AND Produktivitas Sedang AND Tanggung Jawab Sedang THEN Kinerja Cukup.</p>
            <p>IF Kedisiplinan Tinggi AND Produktivitas Tinggi AND Tanggung Jawab Tinggi THEN Kinerja Baik.</p>
            <p>Konsekuen aturan dalam program ditentukan dari jumlah indeks himpunan: 0–2 Buruk, 3–4 Cukup, dan 5–6 Baik.</p>
        </div>

        <div class="rumus-table-wrap">
            <table class="rumus-table">
                <thead>
                    <tr>
                        <th>Aturan</th>
                        <th>Disiplin</th>
                        <th>Produktivitas</th>
                        <th>Tanggung Jawab</th>
                        <th>Alpha</th>
                        <th>Output</th>
                    </tr>
                </thead>
                <tbody>${daftarAturanHTML || "<tr><td colspan='6'>Tidak ada aturan aktif</td></tr>"}</tbody>
            </table>
        </div>

        <h4>4. Implikasi (MIN)</h4>
        <div class="rumus-box">
            <strong>Rumus:</strong>
            <p>μ hasil aturan(z) = MIN(α-predikat, μ output(z))</p>
            <p>α Buruk = ${formatAngka(hasil.alphaBuruk)}</p>
            <p>α Cukup = ${formatAngka(hasil.alphaCukup)}</p>
            <p>α Baik = ${formatAngka(hasil.alphaBaik)}</p>
        </div>

        <h4>5. Agregasi (MAX)</h4>
        <div class="rumus-box">
            <strong>Rumus:</strong>
            <p>μ agregasi(z) = MAX(μ Buruk(z), μ Cukup(z), μ Baik(z))</p>
            <p>Hasil semua aturan digabungkan dengan mengambil nilai keanggotaan terbesar pada setiap titik output.</p>
        </div>

        <h4>6. Defuzzifikasi - Centroid</h4>
        <div class="rumus-box">
            <strong>Rumus Centroid:</strong>
            <p>Z* = Σ(z × μ(z)) / Σμ(z)</p>
            <p>Jumlah pembilang = ${formatAngka(hasil.totalPembilang)}</p>
            <p>Jumlah penyebut = ${formatAngka(hasil.totalPenyebut)}</p>
            <p>Z* = ${formatAngka(hasil.totalPembilang)} / ${formatAngka(hasil.totalPenyebut)}</p>
            <p><strong>Nilai akhir = ${formatAngka(hasil.nilaiAkhir)}</strong></p>
        </div>

        <h4>7. Kategori Hasil Kinerja</h4>
        <div class="rumus-final">
            <p>Nilai akhir: <strong>${formatAngka(hasil.nilaiAkhir)}</strong></p>
            <p>Kategori kinerja: <strong>${hasil.kategori}</strong></p>
            <p>Buruk: nilai akhir &lt; 40</p>
            <p>Cukup: 40 ≤ nilai akhir &lt; 70</p>
            <p>Baik: nilai akhir ≥ 70</p>
        </div>

        <div class="rumus-note">
            Perhitungan Centroid menggunakan titik output 0 sampai 100
            dengan interval 0,5. Nilai pembilang dan penyebut dihitung
            langsung oleh program dari hasil agregasi.
        </div>
    `;

    rincian.appendChild(isi);
    return rincian;
}

/* =========================================
   6. ELEMEN HALAMAN
========================================= */

const halamanLogin = document.getElementById("halamanLogin");
const halamanDashboard = document.getElementById("halamanDashboard");

const formLogin = document.getElementById("formLogin");
const formRegistrasi = document.getElementById("formRegistrasi");
const formPenilaian = document.getElementById("formPenilaian");

const bagianLogin = document.getElementById("bagianLogin");
const bagianRegistrasi = document.getElementById("bagianRegistrasi");

const jenisLogin = document.getElementById("jenisLogin");
const informasiKategori = document.getElementById("informasiKategori");

const pesanLogin = document.getElementById("pesanLogin");
const pesanRegistrasi = document.getElementById("pesanRegistrasi");
const pesanPenilaian = document.getElementById("pesanPenilaian");

const hasilPenilaian = document.getElementById("hasilPenilaian");
const namaPengguna = document.getElementById("namaPengguna");
const rolePengguna = document.getElementById("rolePengguna");

const akunKaryawan = document.getElementById("akunKaryawan");

/* =========================================
   7. TAMPILAN LOGIN DAN REGISTRASI
========================================= */

function tampilkanKategoriLogin() {
    // Keterangan kategori hanya muncul saat pilihan login Admin.
    informasiKategori.style.display =
        jenisLogin.value === "admin" ? "block" : "none";
}

jenisLogin.addEventListener("change", tampilkanKategoriLogin);
tampilkanKategoriLogin();

document.getElementById("linkDaftar").addEventListener("click", function (e) {
    e.preventDefault();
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

/* =========================================
   8. REGISTRASI KARYAWAN
========================================= */

formRegistrasi.addEventListener("submit", function (e) {
    e.preventDefault();

    const nama = document.getElementById("namaDaftar").value.trim();
    const username = document.getElementById("usernameDaftar").value.trim().toLowerCase();
    const password = document.getElementById("passwordDaftar").value;
    const konfirmasi = document.getElementById("konfirmasiPassword").value;

    if (!nama || !username || !password || !konfirmasi) {
        pesanRegistrasi.textContent = "Semua data wajib diisi.";
        return;
    }

    if (!/^[a-z0-9._-]{4,20}$/.test(username)) {
        pesanRegistrasi.textContent =
            "Username harus 4–20 karakter dan hanya boleh menggunakan huruf kecil, angka, titik, garis bawah, atau tanda hubung.";
        return;
    }

    if (username === ADMIN_USERNAME) {
        pesanRegistrasi.textContent = "Username tersebut tidak dapat digunakan.";
        return;
    }

    if (password.length < 6) {
        pesanRegistrasi.textContent = "Password minimal 6 karakter.";
        return;
    }

    if (password !== konfirmasi) {
        pesanRegistrasi.textContent = "Konfirmasi password tidak sesuai.";
        return;
    }

    const akun = ambilAkun();

    if (akun.some(item => item.username === username)) {
        pesanRegistrasi.textContent = "Username sudah terdaftar.";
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
    bagianRegistrasi.classList.add("hidden");
    bagianLogin.classList.remove("hidden");

    jenisLogin.value = "karyawan";
    tampilkanKategoriLogin();

    document.getElementById("username").value = username;
    pesanLogin.textContent = "Pendaftaran berhasil. Silakan login.";
    pesanLogin.style.color = "#23834c";
});

/* =========================================
   9. LOGIN ADMIN DAN KARYAWAN
========================================= */

formLogin.addEventListener("submit", function (e) {
    e.preventDefault();

    const role = jenisLogin.value;
    const username = document.getElementById("username").value.trim().toLowerCase();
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

        pengguna = akun.find(item =>
            item.username === username &&
            item.password === password
        );

        if (pengguna) {
            pengguna = {
                nama: pengguna.nama,
                username: pengguna.username,
                role: "karyawan"
            };
        }
    }

    if (!pengguna) {
        pesanLogin.textContent = "Username atau password tidak sesuai.";
        pesanLogin.style.color = "#c03939";
        return;
    }

    sessionStorage.setItem(KEY_SESSION, JSON.stringify(pengguna));
    pesanLogin.textContent = "";
    formLogin.reset();
    tampilkanKategoriLogin();
    tampilkanDashboard();
});

/* =========================================
   10. DASHBOARD BERDASARKAN ROLE
========================================= */

function tampilkanDashboard() {
    const pengguna = ambilPenggunaAktif();

    if (!pengguna) return;

    halamanLogin.classList.add("hidden");
    halamanDashboard.classList.remove("hidden");

    namaPengguna.textContent = pengguna.nama;
    rolePengguna.textContent =
        pengguna.role === "admin" ? "Administrator" : "Karyawan";

    const admin = pengguna.role === "admin";

    document.querySelectorAll(".admin-only").forEach(function (elemen) {
        elemen.classList.toggle("hidden", !admin);
    });

    document.getElementById("judulSelamatDatang").textContent =
        admin ? "Selamat Datang, Admin!" : "Selamat Datang, " + pengguna.nama + "!";

    document.getElementById("deskripsiSelamatDatang").textContent =
        admin
            ? "Kelola penilaian kinerja karyawan menggunakan metode Fuzzy Mamdani."
            : "Berikut adalah informasi hasil penilaian kinerja milik Anda.";

    document.getElementById("judulHasil").textContent =
        admin ? "Seluruh Hasil Penilaian Karyawan" : "Hasil Penilaian Saya";

    document.getElementById("deskripsiHasil").textContent =
        admin
            ? "Admin dapat melihat seluruh data hasil penilaian karyawan."
            : "Anda hanya dapat melihat hasil penilaian milik akun Anda.";

    if (admin) {
        perbaruiPilihanKaryawan();
    }

    tampilkanHasil();
}

/* =========================================
   11. PILIHAN KARYAWAN UNTUK ADMIN
========================================= */

function perbaruiPilihanKaryawan() {
    const akun = ambilAkun();

    akunKaryawan.innerHTML =
        '<option value="">Pilih karyawan terdaftar</option>';

    akun.forEach(function (item) {
        const opsi = document.createElement("option");
        opsi.value = item.username;
        opsi.textContent = item.nama + " (" + item.username + ")";
        akunKaryawan.appendChild(opsi);
    });
}

/* =========================================
   12. ADMIN MEMASUKKAN NILAI
========================================= */

formPenilaian.addEventListener("submit", function (e) {
    e.preventDefault();

    const pengguna = ambilPenggunaAktif();

    if (!pengguna || pengguna.role !== "admin") {
        pesanPenilaian.textContent = "Akses hanya untuk Admin.";
        return;
    }

    const usernameKaryawan = akunKaryawan.value;
    const akun = ambilAkun();

    const karyawan = akun.find(item =>
        item.username === usernameKaryawan
    );

    if (!karyawan) {
        pesanPenilaian.textContent = "Silakan pilih karyawan yang terdaftar.";
        return;
    }

    const disiplin = Number(document.getElementById("disiplin").value);
    const produktivitas = Number(document.getElementById("produktivitas").value);
    const tanggungJawab = Number(document.getElementById("tanggungJawab").value);

    const semuaNilai = [disiplin, produktivitas, tanggungJawab];

    if (semuaNilai.some(nilai =>
        !Number.isFinite(nilai) || nilai < 0 || nilai > 100
    )) {
        pesanPenilaian.textContent = "Semua nilai harus berada di antara 0 sampai 100.";
        return;
    }

    const hasil = hitungKinerja(
        disiplin,
        produktivitas,
        tanggungJawab
    );

    const dataPenilaian = ambilPenilaian();

    dataPenilaian.push({
        id: Date.now().toString(),
        username: karyawan.username,
        nama: karyawan.nama,
        disiplin,
        produktivitas,
        tanggungJawab,
        nilaiAkhir: hasil.nilaiAkhir,
        kategori: hasil.kategori,
        tanggal: new Date().toLocaleString("id-ID")
    });

    simpanPenilaian(dataPenilaian);

    formPenilaian.reset();
    pesanPenilaian.textContent =
        "Penilaian berhasil dihitung dan disimpan.";
    pesanPenilaian.style.color = "#23834c";

    tampilkanHasil();
    perbaruiPilihanKaryawan();
});

/* =========================================
   13. MENAMPILKAN HASIL PENILAIAN
========================================= */

function tampilkanHasil() {
    const pengguna = ambilPenggunaAktif();

    if (!pengguna) return;

    const semuaHasil = ambilPenilaian();

    // Admin melihat seluruh hasil.
    // Karyawan hanya melihat hasil milik username sendiri.
    const hasilPengguna = pengguna.role === "admin"
        ? semuaHasil
        : semuaHasil.filter(data => data.username === pengguna.username);

    hasilPenilaian.innerHTML = "";

    if (hasilPengguna.length === 0) {
        const kosong = document.createElement("div");
        kosong.className = "empty-result";
        kosong.textContent = pengguna.role === "admin"
            ? "Belum ada data penilaian karyawan."
            : "Belum ada hasil penilaian untuk akun Anda.";
        hasilPenilaian.appendChild(kosong);
        return;
    }

    // Data terbaru ditampilkan lebih dahulu.
    hasilPengguna.slice().reverse().forEach(function (data) {
        const kartu = document.createElement("article");
        kartu.className = "result-card";

        const kelasKategori =
            data.kategori === "Buruk" ? "badge-buruk" :
            data.kategori === "Cukup" ? "badge-cukup" :
            "badge-baik";

        const header = document.createElement("div");
        header.className = "result-header";

        const identitas = document.createElement("div");

        const nama = document.createElement("h3");
        nama.textContent = data.nama;

        const tanggal = document.createElement("p");
        tanggal.className = "result-date";
        tanggal.textContent = "Tanggal penilaian: " + data.tanggal;

        identitas.appendChild(nama);
        identitas.appendChild(tanggal);

        const badge = document.createElement("span");
        badge.className = "badge-kategori " + kelasKategori;
        badge.textContent = data.kategori;

        header.appendChild(identitas);
        header.appendChild(badge);

        const nilai = document.createElement("div");
        nilai.className = "result-values";

        const daftarNilai = [
            ["Kedisiplinan", data.disiplin],
            ["Produktivitas", data.produktivitas],
            ["Tanggung Jawab", data.tanggungJawab],
            ["Nilai Akhir", formatAngka(data.nilaiAkhir)]
        ];

        daftarNilai.forEach(function (item) {
            const kotak = document.createElement("div");
            kotak.className = "value-box";

            const label = document.createElement("span");
            label.textContent = item[0];

            const angka = document.createElement("strong");
            angka.textContent = item[1];

            kotak.appendChild(label);
            kotak.appendChild(angka);
            nilai.appendChild(kotak);
        });

        kartu.appendChild(header);
        kartu.appendChild(nilai);

        // Detail rumus hanya dibuat dan ditampilkan untuk Admin.
        if (pengguna.role === "admin") {
            kartu.appendChild(buatRincianMamdani(data));
        }

        hasilPenilaian.appendChild(kartu);
    });
}

/* =========================================
   14. LOGOUT
========================================= */

document.getElementById("tombolLogout").addEventListener("click", function () {
    sessionStorage.removeItem(KEY_SESSION);

    halamanDashboard.classList.add("hidden");
    halamanLogin.classList.remove("hidden");

    bagianRegistrasi.classList.add("hidden");
    bagianLogin.classList.remove("hidden");

    formLogin.reset();
    formRegistrasi.reset();
    formPenilaian.reset();

    pesanLogin.textContent = "";
    pesanRegistrasi.textContent = "";
    pesanPenilaian.textContent = "";

    tampilkanKategoriLogin();
});

/* =========================================
   15. CEK SESSION SAAT HALAMAN DIBUKA
========================================= */

document.addEventListener("DOMContentLoaded", function () {
    const pengguna = ambilPenggunaAktif();

    if (pengguna) {
        tampilkanDashboard();
    } else {
        halamanDashboard.classList.add("hidden");
        halamanLogin.classList.remove("hidden");
        tampilkanKategoriLogin();
    }
});
