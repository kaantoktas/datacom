const net = require("net");
const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

let roverSocket = null;
let commanderSocket = null;

function applyCorruption(data, type) {
  if (!data) return data;
  // Array.from() kullanarak Unicode karakterlerini doğru şekilde ayırıyoruz
  let chars = Array.from(data);
  let idx = Math.floor(Math.random() * chars.length);

  switch (parseInt(type)) {
    case 1:
      let charCode = chars[idx].charCodeAt(0);
      charCode ^= 1 << Math.floor(Math.random() * 8);
      chars[idx] = String.fromCharCode(charCode);
      console.log(`[UZAY] Bit Flip: ${idx + 1}. karakter (${chars[idx]}) değiştirildi.`);
      break;
    case 2:
      chars[idx] = String.fromCharCode(65 + Math.floor(Math.random() * 26));
      console.log(
        `[UZAY] Substitution: ${idx + 1}. karakter '${chars[idx]}' oldu.`
      );
      break;
    case 3:
      if (chars.length > 1) {
        const deletedChar = chars[idx];
        chars.splice(idx, 1);
        console.log(`[UZAY] Deletion: ${idx + 1}. karakter (${deletedChar}) silindi.`);
      }
      break;
    case 4:
      chars.splice(idx, 0, "X");
      console.log(`[UZAY] Insertion: ${idx + 1}. pozisyona 'X' eklendi.`);
      break;
    case 5:
      if (chars.length > 1) {
        let idx2 = (idx + 1) % chars.length;
        let temp = chars[idx];
        chars[idx] = chars[idx2];
        chars[idx2] = temp;
        console.log(`[UZAY] Swap: ${idx + 1}. ve ${idx2 + 1}. karakterler yer değiştirdi.`);
      }
      break;
    default:
      console.log("[UZAY] Sinyal temiz iletildi.");
  }
  return chars.join("");
}

const server = net.createServer((socket) => {
  if (!roverSocket) {
    roverSocket = socket;
    console.log(">> Rover (Alıcı) Bağlandı!");
  } else if (!commanderSocket) {
    commanderSocket = socket;
    console.log(">> Commander (Gönderici) Bağlandı!");

    socket.on("data", (buffer) => {
      const rawMsg = buffer.toString('utf8').trim();
      const parts = rawMsg.split("|");
      if (parts.length < 3) return;

      const data = parts[0];
      const rest = parts.slice(1).join("|");

      console.log(`\n[GELEN SİNYAL] Veri: ${data}`);

      rl.question(
        "Hata Türü Seç (1:BitFlip, 2:Sub, 3:Del, 4:Ins, 5:Swap, 0:Temiz): ",
        (ans) => {
          const corruptedData = applyCorruption(data, ans);
          const packetToSend = corruptedData + "|" + rest;

          if (roverSocket) {
            roverSocket.write(packetToSend, 'utf8');
            console.log(`[ROVER'A İLETİLDİ] ${packetToSend}`);
          } else {
            console.log("HATA: Rover bağlı değil!");
          }
        }
      );
    });
  }

  socket.on("end", () => console.log("Bir bağlantı koptu."));
  socket.on("error", (err) => console.log("Hata:", err.message));
});

server.listen(8888, () => {
  console.log("=== ASTROLINK UZAY SERVER (NODE.JS) BAŞLATILDI ===");
  console.log("Port: 8888 dinleniyor...");
});
