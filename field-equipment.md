# 独立遮阳帘驱动

分别启动 node shade-drive.mjs east 0 和 node shade-drive.mjs west 0。UDP 请求12字节大端，偏移0为0x2a77，偏移2是类型，偏移3当前启动代，偏移4目标行程毫米 u16，偏移6事务号 u16，偏移8为当地模拟秒 u32。1 读取，2 等候到当地钟再采用，3 现场时钟，4 重新接线并给接线后实际停止点。

回包21字节大端，0x775a 之后为帘侧、启动代、实际毫米、事务号、本机秒、回程间隙毫米、待办旗、有效帘边毫米和 CRC32 IEEE。接线后原先命令不再保有当地待办，行程号由该侧新启动代解释。床边眼有独立观测，late 的遮阴面不能拿另一侧灯读回代替。当前方位/高差与实际帘边在 local-second-site.json。

node bed-witness.mjs west 0（或 east）是独立苗床端。GET /local-bed 读现有实际入床和水管回读，POST 同路径。冷却采用 kind=cooling-contact、pipe、flow_l_s、at；接实物苗箱需 kind=actual-bed-in、detector=bed-touch、plant、rack，现场移走要 kind=actual-bed-out 和 detector=bed-clear。苗床只保实际事件，不从上游帘计划得知光热是否合约。
