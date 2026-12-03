# portfolio-site-2

独立的毛毡板作品集原型。直接打开 `index.html` 即可预览，不依赖 `portfolio-site`。

`assets/images/felt-bg.png` 是已提供的背景图。其他图片路径已写入 `index.html`，目前显示带名称的占位区域。将绘制完成的图片按相同文件名放入对应目录后会自动显示。项目详情图为 `assets/images/detail/project-1-content.png` 至 `project-6-content.png`。

状态：开场 → 主画板 → 工牌悬停 / 项目悬停 → 简历 / 项目详情。向下滚动、上滑、按向下键或点击提示进入画板；左侧导航卡片返回主画板，Esc 也可返回。

图片命名、目录、透明底与导出角度说明见 `图片素材清单.txt`。项目详情通过独立的上下翻页图片按钮、滚轮或上下方向键翻页；在 `projects.js` 中修改页码配置即可调整特殊页。主画板向上滚动返回开场。导航栏进入画板后常驻。

## 手动微调

打开根目录的 `manual-layout.css`，保存后刷新浏览器。建议一次只改一个数值，每次微调 1% 左右。

- **主画板工牌与项目卡**：第一节的 `.badge-button` 和 `.project-1`～`.project-6`。`left` 增大向右，`top` 增大向下，`width` 增大则图片等比放大。数值相对于 16:9 画板，不是电脑桌面像素。
- **卡片或工牌的宽高比例**：紧接第一节的 `aspect-ratio: 宽 / 高`。替换的图片画布比例变化时，用新图的像素宽高填写。图片依然等比显示；若图内有大块透明边缘，请先裁掉透明空白再导出，调 `width` 才能准确控制可见大小。
- **六个数字编号**：第二节的 `.project-N .number-normal`。这里的 `left/top` 相对于所属卡片，卡片移动时数字会跟着走；`width: 4.7vw` 控制数字大小。负数可移到卡片外。
- **七个悬停标签**：第三节的 `.badge-button`、`.project-1`～`.project-6`。`--label-width` 调大小，`--label-x` 调左右，`--label-y` 调上下；100% 的 x 表示卡片右边缘。每个项目可以分别修改。
- **启动页工牌和六张卡片**：第四节的 `.intro-badge` 与 `.intro-stage .scrap-1`～`.scrap-6`。启动页卡片的 `left/top` 定位图片**中心**，工牌的 `left/top` 定位左上角。`width` 调等比大小；`--intro-correction` 调启动页卡片相对主画板的额外旋转角度。对应关系是 1→项目6、2→项目1、3→项目3、4→项目4、5→项目5、6→项目2。
- **动效大屏按钮**：`modules/popout-fullscreen-stage.css` 的 `.image-control .control-image` 控制新图片按钮高度，`max-width` 限制最大宽度；`.popout-actions` 的 `right/top/gap` 控制三按钮整体位置和间距。收起后纸面的“重新展开”按钮沿用相同图片高度。

启动页图片使用自身的原始宽高比；主画板卡片和工牌由上述 `aspect-ratio` 定义图片框。想保持人物、字样不变形时，优先用 `width` 等比缩放，不必单独改 `height`。

## 大荔刺绣动效

项目 6 第 2 页自动进入全屏展示。13 张原图完整保留在 `assets/images/dali-embroidery/1.png` 至 `13.png`，不裁边、不拉伸。模块为 `modules/dali-embroidery-showcase.js` 和同名 CSS；每张图的独立坐标 `positions`、统一缩放 `imageScale`、循环周期 `tileWidth/tileHeight`、左右完整显示距离 `edgeMargin`、滚轮及拖拽灵敏度、惯性、视差等参数集中在 JS 文件顶部。图片进入可见区域就直接显示；上下边缘允许自然露出，不做淡入淡出，也不按同屏数量延迟显示。英文 Abigail 与中文方正呢喃宋字体已复制到 `assets/fonts/` 并在模块 CSS 中载入。页码在 `projects.js` 的 `daliEmbroideryPage` 调整。全屏容器沿用右上角的收起按钮、Esc 和切页收起逻辑。
