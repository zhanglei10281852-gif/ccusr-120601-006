import { createServer } from 'node:net';
import { crc32 } from 'node:zlib';

const [dock,port='0']=process.argv.slice(2);
if(!['canopy','root'].includes(dock))throw new Error('需选当地通风端');
let epoch=7;
let physical=0;
let local=2000;
let scheduled=null;
const srv=createServer(sock=>{
  let bytes=Buffer.alloc(0);
  sock.on('data',part=>{
    bytes=Buffer.concat([bytes,part]);
    if(bytes.length<18)return;
    if(bytes.readUInt16BE(0)!==0x7853){sock.end();return;}
    const kind=bytes[2], route=bytes[3], at=bytes.readUInt32BE(6);
    if(kind===3){
      epoch+=1;physical=0;scheduled=null;
    }else if(kind===2&&bytes.readUInt16BE(10)===epoch&&[2,3].includes(route)){
      if(at>=local)scheduled={route,at};
    }else if(kind===4&&at>=local){
      local=at;
      if(scheduled?.at<=at){physical=scheduled.route;scheduled=null;}
    }else if(kind!==1){sock.end();return;}
    const humidity=bytes.readUInt16BE(12);
    const frontTemp=bytes.readInt16BE(14);
    const samples=Buffer.alloc(25);
    samples.writeUInt16BE(0x5378);
    samples[2]=dock==='canopy'?1:2;samples[3]=physical;
    samples.writeUInt16BE(epoch,4);samples.writeUInt16BE(bytes.readUInt16BE(4),6);
    samples.writeUInt32BE(local,8);
    const depression=physical===2?(dock==='canopy'?22:15):physical===3?(dock==='canopy'?12:31):0;
    samples.writeInt16BE(frontTemp-depression,12);
    samples.writeUInt16BE(humidity,14);
    samples.writeUInt16BE(physical?4:0,16);
    samples.writeUInt16BE(bytes.readUInt16BE(16),18);
    samples[20]=scheduled?1:0;
    samples.writeUInt32BE(crc32(samples.subarray(0,21)),21);
    sock.end(samples);
  });
});
srv.listen(Number(port),'127.0.0.1',()=>console.log(srv.address().port));
