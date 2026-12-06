import { createServer } from 'node:http';

const [role,port='0']=process.argv.slice(2);
if(!['west','east'].includes(role))throw new Error('需要苗床在地岗位');
const state={role,cooling:null,plant:null,history:[]};
const srv=createServer(async(req,res)=>{
  try{
    if(req.method==='POST'&&req.url==='/local-bed'){
      const body=[];for await(const part of req)body.push(part);
      const x=JSON.parse(Buffer.concat(body));
      if(x.kind==='cooling-contact'&&typeof x.pipe==='string'&&Number.isFinite(x.flow_l_s)&&x.flow_l_s>0){
        state.cooling={actual:x.flow_l_s,device:x.pipe,started:x.at};
      }else if(x.kind==='actual-bed-in'&&state.plant===null&&x.detector==='bed-touch'&&
               typeof x.plant==='string'&&typeof x.rack==='string'){
        state.plant=x.plant;
      }else if(x.kind==='actual-bed-out'&&state.plant===x.plant&&state.plant!==null&&x.detector==='bed-clear'){
        state.plant=null;
      }else{res.statusCode=409;res.end('{}');return;}
      state.history.push(x);
    }else if(req.method!=='GET'||req.url!=='/local-bed')res.statusCode=404;
  }catch{res.statusCode=422;}
  res.setHeader('content-type','application/json');res.end(JSON.stringify(state));
});
srv.listen(Number(port),'127.0.0.1',()=>console.log(srv.address().port));
