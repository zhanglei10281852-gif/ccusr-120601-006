import { createServer } from 'node:http';
import { readFileSync, writeFileSync, renameSync } from 'node:fs';

const [role,port='0',disk]=process.argv.slice(2);
if(!['moving-crate','east-inlet'].includes(role)||!disk)throw new Error('请选择实际泵槽端并给日志');
let data={role,boot:1,attached:null,history:[]};
try{data=JSON.parse(readFileSync(disk));if(data.role!==role)throw new Error('日志不匹配');data.boot+=1;}
catch(e){if(e.code!=='ENOENT')throw e;}
function save(){writeFileSync(disk+'.p',JSON.stringify(data));renameSync(disk+'.p',disk);}
function local(q){
  if(q.boot!==data.boot||!Number.isFinite(q.when))return false;
  if(q.event==='attach'&&typeof q.pipe==='string'&&typeof q.bin==='string'&&q.clamp==='all-tight'){
    data.attached={pipe:q.pipe,bin:q.bin,time:q.when};
  }else if(q.event==='sample'&&data.attached&&data.attached.pipe===q.pipe&&data.attached.bin===q.bin&&
           [q.flow_l_s,q.in_c,q.out_c].every(Number.isFinite)&&q.flow_l_s>=0&&q.when>=data.attached.time){
    data.history.push({boot:data.boot,when:q.when,photo:q.photo,pipe:q.pipe,physical:q.bin,
                       flow_l_s:q.flow_l_s,in_c:q.in_c,out_c:q.out_c});
  }else if(q.event==='detach'&&data.attached?.bin===q.bin&&q.bin&&q.clamp==='fully-open'){
    data.attached=null;
  }else return false;
  save();return true;
}
const srv=createServer(async(req,res)=>{
  try{
    if(req.method==='POST'&&req.url==='/water-end'){
      const body=[];for await(const b of req)body.push(b);
      if(!local(JSON.parse(Buffer.concat(body))))res.statusCode=409;
    }else if(req.method!=='GET'||req.url!=='/water-end')res.statusCode=404;
  }catch{res.statusCode=422;}
  res.setHeader('content-type','application/json');res.end(JSON.stringify(data));
});
save();
srv.listen(Number(port),'127.0.0.1',()=>console.log(srv.address().port));
