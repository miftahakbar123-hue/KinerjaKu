// Grafik fungsi keanggotaan. Batas himpunan sama dengan script.js.
const TITIK = [0, 30, 50, 70, 100];
const BENTUK = [[1, 1, 0, 0, 0], [0, 0, 1, 0, 0], [0, 0, 0, 1, 1]];
const WARNA = ["#dc2626", "#d97706", "#16a34a"];
const GAYA = [[], [10, 6], [12, 5, 3, 5]];

const GRAFIK = [
    { id: "grafikDisiplin", judul: "Kedisiplinan", input: "disiplin" },
    { id: "grafikProduktivitas", judul: "Produktivitas", input: "produktivitas" },
    { id: "grafikTanggungJawab", judul: "Tanggung Jawab", input: "tanggungJawab" },
    { id: "grafikKinerja", judul: "Kinerja" }
];

function bacaNilai(id) {
    const teks = document.getElementById(id).value;
    const nilai = Number(teks);
    return teks !== "" && nilai >= 0 && nilai <= 100 ? nilai : null;
}

function gambarGrafik(info, nilai) {
    const g = document.getElementById(info.id).getContext("2d");
    const x = v => 70 + v * 5;
    const y = mu => 265 - mu * 205;
    const nama = info.input ? ["Rendah", "Sedang", "Tinggi"] : ["Buruk", "Cukup", "Baik"];

    g.clearRect(0, 0, 720, 340);
    g.setLineDash([]);
    g.textAlign = "center";
    g.fillStyle = "#111827";
    g.font = "18px sans-serif";
    let judul = "Fungsi Keanggotaan " + info.judul;
    if (nilai !== null) judul += " = " + (info.input ? nilai : formatNilai(nilai));
    g.fillText(judul, x(50), 30);

    // Label sumbu
    g.font = "14px sans-serif";
    g.fillText("Nilai " + info.judul, x(50), 312);
    g.save();
    g.translate(18, y(0.5));
    g.rotate(-Math.PI / 2);
    g.fillText("Derajat keanggotaan (μ)", 0, 0);
    g.restore();

    // Legenda di kanan
    g.textAlign = "left";
    nama.forEach((n, i) => {
        g.strokeStyle = WARNA[i];
        g.lineWidth = 3;
        g.setLineDash(GAYA[i]);
        g.beginPath();
        g.moveTo(595, 70 + i * 24);
        g.lineTo(635, 70 + i * 24);
        g.stroke();
        g.fillStyle = "#111827";
        g.fillText(n, 643, 75 + i * 24);
    });
    g.setLineDash([]);

    // Sumbu dan garis bantu
    g.strokeStyle = "#e5e7eb";
    g.fillStyle = "#6b7280";
    g.lineWidth = 1;
    g.font = "13px sans-serif";
    [0, 0.25, 0.5, 0.75, 1].forEach(mu => {
        g.beginPath();
        g.moveTo(x(0), y(mu));
        g.lineTo(x(100), y(mu));
        g.stroke();
        g.textAlign = "right";
        g.fillText(mu.toFixed(2), 60, y(mu) + 4);
    });
    g.textAlign = "center";
    for (let v = 0; v <= 100; v += 10) g.fillText(v, x(v), 286);

    // Kurva
    BENTUK.forEach((titik, i) => {
        g.strokeStyle = WARNA[i];
        g.lineWidth = 3;
        g.setLineDash(GAYA[i]);
        g.beginPath();
        titik.forEach((mu, j) => g.lineTo(x(TITIK[j]), y(mu)));
        g.stroke();
    });

    // Garis nilai
    if (nilai === null) return;
    g.setLineDash([4, 4]);
    g.strokeStyle = "#111827";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x(nilai), y(0));
    g.lineTo(x(nilai), y(1));
    g.stroke();

    // Derajat keanggotaan input
    if (!info.input) return;
    derajatKeanggotaan(nilai).forEach((mu, i) => {
        if (mu === 0) return;
        g.fillStyle = WARNA[i];
        g.beginPath();
        g.arc(x(nilai), y(mu), 6, 0, Math.PI * 2);
        g.fill();
        g.textAlign = nilai > 85 ? "right" : "left";
        g.fillText("μ = " + mu.toFixed(2), x(nilai) + (nilai > 85 ? -10 : 10), y(mu) - 8);
    });
}

function perbaruiGrafik() {
    const nilai = GRAFIK.slice(0, 3).map(info => bacaNilai(info.input));
    const akhir = nilai.includes(null) ? null : hitungMamdani(...nilai);
    GRAFIK.forEach((info, i) => gambarGrafik(info, i < 3 ? nilai[i] : akhir));
}

const formGrafik = document.getElementById("formPenilaian");
formGrafik.addEventListener("input", perbaruiGrafik);
formGrafik.addEventListener("reset", () => setTimeout(perbaruiGrafik));
perbaruiGrafik();
