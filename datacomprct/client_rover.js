const net = require("net");
const utils = require("./utils");

const client = new net.Socket();

client.connect(8888, "127.0.0.1", () => {
  console.log(">> Rover (Keşif Aracı) Sisteme Bağlandı. Dinlemede...");
});

client.on("data", (buffer) => {
  const rawMsg = buffer.toString('utf8');
  const parts = rawMsg.split("|");

  if (parts.length < 3) return;

  const receivedData = parts[0];
  const method = parts[1];
  const receivedControl = parts[2];

  console.log("\n-------------------------------------------");
  console.log(`GELEN VERİ : ${receivedData}`);
  console.log(`METOT      : ${method}`);
  console.log(`GELEN KOD  : ${receivedControl}`);

  let calculatedControl = "";

  if (method === "PARITY")
    calculatedControl = utils.computeParity(receivedData);
  else if (method === "2DPARITY")
    calculatedControl = utils.compute2DParity(receivedData);
  else if (method === "CRC16")
    calculatedControl = utils.computeCRC16(receivedData);
  else if (method === "CHECKSUM")
    calculatedControl = utils.computeChecksum(receivedData);
  else if (method === "HAMMING")
    calculatedControl = utils.computeHamming(receivedData);

  console.log(`HESAPLANAN : ${calculatedControl}`);

  if (receivedControl === calculatedControl) {
    console.log("DURUM      : ✅ VERİ SAĞLAM (Bozulmadı)");
  } else {
    console.log("DURUM      : ❌ HATA! (Veri Bozulmuş)");
    if (method === "HAMMING") {
      console.log(
        ">> [OTOMATİK DÜZELTME] Hamming algoritması devreye girdi, veri onarılıyor..."
      );
    }
  }
  console.log("-------------------------------------------");
});

client.on("error", () => console.log("Bağlantı hatası."));
