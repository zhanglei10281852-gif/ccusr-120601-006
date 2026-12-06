# 独立遮阳帘驱动

分别启动 node shade-drive.mjs east 0 和 node shade-drive.mjs west 0。UDP 请求12字节大端，偏移0为0x2a77，偏移2是类型，偏移3当前启动代，偏移4目标行程毫米 u16，偏移6事务号 u16，偏移8为当地模拟秒 u32。1 读取，2 等候到当地钟再采用，3 现场时钟，4 重新接线并给接线后实际停止点。

回包21字节大端，0x775a 之后为帘侧、启动代、实际毫米、事务号、本机秒、回程间隙毫米、待办旗、有效帘边毫米和 CRC32 IEEE。接线后原先命令不再保有当地待办，行程号由该侧新启动代解释。床边眼有独立观测，late 的遮阴面不能拿另一侧灯读回代替。当前方位/高差与实际帘边在 local-second-site.json。

node bed-witness.mjs west 0（或 east）是独立苗床端。GET /local-bed 读现有实际入床和水管回读，POST 同路径。冷却采用 kind=cooling-contact、pipe、flow_l_s、at；接实物苗箱需 kind=actual-bed-in、detector=bed-touch、plant、rack，现场移走要 kind=actual-bed-out 和 detector=bed-clear。苗床只保实际事件，不从上游帘计划得知光热是否合约。

node airflow.mjs canopy 0（或 root）运行独立通风端。TCP 请求18字节大端，0x7853、操作 u8、方向档 u8、请求号 u16、本机秒 u32、当时启动代 u16、入口湿度千分位 u16、入口温度十分之一度 i16、现场栅格 u16。操作1读取，2计划，3现场重启，4更新现场钟。响应0x5378、设备端和采用档位各u8、本机启动/事务各 u16、时标u32、实际出风温度i16、湿度/通风量/栅格各u16、仍待办旗u8、CRC32 IEEE。现场出风范围和苗床接管的真实窗口分开，已打开帘子也不一定能立刻移苗。

外站原图可用 node local-grid.mjs fixtures/west-local-map.json west 读原收件。来件引用的图文件、摘要、站、原朝向、床区半开毫米边和实际架入口时段均请按原值读取。最新苗箱与凉机各自真实接入时点必须来自同一区域的独立设备；新图透传到另一个园区不能改变旧图和旧领用记录。
