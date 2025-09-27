# PowerShell 设置脚本

Write-Host "正在初始化 Git Submodules..." -ForegroundColor Green
git submodule init
git submodule update

Write-Host "正在安装依赖..." -ForegroundColor Green
pnpm install

Write-Host "正在构建 lepton-react-ui 库..." -ForegroundColor Green
Set-Location packages/lepton-react-ui
pnpm install
pnpm run build
Set-Location ../..

Write-Host "设置完成！" -ForegroundColor Green
Write-Host "运行 'pnpm run dev' 开始开发" -ForegroundColor Yellow
