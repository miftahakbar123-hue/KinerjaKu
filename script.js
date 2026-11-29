
// =====================================
// PENYIMPANAN DATA
// =====================================

let daftarAkun = JSON.parse(localStorage.getItem("kinerjaku_akun")) || [];
let daftarHasil = JSON.parse(localStorage.getItem("kinerjaku_hasil")) || [];
let penggunaAktif = null;

function simpanAkun() {
    localStorage.setItem("kinerjaku_akun", JSON.stringify(daftarAkun));
}

function simpanHasil() {
    localStorage.setItem("kinerjaku_hasil", JSON.stringify(daftarHasil));
}


// =====================================
// ELEMEN HTML
// =====================================

const halamanLogin = document.getElementById("halamanLogin");
const halamanDashboard = document.getElementById("halamanDashboard");

const bagianLogin = document.getElementById("bagianLogin");
const bagianRegistrasi = document.getElementById("bagianRegistrasi");

const formLogin = document.getElementById("formLogin");
const formRegistrasi = document.getElementById("formRegistrasi");
const formPenilaian = document.getElementById("formPenilaian");


// =====================================
// PILIHAN ROLE LOGIN
// =====================================

document.querySelectorAll(".role-option").forEach(button => {

    button.addEventListener("click", function () {

        document.querySelectorAll(".role-option").forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");

        document.getElementById("jenisLogin").value = this.dataset.role;
    });

});


// =====================================
// PINDAH LOGIN DAN REGISTRASI
// =====================================

document.getElementById("linkDaftar").addEventListener("click", function (event) {

    event.preventDefault();

    bagianLogin.classList.add("hidden");
    bagianRegistrasi.classList.remove("hidden");

});

document.getElementById("linkLogin").addEventListener("click", function (event) {

    event.preventDefault();

    bagianRegistrasi.classList.add("hidden");
    bagianLogin.classList.remove("hidden");

});


// =====================================
// REGISTRASI KARYAWAN
// =====================================

formRegistrasi.addEventListener("submit", function (event) {

    event.preventDefault();

    const nama = document.getElementById("namaRegistrasi").value.trim();
    const username = document.getElementById("usernameRegistrasi").value.trim();
    const password = document.getElementById("passwordRegistrasi").value;
    const konfirmasi = document.getElementById("konfirmasiPassword").value;

    if (!nama || !username || !password) {
        alert("Semua data harus diisi.");
        return;
    }

    if (username.toLowerCase() === "admin") {
        alert("Username admin tidak dapat digunakan.");
        return;
    }

    if (password.length < 4) {
        alert("Password minimal 4 karakter.");
        return;
    }

    if (password !== konfirmasi) {
        alert("Konfirmasi password tidak sesuai.");
        return;
    }

    const sudahAda = daftarAkun.some(akun =>
        akun.username.toLowerCase() === username.toLowerCase()
    );

    if (sudahAda) {
        alert("Username sudah digunakan.");
        return;
    }

    daftarAkun.push({
        nama: nama,
        username: username,
        password: password
    });

    simpanAkun();

    alert("Registrasi berhasil. Silakan login.");

    formRegistrasi.reset();

    bagianRegistrasi.classList.add("hidden");
    bagianLogin.classList.remove("hidden");

    document.getElementById("jenisLogin").value = "karyawan";

    document.querySelectorAll(".role-option").forEach(item => {
        item.classList.toggle("active", item.dataset.role === "karyawan");
    });

    document.getElementById("usernameLogin").value = username;

});


// =====================================
// LOGIN ADMIN DAN KARYAWAN
// =====================================

