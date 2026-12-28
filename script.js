const HIMPUNAN_INPUT = [
    { nama: "Rendah", titik: [0, 0, 30, 50] },
    { nama: "Sedang", titik: [30, 50, 50, 70] },
    { nama: "Tinggi", titik: [50, 70, 100, 100] }
];
const HIMPUNAN_OUTPUT = [
    { nama: "Buruk", titik: [0, 0, 30, 50] },
    { nama: "Cukup", titik: [30, 50, 60, 80] },
    { nama: "Baik", titik: [60, 80, 100, 100] }
];
const WARNA = ["#dc2626", "#d97706", "#16a34a"];

function gambarGrafik(id, judul, himpunan, idInput) {
    const kanvas = document.getElementById(id);
    if (!kanvas) return;
    const g = kanvas.getContext("2d");
    const x = v => 40 + v * 4.4;       // nilai 0–100
    const y = mu => 180 - mu * 130;    // derajat 0–1

    g.clearRect(0, 0, 500, 220);
    g.font = "bold 14px sans-serif";
    g.fillStyle = "#1f2937";
    g.textAlign = "left";
    g.fillText(judul, 40, 20);

    g.font = "11px sans-serif";
    g.strokeStyle = "#9ca3af";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(40, 45); g.lineTo(40, 180); g.lineTo(485, 180);
    g.stroke();
    g.textAlign = "center";
    for (let v = 0; v <= 100; v += 10) g.fillText(v, x(v), 196);
    [0, 0.5, 1].forEach(mu => g.fillText(mu, 24, y(mu) + 4));

    himpunan.forEach((h, i) => {
        const [a, b, c, d] = h.titik;
        g.strokeStyle = g.fillStyle = WARNA[i];
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x(a), y(a === b ? 1 : 0));
        g.lineTo(x(b), y(1));
        g.lineTo(x(c), y(1));
        g.lineTo(x(d), y(c === d ? 1 : 0));
        g.stroke();
        g.fillText(h.nama, x((b + c) / 2), 40);
    });

    // Garis putus-putus pada nilai yang sedang diketik di form
    const input = idInput && document.getElementById(idInput);
    if (input && input.value !== "") {
        const v = Math.min(100, Math.max(0, Number(input.value)));
        g.strokeStyle = g.fillStyle = "#1f2937";
        g.setLineDash([5, 4]);
        g.beginPath();
        g.moveTo(x(v), 45); g.lineTo(x(v), 180);
        g.stroke();
        g.setLineDash([]);
        const teks = himpunan.map(h => {
            const [a, b, c, d] = h.titik;
            let mu = 0;
            if (v >= b && v <= c) mu = 1;
            else if (v > a && v < b) mu = (v - a) / (b - a);
            else if (v > c && v < d) mu = (d - v) / (d - c);
            return h.nama + " = " + mu.toFixed(2);
        }).join("   ");
        g.fillText("Nilai " + v + ":   " + teks, 260, 214);
    }
}

// Membuat tempat grafik sendiri, jadi HTML cukup memanggil file ini
function siapkanTempat() {
    if (document.getElementById("grafikKedisiplinan")) return;
    const panel = document.querySelector("#tentang .about-panel");
    if (!panel) return;
    const wadah = document.createElement("div");
    wadah.innerHTML = "<h3>Grafik Fungsi Keanggotaan</h3>";
    ["Kedisiplinan", "Produktivitas", "TanggungJawab", "Kinerja"].forEach(n => {
        const k = document.createElement("canvas");
        k.id = "grafik" + n;
        k.width = 500;
        k.height = 220;
        k.style.cssText = "display:block;width:100%;max-width:640px;height:auto;background:#fff;margin:12px 0";
        wadah.appendChild(k);
    });
    panel.insertBefore(wadah, panel.querySelector(".about-categories-section"));
}

function gambarSemua() {
    gambarGrafik("grafikKedisiplinan", "Kedisiplinan", HIMPUNAN_INPUT, "disiplin");
    gambarGrafik("grafikProduktivitas", "Produktivitas", HIMPUNAN_INPUT, "produktivitas");
    gambarGrafik("grafikTanggungJawab", "Tanggung Jawab", HIMPUNAN_INPUT, "tanggungJawab");
    gambarGrafik("grafikKinerja", "Kinerja (output)", HIMPUNAN_OUTPUT);
}

["disiplin", "produktivitas", "tanggungJawab"].forEach(id =>
    document.getElementById(id)?.addEventListener("input", gambarSemua));
siapkanTempat();
gambarSemua();
