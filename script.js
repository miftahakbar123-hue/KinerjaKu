
/* ==================================================
   KINERJAKU - FUZZY LOGIC MAMDANI
   Versi pembaruan: hapus karyawan dengan modal custom
   dan tampilan hasil penilaian sederhana
================================================== */

const KEY_AKUN = "kinerjaku_akun";
const KEY_HASIL = "kinerjaku_hasil";
const KEY_SESSION = "kinerjaku_session";

let roleAktif = "admin";
let akunAktif = null;
let usernameAkanDihapus = null;

/* =========================
   PENYIMPANAN DATA
========================= */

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

function simpanSession(data) {
    sessionStorage.setItem(KEY_SESSION, JSON.stringify(data));
}

function ambilSession() {
    return JSON.parse(sessionStorage.getItem(KEY_SESSION));
}

/* =========================
   FORMAT TANGGAL DAN JAM
========================= */

function formatTanggal(tanggal) {
    if (!tanggal) return "-";

    const date = new Date(tanggal);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}

function formatJam(item) {
    if (item.waktu) return item.waktu;

    if (item.tanggal) {
        const date = new Date(item.tanggal);

        if (!Number.isNaN(date.getTime())) {
            return date.toLocaleTimeString("id-ID", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: false
            });
        }
    }

    return "-";
}

/* =========================
   NOTIFIKASI
========================= */

function tampilkanNotifikasi(pesan) {
    const notifikasi = document.getElementById("notifikasi");

    if (!notifikasi) {
        console.log(pesan);
        return;
    }

    notifikasi.textContent = pesan;
    notifikasi.classList.add("aktif");

    clearTimeout(window.timerNotifikasi);

    window.timerNotifikasi = setTimeout(() => {
        notifikasi.classList.remove("aktif");
    }, 2500);
}

/* =========================
   LOGIN DAN REGISTRASI
========================= */

function pilihRole(role) {
    roleAktif = role;

    document.querySelectorAll(".role-option").forEach(tombol => {
        tombol.classList.toggle(
            "active",
            tombol.dataset.role === role
        );
    });

    const bagianLogin = document.getElementById("bagianLogin");
    const bagianRegistrasi = document.getElementById("bagianRegistrasi");
    const judulLogin = document.getElementById("judulLogin");
    const pesanLogin = document.getElementById("pesanLogin");

    if (bagianLogin) bagianLogin.classList.remove("hidden");
    if (bagianRegistrasi) bagianRegistrasi.classList.add("hidden");

    if (judulLogin) {
        judulLogin.textContent =
            role === "admin" ? "Login Admin" : "Login Karyawan";
    }

    if (pesanLogin) pesanLogin.textContent = "";
}

function prosesLogin(event) {
    event.preventDefault();

    const username = document.getElementById("usernameLogin")?.value.trim();
    const password = document.getElementById("passwordLogin")?.value;
    const pesan = document.getElementById("pesanLogin");

    if (!username || !password) {
        if (pesan) pesan.textContent = "Username dan password wajib diisi.";
        return;
    }

    if (
        roleAktif === "admin" &&
        username === "admin" &&
        password === "12345"
    ) {
        akunAktif = {
            nama: "Administrator",
            username: "admin",
            role: "admin"
        };

        simpanSession(akunAktif);
        masukDashboard();
        return;
    }

    if (roleAktif === "karyawan") {
        const akun = ambilAkun().find(item =>
            item.username === username &&
            item.password === password
        );

        if (akun) {
            akunAktif = {
                nama: akun.nama,
                username: akun.username,
                role: "karyawan"
            };

            simpanSession(akunAktif);
            masukDashboard();
            return;
        }
    }

    if (pesan) {
        pesan.textContent = "Username atau password tidak sesuai.";
    }
}

