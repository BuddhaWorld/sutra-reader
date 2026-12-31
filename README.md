# 经文阅读 · 简体注音与白话对照

愿一切众生如亲临法会，智慧增长，业障消除，终究成佛。

[团队主页](https://buddhaworld.github.io/) · [佛经世界](https://buddhaworld.github.io/buddha-world/)

| 阅读 | 收录内容 | 离线文件 | 底本 |
| --- | --- | --- | --- |
| [地藏菩萨本愿经](https://buddhaworld.github.io/sutra-reader/) | 上下两卷，十三品，274 段 | `index.html` | [大正藏 T0412](https://cbetaonline.dila.edu.tw/zh-tw/T0412) |
| [佛说观无量寿佛经](https://buddhaworld.github.io/sutra-reader/guanjing.html) | 一卷，十六观与九品往生，118 段 | `guanjing.html` | [大正藏 T0365](https://cbetaonline.dila.edu.tw/zh-tw/T0365) |
| [佛说阿弥陀经](https://buddhaworld.github.io/sutra-reader/mituojing.html) | 一卷，极乐庄严、执持名号与六方诸佛，28 段 | `mituojing.html` | [大正藏 T0366](https://cbetaonline.dila.edu.tw/zh-tw/T0366) |

## 阅读与对照

- 在电脑上拖选经句，或在触屏上轻点一段，就能看到这一段的简体白话意译。选取跨越多个段落时会依次显示相关译文。长译文可在浮窗内滚动。按 Esc、点关闭或点外部即可收起。
- 点「译」可将白话逐段排在原文下方，再点一次恢复诵读版。只想安静诵读时，可在「设置」关闭选中文字时的浮窗。点「拼」可开关注音。
- 点左上角目录跳转，点「换经」切换三部经。电脑上按左右方向键切换品目或定位到下一节，按 `/` 搜索原经，按 Esc 退出专注阅读。
- 横屏时正文铺满可用宽度。可调字号、行距、字体和纸色，可选暖纸、青竹、深夜三种配色。
- 每部经可单独下载，直接用浏览器打开。将三个 HTML 按原名放在同一文件夹就能离线换经。页面用浏览器本地存储分别记录各经的书签、进度和偏好，清除浏览器数据会丢失记录，部分浏览器对本地文件有限制。选中的内容不会发往翻译服务。

## 底本与编校

经文取自本项目所用的佛教电子佛典基金会（CBETA）《大正新脩大藏经》XML。按校订正文提取，保留经文，略去校勘注。《观经》不含卷前《御制无量寿佛赞》，《阿弥陀经》不含卷后另附的咒及附记。两经的目录小标题供定位，正文整卷连读。原始 XML 与各 HTML 内均保留相应底本文件头。依底本授权说明，电子经文仅供非商业使用，分发时须保留文件头。

使用 OpenCC 转为简体，并将部分异体字改为常用字形。例如「𨪏鏫」写作「蒺藜」，「𫓧」写作「斧」。人名中的「目乾连」保留「乾」。少数长段在原标点处分行，页面不另加段名打断经文。

拼音以 pinyin-pro 生成，本调为主。多音字和佛教用语参考[佛经世界的读音记录](https://github.com/BuddhaWorld/buddha-world/blob/main/scripts/speech-pronunciation.mjs)、[地藏经注音本](https://www.dazangjing.org/zhuyin/dizangjing.html)、[观经注音本](https://www.dazangjing.org/zhuyin/fushuoguanwuliangshoufojing.html)与[阿弥陀经注音本](https://www.dazangjing.org/zhuyin/amituojing-yg.html)核对。不同诵读传统可能有异读。

白话部分是根据每段经文用 AI 辅助整理的现代汉语意译，供理解段落大意，未经法师审定。专名和部分佛教术语沿用原文，叙述以经中说法为准。如发现读音、排版或白话有误，欢迎在 [Issues](https://github.com/BuddhaWorld/sutra-reader/issues) 附上经名、原句与建议。

## 重新生成

直接阅读无需安装。开发使用 Node.js 22 或更新版本及 Python 3。

```sh
npm ci
npm run build
npm test
```

- `src/vernacular/` 下每行对应一个原文阅读段。《地藏经》按品分文件，另两部按经分文件。调整原文分段时请同时核对相应意译。
- `src/pronunciation.mjs` 和 `src/pure-tones.mjs` 保存注音规则。`src/library.mjs` 定义经目和卷内目录。
- 测试检查底本校验值与文件头、正文 26,303 个汉字的注音覆盖、关键读音、420 段文字和意译的配对、各目录入口及链接。自动检查不判断译文义理。
