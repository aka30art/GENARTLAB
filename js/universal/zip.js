// Minimal ZIP64 writer (stored entries, no dependencies).
// ZIP64 extra fields are always written, so entry sizes/offsets and the
// central directory do not wrap at 4 GB (1000x4K batches). PNGs stay Blob
// references; bytes are read once transiently for CRC.
(function () {
  var CRC_TABLE = null;
  function crc32(bytes) {
    if (!CRC_TABLE) { CRC_TABLE = new Int32Array(256);
      for (var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);CRC_TABLE[n]=c;} }
    var crc=-1; for(var i=0;i<bytes.length;i++)crc=(crc>>>8)^CRC_TABLE[(crc^bytes[i])&255];
    return (crc^(-1))>>>0;
  }
  function u16(v){return[v&255,(v>>>8)&255];}
  function u32(v){return[v>>>0&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255];}
  function u64(v){var b=BigInt(Math.floor(v)),o=[];for(var i=0;i<8;i++){o.push(Number(b&255n));b>>=8n;}return o;}
  function extra64(vals){var body=[];vals.forEach(function(v){body=body.concat(u64(v));});return u16(0x0001).concat(u16(body.length),body);}
  function ZipWriter(){this.parts=[];this.central=[];this.offset=0;this.count=0;}
  ZipWriter.prototype._add=function(name,part,size,crc){
    var nameBytes=new TextEncoder().encode(name);
    var localExtra=extra64([size,size]);
    var local=new Uint8Array([].concat(u32(0x04034b50),u16(45),u16(0x0800),u16(0),u16(0),u16(0),u32(crc),u32(0xffffffff),u32(0xffffffff),u16(nameBytes.length),u16(localExtra.length)));
    this.parts.push(local,nameBytes,new Uint8Array(localExtra),part);
    var centralExtra=extra64([size,size,this.offset]);
    var central=new Uint8Array([].concat(u32(0x02014b50),u16(45),u16(45),u16(0x0800),u16(0),u16(0),u16(0),u32(crc),u32(0xffffffff),u32(0xffffffff),u16(nameBytes.length),u16(centralExtra.length),u16(0),u16(0),u16(0),u32(0),u32(0xffffffff)));
    this.central.push(central,nameBytes,new Uint8Array(centralExtra));
    this.offset+=local.length+nameBytes.length+localExtra.length+size; this.count++;
  };
  ZipWriter.prototype.add=function(name,bytes){this._add(name,bytes,bytes.length,crc32(bytes));};
  ZipWriter.prototype.addText=function(name,text){this.add(name,new TextEncoder().encode(text));};
  ZipWriter.prototype.addBlob=function(name,blob){var self=this;return blob.arrayBuffer().then(function(buf){self._add(name,blob,blob.size,crc32(new Uint8Array(buf)));});};
  ZipWriter.prototype.blob=function(){
    var centralSize=this.central.reduce(function(s,p){return s+p.length;},0);
    var eocd64Offset=this.offset+centralSize;
    var eocd64=new Uint8Array([].concat(u32(0x06064b50),u64(44),u16(45),u16(45),u32(0),u32(0),u64(this.count),u64(this.count),u64(centralSize),u64(this.offset)));
    var locator=new Uint8Array([].concat(u32(0x07064b50),u32(0),u64(eocd64Offset),u32(1)));
    var end=new Uint8Array([].concat(u32(0x06054b50),u16(0),u16(0),u16(Math.min(this.count,0xffff)),u16(Math.min(this.count,0xffff)),u32(Math.min(centralSize,0xffffffff)),u32(Math.min(this.offset,0xffffffff)),u16(0)));
    return new Blob(this.parts.concat(this.central,[eocd64,locator,end]),{type:'application/zip'});
  };
  window.GenesisZip={ZipWriter:ZipWriter,crc32:crc32,zip64:true};
})();
