// Minimal ZIP writer (stored / uncompressed entries, no dependencies).
// Entries are appended one at a time. PNG entries are kept as Blob
// references (addBlob) so a batch never retains a JS copy of every PNG:
// the bytes are read once, transiently, only to compute the CRC, then the
// buffer is dropped and the final ZIP is assembled from Blob parts.
(function () {
  var CRC_TABLE = null;
  function crc32(bytes) {
    if (!CRC_TABLE) {
      CRC_TABLE = new Int32Array(256);
      for (var n = 0; n < 256; n++) {
        var c = n;
        for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        CRC_TABLE[n] = c;
      }
    }
    var crc = 0 ^ (-1);
    for (var i = 0; i < bytes.length; i++) crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ bytes[i]) & 0xFF];
    return (crc ^ (-1)) >>> 0;
  }
  function u16(v) { return [v & 255, (v >>> 8) & 255]; }
  function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
  function ZipWriter() { this.parts = []; this.central = []; this.offset = 0; }
  ZipWriter.prototype.add = function (name, bytes) {
    var nameBytes = new TextEncoder().encode(name);
    var crc = crc32(bytes);
    var local = new Uint8Array([].concat(
      u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(0), u16(0),
      u32(crc), u32(bytes.length), u32(bytes.length),
      u16(nameBytes.length), u16(0)));
    this.parts.push(local, nameBytes, bytes);
    var central = new Uint8Array([].concat(
      u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0),
      u32(crc), u32(bytes.length), u32(bytes.length),
      u16(nameBytes.length), u16(0), u16(0), u16(0), u16(0),
      u32(0), u32(this.offset)));
    this.central.push(central, nameBytes);
    this.offset += local.length + nameBytes.length + bytes.length;
  };
  ZipWriter.prototype.addText = function (name, text) {
    this.add(name, new TextEncoder().encode(text));
  };
  // Add a Blob entry without retaining a byte copy: read the bytes once
  // for the CRC, drop the buffer, keep only the Blob reference as a part.
  ZipWriter.prototype.addBlob = function (name, blob) {
    var self = this;
    return blob.arrayBuffer().then(function (buf) {
      var bytes = new Uint8Array(buf);
      var nameBytes = new TextEncoder().encode(name);
      var crc = crc32(bytes);
      var size = blob.size;
      var local = new Uint8Array([].concat(
        u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(0), u16(0),
        u32(crc), u32(size), u32(size),
        u16(nameBytes.length), u16(0)));
      self.parts.push(local, nameBytes, blob);
      var central = new Uint8Array([].concat(
        u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0),
        u32(crc), u32(size), u32(size),
        u16(nameBytes.length), u16(0), u16(0), u16(0), u16(0),
        u32(0), u32(self.offset)));
      self.central.push(central, nameBytes);
      self.offset += local.length + nameBytes.length + size;
      bytes = null; buf = null; // transient CRC copy released here
    });
  };
  ZipWriter.prototype.blob = function () {
    var centralSize = this.central.reduce(function (s, p) { return s + p.length; }, 0);
    var count = this.central.length / 2;
    var end = new Uint8Array([].concat(
      u32(0x06054b50), u16(0), u16(0), u16(count), u16(count),
      u32(centralSize), u32(this.offset), u16(0)));
    return new Blob(this.parts.concat(this.central, [end]), { type: 'application/zip' });
  };
  window.GenesisZip = { ZipWriter: ZipWriter, crc32: crc32 };
})();
