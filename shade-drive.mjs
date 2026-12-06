import { createSocket } from 'node:dgram';
import { crc32 } from 'node:zlib';

const [side,port='0'] = process.argv.slice(2);
if (!['east','west'].includes(side)) throw new Error('需要实际安装侧');
let state = {boot:side==='east'?4:7,position:0,clock:1700,pending:null};
const udp = createSocket('udp4');
udp.on('message',(data,from)=>{
  if (data.length!==12 || data.readUInt16BE(0)!==0x2a77) return;
  const where=data.readUInt16BE(4);
  const clock=data.readUInt32BE(8);
  if (data[2]===4 && clock >= state.clock && where <= 950) {
    state.boot+=1;
    state.clock=clock;
    state.pending=null;
    state.position=where;
  } else if (data[2]===2 && data[3]===state.boot && where<=950 && clock >= state.clock) {
    state.pending={where,clock};
  } else if (data[2]===3 && clock >= state.clock) {
    state.clock=clock;
    if (state.pending?.clock <= clock) {
      state.position=state.pending.where;
      state.pending=null;
    }
  } else if(data[2]!==1) return;
  const frame=Buffer.alloc(21);
  frame.writeUInt16BE(0x775a);
  frame[2]=side==='east'?2:4;
  frame[3]=state.boot;
  frame.writeUInt16BE(state.position,4);
  frame.writeUInt16BE(data.readUInt16BE(6),6);
  frame.writeUInt32BE(state.clock,8);
  const gap=state.position>700 ? (side==='east'?33:48) : 5;
  frame.writeUInt16BE(gap,12);
  frame[14]=state.pending?8:0;
  frame.writeUInt16BE(state.position*2,15);
  frame.writeUInt32BE(crc32(frame.subarray(0,17)),17);
  udp.send(frame,from.port,from.address);
});
udp.bind(Number(port),'127.0.0.1',()=>console.log(udp.address().port));
