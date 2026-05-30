# Deploy Algaetopia → GitHub Pages（路径 2：Git LFS）

> 本文档帮你把游戏部署到 GitHub Pages。**全部代码改造已经做完**，你只需要按下面 6 步操作即可上线。

## 已自动完成
- ✅ `vite.config.ts` 加了 `VITE_BASE` 环境变量支持
- ✅ 所有资源路径（视频/音频/图片）改用 `asset()` 包装，自动适配子路径
- ✅ `.gitignore` 排除 `node_modules / dist / .codebuddy / e2e/`
- ✅ `.gitattributes` 把 `*.mp4 / *.mp3 / *.jpg / *.png` 标记为 LFS
- ✅ `.github/workflows/deploy.yml` 自动构建 + 部署到 Pages（带 LFS 拉取）
- ✅ 本地 `vite build` + `vite preview --base /algaetopia/` 已通过验证

---

## 你需要做的 6 步

### 1. 安装 Git LFS（macOS）

```bash
brew install git-lfs
```

> 如果你没装 brew，[去这里](https://git-lfs.com/) 下个安装包双击即可。

### 2. 在 GitHub 创建仓库

打开 https://github.com/new

- Repository name: **`algaetopia`** （重要：必须和 `vite.config.ts` 里的 base 一致）
- Public ✅
- **不要** 勾选 "Initialize this repository with README"
- 点 Create repository

记下你看到的 `https://github.com/<你的用户名>/algaetopia.git`。

### 3. 在本地初始化 + 推送

> ⚠️ 注意：这一步会上传 ~283 MB 的视频到 LFS，**第一次推送可能需要 10-30 分钟**（取决于你的网速）。

```bash
cd /Users/furina/Downloads/youxi/app

# 初始化 git + lfs
git init
git lfs install
git branch -M main

# 让 LFS 接管 .gitattributes 里列出的文件类型
git lfs track "public/cutscenes/*.mp4"
git lfs track "public/audio/*.mp3"
git lfs track "public/figma/*.jpg"
git lfs track "public/figma/*.png"

# 第一次提交
git add .
git commit -m "Initial commit: Algaetopia game"

# 关联远程仓库（替换 YOUR_USERNAME）
git remote add origin https://github.com/YOUR_USERNAME/algaetopia.git
git push -u origin main
```

**验证 LFS 真的生效**：

```bash
git lfs ls-files | head -5
# 应该看到类似：
# 7e3a... * public/cutscenes/A1.mp4
# 8b1c... * public/cutscenes/B1.mp4
# ...
```

### 4. 在 GitHub 启用 Pages

1. 打开仓库页面 → **Settings** → 左侧 **Pages**
2. **Build and deployment** > **Source**：选 **`GitHub Actions`**（不是 "Deploy from a branch"）
3. 保存即可

### 5. 等 Workflow 跑完

1. 仓库页面 → 顶部 **Actions** 标签
2. 你会看到 "Deploy to GitHub Pages" workflow 正在运行
3. 等所有步骤变绿勾 ✅（大约 3-5 分钟，主要花在 LFS 文件下载）
4. 完成后会显示部署 URL：`https://YOUR_USERNAME.github.io/algaetopia/`

### 6. 打开链接确认

`https://YOUR_USERNAME.github.io/algaetopia/`

第一次加载视频可能慢（GitHub LFS 全球 CDN 加载视频），后续会被浏览器缓存。

---

## 后续维护

### 修改代码后重新发布
```bash
git add .
git commit -m "改了 XXX"
git push
```
GitHub Actions 会自动重新构建 + 部署，1-2 分钟后线上就更新了。

### 查看 LFS 用量
```bash
# 在仓库 Settings → "Git LFS Data" 看流量/存储用量
# 免费配额：1 GB 存储 + 1 GB/月 流量
```

### 万一 LFS 流量爆了

GitHub 会临时禁用视频下载（仓库其他功能正常）。你有 3 个选择：

1. **付费**：$5 / 月 / 50 GB（Settings → Billing → Git LFS data）
2. **迁移视频到对象存储**：把 `public/cutscenes/` 全部上传到腾讯云 COS / Cloudflare R2，改 `vite.config.ts` 加一个 `VITE_CDN_BASE` 环境变量，让视频从 CDN 加载
3. **降低视频画质 / 拆减视频数**：用 ffmpeg 把每段视频压到 4-6 MB

---

## 故障排查

### Workflow 失败：`Cannot find package 'X'`
通常是 `package-lock.json` 缺失。本地跑：
```bash
npm install
git add package-lock.json
git commit -m "lock"
git push
```

### Workflow 成功但页面空白
打开浏览器 DevTools → Console。如果看到 404 错误，说明某个资源路径没经过 `asset()` 处理。grep 一下源码：
```bash
grep -rn '"/audio\|"/cutscenes\|"/figma' src/
```
所有匹配都应该改成 `asset("/...")`。

### 视频不播放，console 报 416 / 403
LFS 流量超限。参考上面"LFS 流量爆了"。

### 自定义域名
仓库 Settings → Pages → Custom domain，按提示加 DNS CNAME 记录到 `YOUR_USERNAME.github.io`。

---

## 想升级到"路径 3"（视频外置）？

未来想消除 LFS 流量焦虑，30 分钟可以做完：

1. 把 `public/cutscenes/*.mp4` 上传到腾讯云 COS / Cloudflare R2，开启公共读
2. 拿到 CDN 前缀，比如 `https://algae.cdn.com/cutscenes/`
3. 改 `src/utils/asset.ts`：

```ts
export function asset(path: string): string {
  const cdn = import.meta.env.VITE_CDN_BASE;
  // 视频走 CDN
  if (cdn && path.startsWith("/cutscenes/")) {
    return cdn.replace(/\/$/, "") + path;
  }
  const base = import.meta.env.BASE_URL || "/";
  return base + (path.startsWith("/") ? path.slice(1) : path);
}
```

4. 在 GitHub Actions 里加 `VITE_CDN_BASE: https://algae.cdn.com` 环境变量
5. 删除 `public/cutscenes/*.mp4`，仓库瘦身回 5 MB
