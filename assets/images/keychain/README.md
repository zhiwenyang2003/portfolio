# 挂链图片槽位

将下列文件放在本文件夹，刷新页面即可使用。请用透明背景 PNG 导出吊坠局部图片，保留各自原始宽高比；它们会叠在完整挂链图上。底图为 `../shared/keychain.png`。

| 文件名 | 用途 |
| --- | --- |
| `beads-upper.png` | 左侧上方拼豆 |
| `beads-lower.png` | 左侧下方拼豆 |
| `reading-pendant.png` | 中间蓝白毛绒吊坠 |
| `badminton-racket.png` | 右侧粉色羽毛球拍 |
| `card-beads.png` | 点击拼豆后弹出的小卡片整图 |
| `card-reading.png` | 点击毛绒吊坠后弹出的小卡片整图 |
| `card-racket.png` | 点击球拍后弹出的小卡片整图 |

四张局部图建议紧贴主体裁切，不添加额外透明边。卡片图可以自行设计比例；网页按原始宽高比显示。局部图的 `left`、`top`、`width`、`origin` 和热区 `hit`，以及卡片宽度，都在 `../../../modules/keychain.js` 顶部的 `KEYCHAIN_CONFIG` 中调整。缺少局部图时，网页临时沿用底图裁切效果；缺少卡片图时会显示图片占位框。
