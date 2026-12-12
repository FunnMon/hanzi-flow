# 字潮 · 汉字联想

输入一个汉字，点选下一个字。可随时切换五元模型与神经网络，比较同一句话的五个候选。

## 选择一种打开方式

- **Mac**　解压 [Mac 离线包](https://github.com/FunnMon/hanzi-flow/releases/latest/download/Hanzi-Mac.zip)，双击「汉字联想」。支持 macOS 12 及以上的 Intel 和 Apple 芯片。应用使用临时签名，若系统阻止打开，可使用网页版。
- **Windows**　右键 [Windows 离线包](https://github.com/FunnMon/hanzi-flow/releases/latest/download/Hanzi-Windows.zip)，选择「全部解压」，打开解压后的文件夹，双击「启动字潮.cmd」。若脚本受限，直接双击其中的 `web/index.html`，用 Edge 或 Chrome 打开。
- **网页版**　用浏览器打开 [字潮网页版](https://funnmon.github.io/hanzi-flow/)。

## 试写一句

1. 输入「今天我们一起」，把光标放在「起」后面。
2. 点击候选字「去」，就会得到「今天我们一起去」。接着选字或自己打字都可以。
3. 点「撤销」取消刚选的字。关闭前点「复制」，粘贴到聊天框或文档中保存。

五元模型适合固定搭配，神经网络适合日常对话。标点会中断联想，继续输入汉字即可。

## 特别说明

1. **训练语料**：除了题目提供的新浪新闻数据，还加入了 KdConv 中文对话和 Tatoeba 中文短句。
2. **模型对比**：基于 n-gram 思路训练了五元模型，同时训练了一个 GRU 神经网络。在同一段文字上切换模型，就能比较下一个字的候选。网页的神经网络模式会结合两种模型的排序结果。
3. **加载速度**：离线包使用本地模型文件，加载完成后联想响应较快。网页版首次使用或切换模型时可能需要从网络下载权重或候选分片，等待时间取决于网速。文件加载后，网页版也在设备上计算候选。

## 来源与许可

[KdConv 项目](https://github.com/thu-coai/KdConv) · [Tatoeba 项目](https://tatoeba.org/) · [标题字体许可](docs/assets/fonts/OFL-NotoSansSC.txt)
