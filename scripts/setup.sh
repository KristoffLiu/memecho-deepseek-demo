#!/bin/bash

# 设置 Git Submodules
echo "正在初始化 Git Submodules..."
git submodule init
git submodule update

# 安装依赖
echo "正在安装依赖..."
pnpm install

# 构建 lepton-react-ui 库
echo "正在构建 lepton-react-ui 库..."
cd packages/lepton-react-ui
pnpm install
pnpm run build
cd ../..

echo "设置完成！"
echo "运行 'pnpm run dev' 开始开发"
