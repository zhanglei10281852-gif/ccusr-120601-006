import { createSocket } from 'node:dgram';
import { crc32 } from 'node:zlib';

const [side,port='0']=process.argv.slice(2);
if(!['lattice','open'].includes(side))throw new Error('需选当地的朝向网格');
let boot=side==='lattice'?5:10;
const socket=createSocket('udp4');
socket.on('message',(msg,remote)=>{
  if(msg.length!==16||msg.readUInt16LE(0)!==0x1d35)return;
  const type=msg[2],phi=msg.readInt16LE(8),direct=msg.readUInt16LE(10),ambient=msg.readUInt16LE(12);
  if(type===2)boot+=1;
  if(![1,2].includes(type)||phi<-600||phi>900)return;
  const res=Buffer.alloc(40);
  res.writeUInt16LE(0x351d);res[2]=side==='lattice'?1:2;res[3]=boot;
  res.writeUInt16LE(msg.readUInt16LE(4),4);
  res.writeUInt16LE(msg.readUInt16LE(6),6);
  res.writeInt16LE(phi,8);
  res.writeUInt32LE(Math.floor(performance.now()),10);
  res.writeUInt16LE(msg.readUInt16LE(14),14);
  for(let i=0;i<5;i+=1){
    const alpha=side==='lattice'?.32:.81;
    const lit=Math.max(0,Math.cos((phi/10+i)/180*Math.PI));
    res.writeUInt16LE(Math.min(65535,Math.round(ambient+alpha*lit*direct)),16+i*4);
    res.writeInt16LE(Math.round(116+lit*35),18+i*4);
  }
  res.writeUInt32LE(crc32(res.subarray(0,36)),36);
  socket.send(res,remote.port,remote.address);
});
socket.bind(Number(port),'127.0.0.1',()=>console.log(socket.address().port));
