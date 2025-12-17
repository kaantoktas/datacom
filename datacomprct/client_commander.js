const net = require("net");
const readline = require("readline");
const utils = require("./utils");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const client = new net.Socket();

function askCommand() {
  rl.question("\n[KOMUTA] Mesajı girin: ", (msg) => {
    console.log("Metotlar: 1)Parity 2)2D-Parity 3)CRC16 4)Checksum 5)Hamming");
    rl.question("[KOMUTA] Metot seçin (1-5): ", (choice) => {
      let method = "NONE";
      let control = "0";

      switch (choice) {
        case "1":
          method = "PARITY";
          control = utils.computeParity(msg);
          break;
        case "2":
          method = "2DPARITY";
          control = utils.compute2DParity(msg);
          break;
        case "3":
          method = "CRC16";
          control = utils.computeCRC16(msg);
          break;
        case "4":
          method = "CHECKSUM";
          control = utils.computeChecksum(msg);
          break;
        case "5":
          method = "HAMMING";
          control = utils.computeHamming(msg);
          break;
      }

      const packet = `${msg}|${method}|${control}`;
      client.write(packet, 'utf8');
      console.log(`>> Paket Uzaya Gönderildi: ${packet}`);

      askCommand();
    });
  });
}

client.connect(8888, "127.0.0.1", () => {
  console.log(">> Uzay İstasyonuna (Server) Bağlanıldı!");
  askCommand();
});

client.on("error", () => console.log("Sunucu bulunamadı."));
