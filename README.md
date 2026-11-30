# 胡桃夹子 · 午夜最后一曲

像素风 3D 箱庭平台游戏。操纵胡桃夹子修复音乐盒，进入机芯挑战鼠王，再带回发条奏响最后一曲。

[在线试玩 · Render](https://hutaojiazi-midnight-demo.onrender.com/) · [在线试玩 · Vercel](https://hutaojiazi-midnight-demo.vercel.app/)

## 操作

使用支持 WebGL 2 的电脑浏览器。

- WASD 或方向键移动。
- 空格跳跃，长按跳得更高。
- 空中按 J 下砸机关和鼠王暴露的发条扣。
- Esc 暂停。

## 本地运行

需要 Node.js 18 或更新版本，以及 Git。在项目根目录依次执行以下命令。

~~~sh
git clone https://github.com/Wqr259/hutaojiazi-midnight-demo.git
cd hutaojiazi-midnight-demo
git clone https://github.com/siliconjungle/shapeshift-labs-ink-studio.git shapeshift-labs-ink-studio
git -C shapeshift-labs-ink-studio checkout 8e4b878322fce7d377a208d7ca31574eac72cea9
npm install
npm run game
~~~

打开 http://127.0.0.1:4176/ ，点击“转动钥匙”。

Ink Studio 使用本地依赖目录。安装时会构建引擎浏览器文件，首次安装需要一些时间。引擎代码与许可证见 [Ink Studio 上游仓库](https://github.com/siliconjungle/shapeshift-labs-ink-studio)。

## 项目文件

游戏源码位于 `hutaojiazi/`，设计文档位于 `游戏设计/`。历史试玩截图和录像位于 `hutaojiazi/验收/`，其中部分记录早期版本。当前公开试玩以以上在线链接为准。

Git 保留了游戏制作过程中的阶段存档。公开站点采用手动发布。