formLogin.addEventListener("submit", function (event) {

    event.preventDefault();

    const username = document.getElementById("usernameLogin").value.trim();
    const password = document.getElementById("passwordLogin").value;
    const role = document.getElementById("jenisLogin").value;

    if (role === "admin") {

        if (username === "admin" && password === "12345") {

            penggunaAktif = {
                nama: "Administrator",
                username: "admin",
                role: "admin"
            };

            masukDashboard();

        } else {
            alert("Username atau password Admin salah.");
        }

    } else {

        const akun = daftarAkun.find(item =>
            item.username === username &&
            item.password === password
        );

        if (akun) {

            penggunaAktif = {
                nama: akun.nama,
                username: akun.username,
                role: "karyawan"
            };

            masukDashboard();

        } else {
            alert("Username atau password Karyawan salah.");
        }
    }

});


// =====================================
// MASUK DASHBOARD
// =====================================

function masukDashboard() {

    sessionStorage.setItem(
        "kinerjaku_session",
        JSON.stringify(penggunaAktif)
    );

    halamanLogin.classList.add("hidden");
    halamanDashboard.classList.remove("hidden");

    document.getElementById("namaPengguna").textContent =
        penggunaAktif.nama;

    document.getElementById("namaTopbar").textContent =
        penggunaAktif.nama;

    const adalahAdmin = penggunaAktif.role === "admin";

    document.getElementById("rolePengguna").textContent =
        adalahAdmin ? "Administrator" : "Karyawan";

    document.getElementById("badgeRole").textContent =
        adalahAdmin ? "ADMIN" : "USER";

    document.getElementById("roleTopbar").textContent =
        adalahAdmin ? "ADMIN" : "KARYAWAN";

    document.querySelectorAll(".admin-only").forEach(item => {
        item.classList.toggle("hidden", !adalahAdmin);
    });

    isiPilihanKaryawan();
    perbaruiStatistik();
    tampilkanHasil();

    tampilkanBagian("beranda");
}


// =====================================
// NAVIGASI DASHBOARD
// =====================================

function tampilkanBagian(idBagian) {

    const bagian = document.getElementById(idBagian);

    if (!bagian) return;

    if (
        penggunaAktif.role !== "admin" &&
        (idBagian === "penilaian" || idBagian === "tentang")
    ) {
        alert("Fitur ini hanya dapat diakses oleh Admin.");
        return;
    }

    document.querySelectorAll(".content-section").forEach(item => {
        item.classList.remove("active-section");
    });

    bagian.classList.add("active-section");

    document.querySelectorAll(".nav-link").forEach(link => {

        link.classList.toggle(
            "active",
            link.dataset.section === idBagian
        );

    });

    const judul = {
        beranda: "Beranda",
        penilaian: "Input Penilaian",
        hasil: "Hasil Penilaian",
        tentang: "Tentang Sistem"
    };

    document.getElementById("judulHalaman").textContent =
        judul[idBagian] || "KinerjaKu";

    if (idBagian === "hasil") {
        tampilkanHasil();
    }

    if (idBagian === "beranda") {
        perbaruiStatistik();
    }
}

document.querySelectorAll("[data-section]").forEach(link => {

    link.addEventListener("click", function (event) {

        event.preventDefault();

        tampilkanBagian(this.dataset.section);

    });

});


// =====================================
// DAFTAR PILIHAN KARYAWAN
// =====================================

function isiPilihanKaryawan() {

    const select = document.getElementById("akunKaryawan");

    if (!select) return;

    select.innerHTML = '<option value="">Pilih karyawan</option>';

    daftarAkun.forEach(akun => {

        const option = document.createElement("option");

        option.value = akun.username;
        option.textContent = akun.nama + " (" + akun.username + ")";

        select.appendChild(option);

    });

}


// =====================================
// FUZZY INPUT
// =====================================

function fuzzyRendah(x) {

    if (x <= 30) return 1;
    if (x < 50) return (50 - x) / 20;

    return 0;
}

function fuzzySedang(x) {

    if (x <= 30 || x >= 70) return 0;

    if (x <= 50) {
        return (x - 30) / 20;
    }

    return (70 - x) / 20;
}

