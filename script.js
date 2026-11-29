
// ==========================================
// KINERJAKU - SISTEM PENILAIAN KINERJA
// Fuzzy Logic Metode Mamdani
// ==========================================

const KEY_AKUN = "kinerjaku_akun";
const KEY_HASIL = "kinerjaku_hasil";
const KEY_SESSION = "kinerjaku_session";

const halamanLogin = document.getElementById("halamanLogin");
const halamanDashboard = document.getElementById("halamanDashboard");

const bagianLogin = document.getElementById("bagianLogin");
const bagianRegistrasi = document.getElementById("bagianRegistrasi");

const formLogin = document.getElementById("formLogin");
const formRegistrasi = document.getElementById("formRegistrasi");
const formPenilaian = document.getElementById("formPenilaian");

const jenisLogin = document.getElementById("jenisLogin");

let penggunaAktif = null;

// ==========================================
// PENYIMPANAN DATA
// ==========================================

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

function simpanSession(data) {
  sessionStorage.setItem(KEY_SESSION, JSON.stringify(data));
}

// ==========================================
// FUNGSI BANTU
// ==========================================

function escapeHTML(teks) {
  return String(teks).replace(/[&<>"']/g, karakter => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[karakter]);
}

function formatTanggal(tanggal) {
  return new Date(tanggal).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function tampilkanLogin() {
  halamanLogin.classList.remove("hidden");
  halamanDashboard.classList.add("hidden");
}

function tampilkanDashboard() {
  halamanLogin.classList.add("hidden");
  halamanDashboard.classList.remove("hidden");
}

// ==========================================
// PILIHAN ROLE LOGIN
// ==========================================

document.querySelectorAll(".role-option").forEach(tombol => {
  tombol.addEventListener("click", function () {
    document.querySelectorAll(".role-option").forEach(item => {
      item.classList.remove("active");
    });

    this.classList.add("active");
    jenisLogin.value = this.dataset.role;
  });
});

// ==========================================
// PINDAH LOGIN DAN REGISTRASI
// ==========================================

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

// ==========================================
// REGISTRASI KARYAWAN
// ==========================================

formRegistrasi.addEventListener("submit", function (event) {
  event.preventDefault();

  const nama = document.getElementById("namaDaftar").value.trim();
  const username = document.getElementById("usernameDaftar").value.trim();
  const password = document.getElementById("passwordDaftar").value;
  const konfirmasi = document.getElementById("konfirmasiPassword").value;

  if (!nama || !username || !password || !konfirmasi) {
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

  const akun = ambilAkun();

  const sudahAda = akun.some(item =>
    item.username.toLowerCase() === username.toLowerCase()
  );

  if (sudahAda) {
    alert("Username sudah digunakan. Silakan gunakan username lain.");
    return;
  }

  akun.push({
    nama: nama,
    username: username,
    password: password
  });

  simpanAkun(akun);

  alert("Registrasi berhasil. Silakan login menggunakan akun Anda.");

  formRegistrasi.reset();
  bagianRegistrasi.classList.add("hidden");
  bagianLogin.classList.remove("hidden");

  document.getElementById("usernameLogin").value = username;

  document.querySelectorAll(".role-option").forEach(item => {
    item.classList.remove("active");
  });

  document.querySelector('[data-role="karyawan"]').classList.add("active");
  jenisLogin.value = "karyawan";
});

// ==========================================
// LOGIN ADMIN DAN KARYAWAN
// ==========================================

formLogin.addEventListener("submit", function (event) {
  event.preventDefault();

  const username = document.getElementById("usernameLogin").value.trim();
  const password = document.getElementById("passwordLogin").value;
  const role = jenisLogin.value;

  if (role === "admin") {
    if (username === "admin" && password === "12345") {
      penggunaAktif = {
        nama: "Administrator",
        username: "admin",
        role: "admin"
      };

      simpanSession(penggunaAktif);
      bukaDashboard();
    } else {
      alert("Username atau password Admin salah.");
    }

    return;
  }

  const akun = ambilAkun();

  const karyawan = akun.find(item =>
    item.username === username && item.password === password
  );

  if (!karyawan) {
    alert("Username atau password Karyawan salah.");
    return;
  }

  penggunaAktif = {
    nama: karyawan.nama,
    username: karyawan.username,
    role: "karyawan"
  };

  simpanSession(penggunaAktif);
  bukaDashboard();
});

// ==========================================
// MEMBUKA DASHBOARD
// ==========================================

function bukaDashboard() {
  tampilkanDashboard();

  document.getElementById("namaPengguna").textContent = penggunaAktif.nama;
  document.getElementById("rolePengguna").textContent =
    penggunaAktif.role === "admin" ? "Administrator" : "Karyawan";

  document.getElementById("avatarPengguna").textContent =
    penggunaAktif.nama.charAt(0).toUpperCase();

  document.getElementById("statusPengguna").textContent =
    penggunaAktif.role === "admin" ? "Admin" : "Karyawan";

  document.getElementById("sapaanPengguna").textContent =
    "Selamat Datang, " + penggunaAktif.nama + "!";

  const admin = penggunaAktif.role === "admin";

  document.querySelectorAll(".admin-only").forEach(elemen => {
    elemen.classList.toggle("hidden", !admin);
  });

  document.querySelectorAll(".employee-only").forEach(elemen => {
    elemen.classList.toggle("hidden", admin);
  });

  document.getElementById("statistikAdmin").classList.toggle("hidden", !admin);
  document.getElementById("statistikKaryawan").classList.toggle("hidden", admin);

  document.getElementById("deskripsiHasil").textContent = admin
    ? "Daftar seluruh hasil penilaian karyawan."
    : "Berikut adalah hasil penilaian kinerja Anda.";

  isiPilihanKaryawan();
  perbaruiStatistik();
  tampilkanHasil();
  tampilkanBagian("beranda");
}

// ==========================================
// NAVIGASI DASHBOARD
// ==========================================

function tampilkanBagian(idBagian) {
  const bagian = document.getElementById(idBagian);

  if (!bagian) return;

  if (
    penggunaAktif.role !== "admin" &&
    (idBagian === "penilaian" || idBagian === "tentang")
  ) {
    return;
  }

  document.querySelectorAll(".content-section").forEach(item => {
    item.classList.remove("active-section");
  });

  bagian.classList.add("active-section");

  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle("active", link.dataset.section === idBagian);
  });

  const judul = {
    beranda: "Beranda",
    penilaian: "Input Penilaian",
    hasil: "Hasil Penilaian",
    tentang: "Tentang Sistem"
  };

  document.getElementById("judulHalaman").textContent = judul[idBagian];
}

document.querySelectorAll("[data-section]").forEach(link => {
  link.addEventListener("click", function (event) {
    event.preventDefault();

    const idBagian = this.dataset.section;
    tampilkanBagian(idBagian);

    if (window.innerWidth <= 650) {
      document.getElementById(idBagian).scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  });
});

// ==========================================
// LOGOUT
// ==========================================

document.getElementById("tombolLogout").addEventListener("click", function () {
  if (!confirm("Apakah Anda yakin ingin keluar dari KinerjaKu?")) {
    return;
  }

  sessionStorage.removeItem(KEY_SESSION);
  penggunaAktif = null;

  formLogin.reset();
  formRegistrasi.reset();

  bagianRegistrasi.classList.add("hidden");
  bagianLogin.classList.remove("hidden");

  document.querySelectorAll(".role-option").forEach(item => {
    item.classList.remove("active");
  });

  document.querySelector('[data-role="admin"]').classList.add("active");
  jenisLogin.value = "admin";

  tampilkanLogin();
});

// ==========================================
// FUZZY MEMBERSHIP FUNCTION
// ==========================================

function fuzzyRendah(x) {
  if (x <= 30) return 1;
  if (x < 50) return (50 - x) / 20;
  return 0;
}

function fuzzySedang(x) {
  if (x <= 30 || x >= 70) return 0;
  if (x <= 50) return (x - 30) / 20;
  return (70 - x) / 20;
}

function fuzzyTinggi(x) {
  if (x <= 50) return 0;
  if (x < 70) return (x - 50) / 20;
  return 1;
}

function derajatInput(nilai) {
  return {
    Rendah: fuzzyRendah(nilai),
    Sedang: fuzzySedang(nilai),
    Tinggi: fuzzyTinggi(nilai)
  };
}

// ==========================================
// MEMBERSHIP OUTPUT
// ==========================================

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

// ==========================================
// FUZZY MAMDANI
// ==========================================

function hitungMamdani(disiplin, produktivitas, tanggungJawab) {
  const label = ["Rendah", "Sedang", "Tinggi"];

  const inputDisiplin = derajatInput(disiplin);
  const inputProduktivitas = derajatInput(produktivitas);
  const inputTanggungJawab = derajatInput(tanggungJawab);

  const daftarOutput = ["Buruk", "Cukup", "Baik"];

  const aturan = [];
  const kekuatanOutput = {
    Buruk: 0,
    Cukup: 0,
    Baik: 0
  };

  // 27 aturan kombinasi input fuzzy
  label.forEach((d, indexD) => {
    label.forEach((p, indexP) => {
      label.forEach((t, indexT) => {
        const kekuatan = Math.min(
          inputDisiplin[d],
          inputProduktivitas[p],
          inputTanggungJawab[t]
        );

        const jumlah = indexD + indexP + indexT;

        let output;

        if (jumlah <= 2) {
          output = "Buruk";
        } else if (jumlah <= 4) {
          output = "Cukup";
        } else {
          output = "Baik";
        }

        kekuatanOutput[output] = Math.max(
          kekuatanOutput[output],
          kekuatan
        );

        aturan.push({
          disiplin: d,
          produktivitas: p,
          tanggungJawab: t,
          kekuatan: kekuatan,
          output: output
        });
      });
    });
  });

  // Agregasi dan defuzzifikasi centroid
  let pembilang = 0;
  let penyebut = 0;

  const titikOutput = [];

  for (let z = 0; z <= 100; z += 0.5) {
    const buruk = Math.min(kekuatanOutput.Buruk, outputBuruk(z));
    const cukup = Math.min(kekuatanOutput.Cukup, outputCukup(z));
    const baik = Math.min(kekuatanOutput.Baik, outputBaik(z));

    const agregasi = Math.max(buruk, cukup, baik);

    pembilang += z * agregasi;
    penyebut += agregasi;

    titikOutput.push({
      z: z,
      buruk: buruk,
      cukup: cukup,
      baik: baik,
      agregasi: agregasi
    });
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
    nilaiAkhir: Number(nilaiAkhir.toFixed(2)),
    kategori,
    inputDisiplin,
    inputProduktivitas,
    inputTanggungJawab,
    aturan,
    kekuatanOutput,
    pembilang,
    penyebut,
    titikOutput
  };
}

// ==========================================
// PILIHAN KARYAWAN PADA FORM ADMIN
// ==========================================

function isiPilihanKaryawan() {
  const pilihan = document.getElementById("akunKaryawan");
  if (!pilihan) return;

  const akun = ambilAkun();

  pilihan.innerHTML = '<option value="">-- Pilih Karyawan --</option>';

  akun.forEach(karyawan => {
    const option = document.createElement("option");
    option.value = karyawan.username;
    option.textContent = karyawan.nama + " (" + karyawan.username + ")";
    pilihan.appendChild(option);
  });
}

// ==========================================
// PROSES FORM PENILAIAN
// ==========================================

formPenilaian.addEventListener("submit", function (event) {
  event.preventDefault();

  if (penggunaAktif.role !== "admin") {
    alert("Hanya Admin yang dapat memberikan penilaian.");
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

  if (nilai.some(n => !Number.isFinite(n) || n < 0 || n > 100)) {
    alert("Semua nilai harus berada pada rentang 0 sampai 100.");
    return;
  }

  const akun = ambilAkun();
  const karyawan = akun.find(item => item.username === username);

  if (!karyawan) {
    alert("Data karyawan tidak ditemukan.");
    return;
  }

  const perhitungan = hitungMamdani(
    disiplin,
    produktivitas,
    tanggungJawab
  );

  const hasilBaru = {
    id: Date.now(),
    nama: karyawan.nama,
    username: karyawan.username,
    disiplin,
    produktivitas,
    tanggungJawab,
    nilaiAkhir: perhitungan.nilaiAkhir,
    kategori: perhitungan.kategori,
    tanggal: new Date().toISOString(),
    perhitungan
  };

  // Satu data penilaian terbaru untuk setiap karyawan.
  // Penilaian baru menggantikan penilaian sebelumnya.
  const semuaHasil = ambilHasil().filter(
    item => item.username !== username
  );

  semuaHasil.push(hasilBaru);
  simpanHasil(semuaHasil);

  document.getElementById("hasilProses").classList.remove("hidden");
  document.getElementById("hasilProses").innerHTML = `
    <h3>Penilaian Berhasil Diproses</h3>
    <p>Nama Karyawan: <strong>${escapeHTML(karyawan.nama)}</strong></p>
    <p>Nilai Akhir: <strong>${perhitungan.nilaiAkhir}</strong></p>
    <p>Kategori Kinerja: <strong>${perhitungan.kategori}</strong></p>
    <p class="panel-description">
      Hasil penilaian telah disimpan dan dapat dilihat pada halaman Hasil Penilaian.
    </p>
  `;

  formPenilaian.reset();

  perbaruiStatistik();
  tampilkanHasil();

  alert("Penilaian karyawan berhasil disimpan.");
});

// ==========================================
// STATISTIK DASHBOARD
// ==========================================

function perbaruiStatistik() {
  const akun = ambilAkun();
  const hasil = ambilHasil();

  document.getElementById("totalKaryawan").textContent = akun.length;
  document.getElementById("totalPenilaian").textContent = hasil.length;

  document.getElementById("totalBaik").textContent =
    hasil.filter(item => item.kategori === "Baik").length;

  if (penggunaAktif.role === "karyawan") {
    const hasilPribadi = hasil.find(
      item => item.username === penggunaAktif.username
    );

    document.getElementById("nilaiPribadi").textContent =
      hasilPribadi ? hasilPribadi.nilaiAkhir : "-";

    document.getElementById("kategoriPribadi").textContent =
      hasilPribadi ? hasilPribadi.kategori : "-";
  }
}

// ==========================================
// TAMPILKAN HASIL PENILAIAN
// ==========================================

function tampilkanHasil() {
  const wadah = document.getElementById("hasilPenilaian");
  let hasil = ambilHasil();

  if (penggunaAktif.role === "karyawan") {
    hasil = hasil.filter(
      item => item.username === penggunaAktif.username
    );
  }

  hasil.sort((a, b) => b.nilaiAkhir - a.nilaiAkhir);

  if (hasil.length === 0) {
    wadah.innerHTML = `
      <div class="empty-state">
        Belum ada hasil penilaian yang tersedia.
      </div>
    `;
    return;
  }

  wadah.innerHTML = hasil.map(item => {
    const kategoriClass = item.kategori.toLowerCase();

    return `
      <article class="result-card">
        <div class="result-top">
          <div>
            <div class="result-name">${escapeHTML(item.nama)}</div>
            <div class="result-date">
              ${formatTanggal(item.tanggal)}
              ${penggunaAktif.role === "admin"
                ? " · " + escapeHTML(item.username)
                : ""}
            </div>
          </div>
          <div class="result-score">${Number(item.nilaiAkhir).toFixed(2)}</div>
        </div>

        <span class="result-category category-${kategoriClass}">
          Kinerja ${escapeHTML(item.kategori)}
        </span>

        <div class="result-inputs">
          <span>Kedisiplinan: ${item.disiplin}</span>
          <span>Produktivitas: ${item.produktivitas}</span>
          <span>Tanggung Jawab: ${item.tanggungJawab}</span>
        </div>

        ${penggunaAktif.role === "admin"
          ? buatDetailPerhitungan(item)
          : ""}
      </article>
    `;
  }).join("");

  document.querySelectorAll(".detail-button").forEach(button => {
    button.addEventListener("click", function () {
      const detail = this.nextElementSibling;
      detail.classList.toggle("show");

      this.textContent = detail.classList.contains("show")
        ? "Tutup Detail Perhitungan"
        : "Lihat Detail Perhitungan Mamdani";
    });
  });
}

// ==========================================
// DETAIL PERHITUNGAN KHUSUS ADMIN
// ==========================================

function buatDetailPerhitungan(item) {
  const p = item.perhitungan;

  if (!p) return "";

  const aturanAktif = p.aturan.filter(rule => rule.kekuatan > 0);

  const tabelAturan = aturanAktif.map((rule, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${rule.disiplin}</td>
      <td>${rule.produktivitas}</td>
      <td>${rule.tanggungJawab}</td>
      <td>${rule.kekuatan.toFixed(3)}</td>
      <td>${rule.output}</td>
    </tr>
  `).join("");

  return `
    <button type="button" class="detail-button">
      Lihat Detail Perhitungan Mamdani
    </button>

    <div class="detail-content">
      <h4>1. Fuzzifikasi</h4>
      <p>Nilai kedisiplinan: ${item.disiplin}</p>
      <p>Rendah: ${p.inputDisiplin.Rendah.toFixed(3)},
         Sedang: ${p.inputDisiplin.Sedang.toFixed(3)},
         Tinggi: ${p.inputDisiplin.Tinggi.toFixed(3)}</p>

      <p>Nilai produktivitas: ${item.produktivitas}</p>
      <p>Rendah: ${p.inputProduktivitas.Rendah.toFixed(3)},
         Sedang: ${p.inputProduktivitas.Sedang.toFixed(3)},
         Tinggi: ${p.inputProduktivitas.Tinggi.toFixed(3)}</p>

      <p>Nilai tanggung jawab: ${item.tanggungJawab}</p>
      <p>Rendah: ${p.inputTanggungJawab.Rendah.toFixed(3)},
         Sedang: ${p.inputTanggungJawab.Sedang.toFixed(3)},
         Tinggi: ${p.inputTanggungJawab.Tinggi.toFixed(3)}</p>

      <h4>2. Inferensi Aturan Fuzzy</h4>
      <p>
        Operator AND menggunakan MIN. Dari 27 aturan,
        terdapat ${aturanAktif.length} aturan dengan nilai aktivasi lebih dari 0.
      </p>

      <table>
        <thead>
          <tr>
            <th>No.</th>
            <th>Disiplin</th>
            <th>Produktivitas</th>
            <th>Tanggung Jawab</th>
            <th>α-predikat</th>
            <th>Output</th>
          </tr>
        </thead>
        <tbody>${tabelAturan}</tbody>
      </table>

      <h4>3. Komposisi Aturan</h4>
      <p>
        Operator MAX digunakan untuk menggabungkan keluaran dari seluruh aturan.
      </p>
      <p>Buruk: ${p.kekuatanOutput.Buruk.toFixed(3)}</p>
      <p>Cukup: ${p.kekuatanOutput.Cukup.toFixed(3)}</p>
      <p>Baik: ${p.kekuatanOutput.Baik.toFixed(3)}</p>

      <h4>4. Defuzzifikasi Metode Centroid</h4>
      <p>Rumus: Z = Σ(z × μ(z)) / Σμ(z)</p>
      <p>Σ(z × μ(z)) = ${p.pembilang.toFixed(3)}</p>
      <p>Σμ(z) = ${p.penyebut.toFixed(3)}</p>
      <p>
        Nilai akhir = ${p.pembilang.toFixed(3)} /
        ${p.penyebut.toFixed(3)}
      </p>
      <p><strong>Hasil akhir: ${p.nilaiAkhir.toFixed(2)}</strong></p>
      <p><strong>Kategori: ${escapeHTML(p.kategori)}</strong></p>
    </div>
  `;
}

// ==========================================
// PEMULIHAN SESSION SAAT HALAMAN DIBUKA
// ==========================================

document.addEventListener("DOMContentLoaded", function () {
  const session = ambilSession();

  if (session && session.role && session.username) {
    penggunaAktif = session;
    bukaDashboard();
  } else {
    tampilkanLogin();
  }
});
