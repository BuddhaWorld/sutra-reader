# 经文阅读

[打开《地藏菩萨本愿经》简体注音本](https://buddhaworld.github.io/sutra-reader/) · [佛经世界](https://buddhaworld.github.io/buddha-world/) · [团队主页](https://buddhaworld.github.io/)

本项目把每部经整理为一份独立的 HTML。第一部收录《地藏菩萨本愿经》上下两卷、全部十三品。点页面左上方的经名，选「下载离线版」，即可将经文、拼音、样式和阅读工具保存在一个文件里。

## 开始阅读

- 点「拼」切换简体正文与逐字拼音，点左上角的目录跳到任意一品。横屏时正文会铺满可用宽度，收起目录后能显示更多文字。
- 阅读设置提供米色、浅绿和夜间配色，字号可在 18 到 40 像素间调节。还有三种字体、三档行距和专注阅读。
- 点放大镜或按 `/` 查找经句。用左右方向键切换品目，按 Esc 退出专注模式。
- 书签、阅读位置和偏好保存在本机浏览器中。在线版和下载的文件各自记录进度。

## 底本与读音

采用佛教电子佛典基金会 [CBETA《大正新脩大藏经》T0412](https://cbetaonline.dila.edu.tw/zh/T0412)。依正文排印，校勘注不在阅读页显示。原始 XML 与 HTML 均附底本文件头。依据其中的授权说明，电子经文仅供非商业使用，分发时须完整保留文件头。

OpenCC 转换为简体，另将部分异体字改为常用字形。例如「𨪏鏫」写作「蒺藜」，「𫓧」写作「斧」。为方便屏幕阅读，少数长段在原标点处分行。

注音由 pinyin-pro 生成，以本调为主。多音字和佛教用语参考[佛经世界的读音记录](https://github.com/BuddhaWorld/buddha-world/blob/main/scripts/speech-pronunciation.mjs)与[地藏经注音本](https://www.dazangjing.org/zhuyin/dizangjing.html)校对。不同诵读传统可能有异读。欢迎在 [Issues](https://github.com/BuddhaWorld/sutra-reader/issues) 附上品名、原句和建议读音。

## 重新生成

直接打开 `index.html` 即可阅读。修改源码时请安装 Node.js 22 或更新版本及 Python 3。

```sh
npm ci
npm run build
npm test
```

提取脚本读取 XML，按卷、品和段落组织正文。生成脚本把汉字与拼音配对，写入单个网页。测试会逐段比对转换后的经文，检查十三品、正文 16,932 个汉字的注音覆盖、关键读音和底本文件头。