function prosesRegistrasi(event) {
    event.preventDefault();

    const nama = document.getElementById("namaRegistrasi")?.value.trim();
    const username = document.getElementById("usernameRegistrasi")?.value.trim();
    const password = document.getElementById("passwordRegistrasi")?.value;
    const pesan = document.getElementById("pesanRegistrasi");

    if (!nama || !username || !password) {
        if (pesan) pesan.textContent = "Semua kolom wajib diisi.";
        return;
    }

    if (username.toLowerCase() === "admin") {
        if (pesan) pesan.textContent = "Username tersebut tidak dapat digunakan.";
        return;
    }

    const akun = ambilAkun();

    if (akun.some(item => item.username === username)) {
        if (pesan) pesan.textContent = "Username sudah digunakan.";
        return;
    }

    akun.push({
        id: Date.now().toString(),
        nama,
        username,
        password
    });

    simpanAkun(akun);

    if (pesan) {
        pesan.textContent = "Registrasi berhasil. Silakan login.";
        pesan.style.color = "green";
    }

    document.getElementById("formRegistrasi")?.reset();

    setTimeout(() => {
        document.getElementById("bagianRegistrasi")?.classList.add("hidden");
        document.getElementById("bagianLogin")?.classList.remove("hidden");

        if (pesan) {
            pesan.textContent = "";
            pesan.style.color = "";
        }
    }, 1200);
}

/* =========================
   DASHBOARD
========================= */

function masukDashboard() {
    document.getElementById("halamanLogin")?.classList.add("hidden");
    document.getElementById("halamanDashboard")?.classList.remove("hidden");

    const namaPengguna = document.getElementById("namaPengguna");
    const rolePengguna = document.getElementById("rolePengguna");
    const avatarPengguna = document.getElementById("avatarPengguna");
    const namaSapaan = document.getElementById("namaSapaan");
    const roleTopbar = document.getElementById("roleTopbar");

    if (namaPengguna) namaPengguna.textContent = akunAktif.nama;
    if (rolePengguna) {
        rolePengguna.textContent =
            akunAktif.role === "admin" ? "Administrator" : "Karyawan";
    }
    if (avatarPengguna) {
        avatarPengguna.textContent = akunAktif.nama.charAt(0).toUpperCase();
    }
    if (namaSapaan) namaSapaan.textContent = akunAktif.nama;
    if (roleTopbar) {
        roleTopbar.textContent =
            akunAktif.role === "admin" ? "Admin" : "Karyawan";
    }

    document.querySelectorAll(".admin-only").forEach(elemen => {
        elemen.classList.toggle("hidden", akunAktif.role !== "admin");
    });

    isiPilihanKaryawan();
    perbaruiStatistik();
    tampilkanHasil();
    tampilkanHasilBerandaKaryawan();

    bukaHalaman("beranda");
}

function bukaHalaman(namaHalaman) {
    const halamanAdmin = ["penilaian", "tentang"];

    if (
        akunAktif?.role === "karyawan" &&
        halamanAdmin.includes(namaHalaman)
    ) {
        namaHalaman = "beranda";
    }

    document.querySelectorAll(".content-section").forEach(bagian => {
        bagian.classList.remove("active-section");
    });

    const halaman = document.getElementById(namaHalaman);

    if (halaman) halaman.classList.add("active-section");

    document.querySelectorAll(".menu-item").forEach(menu => {
        menu.classList.toggle(
            "active",
            menu.dataset.page === namaHalaman
        );
    });

    const daftarJudul = {
        beranda: "Beranda",
        penilaian: "Input Penilaian",
        hasil: "Hasil Penilaian",
        tentang: "Tentang Sistem"
    };

    const judul = document.getElementById("judulHalaman");

    if (judul) {
        judul.textContent = daftarJudul[namaHalaman] || "KinerjaKu";
    }

    if (namaHalaman === "hasil") tampilkanHasil();

    if (
        namaHalaman === "beranda" &&
        akunAktif?.role === "karyawan"
    ) {
        tampilkanHasilBerandaKaryawan();
    }
}

/* =========================
   BUBBLE PILIH KARYAWAN
========================= */

function isiPilihanKaryawan() {
    const wadah = document.getElementById("daftarKaryawan");
    const inputAkun = document.getElementById("akunKaryawan");

    if (!wadah) return;

    wadah.innerHTML = "";

    const akun = ambilAkun();

    if (akun.length === 0) {
        wadah.innerHTML = `
            <p class="teks-kosong">
                Belum ada akun karyawan yang terdaftar.
            </p>
        `;

        if (inputAkun) inputAkun.value = "";
        return;
    }

    akun.forEach(karyawan => {
        const bubble = document.createElement("div");
        bubble.className = "employee-bubble";
        bubble.dataset.username = karyawan.username;

        const nama = document.createElement("span");
        nama.className = "employee-name";
        nama.textContent = karyawan.nama;

        const hapus = document.createElement("button");
        hapus.type = "button";
        hapus.className = "hapus-karyawan";
        hapus.textContent = "×";
        hapus.title = "Hapus karyawan";

        bubble.appendChild(nama);
        bubble.appendChild(hapus);

        bubble.addEventListener("click", event => {
            if (event.target.closest(".hapus-karyawan")) return;

            wadah.querySelectorAll(".employee-bubble").forEach(item => {
                item.classList.remove("selected");
            });

            bubble.classList.add("selected");

            if (inputAkun) {
                inputAkun.value = karyawan.username;
            }
        });

        hapus.addEventListener("click", event => {
            event.stopPropagation();
            bukaKonfirmasiHapus(karyawan.username, karyawan.nama);
        });

        wadah.appendChild(bubble);
    });
}