function fuzzyTinggi(x) {

    if (x <= 50) return 0;
    if (x < 70) return (x - 50) / 20;

    return 1;
}


// =====================================
// FUZZY OUTPUT
// =====================================

function outputBuruk(z) {

    if (z <= 30) return 1;
    if (z < 50) return (50 - z) / 20;

    return 0;
}

function outputCukup(z) {

    if (z <= 30 || z >= 70) return 0;

    if (z <= 50) {
        return (z - 30) / 20;
    }

    return (70 - z) / 20;
}

function outputBaik(z) {

    if (z <= 50) return 0;
    if (z < 70) return (z - 50) / 20;

    return 1;
}


// =====================================
// PERHITUNGAN FUZZY MAMDANI
// =====================================

function hitungMamdani(disiplin, produktivitas, tanggungJawab) {

    const input = [
        {
            nama: "Kedisiplinan",
            nilai: disiplin
        },
        {
            nama: "Produktivitas",
            nilai: produktivitas
        },
        {
            nama: "Tanggung Jawab",
            nilai: tanggungJawab
        }
    ];

    const labels = ["Rendah", "Sedang", "Tinggi"];

    const fungsiInput = [
        fuzzyRendah,
        fuzzySedang,
        fuzzyTinggi
    ];

    const derajat = input.map(item => {

        return {
            nama: item.nama,
            nilai: item.nilai,
            rendah: fuzzyRendah(item.nilai),
            sedang: fuzzySedang(item.nilai),
            tinggi: fuzzyTinggi(item.nilai)
        };

    });

    const output = [
        outputBuruk,
        outputCukup,
        outputBaik
    ];

    const namaOutput = ["Buruk", "Cukup", "Baik"];

    let aturan = [];

    // Membuat 27 aturan fuzzy
    for (let i = 0; i < 3; i++) {

        for (let j = 0; j < 3; j++) {

            for (let k = 0; k < 3; k++) {

                const derajatA = fungsiInput[i](disiplin);
                const derajatB = fungsiInput[j](produktivitas);
                const derajatC = fungsiInput[k](tanggungJawab);

                const alpha = Math.min(
                    derajatA,
                    derajatB,
                    derajatC
                );

                const jumlah = i + j + k;

                let hasil;

                if (jumlah <= 2) {
                    hasil = 0;
                } else if (jumlah <= 4) {
                    hasil = 1;
                } else {
                    hasil = 2;
                }

                aturan.push({
                    kondisi:
                        labels[i] + " - " +
                        labels[j] + " - " +
                        labels[k],

                    alpha: alpha,
                    output: namaOutput[hasil],
                    fungsi: output[hasil]
                });

            }
        }
    }

    // Agregasi dan defuzzifikasi Centroid
    let pembilang = 0;
    let penyebut = 0;

    for (let z = 0; z <= 100; z += 0.5) {

        let nilaiAgregasi = 0;

        aturan.forEach(rule => {

            const hasilImplikasi = Math.min(
                rule.alpha,
                rule.fungsi(z)
            );

            nilaiAgregasi = Math.max(
                nilaiAgregasi,
                hasilImplikasi
            );

        });

        pembilang += z * nilaiAgregasi;
        penyebut += nilaiAgregasi;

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
        derajat,
        aturan,
        pembilang,
        penyebut,
        nilaiAkhir,
        kategori
    };

}


// =====================================
// PROSES INPUT PENILAIAN
// =====================================

