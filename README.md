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

五元模型适合固定搭配，神经网络适合日常对话。标点会中断联想，继续输入汉字即可。两种模式都在本机计算。网页版按需加载模型文件，离线包可断网使用。


## 语料与字体

模型基于新浪新闻、[KdConv](https://github.com/thu-coai/KdConv) 和 [Tatoeba](https://tatoeba.org/) 中文语料训练。标题字体许可见 [OFL](docs/assets/fonts/OFL-NotoSansSC.txt)。
