# 苗圃共享遮阳与苗床实接

老侧触点按本地版本报位，新帘驱动有独立实际起停。中区降温的手读口不能作为跨床留货凭据。

现场输入在 fixtures 下。work-period.json 包含交班起始状态、体验窗及此时同场物理数据，field-records.ndjson 每行为一份独立现场来件。light.bin 的小端记录依次为 床区 (u8), 探头启动 (u16), 秒 (u32), 位置毫米 (u16), 温度十分之一度 (i16), 百照度 (u16), 标记 (u8)，前 14 字节数据，尾部有四字节小端 CRC32 IEEE。给定同一共同时标的开始和实际接合，只有各自观察到的操作进入本机留存。

Node.js 22 或更高版本，无需第三方包。npm test 只跑设备和既有消费端。设备入口各自启动，分别用 node field-panel.mjs shade-east 0 和 node field-panel.mjs shade-west 0，读取真实本地端口。独立接头、当前物理位和动作参数见 panel-map.json。

终端接收端独立启动，可分别用 node local-intake.mjs bed-office 0 路径 和 node local-intake.mjs climate-shop 0 另一路径。路径为本地日志位置，各自可单独恢复。对应口的消息结构见 desk-map.json。