/* =========================
   MODAL HAPUS CUSTOM
   TANPA CONFIRM BAWAAN BROWSER
========================= */

function buatModalHapus() {
    if (document.getElementById("modalHapusKaryawan")) return;

    const modal = document.createElement("div");
    modal.id = "modalHapusKaryawan";
    modal.className = "hapus-modal";

    modal.innerHTML = `
        <div class="hapus-modal-box">
            <div class="hapus-modal-icon">×</div>
            <h3>Hapus Karyawan?</h3>
            <p id="pesanHapusKaryawan">
                Akun dan hasil penilaian karyawan akan dihapus.
            </p>
            <div class="hapus-modal-actions">
                <button type="button" id="batalHapusKaryawan">
                    Batal
                </button>
                <button type="button" id="konfirmasiHapusKaryawan">
                    Hapus
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    document.getElementById("batalHapusKaryawan").addEventListener(
        "click",
        tutupKonfirmasiHapus
    );

    document.getElementById("konfirmasiHapusKaryawan").addEventListener(
        "click",
        konfirmasiHapusKaryawan
    );

    modal.addEventListener("click", event => {
        if (event.target === modal) tutupKonfirmasiHapus();
    });
}

function bukaKonfirmasiHapus(username, nama) {
    usernameAkanDihapus = username;

    buatModalHapus();

    const pesan = document.getElementById("pesanHapusKaryawan");

    if (pesan) {
        pesan.textContent =
            `Akun ${nama} beserta seluruh hasil penilaiannya akan dihapus.`;
    }

    const modal = document.getElementById("modalHapusKaryawan");

    requestAnimationFrame(() => {
        modal.classList.add("show");
    });
}

function tutupKonfirmasiHapus() {
    const modal = document.getElementById("modalHapusKaryawan");

    if (modal) modal.classList.remove("show");

    usernameAkanDihapus = null;
}

function konfirmasiHapusKaryawan() {
    if (!usernameAkanDihapus) return;

    const username = usernameAkanDihapus;

    const akunBaru = ambilAkun().filter(item =>
        item.username !== username
    );

    const hasilBaru = ambilHasil().filter(item =>
        item.username !== username
    );

    simpanAkun(akunBaru);
    simpanHasil(hasilBaru);

    const inputAkun = document.getElementById("akunKaryawan");

    if (inputAkun && inputAkun.value === username) {
        inputAkun.value = "";
    }

    tutupKonfirmasiHapus();

    isiPilihanKaryawan();
    perbaruiStatistik();
    tampilkanHasil();

    tampilkanNotifikasi("Akun karyawan berhasil dihapus.");
}

/* =========================
   FUZZY MEMBERSHIP FUNCTION
========================= */

function rendah(x) {
    if (x <= 30) return 1;
    if (x < 50) return (50 - x) / 20;
    return 0;
}

function sedang(x) {
    if (x <= 30 || x >= 70) return 0;
    if (x <= 50) return (x - 30) / 20;
    return (70 - x) / 20;
}

function tinggi(x) {
    if (x <= 50) return 0;
    if (x < 70) return (x - 50) / 20;
    return 1;
}

function fungsiBuruk(z) {
    if (z <= 30) return 1;
    if (z < 50) return (50 - z) / 20;
    return 0;
}

function fungsiCukup(z) {
    if (z <= 30 || z >= 70) return 0;
    if (z <= 50) return (z - 30) / 20;
    return (70 - z) / 20;
}

function fungsiBaik(z) {
    if (z <= 50) return 0;
    if (z < 70) return (z - 50) / 20;
    return 1;
}

/* =========================
   PERHITUNGAN MAMDANI
========================= */

function hitungMamdani(disiplin, produktivitas, tanggungJawab) {
    const nilaiInput = [
        [rendah(disiplin), sedang(disiplin), tinggi(disiplin)],
        [rendah(produktivitas), sedang(produktivitas), tinggi(produktivitas)],
        [rendah(tanggungJawab), sedang(tanggungJawab), tinggi(tanggungJawab)]
    ];

    const aturan = [];

    for (let a = 0; a < 3; a++) {
        for (let b = 0; b < 3; b++) {
            for (let c = 0; c < 3; c++) {
                const alpha = Math.min(
                    nilaiInput[0][a],
                    nilaiInput[1][b],
                    nilaiInput[2][c]
                );

                const jumlah = a + b + c;

                let keluaran;

                if (jumlah <= 2) {
                    keluaran = "buruk";
                } else if (jumlah <= 4) {
                    keluaran = "cukup";
                } else {
                    keluaran = "baik";
                }

                aturan.push({ alpha, keluaran });
            }
        }
    }

    let pembilang = 0;
    let penyebut = 0;

    for (let z = 0; z <= 100; z += 0.5) {
        let gabungan = 0;

        aturan.forEach(item => {
            let derajat = 0;

            if (item.keluaran === "buruk") {
                derajat = Math.min(item.alpha, fungsiBuruk(z));
            } else if (item.keluaran === "cukup") {
                derajat = Math.min(item.alpha, fungsiCukup(z));
            } else {
                derajat = Math.min(item.alpha, fungsiBaik(z));
            }

            gabungan = Math.max(gabungan, derajat);
        });

        pembilang += z * gabungan;
        penyebut += gabungan;
    }

    const nilaiAkhir = penyebut === 0 ? 0 : pembilang / penyebut;

    let kategori = "Baik";

    if (nilaiAkhir < 40) {
        kategori = "Buruk";
    } else if (nilaiAkhir < 70) {
        kategori = "Cukup";
    }

    return {
        nilaiAkhir: Number(nilaiAkhir.toFixed(2)),
        kategori
    };
}

/* =========================
   INPUT PENILAIAN ADMIN
========================= */

function prosesPenilaian(event) {
    event.preventDefault();

    if (akunAktif?.role !== "admin") return;

    const username = document.getElementById("akunKaryawan")?.value;

    const disiplin = Number(document.getElementById("disiplin")?.value);
    const produktivitas = Number(
        document.getElementById("produktivitas")?.value
    );
    const tanggungJawab = Number(
        document.getElementById("tanggungJawab")?.value
    );

    const pesan = document.getElementById("pesanPenilaian");

    if (!username) {
        if (pesan) pesan.textContent = "Pilih karyawan terlebih dahulu.";
        return;
    }

    const nilai = [disiplin, produktivitas, tanggungJawab];

    if (nilai.some(item =>
        !Number.isFinite(item) || item < 0 || item > 100
    )) {
        if (pesan) {
            pesan.textContent = "Masukkan nilai dari 0 sampai 100.";
        }
        return;
    }

    const karyawan = ambilAkun().find(item =>
        item.username === username
    );

    if (!karyawan) {
        if (pesan) pesan.textContent = "Karyawan tidak ditemukan.";
        return;
    }

    const hasilFuzzy = hitungMamdani(
        disiplin,
        produktivitas,
        tanggungJawab
    );

    const sekarang = new Date();

    const hasilBaru = {
        id: Date.now().toString(),
        nama: karyawan.nama,
        username: karyawan.username,
        disiplin,
        produktivitas,
        tanggungJawab,
        nilaiAkhir: hasilFuzzy.nilaiAkhir,
        kategori: hasilFuzzy.kategori,
        tanggal: sekarang.toISOString(),
        waktu: sekarang.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false
        })
    };

    // Menyimpan satu hasil penilaian terbaru untuk setiap karyawan.
    const semuaHasil = ambilHasil().filter(item =>
        item.username !== username
    );

    semuaHasil.push(hasilBaru);
    simpanHasil(semuaHasil);

    document.getElementById("formPenilaian")?.reset();

    const inputAkun = document.getElementById("akunKaryawan");
    if (inputAkun) inputAkun.value = "";

    document.querySelectorAll(".employee-bubble").forEach(bubble => {
        bubble.classList.remove("selected");
    });

    if (pesan) pesan.textContent = "";

    perbaruiStatistik();
    tampilkanHasil();
    tampilkanHasilBerandaKaryawan();

    tampilkanNotifikasi("Penilaian berhasil disimpan.");
}

/* =========================
   TAMPILAN HASIL SEDERHANA
========================= */

function buatBarisHasil(label, nilai) {
    const baris = document.createElement("div");
    baris.className = "hasil-baris";

    const nama = document.createElement("span");
    nama.textContent = label;

    const angka = document.createElement("strong");
    angka.textContent = nilai;

    baris.appendChild(nama);
    baris.appendChild(angka);

    return baris;
}

function buatTampilanHasil(item) {
    const kartu = document.createElement("div");
    kartu.className = "hasil-card-simple";

    const kepala = document.createElement("div");
    kepala.className = "hasil-simple-header";

    const identitas = document.createElement("div");

    const nama = document.createElement("h3");
    nama.textContent = item.nama;

    const tanggal = document.createElement("p");
    tanggal.className = "hasil-simple-waktu";
    tanggal.textContent =
        `${formatTanggal(item.tanggal)} • ${formatJam(item)} WIB`;

    identitas.appendChild(nama);
    identitas.appendChild(tanggal);

    const kategori = document.createElement("span");
    kategori.className = "hasil-simple-kategori";
    kategori.textContent = item.kategori;

    kepala.appendChild(identitas);
    kepala.appendChild(kategori);

    const rincian = document.createElement("div");
    rincian.className = "hasil-simple-rincian";

    rincian.appendChild(buatBarisHasil("Kedisiplinan", item.disiplin));
    rincian.appendChild(buatBarisHasil("Produktivitas", item.produktivitas));
    rincian.appendChild(buatBarisHasil("Tanggung Jawab", item.tanggungJawab));

    const akhir = document.createElement("div");
    akhir.className = "hasil-simple-akhir";

    const labelAkhir = document.createElement("span");
    labelAkhir.textContent = "Nilai Akhir";

    const nilaiAkhir = document.createElement("strong");
    nilaiAkhir.textContent = item.nilaiAkhir;

    akhir.appendChild(labelAkhir);
    akhir.appendChild(nilaiAkhir);

    kartu.appendChild(kepala);
    kartu.appendChild(rincian);
    kartu.appendChild(akhir);

    return kartu;
}

function ambilHasilTerurut() {
    return ambilHasil().sort((a, b) =>
        new Date(b.tanggal || 0) - new Date(a.tanggal || 0)
    );
}

function tampilkanHasil() {
    const wadah = document.getElementById("hasilPenilaian");

    if (!wadah) return;

    wadah.innerHTML = "";

    let hasil = ambilHasilTerurut();

    if (akunAktif?.role === "karyawan") {
        hasil = hasil.filter(item =>
            item.username === akunAktif.username
        );
    }

    if (hasil.length === 0) {
        wadah.innerHTML = `
            <div class="hasil-kosong">
                <p>Belum ada hasil penilaian.</p>
            </div>
        `;
        return;
    }

    hasil.forEach(item => {
        wadah.appendChild(buatTampilanHasil(item));
    });
}

/* =========================
   HASIL LANGSUNG DI BERANDA
   KHUSUS KARYAWAN
========================= */

function tampilkanHasilBerandaKaryawan() {
    if (akunAktif?.role !== "karyawan") return;

    const beranda = document.getElementById("beranda");
    if (!beranda) return;

    let wadah = document.getElementById("hasilBerandaKaryawan");

    if (!wadah) {
        wadah = document.createElement("div");
        wadah.id = "hasilBerandaKaryawan";
        wadah.className = "hasil-beranda-karyawan";
        beranda.appendChild(wadah);
    }

    const hasil = ambilHasilTerurut().filter(item =>
        item.username === akunAktif.username
    );

    wadah.innerHTML = `
        <div class="hasil-beranda-heading">
            <h2>Hasil Penilaian Saya</h2>
            <p>Berikut hasil penilaian kinerja terbaru Anda.</p>
        </div>
    `;

    if (hasil.length === 0) {
        wadah.innerHTML += `
            <div class="hasil-kosong">
                <p>Belum ada penilaian untuk akun Anda.</p>
                <span>Hasil akan muncul setelah Admin melakukan penilaian.</span>
            </div>
        `;
        return;
    }

    wadah.appendChild(buatTampilanHasil(hasil[0]));
}

/* =========================
   STATISTIK ADMIN
========================= */

function perbaruiStatistik() {
    if (akunAktif?.role !== "admin") return;

    const akun = ambilAkun();
    const hasil = ambilHasil();

    const dataStatistik = {
        totalKaryawan: akun.length,
        totalPenilaian: hasil.length,
        totalBaik: hasil.filter(item => item.kategori === "Baik").length,
        jumlahBuruk: hasil.filter(item => item.kategori === "Buruk").length,
        jumlahCukup: hasil.filter(item => item.kategori === "Cukup").length,
        jumlahBaik: hasil.filter(item => item.kategori === "Baik").length
    };

    Object.entries(dataStatistik).forEach(([id, jumlah]) => {
        const elemen = document.getElementById(id);
        if (elemen) elemen.textContent = jumlah;
    });
}

/* =========================
   LOGOUT
========================= */

function bukaModalLogout() {
    document.getElementById("modalLogout")?.classList.remove("hidden");
}

function tutupModalLogout() {
    document.getElementById("modalLogout")?.classList.add("hidden");
}

function prosesLogout() {
    sessionStorage.removeItem(KEY_SESSION);

    akunAktif = null;
    roleAktif = "admin";

    tutupModalLogout();

    document.getElementById("halamanDashboard")?.classList.add("hidden");
    document.getElementById("halamanLogin")?.classList.remove("hidden");

    document.getElementById("formLogin")?.reset();
    document.getElementById("formRegistrasi")?.reset();

    document.getElementById("bagianRegistrasi")?.classList.add("hidden");
    document.getElementById("bagianLogin")?.classList.remove("hidden");

    document.querySelectorAll(".admin-only").forEach(elemen => {
        elemen.classList.remove("hidden");
    });

    pilihRole("admin");
}

/* =========================
   EVENT LISTENER
========================= */

function pasangEvent() {
    document.querySelectorAll(".role-option").forEach(tombol => {
        tombol.addEventListener("click", () => {
            pilihRole(tombol.dataset.role);
        });
    });

    document.getElementById("formLogin")?.addEventListener(
        "submit",
        prosesLogin
    );

    document.getElementById("formRegistrasi")?.addEventListener(
        "submit",
        prosesRegistrasi
    );

    document.getElementById("linkDaftar")?.addEventListener("click", event => {
        event.preventDefault();
        document.getElementById("bagianLogin")?.classList.add("hidden");
        document.getElementById("bagianRegistrasi")?.classList.remove("hidden");
    });

    document.getElementById("tautanDaftar")?.addEventListener("click", event => {
        event.preventDefault();
        document.getElementById("bagianLogin")?.classList.add("hidden");
        document.getElementById("bagianRegistrasi")?.classList.remove("hidden");
    });

    document.getElementById("linkLogin")?.addEventListener("click", event => {
        event.preventDefault();
        document.getElementById("bagianRegistrasi")?.classList.add("hidden");
        document.getElementById("bagianLogin")?.classList.remove("hidden");
    });

    document.querySelector(".sidebar-menu")?.addEventListener("click", event => {
        const menu = event.target.closest(".menu-item");

        if (!menu) return;

        event.preventDefault();
        bukaHalaman(menu.dataset.page);
    });

    document.getElementById("formPenilaian")?.addEventListener(
        "submit",
        prosesPenilaian
    );

    document.getElementById("tombolLogout")?.addEventListener(
        "click",
        bukaModalLogout
    );

    document.getElementById("batalLogout")?.addEventListener(
        "click",
        tutupModalLogout
    );

    document.getElementById("konfirmasiLogout")?.addEventListener(
        "click",
        prosesLogout
    );

    document.getElementById("modalLogout")?.addEventListener("click", event => {
        if (event.target.id === "modalLogout") {
            tutupModalLogout();
        }
    });
}

/* =========================
   MULAI APLIKASI
========================= */

function mulaiKinerjaKu() {
    pasangEvent();

    const session = ambilSession();

    if (session && session.username) {
        if (session.role === "admin" && session.username === "admin") {
            akunAktif = session;
            masukDashboard();
            return;
        }

        const akun = ambilAkun().find(item =>
            item.username === session.username
        );

        if (akun) {
            akunAktif = {
                nama: akun.nama,
                username: akun.username,
                role: "karyawan"
            };

            masukDashboard();
            return;
        }

        sessionStorage.removeItem(KEY_SESSION);
    }

    document.getElementById("halamanLogin")?.classList.remove("hidden");
    document.getElementById("halamanDashboard")?.classList.add("hidden");

    pilihRole("admin");
}

mulaiKinerjaKu();
