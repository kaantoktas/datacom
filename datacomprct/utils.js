function computeParity(data) {
  let ones = 0;
  for (let i = 0; i < data.length; i++) {
    let charCode = data.charCodeAt(i);
    for (let bit = 0; bit < 8; bit++) {
      if ((charCode >> bit) & 1) ones++;
    }
  }
  return ones % 2 === 0 ? "0" : "1";
}

function computeCRC16(data) {
  let crc = 0xffff;
  for (let i = 0; i < data.length; i++) {
    crc ^= data.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff; // 16-bit maskeleme
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function computeChecksum(data) {
  let sum = 0;
  for (let i = 0; i < data.length; i++) {
    sum += data.charCodeAt(i);
  }
  return (sum % 256).toString(16).toUpperCase().padStart(2, "0");
}

function compute2DParity(data) {
  let rowParity = "";
  let colOnes = new Array(8).fill(0);

  for (let i = 0; i < data.length; i++) {
    let charCode = data.charCodeAt(i);
    let charOnes = 0;
    for (let bit = 0; bit < 8; bit++) {
      if ((charCode >> bit) & 1) {
        charOnes++;
        colOnes[bit]++;
      }
    }
    rowParity += charOnes % 2 === 0 ? "0" : "1";
  }

  let colParity = colOnes
    .map((count) => (count % 2 === 0 ? "0" : "1"))
    .join("");
  return rowParity + "-" + colParity;
}

function computeHamming(data) {
  return computeCRC16(data) + "-HMM";
}

module.exports = {
  computeParity,
  computeCRC16,
  computeChecksum,
  compute2DParity,
  computeHamming,
};