formPenilaian.addEventListener("submit", function (event) {

    event.preventDefault();

    if (!penggunaAktif || penggunaAktif.role !== "admin") {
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

    const nilai = [disiplin, produktivitas, tanggungJawab];

    if (nilai.some(item =>
        !Number.isFinite(item) || item < 0 || item > 100
    )) {
        alert("Semua nilai harus berada antara 0 sampai 100.");
        return;
    }

    const akun = daftarAkun.find(
        item => item.username === username
    );

    if (!akun) {
        alert("Data karyawan tidak ditemukan.");
        return;
    }

    const hasil = hitungMamdani(
        disiplin,
        produktivitas,
        tanggungJawab
    );

    const dataHasil = {
        nama: akun.nama,
        username: akun.username,
        disiplin: disiplin,
        produktivitas: produktivitas,
        tanggungJawab: tanggungJawab,
        nilaiAkhir: hasil.nilaiAkhir,
        kategori: hasil.kategori,
        detail: hasil,
        tanggal: new Date().toLocaleString("id-ID")
    };

    // Memperbarui hasil jika karyawan sudah pernah dinilai
    const index = daftarHasil.findIndex(
        item => item.username === username
    );

    if (index !== -1) {
        daftarHasil[index] = dataHasil;
    } else {
        daftarHasil.push(dataHasil);
    }

    simpanHasil();

    alert(
        "Penilaian berhasil diproses.\n" +
        "Nama: " + akun.nama + "\n" +
        "Nilai: " + hasil.nilaiAkhir.toFixed(2) + "\n" +
        "Kategori: " + hasil.kategori
    );

    formPenilaian.reset();

    isiPilihanKaryawan();
    perbaruiStatistik();
    tampilkanHasil();

});


// =====================================
// MENAMPILKAN HASIL PENILAIAN
// =====================================

function tampilkanHasil() {

    const container = document.getElementById("hasilPenilaian");

    if (!container) return;

    container.innerHTML = "";

    let hasilTampil;

    if (penggunaAktif.role === "admin") {

        hasilTampil = [...daftarHasil];

    } else {

        hasilTampil = daftarHasil.filter(
            item => item.username === penggunaAktif.username
        );

    }

    hasilTampil.sort((a, b) => b.nilaiAkhir - a.nilaiAkhir);

    if (hasilTampil.length === 0) {

        container.innerHTML = `
            <div class="empty-state">
                Belum ada hasil penilaian yang tersedia.
            </div>
        `;

        return;
    }

    hasilTampil.forEach(item => {

        const kategoriClass = item.kategori.toLowerCase();

        const card = document.createElement("div");
        card.className = "result-card";

        const nama = document.createElement("h3");
        nama.textContent = item.nama;

        const username = document.createElement("p");
        username.textContent = "Username: " + item.username;

        const nilai = document.createElement("div");
        nilai.className = "result-score";
        nilai.textContent = Number(item.nilaiAkhir).toFixed(2);

        const kategori = document.createElement("span");
        kategori.className = "category " + kategoriClass;
        kategori.textContent = "Kinerja " + item.kategori;

        const tanggal = document.createElement("p");
        tanggal.textContent = "Tanggal: " + item.tanggal;

        card.append(nama, username, nilai, kategori, tanggal);

        // Detail perhitungan hanya untuk Admin
        if (penggunaAktif.role === "admin") {

            const detailButton = document.createElement("button");
            detailButton.className = "detail-button";
            detailButton.textContent = "Lihat Detail Perhitungan";

            const detail = document.createElement("div");
            detail.className = "detail-content";

            detail.innerHTML = buatDetailPerhitungan(item);

            detailButton.addEventListener("click", function () {

                detail.classList.toggle("show");

                this.textContent = detail.classList.contains("show")
                    ? "Tutup Detail Perhitungan"
                    : "Lihat Detail Perhitungan";

            });

            card.append(detailButton, detail);
        }

        container.appendChild(card);

    });

}


// =====================================
// DETAIL PERHITUNGAN MAMDANI
// KHUSUS ADMIN
// =====================================

function buatDetailPerhitungan(item) {

    const detail = item.detail;

    if (!detail) {
        return "<p>Detail perhitungan tidak tersedia.</p>";
    }

    let html = `
        <h4>Data Input</h4>
        <p>Kedisiplinan: ${item.disiplin}</p>
        <p>Produktivitas: ${item.produktivitas}</p>
        <p>Tanggung Jawab: ${item.tanggungJawab}</p>

        <hr>

        <h4>Derajat Keanggotaan</h4>
    `;

    detail.derajat.forEach(input => {

        html += `
            <p><b>${input.nama} (${input.nilai})</b></p>
            <p>Rendah: ${input.rendah.toFixed(3)}</p>
            <p>Sedang: ${input.sedang.toFixed(3)}</p>
            <p>Tinggi: ${input.tinggi.toFixed(3)}</p>
        `;

    });

    html += `
        <hr>
        <h4>Aturan Fuzzy (27 Rules)</h4>
    `;

    detail.aturan.forEach((rule, index) => {

        html += `
            <p>
                Rule ${index + 1}:
                ${rule.kondisi}
                → ${rule.output}
                | α = ${rule.alpha.toFixed(3)}
            </p>
        `;

    });

    html += `
        <hr>
        <h4>Defuzzifikasi Centroid</h4>

        <p>Pembilang: ${detail.pembilang.toFixed(3)}</p>
        <p>Penyebut: ${detail.penyebut.toFixed(3)}</p>

        <p>
            Z = ${detail.pembilang.toFixed(3)}
            / ${detail.penyebut.toFixed(3)}
        </p>

        <p>
            <b>Nilai Akhir:
            ${detail.nilaiAkhir.toFixed(2)}</b>
        </p>

        <p>
            <b>Kategori: ${detail.kategori}</b>
        </p>
    `;

    return html;
}


// =====================================
// STATISTIK DASHBOARD
// =====================================

function perbaruiStatistik() {

    document.getElementById("totalKaryawan").textContent =
        daftarAkun.length;

    if (penggunaAktif.role === "admin") {

        document.getElementById("totalPenilaian").textContent =
            daftarHasil.length;

        document.getElementById("totalBaik").textContent =
            daftarHasil.filter(
                item => item.kategori === "Baik"
            ).length;

    } else {

        const hasilPribadi = daftarHasil.filter(
            item => item.username === penggunaAktif.username
        );

        document.getElementById("totalPenilaian").textContent =
            hasilPribadi.length;

        document.getElementById("totalBaik").textContent =
            hasilPribadi.filter(
                item => item.kategori === "Baik"
            ).length;
    }

}


// =====================================
// LOGOUT
// =====================================

document.getElementById("tombolLogout").addEventListener("click", function () {

    const yakin = confirm("Apakah Anda yakin ingin keluar?");

    if (!yakin) return;

    sessionStorage.removeItem("kinerjaku_session");

    penggunaAktif = null;

    halamanDashboard.classList.add("hidden");
    halamanLogin.classList.remove("hidden");

    formLogin.reset();
    formRegistrasi.reset();

    bagianLogin.classList.remove("hidden");
    bagianRegistrasi.classList.add("hidden");

    document.getElementById("jenisLogin").value = "admin";

    document.querySelectorAll(".role-option").forEach(item => {

        item.classList.toggle(
            "active",
            item.dataset.role === "admin"
        );

    });

});


// =====================================
// PEMULIHAN SESI
// =====================================

const sesiTersimpan = sessionStorage.getItem("kinerjaku_session");

if (sesiTersimpan) {

    const sesi = JSON.parse(sesiTersimpan);

    if (sesi.role === "admin" && sesi.username === "admin") {

        penggunaAktif = sesi;
        masukDashboard();

    } else if (sesi.role === "karyawan") {

        const akunMasihAda = daftarAkun.find(
            item => item.username === sesi.username
        );

        if (akunMasihAda) {

            penggunaAktif = {
                nama: akunMasihAda.nama,
                username: akunMasihAda.username,
                role: "karyawan"
            };

            masukDashboard();

        } else {

            sessionStorage.removeItem("kinerjaku_session");

        }

    } else {

        sessionStorage.removeItem("kinerjaku_session");

    }
}
